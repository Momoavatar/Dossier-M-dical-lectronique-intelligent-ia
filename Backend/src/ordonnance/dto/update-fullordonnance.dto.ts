import { Type } from 'class-transformer';
import { ValidateNested, IsArray, IsOptional } from 'class-validator';
import { UpdateOrdonnanceDto } from './update-ordonnance.dto';
import { UpdateDrugtoordonnanceDto } from './update-drugtoordonnance.dto';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateFullOrdonnanceDto {
  @ApiProperty({ type: UpdateOrdonnanceDto, required: false })
  @ValidateNested()
  @Type(() => UpdateOrdonnanceDto)
  ordonnance: UpdateOrdonnanceDto;

  @ApiProperty({ type: [UpdateDrugtoordonnanceDto], required: false })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateDrugtoordonnanceDto)
  drugs: UpdateDrugtoordonnanceDto[];
}
