import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AppointmentsService } from './appointments.service';
import {
  CreateAppointmentDto,
  UpdateAppointmentDto,
  FilterAppointmentsDto,
} from './dto/appointment.dto';
import { PaginationDto, MongoIdDto } from '../common/dto';
import { Roles, Role } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

@ApiTags('Appointments')
@ApiBearerAuth()
@Controller('api/appointments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  /**
   * Yeni randevu oluşturur
   * Secretary ve Admin erişebilir
   */
  @Post()
  @Roles(Role.Admin, Role.Secretary)
  @ApiOperation({ summary: 'Yeni randevu oluştur' })
  @ApiResponse({ status: 201, description: 'Randevu oluşturuldu' })
  @ApiResponse({ status: 400, description: 'Randevu çakışması' })
  create(@Body() createAppointmentDto: CreateAppointmentDto) {
    return this.appointmentsService.create(createAppointmentDto);
  }

  /**
   * Tüm randevuları listeler
   * Doctor, Secretary ve Admin erişebilir
   */
  @Get()
  @Roles(Role.Admin, Role.Doctor, Role.Secretary)
  @ApiOperation({ summary: 'Tüm randevuları listele' })
  @ApiResponse({ status: 200, description: 'Randevu listesi' })
  findAll(@Query() filterDto: FilterAppointmentsDto) {
    const { page, limit, ...filters } = filterDto;
    return this.appointmentsService.findAll({ page, limit }, filters);
  }

  /**
   * Bugünkü randevu istatistikleri (dashboard için)
   */
  @Get('stats/today')
  @Roles(Role.Admin, Role.Doctor, Role.Secretary)
  @ApiOperation({ summary: 'Bugünkü randevu sayısı' })
  async getTodayStats() {
    const [todayCount, statusCounts] = await Promise.all([
      this.appointmentsService.countToday(),
      this.appointmentsService.countByStatus(),
    ]);

    return {
      todayCount,
      byStatus: statusCounts,
    };
  }

  /**
   * Mevcut doktorun randevuları
   * Doktorlar sadece kendi randevularını görebilir
   */
  @Get('my')
  @Roles(Role.Doctor)
  @ApiOperation({ summary: 'Benim randevularım (Doktor)' })
  @ApiResponse({ status: 200, description: 'Doktorun randevu listesi' })
  findMyAppointments(
    @CurrentUser('id') userId: string,
    @Query() paginationDto: PaginationDto,
    @Query('date') date?: string,
  ) {
    return this.appointmentsService.findByDoctor(userId, paginationDto, date);
  }

  /**
   * Belirli bir doktorun randevuları
   */
  @Get('doctor/:id')
  @Roles(Role.Admin, Role.Secretary)
  @ApiOperation({ summary: 'Doktorun randevuları' })
  @ApiResponse({ status: 200, description: 'Doktorun randevu listesi' })
  findByDoctor(
    @Param() params: MongoIdDto,
    @Query() paginationDto: PaginationDto,
    @Query('date') date?: string,
  ) {
    return this.appointmentsService.findByDoctor(
      params.id,
      paginationDto,
      date,
    );
  }

  /**
   * Belirli bir randevuyu getirir
   */
  @Get(':id')
  @Roles(Role.Admin, Role.Doctor, Role.Secretary)
  @ApiOperation({ summary: 'Randevu detayı' })
  @ApiResponse({ status: 200, description: 'Randevu bilgileri' })
  @ApiResponse({ status: 404, description: 'Randevu bulunamadı' })
  findOne(@Param() params: MongoIdDto) {
    return this.appointmentsService.findById(params.id);
  }

  /**
   * Randevu bilgilerini günceller
   * Doctor kendi randevularını güncelleyebilir (sadece status ve notes)
   * Secretary ve Admin tüm alanları güncelleyebilir
   */
  @Patch(':id')
  @Roles(Role.Admin, Role.Doctor, Role.Secretary)
  @ApiOperation({ summary: 'Randevu güncelle' })
  @ApiResponse({ status: 200, description: 'Randevu güncellendi' })
  @ApiResponse({ status: 404, description: 'Randevu bulunamadı' })
  update(
    @Param() params: MongoIdDto,
    @Body() updateAppointmentDto: UpdateAppointmentDto,
  ) {
    return this.appointmentsService.update(params.id, updateAppointmentDto);
  }

  /**
   * Randevuyu siler
   * Sadece Admin erişebilir
   */
  @Delete(':id')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Randevu sil' })
  @ApiResponse({ status: 200, description: 'Randevu silindi' })
  @ApiResponse({ status: 404, description: 'Randevu bulunamadı' })
  remove(@Param() params: MongoIdDto) {
    return this.appointmentsService.remove(params.id);
  }
}
