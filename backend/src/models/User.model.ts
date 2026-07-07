import { Schema, model, Document, Types } from 'mongoose';

export type UserRole = 'user' | 'admin';

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  isBanned: boolean;
  preferences: {
    theme: 'light' | 'dark' | 'system';
    defaultSourceLang: string;
    defaultTargetLang: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    avatar: { type: String, default: '' },
    isBanned: { type: Boolean, default: false },
    preferences: {
      theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
      defaultSourceLang: { type: String, default: 'auto' },
      defaultTargetLang: { type: String, default: 'en' },
    },
  },
  { timestamps: true },
);

userSchema.index({ email: 1 });

export const User = model<IUser>('User', userSchema);
