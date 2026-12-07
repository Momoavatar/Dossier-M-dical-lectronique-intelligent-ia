import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
  ValidationPipe,
  HttpStatus,
  HttpCode,
  Res,
  Header,
  Req,
} from '@nestjs/common';
import { OrdonnanceService } from './ordonnance.service';
import { CreateFullOrdonnanceDto } from './dto/create-fullordonnance.dto';
import { UpdateFullOrdonnanceDto } from './dto/update-fullordonnance.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { Response } from 'express';
import { ThrottlerGuard } from '@nestjs/throttler';
import { UpdateOrdonnanceDto } from './dto/update-ordonnance.dto';

@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
@Controller('ordonnance')
export class OrdonnanceController {
  constructor(private readonly ordonnanceService: OrdonnanceService) {}

  @Post('full')
  @Permissions('create_consultation')
  @HttpCode(HttpStatus.CREATED)
  async createFullOrdonnance(
    @Body(ValidationPipe) dto: CreateFullOrdonnanceDto,
    @Req() request,
  ) {
    return await this.ordonnanceService.createFullOrdonnance(dto, request.user);
  }

  @Get()
  @Permissions('view_consultation')
  async findAll() {
    return await this.ordonnanceService.findAll();
  }

  @Get(':id')
  @Permissions('view_consultation_details')
  async findOne(@Param('id', ParseIntPipe) id: number, @Req() request) {
    return await this.ordonnanceService.findOne(id, request.user);
  }

  @Permissions('view_consultation_details')
  @Get('consultation/:consultationId')
  async findByConsultation(
    @Param('consultationId', ParseIntPipe) consultationId: number,
    @Req() request,
  ) {
    return await this.ordonnanceService.findByConsultation(
      consultationId,
      request.user,
    );
  }

  @Patch(':id')
  @Permissions('update_consultation')
  async updatePresciption(@Param('id', ParseIntPipe) id, @Body(ValidationPipe) updateOrdonnace: UpdateOrdonnanceDto){
    return this.ordonnanceService.updatePresciption(id, updateOrdonnace);
  }

  @Patch('full/:id')
  @Permissions('update_consultation')
  async updateFullOrdonnance(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) updateFullOrdonnanceDto: UpdateFullOrdonnanceDto,
    @Req() request,
  ) {
    return await this.ordonnanceService.updateFullOrdonnance(
      id,
      updateFullOrdonnanceDto,
      request.user,
    );
  }

  @Delete(':id')
  @Permissions('delete_consultation')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id', ParseIntPipe) id: number, @Req() request) {
    return await this.ordonnanceService.delete(id, request.user);
  }

  @Get(':id/pdf')
  @Permissions('view_consultation_details')
  @Header('Content-Type', 'application/pdf')
  @Header('Content-Disposition', 'attachment; filename="ordonnance.pdf"')
  async generateOrdonnancePdf(
    @Param('id') id: string,
    @Res() res: Response,
    @Req() request,
  ) {
    const buffer = await this.ordonnanceService.generateOrdonnancePdf(
      +id,
      request.user,
    );
    res.send(buffer);
  }
}
