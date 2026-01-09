import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ActivityLogsService } from './activity-logs.service';
import type { ActivityLogQueryDto } from './activity-logs.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles, Role } from '../../common/decorators/roles.decorator';

@Controller('activity-logs')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ActivityLogsController {
  constructor(private readonly activityLogsService: ActivityLogsService) {}

  @Get()
  @Roles(Role.Admin)
  async findAll(@Query() query: ActivityLogQueryDto) {
    return this.activityLogsService.findAll(query);
  }

  @Get('stats')
  @Roles(Role.Admin)
  async getStats() {
    return this.activityLogsService.getStats();
  }

  @Get('entity')
  @Roles(Role.Admin)
  async findByEntity(
    @Query('entity') entity: string,
    @Query('entityId') entityId: string,
  ) {
    return this.activityLogsService.findByEntity(entity, entityId);
  }

  @Get('user')
  @Roles(Role.Admin)
  async findByUser(
    @Query('userId') userId: string,
    @Query('limit') limit?: number,
  ) {
    return this.activityLogsService.findByUser(userId, limit);
  }
}
