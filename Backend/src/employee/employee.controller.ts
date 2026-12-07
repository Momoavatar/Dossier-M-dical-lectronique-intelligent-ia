// src/employee/employee.controller.ts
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
  ValidationPipe,
  ParseIntPipe,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { EmployeeService } from './employee.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { ThrottlerGuard } from '@nestjs/throttler';

@Controller('employees')
@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Post()
  @Permissions('create_employees')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body(ValidationPipe) createEmployeeDto: CreateEmployeeDto,
    @Req() request,
  ) {
    return await this.employeeService.create(createEmployeeDto, request.user);
  }

  @Get()
  @Permissions('view_employees')
  @HttpCode(HttpStatus.OK)
  async findAll() {
    return await this.employeeService.findAll();
  }

  @Get(':id')
  @Permissions('view_employees_details')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id', ParseIntPipe) id: number, @Req() request) {
    return await this.employeeService.findOne(id, request.user);
  }

  @Patch(':id')
  @Permissions('update_employees')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) updateEmployeeDto: UpdateEmployeeDto,
    @Req() request,
  ) {
    return await this.employeeService.update(
      id,
      updateEmployeeDto,
      request.user,
    );
  }

  @Post('toggle-status/:id')
  @Permissions('delete_employees')
  @HttpCode(HttpStatus.OK)
  async toggleStatus(@Param('id', ParseIntPipe) id: number, @Req() request) {
    return await this.employeeService.toggleStatus(id, request.user);
  }
}
