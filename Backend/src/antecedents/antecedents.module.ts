import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/database/database.module';
import { MedicalHistoryService } from './antecedents.service';
import { MedicalHistoryController } from './antecedents.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [MedicalHistoryController],
  providers: [MedicalHistoryService],
})
export class MedicalHistoryModule {}
