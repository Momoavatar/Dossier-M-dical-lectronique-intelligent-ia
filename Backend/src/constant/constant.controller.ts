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
  Query,
  HttpCode,
  HttpStatus
} from '@nestjs/common';
import { ConstantService } from './constant.service';
import { CreateConstantDto } from './dto/create-constant.dto';
import { UpdateConstantDto } from './dto/update-constant.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { CreateConstantTypeDto } from './dto/create-constantType.dto';
import { UpdateConstantTypeDto } from './dto/update-constantType.dto';
import { SkipThrottle, ThrottlerGuard } from '@nestjs/throttler';

@Controller('constant')
@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
export class ConstantController {
  constructor(private readonly constantService: ConstantService) {}

  @Post()
  @Permissions('create_consultation')
  create(
    @Body(ValidationPipe) createConstantDto: CreateConstantDto,
    @Req() request,
  ) {
    return this.constantService.create(createConstantDto, request.user);
  }

  @Post('constant-type')
  @Permissions('create_consultation')
  @HttpCode(HttpStatus.CREATED)
  createConstantType(
    @Body(ValidationPipe) createConstantTypeDto: CreateConstantTypeDto,
    @Req() request,
  ) {
    return this.constantService.createConstantType(
      createConstantTypeDto,
      request.user,
    );
  }

  @SkipThrottle()
  @Get('constant-type')
  @Permissions('view_consultation')
  findAllConstantTypes(@Query('type') type: string, @Req() req) {
    return this.constantService.findAllConstantTypes(req.user, type);
  }

  @Get('consultation/:id')
  @Permissions('view_consultation')
  findAll(@Param('id') id, @Req() request) {
    return this.constantService.findAllByExamination(+id, request.user);
  }

  @SkipThrottle()
  @Get(':id')
  @Permissions('view_consultation_details')
  findOne(@Param('id') id: string, @Req() request) {
    return this.constantService.findOne(+id, request.user);
  }

  @Patch(':id')
  @Permissions('update_consultation')
  update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateConstantDto: UpdateConstantDto,
    @Req() request,
  ) {
    return this.constantService.update(+id, updateConstantDto, request.user);
  }

  @Delete(':id')
  @Permissions('delete_consultation')
  remove(@Param('id') id: string, @Req() request) {
    return this.constantService.remove(+id, request.user);
  }

  @Get('constant-type/:id')
  @Permissions('view_consultation_details')
  findOneConstantType(@Param('id') id: string) {
    return this.constantService.findOneConstantType(id);
  }

  @Patch('constant-type/:id')
  @Permissions('update_consultation')
  updateConstantType(
    @Param('id') id: string,
    @Body(ValidationPipe) updateConstantTypeDto: UpdateConstantTypeDto,
    @Req() request,
  ) {
    return this.constantService.updateConstantType(
      id,
      updateConstantTypeDto,
      request.user,
    );
  }

  @Post('constant-type/toggle-status/:id')
  @Permissions('update_consultation')
  toggleConstantTypeStatus(@Param('id') id: string, @Req() request) {
    return this.constantService.toggleConstantTypeStatus(id, request.user);
  }
}
