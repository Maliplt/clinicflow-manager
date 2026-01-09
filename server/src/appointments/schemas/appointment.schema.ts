import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { User } from '../../users/schemas/user.schema';
import { Patient } from '../../patients/schemas/patient.schema';

/**
 * Randevu durumu enum'u
 */
export enum AppointmentStatus {
  Pending = 'pending',
  Confirmed = 'confirmed',
  Completed = 'completed',
  Cancelled = 'cancelled',
}

/**
 * Appointment döküman tipi
 */
export type AppointmentDocument = Appointment & Document;

/**
 * Appointment Schema
 * Randevuları temsil eder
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
export class Appointment {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
  })
  doctorId: User;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Patient',
    required: true,
  })
  patientId: Patient;

  @Prop({ required: true })
  date: Date;

  @Prop({
    required: true,
    // Format: "09:00-09:30", "14:30-15:00" vb.
  })
  timeSlot: string;

  @Prop({
    type: String,
    enum: AppointmentStatus,
    default: AppointmentStatus.Pending,
  })
  status: AppointmentStatus;

  @Prop()
  notes?: string;

  // timestamps: true ile otomatik eklenir
  createdAt?: Date;
  updatedAt?: Date;
}

export const AppointmentSchema = SchemaFactory.createForClass(Appointment);

// Indexler
AppointmentSchema.index({ doctorId: 1, date: 1 });
AppointmentSchema.index({ patientId: 1 });
AppointmentSchema.index({ date: 1, status: 1 });
AppointmentSchema.index({ status: 1 });
