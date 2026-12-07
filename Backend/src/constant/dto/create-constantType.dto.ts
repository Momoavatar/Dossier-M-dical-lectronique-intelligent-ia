import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ConstantType } from '../constant-type.enum';
import { ApiProperty } from '@nestjs/swagger';

export class CreateConstantTypeDto {
  @ApiProperty({ example: 'Height' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'number' })
  @IsString()
  type: string;

  @ApiProperty({ example: 'cm' })
  @IsString()
  unit: string;

  @ApiProperty({ example: 150, required: false })
  @IsNumber()
  @IsOptional()
  minValue: number;

  @ApiProperty({ example: 200, required: false })
  @IsNumber()
  @IsOptional()
  maxValue: number;

  @ApiProperty({ example: true, default: true })
  @IsBoolean()
  @IsOptional()
  isDefault: boolean;

  @ApiProperty({ example: true, default: true })
  @IsBoolean()
  @IsOptional()
  isActive: boolean;
}
