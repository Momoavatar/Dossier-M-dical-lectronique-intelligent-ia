import {
  IsInt,
  IsNotEmpty,
  IsDateString,
  IsString,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrdonnanceDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  consultationId: number;

  @ApiProperty({example: "renseignements"})
  @IsString()
  @IsOptional()
  renseignement: string;

  @ApiProperty({ example: '2024-10-20' })
  @IsDateString()
  prescriptionDate: string;
}
