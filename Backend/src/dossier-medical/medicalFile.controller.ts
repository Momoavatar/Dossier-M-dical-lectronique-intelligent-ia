import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Header,
  Param,
  ValidationPipe,
  HttpStatus,
  HttpCode,
  UseGuards,
  Delete,
  Query,
} from '@nestjs/common';
import { MedicalFileService } from './medicalFile.service';
import { CreateMedicalFileDto } from './dto/create-medical-file.dto';
import { UpdateMedicalRecord } from './dto/update-medical-file.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { Req, Res } from '@nestjs/common';
import { Response } from 'express';

@Controller('medical-records')
@UseGuards(JwtGuard, PermissionsGuard)
export class MedicalFileController {
  constructor(readonly medicalFileService: MedicalFileService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions('create_medical_file')
  async create(@Body() creatMedicalFileDto: CreateMedicalFileDto) {
    return await this.medicalFileService.create(creatMedicalFileDto);
  }

  @Get()
  @Permissions('view_medical_file')
  async findAll(@Query('search') searchField: string) {
    return await this.medicalFileService.findAll(searchField);
  }

  @Get(':id')
  @Permissions('view_medical_file_details')
  async findOne(@Param('id') id: string, @Req() req) {
    return await this.medicalFileService.findOne(+id, req.user);
  }

  @Patch(':id')
  @Permissions('update_medical_file')
  update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateUserDto: UpdateMedicalRecord,
    @Req() req,
  ) {
    return this.medicalFileService.update(+id, updateUserDto, req.user);
  }

  @Delete(':id')
  @Permissions('delete_medical_file')
  delete(@Param('id') id: string) {
    return this.medicalFileService.delete(+id);
  }
}
