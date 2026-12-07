import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateExamanDto {
  @ApiProperty({ example: 'X-ray' })
  @IsNotEmpty()
  @IsString()
  type: string;

  @ApiProperty({ example: 'Chest X-ray' })
  @IsNotEmpty()
  @IsString()
  label: string;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsNumber()
  consultationId: number;
}
