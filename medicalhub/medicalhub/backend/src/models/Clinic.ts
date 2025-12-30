import mongoose, { Document, Schema } from 'mongoose';
import { SUBSCRIPTION_TIER } from '../config/constants';

export interface IClinic extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  email: string;
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    postalCode?: string;
    coordinates?: { lat: number; lng: number };
  };
  logoUrl?: string;
  ownerId: mongoose.Types.ObjectId;   // clinicAdmin user
  subscriptionTier: string;
  subscriptionExpiresAt?: Date;
  isActive: boolean;
  settings: {
    allowOnlineBooking: boolean;
    requirePaymentBeforeConsult: boolean;
    consultationFee: number;
    currency: string;
    timezone: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const clinicSchema = new Schema<IClinic>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String, required: true },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      country: { type: String, required: true, default: 'Nigeria' },
      postalCode: String,
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    logoUrl: String,
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    subscriptionTier: {
      type: String,
      enum: Object.values(SUBSCRIPTION_TIER),
      default: SUBSCRIPTION_TIER.FREE,
    },
    subscriptionExpiresAt: Date,
    isActive: { type: Boolean, default: true },
    settings: {
      allowOnlineBooking: { type: Boolean, default: true },
      requirePaymentBeforeConsult: { type: Boolean, default: false },
      consultationFee: { type: Number, default: 0, min: 0 },
      currency: { type: String, default: 'NGN' },
      timezone: { type: String, default: 'Africa/Lagos' },
    },
  },
  { timestamps: true }
);

export const Clinic = mongoose.model<IClinic>('Clinic', clinicSchema);
