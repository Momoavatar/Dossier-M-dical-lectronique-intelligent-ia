import {
  Controller,
  Get,
  Req,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  ValidationPipe,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { ThrottlerGuard } from '@nestjs/throttler';

@Controller('users')
@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions('create_user')
  async create(
    @Body(ValidationPipe) createUserDto: CreateUserDto,
    @Req() request,
  ) {
    return await this.usersService.create(createUserDto, request.user);
  }

  @Get()
  @Permissions('view_user')
  async findAll() {
    return await this.usersService.findAll();
  }

  @Get('session-info')
  @Permissions('view_user_details')
  getSessionInfo(@Req() req) {
    return this.usersService.getSessionInfo(req.user);
  }

  @Get('audit-logs')
  @Permissions('view_user_details')
  getAuditLogs(@Req() req) {
    return this.usersService.getAuditLogs(req.user);
  }

  @Get(':id')
  @Permissions('view_user_details')
  async findOne(@Param('id') id: string, @Req() request) {
    return await this.usersService.findOne(+id, request.user);
  }

  @Patch(':id')
  @Permissions('update_user')
  update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateUserDto: UpdateUserDto,
    @Req() request,
  ) {
    return this.usersService.update(+id, updateUserDto, request.user);
  }

  @Post('toggle-status/:id')
  @Permissions('delete_user')
  toggleStatus(@Param('id') id: string, @Req() request) {
    return this.usersService.toggleStatus(+id, request.user);
  }
}
