import { IsOptional, IsString, IsDateString } from 'class-validator';

export class UpdateMedicalRecord {
  @IsOptional()
  @IsString()
  commentaires?: string;

  @IsOptional()
  @IsDateString()
  lastVisitDateAt?: string;
}
