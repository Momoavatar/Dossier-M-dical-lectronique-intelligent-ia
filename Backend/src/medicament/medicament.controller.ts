import {
  Controller,
  Get,
  Req,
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
  Query,
} from '@nestjs/common';
import { MedicamentService } from './medicament.service';
import { CreateDrugDto } from './dto/create-medicament.dto';
import { UpdateDrugDto } from './dto/update-medicament.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { Response } from 'express';
import { ThrottlerGuard } from '@nestjs/throttler';

@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
@Controller('medicament')
export class MedicamentController {
  constructor(private readonly medicamentService: MedicamentService) {}

  @Post()
  @Permissions('create_consultation')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body(ValidationPipe) createDrugDto: CreateDrugDto, @Req() req) {
    return await this.medicamentService.create(createDrugDto, req.user);
  }

  @Get()
  @Permissions('view_consultation')
  async findAll() {
    return await this.medicamentService.findAll();
  }

  // medications endpoint
  @Get('search')
  async searchMedication(@Query('search') search){
    return this.medicamentService.searchMedication(search);
  }

  @Get('reference/:id')
  async findOneMedication(@Param('id') id) {
    return this.medicamentService.findOneMedication(+id);
  }

  @Get(':id')
  @Permissions('view_consultation_details')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.medicamentService.findOne(id);
  }

  @Permissions('view_consultation_details')
  @Get('prescription/:prescriptionId')
  async findByPrescription(
    @Param('prescriptionId', ParseIntPipe) prescriptionId: number,
  ) {
    return await this.medicamentService.findByPrescription(prescriptionId);
  }

  @Patch(':id')
  @Permissions('update_consultation')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) updateDrugDto: UpdateDrugDto,
    @Req() req
  ) {
    return await this.medicamentService.update(id, updateDrugDto, req.user);
  }

  @Delete(':id')
  @Permissions('delete_consultation')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id', ParseIntPipe) id: number, @Req() req) {
    return await this.medicamentService.delete(id, req.user);
  }
}
