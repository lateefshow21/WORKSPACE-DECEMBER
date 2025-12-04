import mongoose, { Document, Schema } from 'mongoose';
import { PHARMACY_ORDER_STATUS } from '../config/constants';

export interface IPharmacyOrder extends Document {
  _id: mongoose.Types.ObjectId;
  prescriptionId: mongoose.Types.ObjectId;
  clinicId: mongoose.Types.ObjectId;
  patientId: mongoose.Types.ObjectId;
  pharmacistId?: mongoose.Types.ObjectId;
  status: string;
  deliveryMethod: 'pickup' | 'delivery';
  deliveryAddress?: {
    street: string;
    city: string;
    state: string;
    postalCode?: string;
  };
  riderId?: mongoose.Types.ObjectId;
  trackingCode: string;
  estimatedDeliveryAt?: Date;
  deliveredAt?: Date;
  totalAmount: number;
  currency: string;
  paymentId?: mongoose.Types.ObjectId;
  notes?: string;
}

const pharmacyOrderSchema = new Schema<IPharmacyOrder>(
  {
    prescriptionId: { type: Schema.Types.ObjectId, ref: 'Prescription', required: true, index: true },
    clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic', required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    pharmacistId: { type: Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: Object.values(PHARMACY_ORDER_STATUS),
      default: PHARMACY_ORDER_STATUS.QUEUED,
      index: true,
    },
    deliveryMethod: { type: String, enum: ['pickup', 'delivery'], required: true },
    deliveryAddress: {
      street: String,
      city: String,
      state: String,
      postalCode: String,
    },
    riderId: { type: Schema.Types.ObjectId, ref: 'User' },
    trackingCode: { type: String, unique: true, index: true },
    estimatedDeliveryAt: Date,
    deliveredAt: Date,
    totalAmount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'NGN' },
    paymentId: { type: Schema.Types.ObjectId, ref: 'Payment' },
    notes: String,
  },
  { timestamps: true }
);

export const PharmacyOrder = mongoose.model<IPharmacyOrder>('PharmacyOrder', pharmacyOrderSchema);
