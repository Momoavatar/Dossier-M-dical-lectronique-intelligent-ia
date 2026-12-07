import {
  IsInt,
  IsNotEmpty,
  IsDateString,
  IsString,
  IsBoolean,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrientationDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  consultationId: number;

  @ApiProperty({ example: 'Cardiology' })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({ example: 'General Hospital' })
  @IsString()
  @IsNotEmpty()
  referenceStructure: string;

  @ApiProperty({ example: 'Dr. Smith' })
  @IsString()
  @IsNotEmpty()
  recipient: string;

  @ApiProperty({ example: 'Further investigation' })
  @IsString()
  @IsNotEmpty()
  reason: string;

  @ApiProperty({ example: 'Patient has a heart murmur.' })
  @IsString()
  @IsNotEmpty()
  observation: string;

  @ApiProperty({ example: '2024-10-20' })
  @IsDateString()
  orientationDate: string;

  @ApiProperty({ example: false })
  @IsBoolean()
  isSigned: boolean;
}
