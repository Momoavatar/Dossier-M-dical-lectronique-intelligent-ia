import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/database/database.module';
import { ClinicalExamService } from './clinicalExam.service';
import { ClinicalExamController } from './clinicalExam.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [ClinicalExamController],
  providers: [ClinicalExamService],
})
export class ClinicalExamModule {}
