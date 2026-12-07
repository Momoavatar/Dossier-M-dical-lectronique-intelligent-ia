import {
  Controller,
  Get,
  Req,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  ValidationPipe,
  HttpCode,
  ParseIntPipe,
  HttpStatus,
} from '@nestjs/common';
import { RolesService } from './roles.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { ThrottlerGuard } from '@nestjs/throttler';

@Controller('roles')
@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @Permissions('create_role')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body(ValidationPipe) createRoleDto: CreateRoleDto, @Req() req) {
    return await this.rolesService.create(createRoleDto, req.user);
  }

  @Get()
  @Permissions('view_role')
  async findAll() {
    return await this.rolesService.findAll();
  }

  @Get('active')
  @Permissions('view_role')
  async findEnabled() {
    return await this.rolesService.findEnabled();
  }

  // this route is needed at login if there is permission required a 403 is throw
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.rolesService.findOne(id);
  }

  @Patch(':id')
  @Permissions('update_role')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) updateRoleDto: UpdateRoleDto,
    @Req() req,
  ) {
    return await this.rolesService.update(id, updateRoleDto, req.user);
  }

  @Patch(':id/status')
  @Permissions('delete_role')
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: boolean,
    @Req() req,
  ) {
    return this.rolesService.updateRoleStatus(+id, status, req.user);
  }

  @Post(':id/permissions/assign')
  @Permissions('update_role')
  @HttpCode(200)
  async assignPermissions(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) assignPermissionsDto: AssignPermissionsDto,
    @Req() req,
  ) {
    return await this.rolesService.assignPermissions(
      id,
      assignPermissionsDto,
      req.user,
    );
  }

  @Post(':id/permissions/revoke')
  @Permissions('update_role')
  @HttpCode(200)
  async revokePermissions(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) assignPermissionsDto: AssignPermissionsDto,
    @Req() req,
  ) {
    return await this.rolesService.revokePermissions(
      id,
      assignPermissionsDto,
      req.user,
    );
  }

  @Get(':id/permissions')
  @Permissions('view_role', 'view_role_details')
  async getRolePermissions(@Param('id', ParseIntPipe) id: number) {
    return await this.rolesService.getRolePermissions(id);
  }

  @Get('permissions/all')
  @Permissions('view_role', 'view_role_details')
  async getAllPermissions() {
    return await this.rolesService.getAllPermissionsByModule();
  }
}
