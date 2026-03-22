import { UseGuards, Req, Body, Controller, Post, Get, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { SkipThrottle } from '@nestjs/throttler';

import { LocalAuthGuard } from './guards/local-auth.guard';
import { AuthService } from './auth.service';
import { RegisterUserDTO } from './dto/RegisterUser.dto';
import { RefreshAuthGuard } from './guards/refresh-auth.guard';

@SkipThrottle({ default: true, heavy: true })
@Controller('auth')
export class AuthController {
  constructor(
    private authRepository: AuthService
  ) { }

  @Get('csrf_token')
  getCsrfToken(@Req() req: Request, @Res() res: Response) {
    return this.getCsrfToken(req, res)
  }

  @Post('register')
  register(@Body() payload: RegisterUserDTO) {
    return this.authRepository.register(payload)
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  login(@Req() req: any, @Res({ passthrough: true }) res: Response) {
    const loginData = this.authRepository.login(req.user, res)
    console.log(req.cookies)

    return loginData;
  }


  @UseGuards(RefreshAuthGuard)
  @Post('refresh')
  refreshToken(@Req() req: any, @Res({ passthrough: true }) res: Response) {
    return this.authRepository.refreshToken(
      req.user.userId,
      req.user.jti,
      res,
      req,
    );
  }

  @UseGuards(RefreshAuthGuard)
  @Post('logout')
  logout(@Req() req: any, @Res({ passthrough: true }) res: Response) {
    return this.authRepository.logout(req.user.jti, res)
  }
}
