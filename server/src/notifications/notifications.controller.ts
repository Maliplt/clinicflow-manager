import {
  Controller,
  Get,
  Post,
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
import { NotificationsService } from './notifications.service';
import { PaginationDto, MongoIdDto } from '../common/dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('api/notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  /**
   * Kullanıcının bildirimlerini listeler
   */
  @Get()
  @ApiOperation({ summary: 'Bildirimlerimi listele' })
  @ApiResponse({ status: 200, description: 'Bildirim listesi' })
  @ApiQuery({
    name: 'unreadOnly',
    required: false,
    type: Boolean,
    description: 'Sadece okunmamış bildirimleri getir',
  })
  findAll(
    @CurrentUser('id') userId: string,
    @Query() paginationDto: PaginationDto,
    @Query('unreadOnly') unreadOnly?: string,
  ) {
    return this.notificationsService.findByUser(
      userId,
      paginationDto,
      unreadOnly === 'true',
    );
  }

  /**
   * Okunmamış bildirim sayısını getirir
   */
  @Get('unread-count')
  @ApiOperation({ summary: 'Okunmamış bildirim sayısı' })
  async getUnreadCount(@CurrentUser('id') userId: string) {
    const count = await this.notificationsService.getUnreadCount(userId);
    return { unreadCount: count };
  }

  /**
   * Bildirimi okundu olarak işaretler
   */
  @Patch(':id/read')
  @ApiOperation({ summary: 'Bildirimi okundu işaretle' })
  @ApiResponse({ status: 200, description: 'Bildirim okundu olarak işaretlendi' })
  @ApiResponse({ status: 404, description: 'Bildirim bulunamadı' })
  markAsRead(
    @Param() params: MongoIdDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.notificationsService.markAsRead(params.id, userId);
  }

  /**
   * Tüm bildirimleri okundu olarak işaretler
   */
  @Post('mark-all-read')
  @ApiOperation({ summary: 'Tüm bildirimleri okundu işaretle' })
  @ApiResponse({ status: 200, description: 'Tüm bildirimler okundu olarak işaretlendi' })
  markAllAsRead(@CurrentUser('id') userId: string) {
    return this.notificationsService.markAllAsRead(userId);
  }

  /**
   * Bildirimi siler
   */
  @Delete(':id')
  @ApiOperation({ summary: 'Bildirimi sil' })
  @ApiResponse({ status: 200, description: 'Bildirim silindi' })
  @ApiResponse({ status: 404, description: 'Bildirim bulunamadı' })
  remove(
    @Param() params: MongoIdDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.notificationsService.remove(params.id, userId);
  }
}
