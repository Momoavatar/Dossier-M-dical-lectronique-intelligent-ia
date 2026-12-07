import { Module } from '@nestjs/common';
import { EncryptionModule } from 'src/common/encryption/encryption.module';
import { ConsultationModule } from 'src/consultation/consultation.module';
import { DatabaseModule } from 'src/database/database.module';
import { OrdonnanceController } from './ordonnance.controller';
import { OrdonnanceService } from './ordonnance.service';
import { ConstantService } from 'src/constant/constant.service';
import { ConsultationService } from 'src/consultation/consultation.service';
import { DatabaseService } from 'src/database/database.service';

@Module({
  imports: [DatabaseModule, EncryptionModule, ConsultationModule],
  controllers: [OrdonnanceController],
  providers: [OrdonnanceService, ConsultationService, DatabaseService],
  exports: [OrdonnanceService],
})
export class OrdonnanceModule {}
