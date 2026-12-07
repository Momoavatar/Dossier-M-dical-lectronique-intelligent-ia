import { PartialType } from '@nestjs/swagger';
import { CreateBiologicalAssessmentDto } from './create-biological-assessment.dto';

export class UpdateBiologicalAssessmentDto extends PartialType(
  CreateBiologicalAssessmentDto,
) {}
