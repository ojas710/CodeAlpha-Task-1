import { Schema, model, Document, Types } from 'mongoose';

export type AdminAction =
  | 'ban_user'
  | 'unban_user'
  | 'delete_user'
  | 'change_user_role'
  | 'delete_translation'
  | 'export_report';

export interface IAdminLog extends Document {
  _id: Types.ObjectId;
  admin: Types.ObjectId;
  action: AdminAction;
  targetUser?: Types.ObjectId;
  meta?: Record<string, unknown>;
  createdAt: Date;
}

const adminLogSchema = new Schema<IAdminLog>(
  {
    admin: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    action: { type: String, required: true },
    targetUser: { type: Schema.Types.ObjectId, ref: 'User' },
    meta: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

adminLogSchema.index({ createdAt: -1 });

export const AdminLog = model<IAdminLog>('AdminLog', adminLogSchema);
