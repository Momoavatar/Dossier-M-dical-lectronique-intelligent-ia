import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/database/database.module';
import { OrientationService } from './orientation.service';
import { OrientationController } from './orientation.controller';
import { ConsultationModule } from 'src/consultation/consultation.module';

@Module({
  imports: [DatabaseModule, ConsultationModule],
  controllers: [OrientationController],
  providers: [OrientationService],
})
export class OrientationModule {}
