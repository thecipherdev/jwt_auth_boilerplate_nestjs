import { Module } from '@nestjs/common';
import { FlashcardController } from '@app/flashcard/flashcard.controller';
import { FlashcardService } from '@app/flashcard/flashcard.service';
import { PrismaService } from '@app/db/db.service';

@Module({
  controllers: [FlashcardController],
  providers: [FlashcardService, PrismaService]
})
export class FlashcardModule { }
