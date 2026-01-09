import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type ActivityLogDocument = ActivityLog & Document;

@Schema({ timestamps: true, collection: 'activity_logs' })
export class ActivityLog {
  @Prop({ required: true })
  action: string; // 'create', 'update', 'delete', 'login', 'logout', 'impersonate', etc.

  @Prop({ required: true })
  entity: string; // 'patient', 'user', 'task', 'workflow', 'appointment', etc.

  @Prop()
  entityId: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  userId: MongooseSchema.Types.ObjectId;

  @Prop()
  userFullName: string;

  @Prop()
  userEmail: string;

  @Prop()
  userRole: string;

  @Prop()
  description: string;

  @Prop({ type: Object })
  metadata: Record<string, any>; // Additional data like IP, user agent, changed fields, etc.

  @Prop({ type: Object })
  previousData: Record<string, any>; // Data before change

  @Prop({ type: Object })
  newData: Record<string, any>; // Data after change

  @Prop()
  ipAddress: string;

  @Prop()
  userAgent: string;

  @Prop({ default: false })
  isSystemAction: boolean;
}

export const ActivityLogSchema = SchemaFactory.createForClass(ActivityLog);

// Indexes for efficient querying
ActivityLogSchema.index({ createdAt: -1 });
ActivityLogSchema.index({ userId: 1, createdAt: -1 });
ActivityLogSchema.index({ entity: 1, entityId: 1 });
ActivityLogSchema.index({ action: 1 });
