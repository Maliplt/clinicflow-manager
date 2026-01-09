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
import { PatientsService } from './patients.service';
import { CreatePatientDto, UpdatePatientDto } from './dto/patient.dto';
import { PaginationDto, MongoIdDto } from '../common/dto';
import { Roles, Role } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

@ApiTags('Patients')
@ApiBearerAuth()
@Controller('api/patients')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  /**
   * Yeni hasta oluşturur
   * Secretary ve Admin erişebilir
   */
  @Post()
  @Roles(Role.Admin, Role.Secretary)
  @ApiOperation({ summary: 'Yeni hasta oluştur' })
  @ApiResponse({ status: 201, description: 'Hasta oluşturuldu' })
  @ApiResponse({ status: 409, description: 'TC Kimlik No zaten kayıtlı' })
  create(@Body() createPatientDto: CreatePatientDto) {
    return this.patientsService.create(createPatientDto);
  }

  /**
   * Tüm hastaları listeler
   * Doctor, Secretary ve Admin erişebilir
   */
  @Get()
  @Roles(Role.Admin, Role.Doctor, Role.Secretary)
  @ApiOperation({ summary: 'Tüm hastaları listele' })
  @ApiResponse({ status: 200, description: 'Hasta listesi' })
  @ApiQuery({ name: 'search', required: false, description: 'Arama terimi' })
  @ApiQuery({ name: 'status', required: false, description: 'Hasta durumu filtresi' })
  findAll(
    @Query() paginationDto: PaginationDto,
    @Query('search') search?: string,
    @Query('status') status?: string,
  ) {
    return this.patientsService.findAll(paginationDto, search, status);
  }

  /**
   * Belirli bir hastayı getirir
   */
  @Get(':id')
  @Roles(Role.Admin, Role.Doctor, Role.Secretary)
  @ApiOperation({ summary: 'Hasta detayı' })
  @ApiResponse({ status: 200, description: 'Hasta bilgileri' })
  @ApiResponse({ status: 404, description: 'Hasta bulunamadı' })
  findOne(@Param() params: MongoIdDto) {
    return this.patientsService.findById(params.id);
  }

  /**
   * Hasta bilgilerini günceller
   */
  @Patch(':id')
  @Roles(Role.Admin, Role.Secretary)
  @ApiOperation({ summary: 'Hasta güncelle' })
  @ApiResponse({ status: 200, description: 'Hasta güncellendi' })
  @ApiResponse({ status: 404, description: 'Hasta bulunamadı' })
  update(
    @Param() params: MongoIdDto,
    @Body() updatePatientDto: UpdatePatientDto,
  ) {
    return this.patientsService.update(params.id, updatePatientDto);
  }

  /**
   * Hastayı siler
   * Sadece Admin erişebilir
   */
  @Delete(':id')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Hasta sil' })
  @ApiResponse({ status: 200, description: 'Hasta silindi' })
  @ApiResponse({ status: 404, description: 'Hasta bulunamadı' })
  remove(@Param() params: MongoIdDto) {
    return this.patientsService.remove(params.id);
  }
}
