import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty } from "class-validator";

export class ChangePasswordDTO {
  @ApiProperty({
    description: "User currrent password",
  })
  @IsNotEmpty()
  @IsString()
  currentPassword: string;

  @ApiProperty({
    description: "New password for the user",
    example: "Newex@mple123"
  })
  @IsNotEmpty()
  @IsString()
  newPassword: string;
}
