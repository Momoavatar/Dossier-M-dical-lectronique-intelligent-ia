import { Controller, Req, Param, UseGuards, Query } from '@nestjs/common';
import { Get } from '@nestjs/common';
import { Request } from 'express';
import { DiseaseService } from './disease.service';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Permissions } from 'src/authentication/decorators/permission.decorator';

@Controller('diseases')
@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
export class DiseaseController {
    constructor (
        private diseaseService: DiseaseService
    ){ }
   
    @Get()
    @Permissions("view_consultation_details")
    async getAllDisease(@Query('search') searchTerms, @Req() req){
        return this.diseaseService.getAllDisease(searchTerms, req.user);
    }
    @Get(':id')
    @Permissions("view_consultation_details")
    async findOneDisease(@Param('id') id: number, @Req() req) {
        return this.diseaseService.findOneDisease(+id, req.user);
    }
}
