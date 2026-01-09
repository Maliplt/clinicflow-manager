import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsOptional,
  IsMongoId,
  IsEmail,
  IsNumber,
  IsDateString,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { EmployeePosition, EmploymentType, EmployeeStatus } from '../schemas/employee.schema';

class CertificationDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  issuer: string;

  @ApiProperty()
  @IsDateString()
  issueDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiryDate?: string;
}

class EducationDto {
  @ApiProperty({ example: 'Tıp Doktoru' })
  @IsString()
  degree: string;

  @ApiProperty({ example: 'İstanbul Üniversitesi' })
  @IsString()
  school: string;

  @ApiProperty({ example: 'Tıp Fakültesi' })
  @IsString()
  field: string;

  @ApiProperty({ example: 2015 })
  @IsNumber()
  graduationYear: number;
}

class EmergencyContactDto {
  @ApiProperty({ example: 'Ahmet Yılmaz' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Eş' })
  @IsString()
  relationship: string;

  @ApiProperty({ example: '0532 555 1234' })
  @IsString()
  phone: string;
}

export class CreateEmployeeDto {
  @ApiProperty({ example: 'EMP001', description: 'Çalışan numarası' })
  @IsString()
  employeeNumber: string;

  @ApiPropertyOptional({ description: 'İlişkili kullanıcı hesabı ID' })
  @IsOptional()
  @IsMongoId()
  userId?: string;

  @ApiProperty({ example: 'Mehmet' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Öz' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: '12345678901' })
  @IsString()
  identityNumber: string;

  @ApiProperty({ example: 'mehmet@hastane.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '0532 555 1234' })
  @IsString()
  phone: string;

  @ApiPropertyOptional({ example: '1985-05-15' })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiPropertyOptional({ enum: ['male', 'female', 'other'] })
  @IsOptional()
  @IsEnum(['male', 'female', 'other'])
  gender?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: 'Departman ID' })
  @IsMongoId()
  departmentId: string;

  @ApiProperty({ enum: EmployeePosition })
  @IsEnum(EmployeePosition)
  position: EmployeePosition;

  @ApiPropertyOptional({ example: 'Dr.' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ enum: EmploymentType })
  @IsOptional()
  @IsEnum(EmploymentType)
  employmentType?: EmploymentType;

  @ApiProperty({ example: '2020-01-15' })
  @IsDateString()
  hireDate: string;

  @ApiPropertyOptional({ description: 'Yönetici ID' })
  @IsOptional()
  @IsMongoId()
  managerId?: string;

  @ApiPropertyOptional({ example: 25000 })
  @IsOptional()
  @IsNumber()
  salary?: number;

  @ApiPropertyOptional({ example: ['Ortodonti', 'Endodonti'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  specializations?: string[];

  @ApiPropertyOptional({ type: [CertificationDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CertificationDto)
  certifications?: CertificationDto[];

  @ApiPropertyOptional({ type: [EducationDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EducationDto)
  education?: EducationDto[];

  @ApiPropertyOptional({ type: EmergencyContactDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => EmergencyContactDto)
  emergencyContact?: EmergencyContactDto;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateEmployeeDto extends PartialType(CreateEmployeeDto) {
  @ApiPropertyOptional({ enum: EmployeeStatus })
  @IsOptional()
  @IsEnum(EmployeeStatus)
  status?: EmployeeStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  terminationDate?: string;
}
