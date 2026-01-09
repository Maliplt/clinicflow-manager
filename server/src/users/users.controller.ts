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
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { PaginationDto, MongoIdDto } from '../common/dto';
import { Roles, Role } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('api/users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Yeni kullanıcı oluşturur
   * Sadece admin erişebilir
   */
  @Post()
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Yeni kullanıcı oluştur' })
  @ApiResponse({ status: 201, description: 'Kullanıcı oluşturuldu' })
  @ApiResponse({ status: 409, description: 'Email zaten kullanılıyor' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  /**
   * Tüm kullanıcıları listeler
   * Sadece admin erişebilir
   */
  @Get()
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Tüm kullanıcıları listele' })
  @ApiResponse({ status: 200, description: 'Kullanıcı listesi' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.usersService.findAll(paginationDto);
  }

  /**
   * Belirli bir kullanıcıyı getirir
   * Sadece admin erişebilir
   */
  @Get(':id')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Kullanıcı detayı' })
  @ApiResponse({ status: 200, description: 'Kullanıcı bilgileri' })
  @ApiResponse({ status: 404, description: 'Kullanıcı bulunamadı' })
  findOne(@Param() params: MongoIdDto) {
    return this.usersService.findById(params.id);
  }

  /**
   * Kullanıcı bilgilerini günceller
   * Sadece admin erişebilir
   */
  @Patch(':id')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Kullanıcı güncelle' })
  @ApiResponse({ status: 200, description: 'Kullanıcı güncellendi' })
  @ApiResponse({ status: 404, description: 'Kullanıcı bulunamadı' })
  update(@Param() params: MongoIdDto, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(params.id, updateUserDto);
  }

  /**
   * Kullanıcıyı siler
   * Sadece admin erişebilir
   */
  @Delete(':id')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Kullanıcı sil' })
  @ApiResponse({ status: 200, description: 'Kullanıcı silindi' })
  @ApiResponse({ status: 404, description: 'Kullanıcı bulunamadı' })
  remove(@Param() params: MongoIdDto) {
    return this.usersService.remove(params.id);
  }
}
