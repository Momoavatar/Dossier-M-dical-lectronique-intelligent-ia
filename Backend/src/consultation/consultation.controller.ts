import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Res,
  Header,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import { ConsultationService } from './consultation.service';
import { CreateConsultationDto } from './dto/create-consultation.dto';
import { UpdateConsultationDto } from './dto/update-consultation.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { Response } from 'express';
import { ThrottlerGuard } from '@nestjs/throttler';

@Controller('consultation')
@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
export class ConsultationController {
  constructor(private readonly consultationService: ConsultationService) {}

  @Get()
  @Permissions('view_consultation')
  findAllConsultations() {
    return this.consultationService.findAll();
  }

  @Post()
  @Permissions('create_consultation')
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body(new ValidationPipe({ whitelist: true, transform: true }))
    createConsultationDto: CreateConsultationDto,
    @Req() req,
  ) {
    return this.consultationService.create(createConsultationDto, req.user);
  }

  @Get('/patient/:id')
  @Permissions('view_consultation')
  findAll(@Param('id') id: string) {
    return this.consultationService.findAllByPatient(+id);
  }

  @Get(':id')
  @Permissions('view_consultation_details')
  findOne(@Param('id') id: string, @Req() req) {
    return this.consultationService.findOne(+id, req.user);
  }

  @Get(':id/pdf')
  @Permissions('view_consultation_details')
  @Header('Content-Type', 'application/pdf')
  @Header('Content-Disposition', 'attachment; filename="consultation.pdf"')
  async generatePdf(@Param('id') id: string, @Req() req ,@Res() res: Response) {
    const buffer = await this.consultationService.generatePdf(+id, req.user);
    res.send(buffer);
  }

  @Get('opinion/:id/pdf')
  @Permissions('view_consultation_details')
  @Header('Content-Type', 'application/pdf')
  @Header('Content-Disposition', 'attachment; filename="certificatMedical.pdf"')
  async generateOpinionPdf(
    @Param('id') id: string,
    @Res() res: Response,
    @Req() req,
  ) {
    const buffer = await this.consultationService.generateOpinionPdf(
      +id,
      req.user,
    );
    res.send(buffer);
  }

  @Patch(':id')
  @Permissions('update_consultation')
  update(
    @Param('id') id: string,
    @Body(new ValidationPipe({ whitelist: true, transform: true }))
    updateConsultationDto: UpdateConsultationDto,
  ) {
    return this.consultationService.update(+id, updateConsultationDto);
  }

  @Delete(':id')
  @Permissions('delete_consultation')
  remove(@Param('id') id: string) {
    return this.consultationService.remove(+id);
  }
}
