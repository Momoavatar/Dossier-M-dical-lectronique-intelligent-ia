import { ApiProduces, ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateConsultationDto {
  @ApiProperty({ example: 'false', required: false })
  @IsBoolean()
  isSigned: boolean;

  @ApiProperty({ example: '1' })
  @IsInt()
  @IsNotEmpty()
  patientNumberId: number;

  @ApiProperty({
    example: 'my opinion about this patient is ...',
    required: false,
  })
  @IsString()
  @IsOptional()
  opinion: string;

  @ApiProperty({ example: 'this patient is a special case' })
  @IsString()
  @IsOptional()
  clinicalIntelligence: string;

  @ApiProperty({ example: '2025-10-09 00:00:00', required: false })
  @IsDateString()
  consultationDate: string;
}
