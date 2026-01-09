import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsArray,
  IsDateString,
  IsBoolean,
  MinLength,
  MaxLength,
  Matches,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Gender, BloodType } from '../schemas/patient.schema';

/**
 * Adres bilgisi DTO'su
 */
export class AddressDto {
  @ApiPropertyOptional({
    description: 'Sokak/Cadde bilgisi',
    example: 'Atatürk Caddesi No: 123',
  })
  @IsOptional()
  @IsString()
  street?: string;

  @ApiPropertyOptional({
    description: 'Şehir',
    example: 'İstanbul',
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({
    description: 'İlçe',
    example: 'Kadıköy',
  })
  @IsOptional()
  @IsString()
  district?: string;

  @ApiPropertyOptional({
    description: 'Posta kodu',
    example: '34710',
  })
  @IsOptional()
  @IsString()
  postalCode?: string;
}

/**
 * Hasta oluşturma DTO'su
 */
export class CreatePatientDto {
  @ApiProperty({
    description: 'Hastanın adı',
    example: 'Mehmet',
  })
  @IsString()
  @MinLength(2, { message: 'Ad en az 2 karakter olmalıdır' })
  firstName: string;

  @ApiProperty({
    description: 'Hastanın soyadı',
    example: 'Kaya',
  })
  @IsString()
  @MinLength(2, { message: 'Soyad en az 2 karakter olmalıdır' })
  lastName: string;

  @ApiProperty({
    description: 'TC Kimlik Numarası (11 hane)',
    example: '12345678901',
  })
  @IsString()
  @MinLength(11, { message: 'TC Kimlik No 11 haneli olmalıdır' })
  @MaxLength(11, { message: 'TC Kimlik No 11 haneli olmalıdır' })
  @Matches(/^[0-9]+$/, { message: 'TC Kimlik No sadece rakamlardan oluşmalıdır' })
  identityNumber: string;

  @ApiProperty({
    description: 'Telefon numarası',
    example: '05551234567',
  })
  @IsString()
  @Matches(/^[0-9]{10,11}$/, {
    message: 'Geçerli bir telefon numarası giriniz',
  })
  phone: string;

  @ApiPropertyOptional({
    description: 'Email adresi',
    example: 'hasta@email.com',
  })
  @IsOptional()
  @IsEmail({}, { message: 'Geçerli bir email adresi giriniz' })
  email?: string;

  @ApiProperty({
    description: 'Cinsiyet',
    enum: Gender,
    example: Gender.Male,
  })
  @IsEnum(Gender, { message: 'Geçersiz cinsiyet değeri' })
  gender: Gender;

  @ApiProperty({
    description: 'Doğum tarihi (ISO 8601 formatında)',
    example: '1990-05-15',
  })
  @IsDateString({}, { message: 'Geçerli bir tarih formatı giriniz' })
  dateOfBirth: string;

  @ApiPropertyOptional({
    description: 'Tıbbi geçmiş notları',
    example: ['Diyabet', 'Hipertansiyon'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  medicalHistory?: string[];

  @ApiPropertyOptional({
    description: 'Ek notlar',
    example: 'Penisilin alerjisi var',
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({
    description: 'Kan grubu',
    enum: BloodType,
    example: BloodType.APositive,
  })
  @IsOptional()
  @IsEnum(BloodType, { message: 'Geçersiz kan grubu' })
  bloodType?: BloodType;

  @ApiPropertyOptional({
    description: 'Alerjiler listesi',
    example: ['Penisilin', 'Polen'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergies?: string[];

  @ApiPropertyOptional({
    description: 'Kronik hastalıklar listesi',
    example: ['Diyabet', 'Hipertansiyon'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  chronicDiseases?: string[];

  @ApiPropertyOptional({
    description: 'Adres bilgileri',
    type: AddressDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AddressDto)
  address?: AddressDto;
}

/**
 * Hasta güncelleme DTO'su
 * Tüm alanlar opsiyonel
 */
export class UpdatePatientDto {
  @ApiPropertyOptional({
    description: 'Hastanın adı',
    example: 'Mehmet',
  })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Ad en az 2 karakter olmalıdır' })
  firstName?: string;

  @ApiPropertyOptional({
    description: 'Hastanın soyadı',
    example: 'Kaya',
  })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Soyad en az 2 karakter olmalıdır' })
  lastName?: string;

  @ApiPropertyOptional({
    description: 'TC Kimlik Numarası (11 hane)',
    example: '12345678901',
  })
  @IsOptional()
  @IsString()
  @MinLength(11, { message: 'TC Kimlik No 11 haneli olmalıdır' })
  @MaxLength(11, { message: 'TC Kimlik No 11 haneli olmalıdır' })
  @Matches(/^[0-9]+$/, { message: 'TC Kimlik No sadece rakamlardan oluşmalıdır' })
  identityNumber?: string;

  @ApiPropertyOptional({
    description: 'Telefon numarası',
    example: '05551234567',
  })
  @IsOptional()
  @IsString()
  @Matches(/^[0-9]{10,11}$/, {
    message: 'Geçerli bir telefon numarası giriniz',
  })
  phone?: string;

  @ApiPropertyOptional({
    description: 'Email adresi',
    example: 'hasta@email.com',
  })
  @IsOptional()
  @IsEmail({}, { message: 'Geçerli bir email adresi giriniz' })
  email?: string;

  @ApiPropertyOptional({
    description: 'Cinsiyet',
    enum: Gender,
  })
  @IsOptional()
  @IsEnum(Gender, { message: 'Geçersiz cinsiyet değeri' })
  gender?: Gender;

  @ApiPropertyOptional({
    description: 'Doğum tarihi (ISO 8601 formatında)',
    example: '1990-05-15',
  })
  @IsOptional()
  @IsDateString({}, { message: 'Geçerli bir tarih formatı giriniz' })
  dateOfBirth?: string;

  @ApiPropertyOptional({
    description: 'Tıbbi geçmiş notları',
    example: ['Diyabet', 'Hipertansiyon'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  medicalHistory?: string[];

  @ApiPropertyOptional({
    description: 'Ek notlar',
    example: 'Penisilin alerjisi var',
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({
    description: 'Kan grubu',
    enum: BloodType,
    example: BloodType.APositive,
  })
  @IsOptional()
  @IsEnum(BloodType, { message: 'Geçersiz kan grubu' })
  bloodType?: BloodType;

  @ApiPropertyOptional({
    description: 'Alerjiler listesi',
    example: ['Penisilin', 'Polen'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergies?: string[];

  @ApiPropertyOptional({
    description: 'Kronik hastalıklar listesi',
    example: ['Diyabet', 'Hipertansiyon'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  chronicDiseases?: string[];

  @ApiPropertyOptional({
    description: 'Adres bilgileri',
    type: AddressDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AddressDto)
  address?: AddressDto;

  @ApiPropertyOptional({
    description: 'Hasta aktif mi?',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
