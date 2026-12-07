import { PartialType } from '@nestjs/mapped-types';
import { CreateClinicalExamDto } from './create-clinicalExam.dto';

export class UpdateClinicalExamDto extends PartialType(CreateClinicalExamDto) {}
