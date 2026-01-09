import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { User } from '../../users/schemas/user.schema';
import { Patient } from '../../patients/schemas/patient.schema';
import { Department } from '../../departments/schemas/department.schema';

/**
 * Görev önceliği enum'u
 */
export enum TaskPriority {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
  Urgent = 'urgent',
}

/**
 * Görev durumu enum'u
 */
export enum TaskStatus {
  Todo = 'todo',
  InProgress = 'in_progress',
  WaitingApproval = 'waiting_approval',
  Completed = 'completed',
  Cancelled = 'cancelled',
  Transferred = 'transferred',
}

/**
 * Görev tipi enum'u
 */
export enum TaskType {
  PatientTransfer = 'patient_transfer',      // Hasta transferi
  PatientPickup = 'patient_pickup',          // Hasta karşılama
  PatientRegistration = 'patient_registration', // Hasta kaydı
  Examination = 'examination',                // Muayene
  Operation = 'operation',                    // Operasyon
  Accounting = 'accounting',                  // Muhasebe işlemi
  Documentation = 'documentation',            // Belge işlemi
  General = 'general',                        // Genel görev
  Followup = 'followup',                      // Takip
}

/**
 * Zaman kaydı - süre takibi için
 */
@Schema({ _id: true })
export class TimeEntry {
  @Prop({ required: true })
  startTime: Date;

  @Prop()
  endTime?: Date;

  @Prop({ default: 0 })
  duration: number; // dakika cinsinden

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
  })
  userId: User;

  @Prop()
  note?: string;
}

export const TimeEntrySchema = SchemaFactory.createForClass(TimeEntry);

/**
 * Transfer kaydı - departman aktarımları için
 */
@Schema({ _id: true })
export class TransferRecord {
  @Prop({ required: true })
  transferredAt: Date;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Department',
    required: true,
  })
  fromDepartment: Department;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Department',
    required: true,
  })
  toDepartment: Department;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
  })
  transferredBy: User;

  @Prop()
  reason?: string;
}

export const TransferRecordSchema = SchemaFactory.createForClass(TransferRecord);

/**
 * Task döküman tipi
 */
export type TaskDocument = Task & Document;

/**
 * Task Schema - CRM tarzı görev yönetimi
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
export class Task {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ trim: true })
  description?: string;

  @Prop({
    type: String,
    enum: TaskType,
    default: TaskType.General,
  })
  type: TaskType;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
  })
  assignedTo: User;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
  })
  createdBy?: User;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Department',
  })
  department?: Department;

  // =============================================
  // Hasta Bağlantısı
  // =============================================

  @Prop({
    type: [{ type: MongooseSchema.Types.ObjectId, ref: 'Patient' }],
    default: [],
  })
  patients: Patient[]; // Birden fazla hasta atanabilir

  // =============================================
  // Durum ve Öncelik
  // =============================================

  @Prop({
    type: String,
    enum: TaskPriority,
    default: TaskPriority.Medium,
  })
  priority: TaskPriority;

  @Prop({
    type: String,
    enum: TaskStatus,
    default: TaskStatus.Todo,
  })
  status: TaskStatus;

  @Prop()
  dueDate?: Date;

  // =============================================
  // Zaman Takibi
  // =============================================

  @Prop({ type: [TimeEntrySchema], default: [] })
  timeEntries: TimeEntry[];

  @Prop({ default: 0 })
  totalDuration: number; // Toplam süre (dakika)

  @Prop()
  startedAt?: Date;

  @Prop()
  acceptedAt?: Date; // Görev kabul edildiğinde

  @Prop()
  completedAt?: Date;

  // =============================================
  // Transfer Geçmişi
  // =============================================

  @Prop({ type: [TransferRecordSchema], default: [] })
  transferHistory: TransferRecord[];

  @Prop({ default: false })
  isTransferred: boolean;

  // =============================================
  // Konum Bilgisi (Yolcu hizmetleri için)
  // =============================================

  @Prop()
  pickupLocation?: string;

  @Prop()
  dropoffLocation?: string;

  @Prop({
    type: {
      lat: Number,
      lng: Number,
    },
  })
  pickupCoordinates?: { lat: number; lng: number };

  @Prop({
    type: {
      lat: Number,
      lng: Number,
    },
  })
  dropoffCoordinates?: { lat: number; lng: number };

  // =============================================
  // Diğer
  // =============================================

  @Prop()
  notes?: string;

  @Prop({ type: [String], default: [] })
  tags: string[];

  // timestamps: true ile otomatik eklenir
  createdAt?: Date;
  updatedAt?: Date;
}

export const TaskSchema = SchemaFactory.createForClass(Task);

// Indexler
TaskSchema.index({ assignedTo: 1, status: 1 });
TaskSchema.index({ department: 1, status: 1 });
TaskSchema.index({ patients: 1 });
TaskSchema.index({ type: 1 });
TaskSchema.index({ dueDate: 1 });
TaskSchema.index({ priority: 1 });
TaskSchema.index({ createdAt: -1 });
