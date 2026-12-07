import { Module } from '@nestjs/common';
import { MedicalFileService } from './medicalFile.service';
import { MedicalFileController } from './medicalFile.controller';
import { DatabaseModule } from 'src/database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [MedicalFileController],
  providers: [MedicalFileService],
})
export class MedicalFileModule {}
