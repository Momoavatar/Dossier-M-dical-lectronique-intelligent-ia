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
import { OrientationService } from './orientation.service';
import { CreateOrientationDto } from './dto/create-orientation.dto';
import { UpdateOrientationDto } from './dto/update-orientation.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { Response } from 'express';
import { ThrottlerGuard } from '@nestjs/throttler';

@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
@Controller('orientation')
export class OrientationController {
  constructor(private readonly orientationService: OrientationService) {}

  @Post()
  @Permissions('create_consultation')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body(ValidationPipe) createOrientationDto: CreateOrientationDto,
    @Req() request,
  ) {
    return await this.orientationService.create(
      createOrientationDto,
      request.user,
    );
  }

  @Get()
  @Permissions('view_consultation')
  async findAll() {
    return await this.orientationService.findAll();
  }

  @Get(':id')
  @Permissions('view_consultation_details')
  async findOne(@Param('id', ParseIntPipe) id: number, @Req() request) {
    return await this.orientationService.findOne(id, request.user);
  }

  @Permissions('view_consultation_details')
  @Get('consultation/:consultationId')
  async findByConsultation(
    @Param('consultationId', ParseIntPipe) consultationId: number,
    @Req() request,
  ) {
    return await this.orientationService.findByConsultation(
      consultationId,
      request.user,
    );
  }

  @Patch(':id')
  @Permissions('update_consultation')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) updateOrientationDto: UpdateOrientationDto,
    @Req() request,
  ) {
    return await this.orientationService.update(
      id,
      updateOrientationDto,
      request.user,
    );
  }

  @Get(':id/pdf')
  @Permissions('view_consultation_details')
  @Header('Content-Type', 'application/pdf')
  @Header('Content-Disposition', 'attachment; filename="certificatMedical.pdf"')
  async generateOrientationPdf(
    @Param('id') id: string,
    @Res() res: Response,
    @Req() request,
  ) {
    const buffer = await this.orientationService.generateOrientationPdf(
      +id,
      request.user,
    );
    res.send(buffer);
  }

  @Delete(':id')
  @Permissions('delete_consultation')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id', ParseIntPipe) id: number, @Req() request) {
    return await this.orientationService.delete(id, request.user);
  }
}
