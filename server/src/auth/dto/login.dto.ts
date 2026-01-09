import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

/**
 * Login DTO
 * Kullanıcı girişi için gerekli alanlar
 */
export class LoginDto {
  @ApiProperty({
    description: 'Kullanıcı email adresi',
    example: 'admin@clinic.com',
  })
  @IsEmail({}, { message: 'Geçerli bir email adresi giriniz' })
  email: string;

  @ApiProperty({
    description: 'Kullanıcı şifresi',
    example: 'Admin123!',
  })
  @IsString()
  @MinLength(6, { message: 'Şifre en az 6 karakter olmalıdır' })
  password: string;
}
