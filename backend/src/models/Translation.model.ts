import { Schema, model, Document, Types } from 'mongoose';

export interface ITranslation extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  detectedLang?: string;
  provider: 'google' | 'microsoft';
  isFavorite: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const translationSchema = new Schema<ITranslation>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sourceText: { type: String, required: true, maxlength: 5000 },
    translatedText: { type: String, required: true, maxlength: 5000 },
    sourceLang: { type: String, required: true },
    targetLang: { type: String, required: true },
    detectedLang: { type: String },
    provider: { type: String, enum: ['google', 'microsoft'], default: 'google' },
    isFavorite: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

translationSchema.index({ user: 1, createdAt: -1 });

export const Translation = model<ITranslation>('Translation', translationSchema);
