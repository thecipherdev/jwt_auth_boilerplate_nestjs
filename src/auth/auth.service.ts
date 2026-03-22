import type { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, ForbiddenException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { randomUUID } from 'crypto';
import { Request, Response } from 'express';

import { HashingService } from '@common/hashing/hashing.service';
import { PrismaService } from '@app/db/db.service';
import { formatUser } from '@utils/stringFormat';
import refreshJwtConfig from '@config/auth/refresh-jwt.config';

import { RegisterUser } from './interface/user';
import { AuthResult } from './interface/auth.interface';
import { UserRequest } from './interface/user_response.interface';
import { parseExpiry } from '@utils/time';
import { Prisma } from '@generated/prisma/client';


@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private hashRepository: HashingService,
    @Inject(refreshJwtConfig.KEY) private refreshTokenConfig: ConfigType<typeof refreshJwtConfig>
  ) { }

  private async createHashedRefreshToken(
    userId: number,
    hashedRefreshToken: string,
    jti: string,
    familyId: string,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx ?? this.prisma
    const user = await client.user.findUnique({
      where: {
        id: userId
      }
    })
    if (!user) {
      throw new UnauthorizedException()
    }

    const expiresAt = new Date(
      Date.now() + parseExpiry(this.refreshTokenConfig.expiresIn as any)
    )

    await client.refreshToken.create({
      data: {
        familyId,
        jti,
        userId: userId,
        token: hashedRefreshToken,
        expiresAt
      }
    })

  }

  async register(user: RegisterUser) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: user.email }
    });

    if (existingUser) {
      throw new ConflictException("User with this email already exists");
    }

    const encodedPassword = await this.hashRepository.hash(user.password)

    const newUser = await this.prisma.user.create({
      data: {
        ...user,
        password: encodedPassword,
      },
    })


    return formatUser(newUser)
  }

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { email }
    });

    if (user && await this.hashRepository.compare(pass, user.password)) {
      const { password, ...result } = user;
      return result;
    };
    return null;
  }

  async login(user: UserRequest, res: Response): Promise<AuthResult> {
    const familyId = randomUUID();
    const { accessToken, refreshToken, jti } = await this.generateTokens(user.id)

    const hashedRefreshToken = await argon2.hash(refreshToken)
    await this.createHashedRefreshToken(user.id, hashedRefreshToken, jti, familyId)


    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: parseExpiry(this.refreshTokenConfig.expiresIn as any)
    })

    return {
      userId: user.id,
      accessToken: accessToken,
    }
  }


  async refreshToken(userId: number, jti: string, res: Response, req: Request) {
    const { accessToken, refreshToken, jti: newJti } = await this.generateTokens(userId);
    const hashedRefreshToken = await argon2.hash(refreshToken)


    await this.prisma.$transaction(async (tx) => {
      const tokenRecord = await tx.refreshToken.update({
        where: { jti },
        data: { revoked: true }
      })

      await this.createHashedRefreshToken(
        userId,
        hashedRefreshToken,
        newJti,
        tokenRecord.familyId,
        tx
      );
    })

    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: parseExpiry(this.refreshTokenConfig.expiresIn as any)
    })

    req.cookies['refresh_token'] = refreshToken;

    return {
      accessToken,
    }
  }

  async logout(jti: string, res?: Response) {
    await this.prisma.refreshToken.update({
      where: { jti },
      data: { revoked: true }
    })

    if (res) {
      res.clearCookie('refresh_token')
    }
  }

  async validateRefreshToken(jti: string, token: string) {
    const tokenRecord = await this.prisma.refreshToken.findUnique({
      where: { jti }
    })

    if (!tokenRecord) throw new UnauthorizedException();


    if (tokenRecord.revoked) {
      await this.prisma.refreshToken.updateMany({
        where: { familyId: tokenRecord.familyId },
        data: { revoked: true }
      });
      throw new UnauthorizedException('Token reuse detected, please login again');
    }

    if (tokenRecord.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    const isValid = await argon2.verify(tokenRecord.token, token);
    if (!isValid) throw new UnauthorizedException();

    return {
      jti,
      userId: tokenRecord.userId,
    };
  }


  private async generateTokens(userId: number) {
    const payload = { sub: userId }
    const jti = randomUUID()
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(payload),
      this.jwt.signAsync(
        {
          jti,
          ...payload
        },
        this.refreshTokenConfig
      )
    ])

    return {
      accessToken,
      refreshToken,
      jti,
    }
  }
}
