import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

@Injectable()
export class HashingService {
  constructor(private config: ConfigService) { }

  async hash(data: string): Promise<string> {
    const salt = this.config.getOrThrow<number>('auth.saltRounds');
    console.log(salt);
    return bcrypt.hash(data, salt);
  }

  async compare(data: string, hash: string): Promise<boolean> {
    return bcrypt.compare(data, hash);
  }

}
