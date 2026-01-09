import { IsString, IsOptional, IsArray, IsBoolean, ValidateNested, IsNumber, Min, IsMongoId } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';

// =============================================
// Workflow Step DTO
// =============================================

export class WorkflowStepDto {
  @ApiProperty({ description: 'Adım sırası', example: 1 })
  @IsNumber()
  @Min(1)
  order: number;

  @ApiProperty({ description: 'Departman ID' })
  @IsMongoId()
  departmentId: string;

  @ApiProperty({ description: 'Adım adı', example: 'Hasta Karşılama' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: 'Adım açıklaması' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Zorunlu adım mı', default: false })
  @IsOptional()
  @IsBoolean()
  isRequired?: boolean;

  @ApiPropertyOptional({ description: 'Tahmini süre (dakika)', example: 30 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  estimatedDuration?: number;
}

// =============================================
// Create Workflow DTO
// =============================================

export class CreateWorkflowDto {
  @ApiProperty({ description: 'Workflow adı', example: 'Standart Hasta Akışı' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: 'Workflow açıklaması' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Workflow kodu', example: 'STD-FLOW' })
  @IsString()
  code: string;

  @ApiPropertyOptional({ description: 'Workflow adımları', type: [WorkflowStepDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkflowStepDto)
  steps?: WorkflowStepDto[];

  @ApiPropertyOptional({ description: 'Aktif mi', default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Varsayılan mı', default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiPropertyOptional({ description: 'Renk', example: '#3B82F6' })
  @IsOptional()
  @IsString()
  color?: string;
}

export class UpdateWorkflowDto extends PartialType(CreateWorkflowDto) {}

// =============================================
// Patient Workflow DTOs
// =============================================

export class CreatePatientWorkflowDto {
  @ApiProperty({ description: 'Hasta ID' })
  @IsMongoId()
  patientId: string;

  @ApiProperty({ description: 'Workflow ID' })
  @IsMongoId()
  workflowId: string;

  @ApiPropertyOptional({ description: 'Öncelik (1-5)', example: 3 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  priority?: number;

  @ApiPropertyOptional({ description: 'Notlar' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateStepStatusDto {
  @ApiProperty({ description: 'Adım sırası' })
  @IsNumber()
  stepOrder: number;

  @ApiProperty({ description: 'Yeni durum', enum: ['pending', 'in_progress', 'completed', 'skipped'] })
  @IsString()
  status: string;

  @ApiPropertyOptional({ description: 'Notlar' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class AssignStepDto {
  @ApiProperty({ description: 'Adım sırası' })
  @IsNumber()
  stepOrder: number;

  @ApiProperty({ description: 'Atanacak kullanıcı ID' })
  @IsMongoId()
  userId: string;
}

export class TransferToNextStepDto {
  @ApiPropertyOptional({ description: 'Notlar' })
  @IsOptional()
  @IsString()
  notes?: string;
}
