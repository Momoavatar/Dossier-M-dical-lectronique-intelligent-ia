import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  ValidationPipe,
  HttpStatus,
  HttpCode,
  Res,
  Header,
  Req,
} from '@nestjs/common';
import { MedicalCertificateService } from './medical-certificate.service';
import { CreateCertificateDto } from './dto/create-certificate.dto';
import { UpdateCertificateDto } from './dto/update-certificate.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { Response } from 'express';
import { ThrottlerGuard } from '@nestjs/throttler';

@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
@Controller('medical-certificate')
export class MedicalCertificateController {
  constructor(
    private readonly medicalCertificateService: MedicalCertificateService,
  ) {}

  @Post()
  @Permissions('create_consultation')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body(ValidationPipe) createCertificateDto: CreateCertificateDto,
    @Req() req,
  ) {
    return await this.medicalCertificateService.create(
      createCertificateDto,
      req.user,
    );
  }

  @Get()
  @Permissions('view_consultation')
  async findAll() {
    return await this.medicalCertificateService.findAll();
  }

  @Get(':id')
  @Permissions('view_consultation_details')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.medicalCertificateService.findOne(id);
  }

  @Permissions('view_consultation_details')
  @Get('consultation/:consultationId')
  async findByConsultation(
    @Param('consultationId', ParseIntPipe) consultationId: number,
  ) {
    return await this.medicalCertificateService.findByConsultation(
      consultationId,
    );
  }

  @Patch(':id')
  @Permissions('update_consultation')
  async update(
    @Param('id', ParseIntPipe) certificateId: number,
    @Body(ValidationPipe) updateCertificateDto: UpdateCertificateDto,
  ) {
    return await this.medicalCertificateService.update(
      certificateId,
      updateCertificateDto,
    );
  }

  @Get(':id/pdf')
  @Permissions('view_consultation_details')
  @Header('Content-Type', 'application/pdf')
  @Header('Content-Disposition', 'attachment; filename="certificatMedical.pdf"')
  async generatePdf(@Param('id') id: string, @Res() res: Response, @Req() req) {
    const buffer = await this.medicalCertificateService.generatePdf(
      +id,
      req.user,
    );
    res.send(buffer);
  }

  @Delete(':id')
  @Permissions('delete_consultation')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id', ParseIntPipe) id: number) {
    return await this.medicalCertificateService.delete(id);
  }
}
