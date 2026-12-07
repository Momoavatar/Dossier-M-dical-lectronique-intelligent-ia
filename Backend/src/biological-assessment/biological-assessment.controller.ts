import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ValidationPipe,
  Req,
  Res,
  UseGuards,
  Header,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { BiologicalAssessmentService } from './biological-assessment.service';
import { CreateBiologicalAssessmentDto } from './dto/create-biological-assessment.dto';
import { UpdateBiologicalAssessmentDto } from './dto/update-biological-assessment.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { Response } from 'express';
import { ThrottlerGuard } from '@nestjs/throttler';
@Controller('biological-assessments')
@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
export class BiologicalAssessmentController {
  constructor(
    private readonly biologicalAssessmentService: BiologicalAssessmentService,
  ) {}

  @Post()
  @Permissions('view_consultation_details')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body(ValidationPipe)
    createBiologicalAssessmentDto: CreateBiologicalAssessmentDto,
    @Req() request,
  ) {
    return await this.biologicalAssessmentService.create(
      createBiologicalAssessmentDto,
      request.user,
    );
  }

  @Get('consultation/:id')
  @Permissions('view_consultation_details')
  findAll(@Param('id') consultationId: number, @Req() request) {
    return this.biologicalAssessmentService.findAllByconsultation(
      +consultationId,
      request.user,
    );
  }

  @Get(':id')
  @Permissions('view_consultation_details')
  findOne(@Param('id') id: string, @Req() request) {
    return this.biologicalAssessmentService.findOne(+id, request.user);
  }

  @Patch(':id')
  @Permissions('view_consultation_details')
  update(
    @Param('id') id: string,
    @Body() updateBiologicalAssessmentDto: UpdateBiologicalAssessmentDto,
    @Req() request,
  ) {
    return this.biologicalAssessmentService.update(
      +id,
      updateBiologicalAssessmentDto,
      request.user,
    );
  }

  @Delete(':id')
  @Permissions('view_consultation_details')
  remove(@Param('id') id: string, @Req() request) {
    return this.biologicalAssessmentService.remove(+id, request.user);
  }

  @Get(':id/pdf')
  @Permissions('view_medical_file_details')
  @Header('Content-Type', 'application/pdf')
  @Header('Content-Disposition', 'attachment; filename="examen.pdf"')
  async generateBilan(
    @Param('id') id: string,
    @Res() res: Response,
    @Req() req,
  ) {
    const buffer = await this.biologicalAssessmentService.generateBilan(
      +id,
      req.user,
    );
    res.send(buffer);
  }
}
