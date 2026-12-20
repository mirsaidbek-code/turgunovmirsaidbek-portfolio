import { Body, Controller, Get, Headers, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AnalyticsEventType, PublicService } from './public.service';

class RecordAnalyticsDto {
  @IsIn(['PAGE_VIEW', 'PROJECT_CLICK', 'CV_DOWNLOAD'])
  type!: AnalyticsEventType;

  @IsOptional()
  @IsString()
  targetId?: string;
}

@ApiTags('Public Portfolio')
@Controller('public')
export class PublicController {
  constructor(private readonly publicService: PublicService) {}

  @Get('portfolio')
  getPortfolio() {
    return this.publicService.getPortfolio();
  }

  @Post('analytics')
  recordAnalytics(
    @Body() dto: RecordAnalyticsDto,
    @Headers('user-agent') userAgent?: string,
  ) {
    return this.publicService.recordAnalytics(dto.type, dto.targetId, userAgent);
  }
}

@ApiTags('Admin Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/analytics')
export class AdminAnalyticsController {
  constructor(private readonly publicService: PublicService) {}

  @Get('summary')
  summary() {
    return this.publicService.getAnalyticsSummary();
  }
}
