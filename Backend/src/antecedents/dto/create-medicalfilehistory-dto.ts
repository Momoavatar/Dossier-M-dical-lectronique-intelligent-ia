import {
  IsInt,
  IsNotEmpty,
  IsDateString,
  IsString,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMedicalHistoryDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsInt()
  medicalFileId: number;

  @ApiProperty({ example: 'Allergy' })
  @IsNotEmpty()
  @IsString()
  type: string;

  @ApiProperty({ example: 'Pollen' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: 'Seasonal allergy' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: '2023-05-10' })
  @IsDateString()
  @IsOptional()
  dateAntecedents?: string;

  @ApiProperty({ example: 'Antihistamines' })
  @IsString()
  @IsOptional()
  treatments: string;
}
