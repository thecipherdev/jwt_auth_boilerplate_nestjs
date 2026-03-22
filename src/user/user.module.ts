import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { PrismaService } from '@app/db/db.service';
import { HashingService } from '@common/hashing/hashing.service';

@Module({
  providers: [
    UserService,
    PrismaService,
    HashingService,
  ],
  controllers: [UserController],
  exports: [UserService]
})
export class UserModule { }
