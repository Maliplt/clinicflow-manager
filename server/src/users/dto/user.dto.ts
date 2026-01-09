import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  MinLength,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsMongoId,
} from 'class-validator';
import { Role } from '../../common/decorators/roles.decorator';

/**
 * Kullanıcı oluşturma DTO'su
 */
export class CreateUserDto {
  @ApiProperty({
    description: 'Kullanıcı email adresi',
    example: 'doctor@clinic.com',
  })
  @IsEmail({}, { message: 'Geçerli bir email adresi giriniz' })
  email: string;

  @ApiProperty({
    description: 'Kullanıcı şifresi (min 6 karakter)',
    example: 'Doctor123!',
    minLength: 6,
  })
  @IsString()
  @MinLength(6, { message: 'Şifre en az 6 karakter olmalıdır' })
  password: string;

  @ApiProperty({
    description: 'Kullanıcı tam adı',
    example: 'Dr. Ahmet Yılmaz',
  })
  @IsString()
  @MinLength(2, { message: 'İsim en az 2 karakter olmalıdır' })
  fullName: string;

  @ApiPropertyOptional({
    description: 'Kullanıcı rolü',
    enum: Role,
    default: Role.Secretary,
  })
  @IsOptional()
  @IsEnum(Role, { message: 'Geçersiz rol' })
  role?: Role;

  @ApiPropertyOptional({
    description: 'Profil fotoğrafı URL',
    example: 'https://ui-avatars.com/api/?name=Ahmet+Yilmaz',
  })
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiPropertyOptional({
    description: 'Kullanıcı telefon numarası',
    example: '+90 532 123 4567',
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({
    description: 'Kullanıcı departmanı',
    example: '507f1f77bcf86cd799439011',
  })
  @IsOptional()
  @IsMongoId({ message: 'Geçersiz departman ID formatı' })
  departmentId?: string;
}

/**
 * Kullanıcı güncelleme DTO'su
 * Tüm alanlar opsiyonel
 */
export class UpdateUserDto {
  @ApiPropertyOptional({
    description: 'Kullanıcı email adresi',
    example: 'doctor@clinic.com',
  })
  @IsOptional()
  @IsEmail({}, { message: 'Geçerli bir email adresi giriniz' })
  email?: string;

  @ApiPropertyOptional({
    description: 'Kullanıcı şifresi (min 6 karakter)',
    minLength: 6,
  })
  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'Şifre en az 6 karakter olmalıdır' })
  password?: string;

  @ApiPropertyOptional({
    description: 'Kullanıcı tam adı',
    example: 'Dr. Ahmet Yılmaz',
  })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'İsim en az 2 karakter olmalıdır' })
  fullName?: string;

  @ApiPropertyOptional({
    description: 'Kullanıcı rolü',
    enum: Role,
  })
  @IsOptional()
  @IsEnum(Role, { message: 'Geçersiz rol' })
  role?: Role;

  @ApiPropertyOptional({
    description: 'Profil fotoğrafı URL',
  })
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiPropertyOptional({
    description: 'Kullanıcı telefon numarası',
    example: '+90 532 123 4567',
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({
    description: 'Kullanıcı departmanı',
    example: '507f1f77bcf86cd799439011',
  })
  @IsOptional()
  @IsMongoId({ message: 'Geçersiz departman ID formatı' })
  departmentId?: string;

  @ApiPropertyOptional({
    description: 'Kullanıcı aktif mi?',
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
