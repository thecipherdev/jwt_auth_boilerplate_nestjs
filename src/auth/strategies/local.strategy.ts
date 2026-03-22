import { Injectable, UnauthorizedException } from "@nestjs/common";
import { Strategy } from "passport-local";
import { PassportStrategy } from "@nestjs/passport";
import { AuthService } from "../auth.service";


@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private authRepository: AuthService) {
    super({
      usernameField: "email"
    });
  }
  async validate(email: string, password: string): Promise<any> {
    const user = await this.authRepository.validateUser(email, password)
    if (!user) {
      throw new UnauthorizedException('Invalid email or password')
    }
    return user
  }
}
