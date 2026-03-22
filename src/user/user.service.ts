import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@app/db/db.service';
import { formatUser } from '@utils/stringFormat';
import { ChangePasswordDTO } from './dto/change-password.dto';
import { HashingService } from '@common/hashing/hashing.service';

@Injectable()
export class UserService {
  constructor(
    private prisma: PrismaService,
    private hashingRepository: HashingService
  ) { }

  async findOne(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        flashcards: true
      }
    })

    if (!user) {
      throw new NotFoundException(`User not found`);
    }

    return formatUser(user);
  }

  async changePassword(userId: number, changePasswordDto: ChangePasswordDTO) {
    const { currentPassword, newPassword } = changePasswordDto;

    const user = await this.prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    const isPasswordValid = await this.hashingRepository.compare(
      currentPassword,
      user.password,
    )

    if (!isPasswordValid) {
      throw new NotFoundException('Current password is incorrect');
    }

    const isSamePassword = await this.hashingRepository.compare(
      newPassword,
      user.password
    )

    if (isSamePassword) {
      throw new NotFoundException(
        'New password must be different frrom the current password'
      )
    }

    const hashedPassword = await this.hashingRepository.hash(newPassword);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword
      }
    })

    return {
      "message": "Password changed successfully"
    }
  }
}
