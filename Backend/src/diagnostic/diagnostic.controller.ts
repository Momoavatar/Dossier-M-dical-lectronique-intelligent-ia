import {
  Controller,
  Get,
  Req,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ValidationPipe,
  UseGuards,
  HttpCode,
  HttpStatus
} from '@nestjs/common';
import { DiagnosticService } from './diagnostic.service';
import { CreateDiagnosticDto } from './dto/create-diagnostic.dto';
import { UpdateDiagnosticDto } from './dto/update-diagnostic.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { ThrottlerGuard } from '@nestjs/throttler';

@Controller('diagnostic')
@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
export class DiagnosticController {
  constructor(private readonly diagnosticService: DiagnosticService) {}

  @Post()
  @Permissions('create_consultation')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body(ValidationPipe) createDiagnosticDto: CreateDiagnosticDto,
    @Req() request,
  ) {
    return await this.diagnosticService.create(
      createDiagnosticDto,
      request.user,
    );
  }

  @Get()
  @Permissions('view_consultation')
  findAll() {
    return this.diagnosticService.findAll();
  }

  @Get(':id')
  @Permissions('view_consultation_details')
  findOne(@Param('id') id: string, @Req() request) {
    return this.diagnosticService.findOne(+id, request.user);
  }

  @Get('/consultation/:id')
  @Permissions('view_consultation_details')
  findDiagnosticByConsultation(@Param('id') id: string, @Req() request) {
    return this.diagnosticService.findDiagnosticByConsultation(
      +id,
      request.user,
    );
  }

  @Patch(':id')
  @Permissions('update_consultation')
  update(
    @Param('id') id: string,
    @Body() updateDiagnosticDto: UpdateDiagnosticDto,
    @Req() request,
  ) {
    return this.diagnosticService.update(
      +id,
      updateDiagnosticDto,
      request.user,
    );
  }

  @Delete(':id')
  @Permissions('delete_consultation')
  remove(@Param('id') id: string, @Req() request) {
    return this.diagnosticService.remove(+id, request.user);
  }
}
