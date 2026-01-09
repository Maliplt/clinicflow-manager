import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Department } from '../../departments/schemas/department.schema';

/**
 * Workflow döküman tipi
 */
export type WorkflowDocument = Workflow & Document;

/**
 * Workflow Step - Akış adımı
 */
@Schema({ _id: false })
export class WorkflowStep {
  @Prop({ required: true })
  order: number;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Department',
    required: true,
  })
  departmentId: Department;

  @Prop({ required: true })
  name: string;

  @Prop()
  description?: string;

  @Prop({ default: false })
  isRequired: boolean;

  @Prop({ default: 0 })
  estimatedDuration: number; // dakika cinsinden tahmini süre
}

export const WorkflowStepSchema = SchemaFactory.createForClass(WorkflowStep);

/**
 * Workflow Schema
 * Hasta akış şablonlarını temsil eder (A -> B -> C -> D)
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
export class Workflow {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  description?: string;

  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  code: string;

  @Prop({ type: [WorkflowStepSchema], default: [] })
  steps: WorkflowStep[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isDefault: boolean;

  @Prop({ default: '#3B82F6' })
  color?: string;

  // timestamps: true ile otomatik eklenir
  createdAt?: Date;
  updatedAt?: Date;
}

export const WorkflowSchema = SchemaFactory.createForClass(Workflow);

// Indexler
WorkflowSchema.index({ code: 1 }, { unique: true });
WorkflowSchema.index({ isActive: 1 });
WorkflowSchema.index({ isDefault: 1 });
