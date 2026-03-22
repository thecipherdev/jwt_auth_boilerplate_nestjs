import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  HttpCode,
  HttpStatus,
  Param,
  Delete,
  Put,
} from '@nestjs/common';
import { CreateFlashcardDTO } from '@app/flashcard/dto/CreateFlashcard.dto';
import { FlashcardService } from '@app/flashcard/flashcard.service';
import { PaginationDTO } from '@common/dto/Pagination.dto';
import { UpdateFlashcardDTO } from './dto/UpdateFlashcard.dto';

@Controller('flashcard')
export class FlashcardController {
  constructor(private flashcardService: FlashcardService) { }

  @Get()
  findAll(@Query() paginate: PaginationDTO) {
    return this.flashcardService.findAll(paginate);
  }

  @Get(":id")
  findOne(@Param('id') id: string) {
    return this.flashcardService.findOne(+id)
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() flashcard: CreateFlashcardDTO) {
    return this.flashcardService.create(flashcard)
  }


  @Put(":id")
  update(
    @Param("id") id: string,
    @Body() flashcard: UpdateFlashcardDTO
  ) {
    return this.flashcardService.update(+id, flashcard)
  }

  @Delete(":id")
  @HttpCode(HttpStatus.OK)
  remove(@Param("id") id: string) {
    return this.flashcardService.delete(+id)
  }
}
