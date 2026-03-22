import { registerAs } from '@nestjs/config';
import { JwtSignOptions } from '@nestjs/jwt';
import config from '../configuration';

const conf = config();

export default registerAs(
  'refresh-jwt',
  (): JwtSignOptions => ({
    secret: conf.auth.refreshJwtSecret,
    expiresIn: conf.auth.refreshJWTExpireIn as any
  })
)
