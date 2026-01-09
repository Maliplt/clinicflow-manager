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
  ApiQuery,
} from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto, AddTimeEntryDto, TransferTaskDto } from './dto/task.dto';
import { TaskStatus, TaskType } from './schemas/task.schema';
import { PaginationDto, MongoIdDto } from '../common/dto';
import { Roles, Role } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

@ApiTags('Tasks')
@ApiBearerAuth()
@Controller('api/tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  /**
   * Yeni görev oluşturur
   */
  @Post()
  @Roles(Role.Admin, Role.Doctor, Role.Nurse)
  @ApiOperation({ summary: 'Yeni görev oluştur' })
  @ApiResponse({ status: 201, description: 'Görev oluşturuldu' })
  create(
    @Body() createTaskDto: CreateTaskDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.tasksService.create(createTaskDto, userId);
  }

  /**
   * Tüm görevleri listeler
   */
  @Get()
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Tüm görevleri listele' })
  @ApiResponse({ status: 200, description: 'Görev listesi' })
  @ApiQuery({ name: 'status', required: false, enum: TaskStatus })
  @ApiQuery({ name: 'type', required: false, enum: TaskType })
  @ApiQuery({ name: 'department', required: false })
  @ApiQuery({ name: 'priority', required: false })
  findAll(
    @Query() paginationDto: PaginationDto,
    @Query('status') status?: TaskStatus,
    @Query('type') type?: TaskType,
    @Query('department') department?: string,
    @Query('priority') priority?: string,
  ) {
    return this.tasksService.findAll(paginationDto, { status, type, department, priority });
  }

  /**
   * Benim görevlerim
   */
  @Get('my')
  @ApiOperation({ summary: 'Benim görevlerim' })
  @ApiResponse({ status: 200, description: 'Kullanıcının görev listesi' })
  @ApiQuery({ name: 'status', required: false, enum: TaskStatus })
  @ApiQuery({ name: 'type', required: false, enum: TaskType })
  findMyTasks(
    @CurrentUser('id') userId: string,
    @Query() paginationDto: PaginationDto,
    @Query('status') status?: TaskStatus,
    @Query('type') type?: TaskType,
  ) {
    return this.tasksService.findByUser(userId, paginationDto, { status, type });
  }

  /**
   * Görev istatistikleri
   */
  @Get('stats')
  @ApiOperation({ summary: 'Görev istatistikleri' })
  @ApiQuery({ name: 'userId', required: false })
  async getStats(
    @CurrentUser('id') currentUserId: string,
    @CurrentUser('role') role: string,
    @Query('userId') userId?: string,
  ) {
    // Admin tüm istatistikleri görebilir, diğerleri sadece kendininki
    const targetUserId = role === Role.Admin && userId ? userId : 
                         role === Role.Admin ? undefined : currentUserId;
    return this.tasksService.getStats(targetUserId);
  }

  /**
   * Departman görevleri
   */
  @Get('department/:departmentId')
  @ApiOperation({ summary: 'Departman görevleri' })
  @ApiQuery({ name: 'status', required: false, enum: TaskStatus })
  @ApiQuery({ name: 'type', required: false, enum: TaskType })
  findByDepartment(
    @Param('departmentId') departmentId: string,
    @Query() paginationDto: PaginationDto,
    @Query('status') status?: TaskStatus,
    @Query('type') type?: TaskType,
  ) {
    return this.tasksService.findByDepartment(departmentId, paginationDto, { status, type });
  }

  /**
   * Hasta görevleri
   */
  @Get('patient/:patientId')
  @ApiOperation({ summary: 'Hasta ile ilişkili görevler' })
  findByPatient(@Param('patientId') patientId: string) {
    return this.tasksService.findByPatient(patientId);
  }

  /**
   * Belirli bir görevi getirir
   */
  @Get(':id')
  @ApiOperation({ summary: 'Görev detayı' })
  @ApiResponse({ status: 200, description: 'Görev bilgileri' })
  @ApiResponse({ status: 404, description: 'Görev bulunamadı' })
  findOne(@Param() params: MongoIdDto) {
    return this.tasksService.findById(params.id);
  }

  /**
   * Görev bilgilerini günceller
   */
  @Patch(':id')
  @ApiOperation({ summary: 'Görev güncelle' })
  @ApiResponse({ status: 200, description: 'Görev güncellendi' })
  @ApiResponse({ status: 404, description: 'Görev bulunamadı' })
  update(@Param() params: MongoIdDto, @Body() updateTaskDto: UpdateTaskDto) {
    return this.tasksService.update(params.id, updateTaskDto);
  }

  /**
   * Görevi başlat
   */
  @Post(':id/start')
  @ApiOperation({ summary: 'Görevi başlat' })
  @ApiResponse({ status: 200, description: 'Görev başlatıldı' })
  startTask(
    @Param() params: MongoIdDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.tasksService.startTask(params.id, userId);
  }

  /**
   * Görevi tamamla
   */
  @Post(':id/complete')
  @ApiOperation({ summary: 'Görevi tamamla' })
  @ApiResponse({ status: 200, description: 'Görev tamamlandı' })
  completeTask(
    @Param() params: MongoIdDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.tasksService.completeTask(params.id, userId);
  }

  /**
   * Görevi iptal et
   */
  @Post(':id/cancel')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Görevi iptal et' })
  @ApiResponse({ status: 200, description: 'Görev iptal edildi' })
  cancelTask(@Param() params: MongoIdDto) {
    return this.tasksService.cancelTask(params.id);
  }

  /**
   * Görevi transfer et
   */
  @Post(':id/transfer')
  @ApiOperation({ summary: 'Görevi başka departmana transfer et' })
  @ApiResponse({ status: 200, description: 'Görev transfer edildi' })
  transferTask(
    @Param() params: MongoIdDto,
    @Body() transferDto: TransferTaskDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.tasksService.transferTask(params.id, userId, transferDto);
  }

  /**
   * Zaman girişi ekle
   */
  @Post(':id/time-entry')
  @ApiOperation({ summary: 'Göreve zaman girişi ekle' })
  @ApiResponse({ status: 200, description: 'Zaman girişi eklendi' })
  addTimeEntry(
    @Param() params: MongoIdDto,
    @Body() timeEntryDto: AddTimeEntryDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.tasksService.addTimeEntry(params.id, userId, timeEntryDto);
  }

  /**
   * Zaman girişini bitir
   */
  @Post(':id/time-entry/:entryIndex/end')
  @ApiOperation({ summary: 'Zaman girişini bitir' })
  @ApiResponse({ status: 200, description: 'Zaman girişi bitirildi' })
  endTimeEntry(
    @Param('id') id: string,
    @Param('entryIndex') entryIndex: string,
    @Body('endTime') endTime?: string,
  ) {
    return this.tasksService.endTimeEntry(id, parseInt(entryIndex), endTime);
  }

  /**
   * Görevi siler
   */
  @Delete(':id')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Görev sil' })
  @ApiResponse({ status: 200, description: 'Görev silindi' })
  @ApiResponse({ status: 404, description: 'Görev bulunamadı' })
  remove(@Param() params: MongoIdDto) {
    return this.tasksService.delete(params.id);
  }
}
