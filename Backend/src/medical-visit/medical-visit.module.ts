import { Module } from '@nestjs/common';
import { MedicalVisitService } from './medical-visit.service';
import { MedicalVisitController } from './medical-visit.controller';
import { DatabaseService } from 'src/database/database.service';
import { DatabaseModule } from 'src/database/database.module';
import { EncryptionModule } from 'src/common/encryption/encryption.module';
import { ConsultationModule } from 'src/consultation/consultation.module';

@Module({
  imports: [DatabaseModule, EncryptionModule, ConsultationModule],
  controllers: [MedicalVisitController],
  providers: [MedicalVisitService, DatabaseService],
})
export class MedicalVisitModule {}
