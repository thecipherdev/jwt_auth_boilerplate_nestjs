import { IsNotEmpty, IsString, IsOptional, IsArray } from "class-validator";

export class CreateFlashcardDTO {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsArray()
  @IsOptional()
  tags?: string[];
}
