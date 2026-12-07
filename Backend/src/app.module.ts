import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthenticationModule } from './authentication/authentication.module';
import { UsersModule } from './users/users.module';
import { RolesModule } from './roles/roles.module';
import { EmployeeModule } from './employee/employee.module';
import { MedicalFileModule } from './dossier-medical/medicalFile.module';
import { ConsultationModule } from './consultation/consultation.module';
import { MedicalHistoryModule } from './antecedents/antecedents.module';
import { DiagnosticModule } from './diagnostic/diagnostic.module';
import { OrientationModule } from './orientation/orientation.module';
import { ExamenModule } from './medical-imaging/examen.module';
import { ConstantModule } from './constant/constant.module';
import { OrdonnanceModule } from './ordonnance/ordonnance.module';
import { MedicamentModule } from './medicament/medicament.module';
import { EncryptionModule } from './common/encryption/encryption.module';
import { MedicalVisitModule } from './medical-visit/medical-visit.module';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { MedicalCertificateModule } from './medical-certificate/medical-certificate.module';
import { ClinicalExamModule } from './clinicalExam/clinicalExam.module';
import { BiologicalAssessmentModule } from './biological-assessment/biological-assessment.module';
import { StatisticsModule } from './statistics/statistics.module';
import { QuestionnaireModule } from './questionnaire/questionnaire.module';
import { AuditLogInterceptor } from './logger/auditLog.interceptor';
import { CronModule } from './cron/cron.module';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import { ReportsModule } from './reports/reports.module';
import { DiseaseModule } from './disease/disease.module';
import { UploadModuleModule } from './upload-module/upload-module.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{
      ttl: 60000, // 1 minute
      limit: 50 // 50 requests
    }]),  
    DatabaseModule,
    AuthenticationModule,
    UsersModule,
    RolesModule,
    EmployeeModule,
    MedicalFileModule,
    ConsultationModule,
    MedicalHistoryModule,
    DiagnosticModule,
    OrientationModule,
    ExamenModule,
    ConstantModule,
    EncryptionModule,
    OrdonnanceModule,
    MedicamentModule,
    MedicalVisitModule,
    MedicalCertificateModule,
    ClinicalExamModule,
    BiologicalAssessmentModule,
    StatisticsModule,
    QuestionnaireModule,
    CronModule,
    ScheduleModule.forRoot(),
    ReportsModule,
    DiseaseModule,
    UploadModuleModule,
  ],
  controllers: [AppController],
  providers: [AppService, AuditLogInterceptor],
})
export class AppModule {}
