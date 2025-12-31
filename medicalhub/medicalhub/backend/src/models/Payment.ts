import mongoose, { Document, Schema } from 'mongoose';
import { PAYMENT_STATUS, PAYMENT_PROVIDER } from '../config/constants';

export interface IPayment extends Document {
  _id: mongoose.Types.ObjectId;
  clinicId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  referenceId: string;          // Internal reference
  providerRef: string;          // Paystack/Flutterwave reference
  provider: string;
  amount: number;
  currency: string;
  status: string;
  purpose: 'consultation' | 'subscription' | 'pharmacyOrder';
  entityId: mongoose.Types.ObjectId;  // appointmentId / pharmacyOrderId / clinicId
  metadata?: Record<string, unknown>;
  paidAt?: Date;
  failureReason?: string;
  webhookPayload?: Record<string, unknown>;
}

const paymentSchema = new Schema<IPayment>(
  {
    clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    referenceId: { type: String, required: true, unique: true, index: true },
    providerRef: { type: String, index: true },
    provider: { type: String, enum: Object.values(PAYMENT_PROVIDER), required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'NGN' },
    status: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
    },
    purpose: { type: String, enum: ['consultation', 'subscription', 'pharmacyOrder'], required: true },
    entityId: { type: Schema.Types.ObjectId, required: true },
    metadata: Schema.Types.Mixed,
    paidAt: Date,
    failureReason: String,
    webhookPayload: { type: Schema.Types.Mixed, select: false },
  },
  { timestamps: true }
);

export const Payment = mongoose.model<IPayment>('Payment', paymentSchema);
