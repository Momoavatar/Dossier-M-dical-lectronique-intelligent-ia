import { Controller, Get, Header, Query, Res, Req, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { CreateReportDto } from './dto/create-report.dto';
import { Response } from 'express';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Permissions } from 'src/authentication/decorators/permission.decorator';

@Controller('reports')
@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get()
  @Permissions('view_consultation_details')
  @Header('Content-Type', 'application/pdf')
  @Header('Content-Disposition', 'attachment; filename="report.pdf"')
  @Permissions('view_consultation_details')
  async generatePdf(@Res() res: Response, @Req() req ,@Query() query?: CreateReportDto) {
    const buffer = await this.reportsService.generatePdfReport(req.user, query?.month, query?.year);
    res.send(buffer)
  }
}
