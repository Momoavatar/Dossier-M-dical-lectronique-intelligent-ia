import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import * as cookieParser from 'cookie-parser';
import { WinstonModule } from 'nest-winston';
import { winstonConfig } from './logger/winston.config';
import { AuditLogInterceptor } from './logger/auditLog.interceptor';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: WinstonModule.createLogger(winstonConfig),
  });
  const auditLogInterceptor = app.get(AuditLogInterceptor);

  const configService = app.get(ConfigService);
  app.setGlobalPrefix('api-med/v1');
  const corsOrigins = configService
    .get('CORS_ORIGIN')
    .split(',')
    .map((url: string) => url.trim());
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Accept',
      'Origin',
      'X-Requested-With',
    ],
    exposedHeaders: ['Set-Cookie'],
  });
  // swagger configs
  const config = new DocumentBuilder()
    .setTitle('Gestion dossier medical')
    .setDescription(
      'Documentation des APIs du portail de gestion des dossiers médicaux',
    )
    .setVersion('1.0')
    .addCookieAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('/api-med/docs', app, document);

  app.use(cookieParser());
  app.useGlobalInterceptors(auditLogInterceptor);
  await app.listen(configService.get<number>('PORT') ?? 3000);
}
bootstrap();
