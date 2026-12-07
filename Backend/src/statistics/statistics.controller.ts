import {
  Controller,
  Get,
  UseGuards,
  Query,
} from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { DepartmentRiskQueryDto } from './dto/department-risk.dto';
import { AbsenteeismDto } from './dto/absenteism.dto';
import { AnnualVisitDto } from './dto/annualVisit.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';

@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
@Throttle({default: {limit: 30, ttl: 60000}})
@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get()
  @Permissions('view_general_metrics')
  getStats() {
    return this.statisticsService.getStats();
  }

  @Get('department-risk/consultations')
  @Permissions('view_department_metrics')
  async getConsultationsByDepartment(@Query() query: DepartmentRiskQueryDto) {
    return this.statisticsService.getConsultationsByDepartment(
      query.month,
      query.year,
    );
  }

  @Get('department-risk/consultation-rates')
  @Permissions('view_department_metrics')
  async getConsultationRates(@Query() query: DepartmentRiskQueryDto) {
    return this.statisticsService.getConsultationRatesByDepartment(
      query.month,
      query.year,
    );
  }

  @Get('department-risk/risk-levels')
  @Permissions('view_department_metrics')
  async getRiskLevels(@Query() query: DepartmentRiskQueryDto) {
    return this.statisticsService.getDepartmentRiskLevels(
      query.month,
      query.year,
    );
  }

  @Get('available-months')
  async getAvailableMonths() {
    return this.statisticsService.getAvailableMonths();
  }

  @Get('absenteeism/total-rate')
  @Permissions('view_department_metrics')
  async getTotalAbsenteeismRate(@Query() query: AbsenteeismDto) {
    return this.statisticsService.getTotalAbsenteeismRate(
      query.month,
      query.year,
    );
  }

  @Get('absenteeism/department-rate')
  @Permissions('view_department_metrics')
  async getAbsenteeismRateByDepartment(@Query() query: AbsenteeismDto) {
    return this.statisticsService.getAbsenteeismRateByDepartment(
      query.month,
      query.year,
    );
  }

  @Get('absenteeism/average-duration')
  @Permissions('view_department_metrics')
  async getAverageAbsenteeismDuration(@Query() query: AbsenteeismDto) {
    return this.statisticsService.getAverageAbsenteeismDuration(
      query.month,
      query.year,
    );
  }

  @Get('annual-visit')
  @Permissions('view_department_metrics')
  async getAnnualVisiteRate(@Query() query: AnnualVisitDto) {
    return this.statisticsService.getAnnualVisiteRate(query.year);
  }

  @Get('annual-consultation-rates')
  @Permissions('view_department_metrics')
  async getAnnualConsultationRatesByDepartment(@Query('year') year: number) {
    return this.statisticsService.getAnnualConsultationRatesByDepartment(year);
  }

  @Get('top-disease')
  @Permissions('view_general_metrics')
  async getTopDisease() {
    return this.statisticsService.getMostDiseases();
  }

  @Get('top-drug')
  @Permissions('view_general_metrics')
  async getTopDrug() {
    return this.statisticsService.getMostPrescribedDrug();
  }
}
