import { Module } from '@nestjs/common';
import { ExamenService } from './examen.service';
import { ExamenController } from './examen.controller';
import { DatabaseService } from 'src/database/database.service';
import { DatabaseModule } from 'src/database/database.module';
import { EncryptionModule } from 'src/common/encryption/encryption.module';
import { ConsultationModule } from 'src/consultation/consultation.module';

@Module({
  imports: [DatabaseModule, EncryptionModule, ConsultationModule],
  controllers: [ExamenController],
  providers: [ExamenService, DatabaseService],
})
export class ExamenModule {}
