import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/database/database.module';
import { EmployeeController } from './employee.controller';
import { EmployeeService } from './employee.service';
import { MedicalFileService } from 'src/dossier-medical/medicalFile.service';

@Module({
  imports: [DatabaseModule],
  controllers: [EmployeeController],
  providers: [EmployeeService, MedicalFileService],
  exports: [EmployeeService],
})
export class EmployeeModule {}
