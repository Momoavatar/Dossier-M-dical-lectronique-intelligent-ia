import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class CronService {
  constructor(private readonly databaseService: DatabaseService) {}
  private readonly logger = new Logger(CronService.name);

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async archiveAudit() {
    try {
      this.logger.log(`Searching for six month old audit...`);
      const today = Date.now();
      const sixMonthAgo = new Date(today);
      sixMonthAgo.setMonth(sixMonthAgo.getMonth() - 6);
      const auditsForArchive = await this.databaseService.auditLog.findMany({
        where: {
          createdAt: {
            lt: sixMonthAgo,
          },
        },
      });
      if (auditsForArchive.length == 0) {
        this.logger.log(`Any six month old audit found!`);
        return;
      } else {
        await Promise.all(
          auditsForArchive.map(async (audit) => {
            await this.databaseService.archiveAuditLog.create({
              data: { ...audit },
            });
          }),
        );
        await this.databaseService.auditLog.deleteMany({
          where: { id: { in: auditsForArchive.map((a) => a.id) } },
        });
        this.logger.log('Archiving successfull!');
      }
    } catch (error) {
      this.logger.error('Error archiving audit logs:', error);
    }
  }
}
