import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsOptional,
  IsDateString,
  IsMongoId,
  Matches,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AppointmentStatus } from '../schemas/appointment.schema';

/**
 * Randevu oluşturma DTO'su
 */
export class CreateAppointmentDto {
  @ApiProperty({
    description: 'Doktor ID',
    example: '507f1f77bcf86cd799439011',
  })
  @IsMongoId({ message: 'Geçersiz doktor ID formatı' })
  doctorId: string;

  @ApiProperty({
    description: 'Hasta ID',
    example: '507f1f77bcf86cd799439012',
  })
  @IsMongoId({ message: 'Geçersiz hasta ID formatı' })
  patientId: string;

  @ApiProperty({
    description: 'Randevu tarihi (ISO 8601 formatında)',
    example: '2024-01-15',
  })
  @IsDateString({}, { message: 'Geçerli bir tarih formatı giriniz' })
  date: string;

  @ApiProperty({
    description: 'Randevu saati (HH:MM-HH:MM formatında)',
    example: '09:00-09:30',
  })
  @IsString()
  @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]-([01]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'Geçerli bir saat aralığı giriniz (örn: 09:00-09:30)',
  })
  timeSlot: string;

  @ApiPropertyOptional({
    description: 'Randevu notları',
    example: 'Kontrol muayenesi',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

/**
 * Randevu güncelleme DTO'su
 */
export class UpdateAppointmentDto {
  @ApiPropertyOptional({
    description: 'Doktor ID',
    example: '507f1f77bcf86cd799439011',
  })
  @IsOptional()
  @IsMongoId({ message: 'Geçersiz doktor ID formatı' })
  doctorId?: string;

  @ApiPropertyOptional({
    description: 'Hasta ID',
    example: '507f1f77bcf86cd799439012',
  })
  @IsOptional()
  @IsMongoId({ message: 'Geçersiz hasta ID formatı' })
  patientId?: string;

  @ApiPropertyOptional({
    description: 'Randevu tarihi (ISO 8601 formatında)',
    example: '2024-01-15',
  })
  @IsOptional()
  @IsDateString({}, { message: 'Geçerli bir tarih formatı giriniz' })
  date?: string;

  @ApiPropertyOptional({
    description: 'Randevu saati (HH:MM-HH:MM formatında)',
    example: '09:00-09:30',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]-([01]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'Geçerli bir saat aralığı giriniz (örn: 09:00-09:30)',
  })
  timeSlot?: string;

  @ApiPropertyOptional({
    description: 'Randevu durumu',
    enum: AppointmentStatus,
  })
  @IsOptional()
  @IsEnum(AppointmentStatus, { message: 'Geçersiz randevu durumu' })
  status?: AppointmentStatus;

  @ApiPropertyOptional({
    description: 'Randevu notları',
    example: 'Kontrol muayenesi',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

/**
 * Randevu filtreleme ve sayfalama DTO'su
 */
export class FilterAppointmentsDto {
  @ApiPropertyOptional({
    description: 'Sayfa numarası',
    default: 1,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Sayfa başına kayıt sayısı',
    default: 10,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({
    description: 'Doktor ID ile filtrele',
  })
  @IsOptional()
  @IsMongoId()
  doctorId?: string;

  @ApiPropertyOptional({
    description: 'Hasta ID ile filtrele',
  })
  @IsOptional()
  @IsMongoId()
  patientId?: string;

  @ApiPropertyOptional({
    description: 'Durum ile filtrele',
    enum: AppointmentStatus,
  })
  @IsOptional()
  @IsEnum(AppointmentStatus)
  status?: AppointmentStatus;

  @ApiPropertyOptional({
    description: 'Başlangıç tarihi',
    example: '2024-01-01',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'Bitiş tarihi',
    example: '2024-01-31',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}
