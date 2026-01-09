import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsEnum, IsOptional } from 'class-validator';
import { Role } from '../../common/decorators/roles.decorator';

/**
 * Register DTO
 * Yeni kullanıcı kaydı için gerekli alanlar
 */
export class RegisterDto {
  @ApiProperty({
    description: 'Kullanıcı email adresi',
    example: 'newuser@clinic.com',
  })
  @IsEmail({}, { message: 'Geçerli bir email adresi giriniz' })
  email: string;

  @ApiProperty({
    description: 'Kullanıcı şifresi (min 6 karakter)',
    example: 'Password123!',
    minLength: 6,
  })
  @IsString()
  @MinLength(6, { message: 'Şifre en az 6 karakter olmalıdır' })
  password: string;

  @ApiProperty({
    description: 'Kullanıcı tam adı',
    example: 'Ayşe Demir',
  })
  @IsString()
  @MinLength(2, { message: 'İsim en az 2 karakter olmalıdır' })
  fullName: string;

  @ApiPropertyOptional({
    description: 'Kullanıcı rolü (varsayılan: secretary)',
    enum: Role,
    default: Role.Secretary,
  })
  @IsOptional()
  @IsEnum(Role, { message: 'Geçersiz rol' })
  role?: Role;
}
