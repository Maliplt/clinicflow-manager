import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsOptional,
  IsDateString,
  IsMongoId,
  MinLength,
  IsArray,
  IsNumber,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TaskPriority, TaskStatus, TaskType } from '../schemas/task.schema';

/**
 * Lokasyon DTO'su
 */
export class LocationDto {
  @ApiProperty({ description: 'Adres' })
  @IsString()
  address: string;

  @ApiPropertyOptional({ description: 'Enlem' })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional({ description: 'Boylam' })
  @IsOptional()
  @IsNumber()
  longitude?: number;
}

/**
 * Zaman girişi DTO'su
 */
export class TimeEntryDto {
  @ApiPropertyOptional({ description: 'Başlangıç zamanı' })
  @IsOptional()
  @IsDateString()
  startTime?: string;

  @ApiPropertyOptional({ description: 'Bitiş zamanı' })
  @IsOptional()
  @IsDateString()
  endTime?: string;

  @ApiPropertyOptional({ description: 'Not' })
  @IsOptional()
  @IsString()
  note?: string;
}

/**
 * Görev oluşturma DTO'su
 */
export class CreateTaskDto {
  @ApiProperty({
    description: 'Görev başlığı',
    example: 'Hasta transferi - Havalimanı',
  })
  @IsString()
  @MinLength(3, { message: 'Başlık en az 3 karakter olmalıdır' })
  title: string;

  @ApiPropertyOptional({
    description: 'Görev açıklaması',
    example: 'Hastayı havalimanından kliniğe transfer et',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Görev tipi',
    enum: TaskType,
    default: TaskType.General,
  })
  @IsEnum(TaskType, { message: 'Geçersiz görev tipi' })
  type: TaskType;

  @ApiProperty({
    description: 'Görevi atanacak kullanıcı ID',
    example: '507f1f77bcf86cd799439011',
  })
  @IsMongoId({ message: 'Geçersiz kullanıcı ID formatı' })
  assignedTo: string;

  @ApiPropertyOptional({
    description: 'Hasta ID listesi',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true, message: 'Geçersiz hasta ID formatı' })
  patients?: string[];

  @ApiPropertyOptional({
    description: 'Departman ID',
  })
  @IsOptional()
  @IsMongoId()
  department?: string;

  @ApiPropertyOptional({
    description: 'Hedef departman ID (transfer için)',
  })
  @IsOptional()
  @IsMongoId()
  targetDepartment?: string;

  @ApiPropertyOptional({
    description: 'Görev önceliği',
    enum: TaskPriority,
    default: TaskPriority.Medium,
  })
  @IsOptional()
  @IsEnum(TaskPriority, { message: 'Geçersiz öncelik değeri' })
  priority?: TaskPriority;

  @ApiPropertyOptional({
    description: 'Teslim tarihi',
    example: '2024-01-20',
  })
  @IsOptional()
  @IsDateString({}, { message: 'Geçerli bir tarih formatı giriniz' })
  dueDate?: string;

  @ApiPropertyOptional({
    description: 'Planlanan başlangıç',
  })
  @IsOptional()
  @IsDateString()
  scheduledStart?: string;

  @ApiPropertyOptional({
    description: 'Planlanan bitiş',
  })
  @IsOptional()
  @IsDateString()
  scheduledEnd?: string;

  @ApiPropertyOptional({
    description: 'Alış lokasyonu (transfer için)',
    type: LocationDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => LocationDto)
  pickupLocation?: LocationDto;

  @ApiPropertyOptional({
    description: 'Bırakış lokasyonu (transfer için)',
    type: LocationDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => LocationDto)
  dropoffLocation?: LocationDto;
}

/**
 * Görev güncelleme DTO'su
 */
export class UpdateTaskDto {
  @ApiPropertyOptional({
    description: 'Görev başlığı',
  })
  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'Başlık en az 3 karakter olmalıdır' })
  title?: string;

  @ApiPropertyOptional({
    description: 'Görev açıklaması',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Görev tipi',
    enum: TaskType,
  })
  @IsOptional()
  @IsEnum(TaskType)
  type?: TaskType;

  @ApiPropertyOptional({
    description: 'Görevi atanacak kullanıcı ID',
  })
  @IsOptional()
  @IsMongoId({ message: 'Geçersiz kullanıcı ID formatı' })
  assignedTo?: string;

  @ApiPropertyOptional({
    description: 'Hasta ID listesi',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  patients?: string[];

  @ApiPropertyOptional({
    description: 'Departman ID',
  })
  @IsOptional()
  @IsMongoId()
  department?: string;

  @ApiPropertyOptional({
    description: 'Hedef departman ID',
  })
  @IsOptional()
  @IsMongoId()
  targetDepartment?: string;

  @ApiPropertyOptional({
    description: 'Görev önceliği',
    enum: TaskPriority,
  })
  @IsOptional()
  @IsEnum(TaskPriority, { message: 'Geçersiz öncelik değeri' })
  priority?: TaskPriority;

  @ApiPropertyOptional({
    description: 'Görev durumu',
    enum: TaskStatus,
  })
  @IsOptional()
  @IsEnum(TaskStatus, { message: 'Geçersiz durum değeri' })
  status?: TaskStatus;

  @ApiPropertyOptional({
    description: 'Teslim tarihi',
  })
  @IsOptional()
  @IsDateString({}, { message: 'Geçerli bir tarih formatı giriniz' })
  dueDate?: string;

  @ApiPropertyOptional({
    description: 'Planlanan başlangıç',
  })
  @IsOptional()
  @IsDateString()
  scheduledStart?: string;

  @ApiPropertyOptional({
    description: 'Planlanan bitiş',
  })
  @IsOptional()
  @IsDateString()
  scheduledEnd?: string;

  @ApiPropertyOptional({
    description: 'Alış lokasyonu',
    type: LocationDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => LocationDto)
  pickupLocation?: LocationDto;

  @ApiPropertyOptional({
    description: 'Bırakış lokasyonu',
    type: LocationDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => LocationDto)
  dropoffLocation?: LocationDto;
}

/**
 * Zaman girişi ekleme DTO'su
 */
export class AddTimeEntryDto {
  @ApiPropertyOptional({ description: 'Başlangıç zamanı' })
  @IsOptional()
  @IsDateString()
  startTime?: string;

  @ApiPropertyOptional({ description: 'Bitiş zamanı' })
  @IsOptional()
  @IsDateString()
  endTime?: string;

  @ApiPropertyOptional({ description: 'Not' })
  @IsOptional()
  @IsString()
  note?: string;
}

/**
 * Görev transfer DTO'su
 */
export class TransferTaskDto {
  @ApiProperty({ description: 'Hedef departman ID' })
  @IsMongoId()
  toDepartmentId: string;

  @ApiPropertyOptional({ description: 'Transfer nedeni' })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional({ description: 'Yeni atanan kişi ID' })
  @IsOptional()
  @IsMongoId()
  newAssigneeId?: string;
}
