import { Module } from '@nestjs/common';
import { BiologicalAssessmentService } from './biological-assessment.service';
import { BiologicalAssessmentController } from './biological-assessment.controller';
import { DatabaseModule } from 'src/database/database.module';
import { EncryptionModule } from 'src/common/encryption/encryption.module';

@Module({
  imports: [DatabaseModule, EncryptionModule],
  controllers: [BiologicalAssessmentController],
  providers: [BiologicalAssessmentService],
})
export class BiologicalAssessmentModule {}
