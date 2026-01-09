import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsMongoId } from 'class-validator';
import { NotificationType } from '../schemas/notification.schema';

/**
 * Bildirim oluşturma DTO'su
 */
export class CreateNotificationDto {
  @ApiProperty({
    description: 'Bildirim alacak kullanıcı ID',
    example: '507f1f77bcf86cd799439011',
  })
  @IsMongoId({ message: 'Geçersiz kullanıcı ID formatı' })
  userId: string;

  @ApiProperty({
    description: 'Bildirim türü',
    enum: NotificationType,
    example: NotificationType.Appointment,
  })
  @IsEnum(NotificationType, { message: 'Geçersiz bildirim türü' })
  type: NotificationType;

  @ApiProperty({
    description: 'Bildirim başlığı',
    example: 'Yeni Randevu',
  })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Bildirim mesajı',
    example: 'Yarın saat 10:00 için randevunuz var',
  })
  @IsString()
  message: string;

  @ApiPropertyOptional({
    description: 'İlgili sayfaya yönlendirme linki',
    example: '/appointments/123',
  })
  @IsOptional()
  @IsString()
  link?: string;
}
