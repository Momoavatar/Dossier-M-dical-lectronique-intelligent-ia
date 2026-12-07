import { Module } from '@nestjs/common';
import { DiagnosticService } from './diagnostic.service';
import { DiagnosticController } from './diagnostic.controller';
import { DatabaseModule } from 'src/database/database.module';
import { EncryptionModule } from 'src/common/encryption/encryption.module';

@Module({
  imports: [DatabaseModule, EncryptionModule],
  controllers: [DiagnosticController],
  providers: [DiagnosticService],
})
export class DiagnosticModule {}
