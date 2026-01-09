import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Role } from '../../common/decorators/roles.decorator';

/**
 * User döküman tipi
 * Mongoose document metodlarını içerir
 */
export type UserDocument = User & Document;

/**
 * User Schema
 * Sistemdeki tüm kullanıcıları temsil eder (admin, doctor, secretary)
 */
@Schema({
  timestamps: true, // createdAt ve updatedAt otomatik eklenir
  toJSON: {
    // JSON'a çevirirken password'ü çıkar
    transform: (doc, ret: Record<string, any>) => {
      delete ret.password;
      delete ret.__v;
      return ret;
    },
  },
})
export class User {
  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  email: string;

  @Prop({ required: true })
  password: string; // Hashed password

  @Prop({
    type: String,
    enum: Role,
    default: Role.Secretary,
  })
  role: Role;

  @Prop({ required: true, trim: true })
  fullName: string;

  @Prop({
    default: function () {
      // UI Avatars API kullanarak otomatik avatar oluştur
      const name = encodeURIComponent(this.fullName || 'User');
      return `https://ui-avatars.com/api/?name=${name}&background=random`;
    },
  })
  avatar: string;

  @Prop({ trim: true })
  phone?: string;

  @Prop({ type: Types.ObjectId, ref: 'Department' })
  departmentId?: Types.ObjectId;

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  refreshToken?: string; // Hashed refresh token

  // timestamps: true ile otomatik eklenir
  createdAt?: Date;
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Role için index (sorgularda performans için)
// Not: email index'i @Prop({ unique: true }) ile otomatik oluşturulur
UserSchema.index({ role: 1 });
UserSchema.index({ isActive: 1 });
