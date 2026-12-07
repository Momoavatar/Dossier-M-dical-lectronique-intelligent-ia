import { Module } from '@nestjs/common';
import { UploadModuleService } from './upload-module.service';
import { UploadModuleController } from './upload-module.controller';
import { DatabaseModule } from 'src/database/database.module';

@Module({
  imports: [DatabaseModule],
  providers: [UploadModuleService],
  controllers: [UploadModuleController]
})
export class UploadModuleModule {}
