import { PartialType } from '@nestjs/mapped-types';
import { CreateMedicalHistoryDto } from './create-medicalfilehistory-dto';

export class UpdateMedicalHistoryDto extends PartialType(
  CreateMedicalHistoryDto,
) {}
