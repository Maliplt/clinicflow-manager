import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';

@ApiTags('Dashboard')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Dashboard istatistiklerini getir' })
  @ApiResponse({
    status: 200,
    description: 'Dashboard istatistikleri başarıyla getirildi',
    schema: {
      type: 'object',
      properties: {
        totalPatients: { type: 'number' },
        totalAppointments: { type: 'number' },
        todayAppointments: { type: 'number' },
        pendingAppointments: { type: 'number' },
        completedAppointments: { type: 'number' },
        totalTasks: { type: 'number' },
        pendingTasks: { type: 'number' },
        totalUsers: { type: 'number' },
        totalDoctors: { type: 'number' },
      },
    },
  })
  async getStats() {
    return this.dashboardService.getStats();
  }

  @Get('recent-patients')
  @ApiOperation({ summary: 'Son eklenen hastaları getir' })
  @ApiResponse({
    status: 200,
    description: 'Son hastalar başarıyla getirildi',
  })
  async getRecentPatients() {
    return this.dashboardService.getRecentPatients(5);
  }

  @Get('upcoming-appointments')
  @ApiOperation({ summary: 'Yaklaşan randevuları getir' })
  @ApiResponse({
    status: 200,
    description: 'Yaklaşan randevular başarıyla getirildi',
  })
  async getUpcomingAppointments() {
    return this.dashboardService.getUpcomingAppointments(5);
  }

  @Get('pending-tasks')
  @ApiOperation({ summary: 'Bekleyen görevleri getir' })
  @ApiResponse({
    status: 200,
    description: 'Bekleyen görevler başarıyla getirildi',
  })
  async getPendingTasks() {
    return this.dashboardService.getPendingTasks(5);
  }
}
