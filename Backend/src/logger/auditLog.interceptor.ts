import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(private readonly databaseService: DatabaseService) {}
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const start = Date.now();
    const request = context.switchToHttp().getRequest();
    const browser = String(request.headers['user-agent']);
    const { method, url, user, ip } = request;
    return next.handle().pipe(
      tap(async (responseData) => {
        const duration = Date.now() - start;
        if (url === '/api-med/v1/users/audit-logs') {
          return;
        }
        await this.databaseService.auditLog.create({
          data: {
            level: 'info',
            message: `${method} ${url}`,
            context: 'AuditInterceptor',
            userId: user?.userId,
            ipAddress: ip,
            duration: duration,
            browser: browser,
          },
        });
      }),
    );
  }
}
