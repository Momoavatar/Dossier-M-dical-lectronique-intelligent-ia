import { Module } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { StatisticsModule } from 'src/statistics/statistics.module';
import { DatabaseModule } from 'src/database/database.module';

@Module({
  imports: [StatisticsModule, DatabaseModule],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
