import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { UserService } from './user.service';
import { ChangePasswordDTO } from './dto/change-password.dto';
import { User } from '@common/decorators/get-user.decorator';


@Controller('user')
export class UserController {

  constructor(private userRepository: UserService) { }

  @Get(':id')
  async findUnique(@Param('id') id: string) {
    return this.userRepository.findOne(+id)
  }

  @Post("password/:id")
  async changePassword(
    @Param('id') id: string,
    @User('id') // user later once you implemented JWT 
    @Body() payload: ChangePasswordDTO
  ) {
    return this.userRepository.changePassword(+id, payload)
  }
}
