import { IsInt, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateDrugtoordonnanceDto {
  @ApiProperty({ example: 'Paracetamol', required: false })
  @IsString()
  @IsOptional()
  drugName?: string;

  @ApiProperty({ example: '500mg', required: false })
  @IsString()
  @IsOptional()
  dosage?: string;

  @ApiProperty({ example: 7, required: false })
  @IsInt()
  @IsOptional()
  treatmentDuration?: number;
}
