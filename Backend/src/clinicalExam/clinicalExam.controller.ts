import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  ValidationPipe,
  UseGuards,
  Req,
  HttpStatus,
} from '@nestjs/common';
import { ClinicalExamService } from './clinicalExam.service';
import { CreateClinicalExamDto } from './dto/create-clinicalExam.dto';
import { UpdateClinicalExamDto } from './dto/update-clinicalExam.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { ThrottlerGuard } from '@nestjs/throttler';

@Controller('clinicalExam')
@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
export class ClinicalExamController {
  constructor(private readonly clinicalExamService: ClinicalExamService) {}

  @Post()
  @Permissions('create_consultation')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body(ValidationPipe) createClinicalExamDto: CreateClinicalExamDto,
    @Req() request,
  ) {
    return await this.clinicalExamService.create(
      createClinicalExamDto,
      request.user,
    );
  }

  @Get()
  @Permissions('view_consultation')
  findAll() {
    return this.clinicalExamService.findAll();
  }

  @Get(':id')
  @Permissions('view_consultation_details')
  findOne(@Param('id') id: string, @Req() request) {
    return this.clinicalExamService.findOne(+id, request.user);
  }

  @Get('/consultation/:id')
  @Permissions('view_consultation_details')
  findByConsultation(@Param('id') id: string, @Req() request) {
    return this.clinicalExamService.findByConsultation(+id, request.user);
  }

  @Patch(':id')
  @Permissions('update_consultation')
  update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateClinicalExamDto: UpdateClinicalExamDto,
    @Req() request,
  ) {
    return this.clinicalExamService.update(
      +id,
      updateClinicalExamDto,
      request.user,
    );
  }

  @Delete(':id')
  @Permissions('delete_consultation')
  remove(@Param('id') id: string, @Req() request) {
    return this.clinicalExamService.remove(+id, request.user);
  }
}
