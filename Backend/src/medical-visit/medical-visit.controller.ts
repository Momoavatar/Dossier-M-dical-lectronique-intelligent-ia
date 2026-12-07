import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  Res,
  Header,
  UseGuards,
  ValidationPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { MedicalVisitService } from './medical-visit.service';
import { CreateMedicalVisitDto } from './dto/create-medical-visit.dto';
import { UpdateMedicalVisitDto } from './dto/update-medical-visit.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { Response } from 'express';
import { ThrottlerGuard } from '@nestjs/throttler';

@Controller('medical-visit')
@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
export class MedicalVisitController {
  constructor(private readonly medicalVisitService: MedicalVisitService) {}

  @Post()
  @Permissions('create_consultation')
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body(ValidationPipe) createMedicalVisitDto: CreateMedicalVisitDto,
    @Req() request,
  ) {
    return this.medicalVisitService.create(createMedicalVisitDto, request.user);
  }

  @Get('/dossier/:id')
  @Permissions('view_consultation')
  findAllByConsultation(@Param('id') id: string, @Req() request) {
    return this.medicalVisitService.findAllByConsultation(+id, request.user);
  }

  @Get(':id')
  @Permissions('view_consultation_details')
  findOne(@Param('id') id: string, @Req() request) {
    return this.medicalVisitService.findOne(+id, request.user);
  }

  @Patch(':id')
  @Permissions('update_consultation')
  update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateMedicalVisitDto: UpdateMedicalVisitDto,
    @Req() request,
  ) {
    return this.medicalVisitService.update(
      +id,
      updateMedicalVisitDto,
      request.user,
    );
  }

  @Delete(':id')
  @Permissions('delete_consultation')
  remove(@Param('id') id: string, @Req() request) {
    return this.medicalVisitService.remove(+id, request.user);
  }

  @Get(':id/pdf')
  @Permissions('view_consultation_details')
  @Header('Content-Type', 'application/pdf')
  @Header(
    'Content-Disposition',
    'attachment; filename="fiche-visite-annuelle.pdf"',
  )
  async generateMedicalVisitPdf(
    @Param('id') id: string,
    @Res() res: Response,
    @Req() request,
  ) {
    const buffer = await this.medicalVisitService.generateMedicalVisitPdf(
      +id,
      request.user,
    );
    res.send(buffer);
  }
}
