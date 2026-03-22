import { ConfigModule } from "@nestjs/config";
import { Module } from '@nestjs/common';
import { ThrottlerModule, minutes } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { FlashcardModule } from '@app/flashcard/flashcard.module';
import { UserModule } from './user/user.module';
import { CommonModule } from './common/common.module';
import { AuthModule } from './auth/auth.module';
import configuration from '@config/configuration';

@Module({
  imports: [
    FlashcardModule,
    UserModule,
    CommonModule,
    AuthModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration]
    }),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: 'auth',
          ttl: minutes(15),
          limit: 10
        },
        {
          name: 'default',
          ttl: minutes(15),
          limit: 100
        },
        {
          name: 'heavy',
          ttl: minutes(60),
          limit: 20,
        }
      ]
    })
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
