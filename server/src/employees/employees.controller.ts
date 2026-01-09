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
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto, UpdateEmployeeDto } from './dto/employee.dto';
import { PaginationDto, MongoIdDto } from '../common/dto';
import { Roles, Role } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

@ApiTags('Employees')
@ApiBearerAuth()
@Controller('api/employees')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  /**
   * Yeni çalışan oluşturur
   */
  @Post()
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Yeni çalışan oluştur' })
  @ApiResponse({ status: 201, description: 'Çalışan oluşturuldu' })
  create(@Body() createEmployeeDto: CreateEmployeeDto) {
    return this.employeesService.create(createEmployeeDto);
  }

  /**
   * Tüm çalışanları listeler
   */
  @Get()
  @Roles(Role.Admin, Role.Doctor, Role.Secretary)
  @ApiOperation({ summary: 'Tüm çalışanları listele' })
  @ApiQuery({ name: 'departmentId', required: false })
  @ApiQuery({ name: 'position', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'search', required: false })
  findAll(
    @Query() paginationDto: PaginationDto,
    @Query('departmentId') departmentId?: string,
    @Query('position') position?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    return this.employeesService.findAll(paginationDto, {
      departmentId,
      position,
      status,
      search,
    });
  }

  /**
   * İstatistikleri getirir
   */
  @Get('stats')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Çalışan istatistikleri' })
  getStats() {
    return this.employeesService.getStats();
  }

  /**
   * Departman bazında çalışanları getirir
   */
  @Get('department/:departmentId')
  @ApiOperation({ summary: 'Departman çalışanlarını getir' })
  findByDepartment(@Param('departmentId') departmentId: string) {
    return this.employeesService.findByDepartment(departmentId);
  }

  /**
   * Pozisyon bazında çalışanları getirir
   */
  @Get('position/:position')
  @ApiOperation({ summary: 'Pozisyona göre çalışanları getir' })
  findByPosition(@Param('position') position: string) {
    return this.employeesService.findByPosition(position);
  }

  /**
   * Yöneticiye bağlı çalışanları getirir
   */
  @Get('manager/:managerId')
  @ApiOperation({ summary: 'Yöneticiye bağlı çalışanları getir' })
  findByManager(@Param('managerId') managerId: string) {
    return this.employeesService.findByManager(managerId);
  }

  /**
   * Çalışan numarası ile getirir
   */
  @Get('number/:employeeNumber')
  @ApiOperation({ summary: 'Çalışan numarası ile getir' })
  findByNumber(@Param('employeeNumber') employeeNumber: string) {
    return this.employeesService.findByEmployeeNumber(employeeNumber);
  }

  /**
   * Çalışan detayı
   */
  @Get(':id')
  @ApiOperation({ summary: 'Çalışan detayı' })
  findOne(@Param() params: MongoIdDto) {
    return this.employeesService.findById(params.id);
  }

  /**
   * Çalışan günceller
   */
  @Patch(':id')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Çalışan güncelle' })
  update(
    @Param() params: MongoIdDto,
    @Body() updateEmployeeDto: UpdateEmployeeDto,
  ) {
    return this.employeesService.update(params.id, updateEmployeeDto);
  }

  /**
   * Çalışan işten çıkarma
   */
  @Delete(':id')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Çalışanı işten çıkar' })
  terminate(@Param() params: MongoIdDto) {
    return this.employeesService.terminate(params.id, new Date());
  }
}
