import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMedicalVisitDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsNumber()
  medicalFileId: number;

  @ApiProperty({ example: 2024 })
  @IsNotEmpty()
  @IsNumber()
  year: number;

  @ApiProperty({ example: '70' })
  @IsNotEmpty()
  @IsString()
  weight: string;

  @ApiProperty({ example: '14' })
  @IsNotEmpty()
  @IsString()
  hemoglobinLevel: string;

  @ApiProperty({ example: '90' })
  @IsNotEmpty()
  @IsString()
  bloodSugar: string;

  @ApiProperty({ example: '1.0' })
  @IsNotEmpty()
  @IsString()
  creatinineLevel: string;

  @ApiProperty({ example: '23' })
  @IsNotEmpty()
  @IsString()
  hemoglyquée: string;
}
