import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsMongoId,
  IsEmail,
  IsNumber,
  ValidateNested,
  IsArray,
} from 'class-validator';
import { Type } from 'class-transformer';
import { DepartmentCategory } from '../schemas/department.schema';

class WorkingHoursDto {
  @ApiProperty({ example: '08:00' })
  @IsString()
  start: string;

  @ApiProperty({ example: '17:00' })
  @IsString()
  end: string;

  @ApiProperty({ example: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'] })
  @IsArray()
  @IsString({ each: true })
  days: string[];
}

export class CreateDepartmentDto {
  @ApiProperty({ example: 'Diş Polikliniği', description: 'Departman adı' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'DIS-POL', description: 'Departman kodu' })
  @IsString()
  code: string;

  @ApiPropertyOptional({ example: 'Diş sağlığı hizmetleri', description: 'Açıklama' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: DepartmentCategory, example: DepartmentCategory.MEDICAL })
  @IsEnum(DepartmentCategory)
  category: DepartmentCategory;

  @ApiPropertyOptional({ description: 'Üst departman ID' })
  @IsOptional()
  @IsMongoId()
  parentDepartment?: string;

  @ApiPropertyOptional({ description: 'Departman yöneticisi ID' })
  @IsOptional()
  @IsMongoId()
  manager?: string;

  @ApiPropertyOptional({ example: 'A Blok 2. Kat' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({ example: '0212 555 1234' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'dis@hastane.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ type: WorkingHoursDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => WorkingHoursDto)
  workingHours?: WorkingHoursDto;

  @ApiPropertyOptional({ example: '#3B82F6' })
  @IsOptional()
  @IsString()
  color?: string;

  @ApiPropertyOptional({ example: 'tooth' })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsNumber()
  order?: number;
}

export class UpdateDepartmentDto extends PartialType(CreateDepartmentDto) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
