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
  HttpStatus
} from '@nestjs/common';
import { ExamenService } from './examen.service';
import { CreateExamanDto } from './dto/create-examan.dto';
import { UpdateExamanDto } from './dto/update-examan.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { Response } from 'express';
import { ThrottlerGuard } from '@nestjs/throttler';

@Controller('exam')
@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
export class ExamenController {
  constructor(private readonly examenService: ExamenService) {}

  @Post()
  @Permissions('create_consultation')
  @HttpCode(HttpStatus.CREATED)
  create(@Body(ValidationPipe) createExamanDto: CreateExamanDto, @Req() req) {
    return this.examenService.create(createExamanDto, req.user);
  }

  @Get('/consultation/:id')
  @Permissions('view_consultation')
  findAllByConsultation(@Param('id') id: string, @Req() req) {
    return this.examenService.findAllByConsultation(+id, req.user);
  }

  @Get(':id')
  @Permissions('view_consultation_details')
  findOne(@Param('id') id: string, @Req() req) {
    return this.examenService.findOne(+id, req.user);
  }

  @Patch(':id')
  @Permissions('update_consultation')
  update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateExamanDto: UpdateExamanDto,
    @Req() req,
  ) {
    return this.examenService.update(+id, updateExamanDto, req.user);
  }

  @Delete(':id')
  @Permissions('delete_consultation')
  remove(@Param('id') id: string, @Req() req) {
    return this.examenService.remove(+id, req.user);
  }

  @Get(':id/pdf')
  @Permissions('view_consultation_details')
  @Header('Content-Type', 'application/pdf')
  @Header('Content-Disposition', 'attachment; filename="examen.pdf"')
  async generateExamenPdf(
    @Param('id') id: string,
    @Res() res: Response,
    @Req() req,
  ) {
    const buffer = await this.examenService.generateImagerieMedicalPdf(
      +id,
      req.user,
    );
    res.send(buffer);
  }
}
