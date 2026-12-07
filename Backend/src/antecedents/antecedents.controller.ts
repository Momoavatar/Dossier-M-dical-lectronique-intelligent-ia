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
} from '@nestjs/common';
import { MedicalHistoryService } from './antecedents.service';
import { CreateMedicalHistoryDto } from './dto/create-medicalfilehistory-dto';
import { UpdateMedicalHistoryDto } from './dto/update-medicalfilehistory-dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { ThrottlerGuard } from '@nestjs/throttler';

@Controller('medical-histories')
@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
export class MedicalHistoryController {
  constructor(private readonly medicalHistoryService: MedicalHistoryService) {}

  @Post()
  @Permissions('create_antecedent')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body(ValidationPipe) createMedicalHistoryDto: CreateMedicalHistoryDto,
  ) {
    return await this.medicalHistoryService.create(createMedicalHistoryDto);
  }

  @Get()
  @Permissions('view_antecedent')
  async findAll() {
    return await this.medicalHistoryService.findAll();
  }

  @Get(':id')
  @Permissions('view_antecedent_details')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.medicalHistoryService.findOne(id);
  }

  @Permissions('view_antecedent_details')
  @Get('medical-file/:medicalFileId')
  async findByMedicalFile(
    @Param('medicalFileId', ParseIntPipe) medicalFileId: number,
  ) {
    return await this.medicalHistoryService.findByMedicalFile(medicalFileId);
  }

  @Patch(':id')
  @Permissions('update_antecedent')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) updateMedicalHistoryDto: UpdateMedicalHistoryDto,
  ) {
    return await this.medicalHistoryService.update(id, updateMedicalHistoryDto);
  }

  @Delete(':id')
  @Permissions('delete_antecedent')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id', ParseIntPipe) id: number) {
    return await this.medicalHistoryService.delete(id);
  }
}
