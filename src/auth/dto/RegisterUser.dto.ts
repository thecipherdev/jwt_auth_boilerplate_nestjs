import { IsNotEmpty, IsString, IsStrongPassword, IsOptional, IsEmail, minLength } from "class-validator";

export class RegisterUserDTO {

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsStrongPassword({
    minLength: 10,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
  })
  password: string;


  @IsString()
  @IsOptional()
  name?: string

}
