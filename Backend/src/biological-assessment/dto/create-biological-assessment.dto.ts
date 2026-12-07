import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBiologicalAssessmentDto {
  @ApiProperty({ type: [String], example: ['Blood test', 'Urine test'] })
  @IsArray()
  @IsNotEmpty()
  test: string[];


  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsInt()
  consultationId: number;
}
