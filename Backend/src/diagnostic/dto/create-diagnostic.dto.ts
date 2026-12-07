import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsString,
} from 'class-validator';

enum DIAGNOSTIC_TYPE{
  PRINCIPAL= "PRINCIPAL",
  SECONDAIRE= "SECONDAIRE",
  DIFFERENTIEL= "DIFFERENTIEL"
}
export class CreateDiagnosticDto {
  @ApiProperty({ example: '98' })
  @IsNumber()
  diseaseId: number;

  @ApiProperty({example: 'PRINCIPAL | SECONDAIRE | DIFFERENTIEL'})
  @IsEnum(DIAGNOSTIC_TYPE)
  type: string;

  @ApiProperty({ example: 'Remission | guerie ...' })
  @IsString()
  status: string;

  @ApiProperty({ example: 'example' })
  @IsString()
  observation: string;

  @ApiProperty({ example: '2025-10-28T09:59:50+00:00' })
  @IsDateString()
  diagnosticDate: string;

  @ApiProperty({ example: '1' })
  @IsNumber()
  @IsNotEmpty()
  consultationId: number;
}

