import mongoose, { Document, Schema } from 'mongoose';
import { PRESCRIPTION_STATUS } from '../config/constants';

export interface IPrescriptionItem {
  medicationName: string;
  genericName?: string;
  dosage: string;
  frequency: string;
  durationDays: number;
  instructions?: string;
  quantity: number;
  dispensed?: boolean;
}

export interface IPrescription extends Document {
  _id: mongoose.Types.ObjectId;
  consultationId: mongoose.Types.ObjectId;
  clinicId: mongoose.Types.ObjectId;
  patientId: mongoose.Types.ObjectId;
  doctorId: mongoose.Types.ObjectId;
  pharmacistId?: mongoose.Types.ObjectId;
  status: string;
  items: IPrescriptionItem[];
  expiresAt: Date;
  issuedAt: Date;
  dispensedAt?: Date;
  pharmacyOrderId?: mongoose.Types.ObjectId;
  notes?: string;
  refillsAllowed: number;
  refillsUsed: number;
}

const prescriptionItemSchema = new Schema<IPrescriptionItem>(
  {
    medicationName: { type: String, required: true },
    genericName: String,
    dosage: { type: String, required: true },
    frequency: { type: String, required: true },
    durationDays: { type: Number, required: true, min: 1 },
    instructions: String,
    quantity: { type: Number, required: true, min: 1 },
    dispensed: { type: Boolean, default: false },
  },
  { _id: false }
);

const prescriptionSchema = new Schema<IPrescription>(
  {
    consultationId: { type: Schema.Types.ObjectId, ref: 'Consultation', required: true },
    clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic', required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    pharmacistId: { type: Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: Object.values(PRESCRIPTION_STATUS),
      default: PRESCRIPTION_STATUS.DRAFT,
    },
    items: { type: [prescriptionItemSchema], required: true, validate: [(v: unknown[]) => v.length > 0, 'At least one item is required'] },
    expiresAt: { type: Date, required: true },
    issuedAt: { type: Date, default: Date.now },
    dispensedAt: Date,
    pharmacyOrderId: { type: Schema.Types.ObjectId, ref: 'PharmacyOrder' },
    notes: String,
    refillsAllowed: { type: Number, default: 0, min: 0 },
    refillsUsed: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

export const Prescription = mongoose.model<IPrescription>('Prescription', prescriptionSchema);
