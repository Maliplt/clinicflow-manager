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
import { DepartmentsService } from './departments.service';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto/department.dto';
import { PaginationDto, MongoIdDto } from '../common/dto';
import { Roles, Role } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

@ApiTags('Departments')
@ApiBearerAuth()
@Controller('api/departments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  /**
   * Yeni departman oluşturur
   */
  @Post()
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Yeni departman oluştur' })
  @ApiResponse({ status: 201, description: 'Departman oluşturuldu' })
  create(@Body() createDepartmentDto: CreateDepartmentDto) {
    return this.departmentsService.create(createDepartmentDto);
  }

  /**
   * Varsayılan departmanları seed eder
   */
  @Post('seed')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Varsayılan departmanları oluştur' })
  async seed() {
    await this.departmentsService.seedDefaultDepartments();
    return { message: 'Varsayılan departmanlar oluşturuldu' };
  }

  /**
   * Tüm departmanları listeler
   */
  @Get()
  @ApiOperation({ summary: 'Tüm departmanları listele' })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'search', required: false })
  findAll(
    @Query() paginationDto: PaginationDto,
    @Query('category') category?: string,
    @Query('search') search?: string,
  ) {
    return this.departmentsService.findAll(paginationDto, category, search);
  }

  /**
   * Departman ağacını getirir
   */
  @Get('tree')
  @ApiOperation({ summary: 'Departman ağacını getir (hiyerarşik)' })
  getTree() {
    return this.departmentsService.getDepartmentTree();
  }

  /**
   * Kategoriye göre departmanları getirir
   */
  @Get('category/:category')
  @ApiOperation({ summary: 'Kategoriye göre departmanları getir' })
  findByCategory(@Param('category') category: string) {
    return this.departmentsService.findByCategory(category);
  }

  /**
   * Alt departmanları getirir
   */
  @Get(':id/children')
  @ApiOperation({ summary: 'Alt departmanları getir' })
  findChildren(@Param() params: MongoIdDto) {
    return this.departmentsService.findChildren(params.id);
  }

  /**
   * Departman detayı
   */
  @Get(':id')
  @ApiOperation({ summary: 'Departman detayı' })
  findOne(@Param() params: MongoIdDto) {
    return this.departmentsService.findById(params.id);
  }

  /**
   * Departman günceller
   */
  @Patch(':id')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Departman güncelle' })
  update(
    @Param() params: MongoIdDto,
    @Body() updateDepartmentDto: UpdateDepartmentDto,
  ) {
    return this.departmentsService.update(params.id, updateDepartmentDto);
  }

  /**
   * Departman siler
   */
  @Delete(':id')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Departman sil' })
  remove(@Param() params: MongoIdDto) {
    return this.departmentsService.remove(params.id);
  }
}
