import {
  IsOptional,
  IsInt,
  Min,
} from 'class-validator'
import { Type } from 'class-transformer';


export class PaginationDTO {
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  @Min(1)
  limit?: number;


  @Type(() => Number)
  @IsInt()
  @IsOptional()
  @Min(0)
  offset?: number;
}
