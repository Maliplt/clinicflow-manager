import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type EmployeeDocument = Employee & Document;

/**
 * Çalışan pozisyonları
 */
export enum EmployeePosition {
  // Tıbbi Pozisyonlar
  DOCTOR = 'doctor',
  NURSE = 'nurse',
  DENTIST = 'dentist',
  SURGEON = 'surgeon',
  SPECIALIST = 'specialist',
  INTERN = 'intern',
  RESIDENT = 'resident',
  
  // İdari Pozisyonlar
  MANAGER = 'manager',
  SUPERVISOR = 'supervisor',
  COORDINATOR = 'coordinator',
  SECRETARY = 'secretary',
  RECEPTIONIST = 'receptionist',
  
  // Teknik Pozisyonlar
  IT_SPECIALIST = 'it_specialist',
  TECHNICIAN = 'technician',
  BIOMEDICAL = 'biomedical',
  
  // Destek Pozisyonlar
  CLEANING = 'cleaning',
  SECURITY = 'security',
  CAFETERIA = 'cafeteria',
  DRIVER = 'driver',
  MAINTENANCE = 'maintenance',
  
  // Diğer
  OTHER = 'other',
}

/**
 * Çalışma şekli
 */
export enum EmploymentType {
  FULL_TIME = 'full_time',
  PART_TIME = 'part_time',
  CONTRACT = 'contract',
  INTERN = 'intern',
  VOLUNTEER = 'volunteer',
}

/**
 * Çalışan durumu
 */
export enum EmployeeStatus {
  ACTIVE = 'active',
  ON_LEAVE = 'on_leave',
  SUSPENDED = 'suspended',
  TERMINATED = 'terminated',
}

@Schema({ timestamps: true })
export class Employee {
  @ApiProperty({ description: 'Çalışan numarası' })
  @Prop({ required: true, unique: true })
  employeeNumber: string;

  @ApiProperty({ description: 'İlişkili kullanıcı hesabı' })
  @Prop({ type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;

  @ApiProperty({ description: 'Ad' })
  @Prop({ required: true })
  firstName: string;

  @ApiProperty({ description: 'Soyad' })
  @Prop({ required: true })
  lastName: string;

  @ApiProperty({ description: 'TC Kimlik No' })
  @Prop({ required: true, unique: true })
  identityNumber: string;

  @ApiProperty({ description: 'E-posta' })
  @Prop({ required: true })
  email: string;

  @ApiProperty({ description: 'Telefon' })
  @Prop({ required: true })
  phone: string;

  @ApiProperty({ description: 'Doğum tarihi' })
  @Prop()
  dateOfBirth: Date;

  @ApiProperty({ description: 'Cinsiyet' })
  @Prop({ enum: ['male', 'female', 'other'] })
  gender: string;

  @ApiProperty({ description: 'Adres' })
  @Prop()
  address: string;

  @ApiProperty({ description: 'Departman' })
  @Prop({ type: Types.ObjectId, ref: 'Department', required: true })
  departmentId: Types.ObjectId;

  @ApiProperty({ description: 'Pozisyon', enum: EmployeePosition })
  @Prop({ type: String, enum: EmployeePosition, required: true })
  position: EmployeePosition;

  @ApiProperty({ description: 'Unvan' })
  @Prop()
  title: string;

  @ApiProperty({ description: 'Çalışma şekli', enum: EmploymentType })
  @Prop({ type: String, enum: EmploymentType, default: EmploymentType.FULL_TIME })
  employmentType: EmploymentType;

  @ApiProperty({ description: 'Durum', enum: EmployeeStatus })
  @Prop({ type: String, enum: EmployeeStatus, default: EmployeeStatus.ACTIVE })
  status: EmployeeStatus;

  @ApiProperty({ description: 'İşe başlama tarihi' })
  @Prop({ required: true })
  hireDate: Date;

  @ApiProperty({ description: 'İşten ayrılma tarihi' })
  @Prop()
  terminationDate: Date;

  @ApiProperty({ description: 'Yönetici' })
  @Prop({ type: Types.ObjectId, ref: 'Employee' })
  managerId: Types.ObjectId;

  @ApiProperty({ description: 'Maaş (TL)' })
  @Prop()
  salary: number;

  @ApiProperty({ description: 'Uzmanlık alanları' })
  @Prop({ type: [String], default: [] })
  specializations: string[];

  @ApiProperty({ description: 'Sertifikalar' })
  @Prop({
    type: [{
      name: String,
      issuer: String,
      issueDate: Date,
      expiryDate: Date,
    }],
    default: [],
  })
  certifications: {
    name: string;
    issuer: string;
    issueDate: Date;
    expiryDate: Date;
  }[];

  @ApiProperty({ description: 'Eğitim bilgileri' })
  @Prop({
    type: [{
      degree: String,
      school: String,
      field: String,
      graduationYear: Number,
    }],
    default: [],
  })
  education: {
    degree: string;
    school: string;
    field: string;
    graduationYear: number;
  }[];

  @ApiProperty({ description: 'Acil durum iletişim' })
  @Prop({
    type: {
      name: String,
      relationship: String,
      phone: String,
    },
  })
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };

  @ApiProperty({ description: 'Çalışma saatleri' })
  @Prop({
    type: {
      monday: { start: String, end: String },
      tuesday: { start: String, end: String },
      wednesday: { start: String, end: String },
      thursday: { start: String, end: String },
      friday: { start: String, end: String },
      saturday: { start: String, end: String },
      sunday: { start: String, end: String },
    },
  })
  workSchedule: {
    [key: string]: { start: string; end: string } | null;
  };

  @ApiProperty({ description: 'Profil fotoğrafı URL' })
  @Prop()
  avatar: string;

  @ApiProperty({ description: 'Notlar' })
  @Prop()
  notes: string;
}

export const EmployeeSchema = SchemaFactory.createForClass(Employee);

// Virtual for fullName
EmployeeSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Ensure virtuals are included in JSON
EmployeeSchema.set('toJSON', { virtuals: true });
EmployeeSchema.set('toObject', { virtuals: true });

// Indexes
EmployeeSchema.index({ firstName: 'text', lastName: 'text', employeeNumber: 'text' });
EmployeeSchema.index({ departmentId: 1, status: 1 });
EmployeeSchema.index({ position: 1 });
EmployeeSchema.index({ identityNumber: 1 }, { unique: true });
EmployeeSchema.index({ employeeNumber: 1 }, { unique: true });
