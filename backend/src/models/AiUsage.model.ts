import { Schema, model, Document, Types } from 'mongoose';
import { AIAction } from '../services/ai/types';

export interface IAiUsage extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  action: AIAction;
  provider: 'gemini' | 'mock';
  inputLength: number;
  createdAt: Date;
}

const aiUsageSchema = new Schema<IAiUsage>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    action: { type: String, required: true, index: true },
    provider: { type: String, enum: ['gemini', 'mock'], required: true },
    inputLength: { type: Number, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

aiUsageSchema.index({ user: 1, createdAt: -1 });

export const AiUsage = model<IAiUsage>('AiUsage', aiUsageSchema);
