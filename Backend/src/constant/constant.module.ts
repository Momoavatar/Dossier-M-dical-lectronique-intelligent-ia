import { Module } from '@nestjs/common';
import { ConstantService } from './constant.service';
import { ConstantController } from './constant.controller';
import { DatabaseModule } from 'src/database/database.module';
import { DatabaseService } from 'src/database/database.service';

@Module({
  imports: [DatabaseModule],
  controllers: [ConstantController],
  providers: [ConstantService, DatabaseService],
})
export class ConstantModule {}
