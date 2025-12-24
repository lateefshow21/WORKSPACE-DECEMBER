import mongoose, { Document, Schema } from 'mongoose';
import { NOTIFICATION_TYPE } from '../config/constants';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  clinicId?: mongoose.Types.ObjectId;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  readAt?: Date;
  metadata?: Record<string, unknown>;
  channels: Array<'inApp' | 'email' | 'sms' | 'whatsapp'>;
  sentVia: Array<'inApp' | 'email' | 'sms' | 'whatsapp'>;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic' },
    type: { type: String, enum: Object.values(NOTIFICATION_TYPE), required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    readAt: Date,
    metadata: { type: Schema.Types.Mixed },
    channels: [{ type: String, enum: ['inApp', 'email', 'sms', 'whatsapp'] }],
    sentVia: [{ type: String, enum: ['inApp', 'email', 'sms', 'whatsapp'] }],
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
