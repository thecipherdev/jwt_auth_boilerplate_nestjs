import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthGuard implements CanActivate {

  constructor(
    private jwt: JwtService
  ) { }


  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const authorization = req.headers.authorization;
    const token = authorization?.split(' ')[1];

    if (!token) {
      throw new UnauthorizedException()
    }

    try {
      const tokenPayload = await this.jwt.verifyAsync(token)
      req.user = {
        userId: tokenPayload.sub,
      }

      return true
    } catch (error) {
      throw new UnauthorizedException()
    }
  }
}
