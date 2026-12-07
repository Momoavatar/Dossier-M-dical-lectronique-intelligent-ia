import { Module } from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { StatisticsController } from './statistics.controller';
import { DatabaseModule } from 'src/database/database.module';
import { EncryptionModule } from 'src/common/encryption/encryption.module';

@Module({
  imports: [DatabaseModule, EncryptionModule],
  controllers: [StatisticsController],
  providers: [StatisticsService],
  exports: [StatisticsService]
})
export class StatisticsModule {}
