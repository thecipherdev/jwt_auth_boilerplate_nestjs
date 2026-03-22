import { registerAs } from '@nestjs/config';
import { JwtModuleOptions } from '@nestjs/jwt';
import config from '../configuration';

const conf = config();

export default registerAs(
  'jwt',
  (): JwtModuleOptions => ({
    secret: conf.auth.jwtSecret,
    signOptions: {
      expiresIn: conf.auth.jwtExpireIn as any
    }
  })
)
