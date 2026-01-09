import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

/**
 * Cinsiyet enum'u
 */
export enum Gender {
  Male = 'male',
  Female = 'female',
  Other = 'other',
}

/**
 * Kan grubu enum'u
 */
export enum BloodType {
  APositive = 'A+',
  ANegative = 'A-',
  BPositive = 'B+',
  BNegative = 'B-',
  ABPositive = 'AB+',
  ABNegative = 'AB-',
  OPositive = 'O+',
  ONegative = 'O-',
}

/**
 * Hasta durumu enum'u
 */
export enum PatientStatus {
  AtAirport = 'at_airport',           // Havalimanında
  InTransit = 'in_transit',           // Yolda (transfer)
  AtHospital = 'at_hospital',         // Hastanede
  InExamination = 'in_examination',   // Muayenede
  InOperation = 'in_operation',       // Operasyonda
  InRecovery = 'in_recovery',         // İyileşme sürecinde
  Discharged = 'discharged',          // Taburcu
  AtHotel = 'at_hotel',               // Otelde
  Departed = 'departed',              // Ayrıldı (ülkeden)
}

/**
 * Uçuş bilgileri
 */
@Schema({ _id: false })
export class FlightInfo {
  @Prop()
  flightNumber?: string; // Örn: TK3434

  @Prop()
  airline?: string;

  @Prop()
  departureCity?: string;

  @Prop()
  departureAirport?: string;

  @Prop()
  arrivalCity?: string;

  @Prop()
  arrivalAirport?: string;

  @Prop()
  departureTime?: Date;

  @Prop()
  arrivalTime?: Date;

  @Prop()
  terminal?: string;

  @Prop()
  gate?: string;

  @Prop()
  status?: string; // scheduled, delayed, landed, cancelled
}

export const FlightInfoSchema = SchemaFactory.createForClass(FlightInfo);

/**
 * Otel bilgileri
 */
@Schema({ _id: false })
export class HotelInfo {
  @Prop()
  name?: string;

  @Prop()
  address?: string;

  @Prop()
  phone?: string;

  @Prop()
  roomNumber?: string;

  @Prop()
  checkIn?: Date;

  @Prop()
  checkOut?: Date;
}

export const HotelInfoSchema = SchemaFactory.createForClass(HotelInfo);

/**
 * Hasta dosyası (dijital imza, belgeler vs.)
 */
@Schema({ _id: true })
export class PatientFile {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  url: string;

  @Prop()
  type?: string; // pdf, image, document, signature

  @Prop()
  category?: string; // consent, passport, medical_report, signature, other

  @Prop({ default: Date.now })
  uploadedAt: Date;

  @Prop()
  uploadedBy?: string;

  @Prop()
  description?: string;
}

export const PatientFileSchema = SchemaFactory.createForClass(PatientFile);

/**
 * Acil iletişim
 */
@Schema({ _id: false })
export class EmergencyContact {
  @Prop()
  name?: string;

  @Prop()
  phone?: string;

  @Prop()
  relationship?: string;
}

export const EmergencyContactSchema = SchemaFactory.createForClass(EmergencyContact);

/**
 * Patient döküman tipi
 */
export type PatientDocument = Patient & Document;

/**
 * Patient Schema
 * Klinik hastalarını temsil eder
 */
@Schema({
  timestamps: true,
  toJSON: {
    transform: (doc, ret: Record<string, any>) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class Patient {
  // =============================================
  // Temel Bilgiler
  // =============================================

  @Prop({ required: true, trim: true })
  firstName: string;

  @Prop({ required: true, trim: true })
  lastName: string;

  @Prop({
    required: true,
    unique: true,
    trim: true,
  })
  identityNumber: string; // TC Kimlik No veya Pasaport No

  @Prop()
  passportNumber?: string;

  @Prop()
  nationality?: string; // Uyruk

  @Prop({ required: true, trim: true })
  phone: string;

  @Prop({ lowercase: true, trim: true })
  email?: string;

  @Prop({
    type: String,
    enum: Gender,
    required: true,
  })
  gender: Gender;

  @Prop({ required: true })
  dateOfBirth: Date;

  @Prop()
  photo?: string; // Hasta fotoğrafı URL

  // =============================================
  // Adres ve İletişim
  // =============================================

  @Prop({ trim: true })
  address?: string;

  @Prop()
  city?: string;

  @Prop()
  country?: string;

  @Prop({ type: EmergencyContactSchema })
  emergencyContact?: EmergencyContact;

  // =============================================
  // Tıbbi Bilgiler
  // =============================================

  @Prop({
    type: String,
    enum: BloodType,
  })
  bloodType?: BloodType;

  @Prop({ type: [String], default: [] })
  allergies: string[];

  @Prop({ type: [String], default: [] })
  chronicDiseases: string[];

  @Prop({ type: [String], default: [] })
  medicalHistory: string[];

  @Prop()
  notes?: string;

  // =============================================
  // Poliklinik ve Departman
  // =============================================

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Department',
  })
  clinic?: string; // Poliklinik

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
  })
  assignedDoctor?: string; // Atanan doktor

  @Prop()
  appointmentDate?: Date; // Randevu tarihi

  @Prop()
  operationDate?: Date; // Operasyon tarihi (varsa)

  // =============================================
  // Uçuş ve Otel Bilgileri
  // =============================================

  @Prop({ type: FlightInfoSchema })
  arrivalFlight?: FlightInfo; // Geliş uçuşu

  @Prop({ type: FlightInfoSchema })
  departureFlight?: FlightInfo; // Dönüş uçuşu

  @Prop({ type: HotelInfoSchema })
  hotel?: HotelInfo;

  // =============================================
  // Durum ve Takip
  // =============================================

  @Prop({
    type: String,
    enum: PatientStatus,
    default: PatientStatus.AtAirport,
  })
  status: PatientStatus;

  @Prop()
  currentLocation?: string; // Mevcut konum açıklaması

  @Prop({
    type: {
      lat: Number,
      lng: Number,
    },
  })
  coordinates?: { lat: number; lng: number }; // GPS koordinatları

  // =============================================
  // Dosyalar
  // =============================================

  @Prop({ type: [PatientFileSchema], default: [] })
  files: PatientFile[];

  // =============================================
  // Sistem
  // =============================================

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  source?: string; // Hasta kaynağı (agency, direct, referral)

  @Prop()
  agencyName?: string; // Acenta adı

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
  })
  createdBy?: string;

  // Virtual field - tam ad
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  // timestamps: true ile otomatik eklenir
  createdAt?: Date;
  updatedAt?: Date;
}

export const PatientSchema = SchemaFactory.createForClass(Patient);

// Virtual field'ı aktif et
PatientSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret: Record<string, any>) => {
    ret.fullName = `${ret.firstName} ${ret.lastName}`;
    delete ret.__v;
    return ret;
  },
});

// Indexler
PatientSchema.index({ lastName: 1, firstName: 1 });
PatientSchema.index({ phone: 1 });
PatientSchema.index({ passportNumber: 1 });
PatientSchema.index({ nationality: 1 });
PatientSchema.index({ status: 1 });
PatientSchema.index({ clinic: 1 });
PatientSchema.index({ assignedDoctor: 1 });
PatientSchema.index({ 'arrivalFlight.flightNumber': 1 });
PatientSchema.index({ 'arrivalFlight.arrivalTime': 1 });
PatientSchema.index({ createdAt: -1 });
