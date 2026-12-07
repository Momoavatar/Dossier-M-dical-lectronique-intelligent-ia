import { Module } from '@nestjs/common';
import { QuestionnaireService } from './questionnaire.service';
import { QuestionnaireController } from './questionnaire.controller';
import { DatabaseModule } from 'src/database/database.module';

@Module({
  controllers: [QuestionnaireController],
  providers: [QuestionnaireService],
  imports: [DatabaseModule],
})
export class QuestionnaireModule {}
