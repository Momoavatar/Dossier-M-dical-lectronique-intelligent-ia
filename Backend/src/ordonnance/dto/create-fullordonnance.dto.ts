import { Type } from 'class-transformer';
import { ValidateNested, IsArray } from 'class-validator';
import { CreateOrdonnanceDto } from './create-ordonnance.dto';
import { CreateDrugToOrdonnanceDto } from './create-drugtoordonnance.dto';
import { ApiProperty } from '@nestjs/swagger';

export class CreateFullOrdonnanceDto {
  @ApiProperty({ type: CreateOrdonnanceDto })
  @ValidateNested()
  @Type(() => CreateOrdonnanceDto)
  ordonnance: CreateOrdonnanceDto;

  @ApiProperty({ type: [CreateDrugToOrdonnanceDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDrugToOrdonnanceDto)
  drugs: CreateDrugToOrdonnanceDto[];
}
