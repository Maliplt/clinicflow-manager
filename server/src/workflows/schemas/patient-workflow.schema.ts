import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Patient } from '../../patients/schemas/patient.schema';
import { User } from '../../users/schemas/user.schema';
import { Department } from '../../departments/schemas/department.schema';
import { Workflow } from './workflow.schema';

/**
 * Hasta iş akışı durumu
 */
export enum PatientWorkflowStatus {
  Pending = 'pending',           // Beklemede
  InProgress = 'in_progress',    // Devam ediyor
  Completed = 'completed',       // Tamamlandı
  Cancelled = 'cancelled',       // İptal edildi
  OnHold = 'on_hold',            // Bekletiliyor
}

/**
 * Adım durumu
 */
export enum StepStatus {
  Pending = 'pending',
  InProgress = 'in_progress',
  Completed = 'completed',
  Skipped = 'skipped',
}

/**
 * PatientWorkflow döküman tipi
 */
export type PatientWorkflowDocument = PatientWorkflow & Document;

/**
 * Akış Adımı Durumu - Her hastanın her adımdaki durumu
 */
@Schema({ _id: true })
export class PatientWorkflowStep {
  @Prop({ required: true })
  stepOrder: number;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Department',
    required: true,
  })
  departmentId: Department;

  @Prop({ required: true })
  stepName: string;

  @Prop({
    type: String,
    enum: StepStatus,
    default: StepStatus.Pending,
  })
  status: StepStatus;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
  })
  assignedTo?: User;

  @Prop()
  assignedAt?: Date;

  @Prop()
  acceptedAt?: Date;

  @Prop()
  startedAt?: Date;

  @Prop()
  completedAt?: Date;

  @Prop({ default: 0 })
  actualDuration: number; // dakika cinsinden gerçek süre

  @Prop()
  notes?: string;
}

export const PatientWorkflowStepSchema = SchemaFactory.createForClass(PatientWorkflowStep);

/**
 * PatientWorkflow Schema
 * Bir hastanın belirli bir akıştaki ilerlemesini takip eder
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
export class PatientWorkflow {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Patient',
    required: true,
  })
  patient: Patient;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Workflow',
    required: true,
  })
  workflow: Workflow;

  @Prop({
    type: String,
    enum: PatientWorkflowStatus,
    default: PatientWorkflowStatus.Pending,
  })
  status: PatientWorkflowStatus;

  @Prop({ type: [PatientWorkflowStepSchema], default: [] })
  steps: PatientWorkflowStep[];

  @Prop({ default: 0 })
  currentStepOrder: number;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
  })
  createdBy?: User;

  @Prop()
  startedAt?: Date;

  @Prop()
  completedAt?: Date;

  @Prop({ default: 0 })
  totalDuration: number; // toplam süre (dakika)

  @Prop({ default: 0 })
  totalWaitingTime: number; // toplam bekleme süresi (dakika)

  @Prop()
  notes?: string;

  @Prop()
  priority?: number; // 1-5 arası öncelik

  // timestamps: true ile otomatik eklenir
  createdAt?: Date;
  updatedAt?: Date;
}

export const PatientWorkflowSchema = SchemaFactory.createForClass(PatientWorkflow);

// Indexler
PatientWorkflowSchema.index({ patient: 1, status: 1 });
PatientWorkflowSchema.index({ workflow: 1 });
PatientWorkflowSchema.index({ status: 1 });
PatientWorkflowSchema.index({ currentStepOrder: 1 });
PatientWorkflowSchema.index({ 'steps.departmentId': 1, 'steps.status': 1 });
PatientWorkflowSchema.index({ 'steps.assignedTo': 1 });
