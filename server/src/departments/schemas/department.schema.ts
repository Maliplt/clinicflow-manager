import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type DepartmentDocument = Department & Document;

/**
 * Departman kategorileri
 */
export enum DepartmentCategory {
  // Tıbbi Departmanlar
  MEDICAL = 'medical',
  // Destek Hizmetleri
  SUPPORT = 'support',
  // İdari Departmanlar
  ADMINISTRATIVE = 'administrative',
  // Teknik Departmanlar
  TECHNICAL = 'technical',
}

@Schema({ timestamps: true })
export class Department {
  @ApiProperty({ description: 'Departman adı' })
  @Prop({ required: true, unique: true })
  name: string;

  @ApiProperty({ description: 'Departman kodu' })
  @Prop({ required: true, unique: true })
  code: string;

  @ApiProperty({ description: 'Departman açıklaması' })
  @Prop()
  description: string;

  @ApiProperty({ description: 'Departman kategorisi', enum: DepartmentCategory })
  @Prop({ type: String, enum: DepartmentCategory, required: true })
  category: DepartmentCategory;

  @ApiProperty({ description: 'Üst departman ID' })
  @Prop({ type: Types.ObjectId, ref: 'Department', default: null })
  parentDepartment: Types.ObjectId | null;

  @ApiProperty({ description: 'Departman yöneticisi' })
  @Prop({ type: Types.ObjectId, ref: 'Employee' })
  manager: Types.ObjectId;

  @ApiProperty({ description: 'Konum/Kat bilgisi' })
  @Prop()
  location: string;

  @ApiProperty({ description: 'Telefon numarası' })
  @Prop()
  phone: string;

  @ApiProperty({ description: 'E-posta adresi' })
  @Prop()
  email: string;

  @ApiProperty({ description: 'Çalışma saatleri' })
  @Prop({
    type: {
      start: String,
      end: String,
      days: [String],
    },
  })
  workingHours: {
    start: string;
    end: string;
    days: string[];
  };

  @ApiProperty({ description: 'Aktif mi?' })
  @Prop({ default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Renk kodu (UI için)' })
  @Prop({ default: '#3B82F6' })
  color: string;

  @ApiProperty({ description: 'İkon adı (UI için)' })
  @Prop({ default: 'building' })
  icon: string;

  @ApiProperty({ description: 'Sıralama' })
  @Prop({ default: 0 })
  order: number;
}

export const DepartmentSchema = SchemaFactory.createForClass(Department);

// Indexes
DepartmentSchema.index({ name: 'text', code: 'text' });
DepartmentSchema.index({ category: 1, isActive: 1 });
DepartmentSchema.index({ parentDepartment: 1 });
