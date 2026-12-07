import {
  IsInt,
  IsNotEmpty,
  IsDateString,
  IsString,
  IsOptional,
} from 'class-validator';

export class CreateMedicalFileDto {
  @IsInt()
  @IsNotEmpty()
  patientNumberId: number;

  @IsDateString()
  @IsNotEmpty()
  lastVisitDateAt: string;

  @IsOptional()
  @IsString()
  commentaires?: string;
}
