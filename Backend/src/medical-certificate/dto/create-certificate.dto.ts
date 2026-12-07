import {
  IsInt,
  IsNotEmpty,
  IsDateString,
  IsString,
  IsBoolean,
  IsOptional,
} from 'class-validator';
import { CERTIFICATENAME } from '../certificateName.enum';

export class CreateCertificateDto {
  @IsInt()
  @IsNotEmpty()
  consultationId: number;

  @IsString()
  @IsNotEmpty()
  certificateName: CERTIFICATENAME;

  @IsString()
  @IsOptional()
  medicalOpinion?: string;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;

  @IsInt()
  @IsOptional()
  duration?: number;

  @IsString()
  @IsOptional()
  notice?: string;

  @IsBoolean()
  isSigned: boolean;

  @IsBoolean()
  isSuitable: boolean;
}
