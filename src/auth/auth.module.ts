import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard } from '@nestjs/throttler';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { RefreshJwtStrategy } from './strategies/refresh.strategy';

import { PrismaService } from '@app/db/db.service';
import jwtConfig from '@config/auth/jwt.config';
import { UserModule } from '@app/user/user.module';
import { HashingService } from '@common/hashing/hashing.service';
import refreshJwtConfig from '@config/auth/refresh-jwt.config';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    PrismaService,
    HashingService,
    LocalStrategy,
    JwtStrategy,
    RefreshJwtStrategy,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    }
  ],
  imports: [
    UserModule,
    PassportModule,
    JwtModule.registerAsync(jwtConfig.asProvider()),
    ConfigModule.forFeature(jwtConfig),
    ConfigModule.forFeature(refreshJwtConfig),
  ]
})
export class AuthModule { }
