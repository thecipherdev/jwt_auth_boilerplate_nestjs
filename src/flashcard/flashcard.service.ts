import { Injectable, NotFoundException } from '@nestjs/common';
import { Flashcard, UpdateFlashcard } from '@app/flashcard/interfaces/flashcard.interface';
import { PrismaService } from '@app/db/db.service';
import { Pagination } from '@common/interfaces/db.interface';


@Injectable()
export class FlashcardService {

  constructor(private prisma: PrismaService) { }

  async findAll(paginate: Pagination) {
    const flashcards = await this.prisma.flashcard.findMany({
      take: paginate.limit ?? 10,
      skip: paginate.offset ?? 0
    });
    return flashcards
  }

  async findOne(id: number) {
    return await this.prisma.flashcard.findUnique({
      where: { id }
    })

  }

  async create(flashcard: Flashcard) {
    return await this.prisma.flashcard.create({
      data: {
        title: flashcard.title,
        description: flashcard.description,
        userId: 1,
        tags: {
          connectOrCreate: flashcard.tags?.map(tag => ({
            where: { name: tag },
            create: { name: tag }
          }))
        }
      }
    })
  }

  async delete(id: number) {

    const flashcard = await this.prisma.flashcard.findUnique({
      where: { id }
    })

    if (!flashcard) {
      throw new NotFoundException('Flashcard not found')
    }

    await this.prisma.flashcard.delete({
      where: { id }
    })

    return { message: 'Flashcard deleted successfully' }
  }


  async update(id: number, updateFlashcardDto: UpdateFlashcard) {
    const existingFlashcard = await this.prisma.flashcard.findUnique({
      where: { id }
    })

    if (!existingFlashcard) {
      throw new NotFoundException('Flashcard not found')
    }


    const updateFlashcard = await this.prisma.flashcard.update({
      where: { id },
      data: {
        title: updateFlashcardDto.title,
        description: updateFlashcardDto.description,
        tags: {
          set: [],
          connectOrCreate: updateFlashcardDto.tags.map(tag => ({
            where: { name: tag },
            create: { name: tag }
          }))
        }
      },
      select: {
        id: true,
        title: true,
        description: true,
        tags: true,
      },
    })


    return updateFlashcard;
  }
}
