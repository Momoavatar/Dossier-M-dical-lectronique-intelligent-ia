import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/database/database.module';
import { MedicalCertificateService } from './medical-certificate.service';
import { MedicalCertificateController } from './medical-certificate.controller';
import { ConsultationService } from 'src/consultation/consultation.service';
import { ConsultationModule } from 'src/consultation/consultation.module';

@Module({
  imports: [DatabaseModule, ConsultationModule],
  controllers: [MedicalCertificateController],
  providers: [MedicalCertificateService],
})
export class MedicalCertificateModule {}
