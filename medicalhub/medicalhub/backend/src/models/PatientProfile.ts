import mongoose, { Document, Schema } from 'mongoose';

export interface IPatientProfile extends Document {
  userId: mongoose.Types.ObjectId;
  clinicId?: mongoose.Types.ObjectId;
  dateOfBirth: Date;
  gender: 'male' | 'female' | 'other';
  bloodGroup?: string;
  genotype?: string;
  allergies: string[];
  chronicConditions: string[];
  currentMedications: Array<{
    name: string;
    dosage: string;
    frequency: string;
  }>;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  insuranceInfo?: {
    provider: string;
    policyNumber: string;
    expiresAt: Date;
  };
  height?: number;  // cm
  weight?: number;  // kg
}

const patientProfileSchema = new Schema<IPatientProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic', index: true },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, enum: ['male', 'female', 'other'], required: true },
    bloodGroup: String,
    genotype: String,
    allergies: [String],
    chronicConditions: [String],
    currentMedications: [
      {
        name: String,
        dosage: String,
        frequency: String,
      },
    ],
    emergencyContact: {
      name: String,
      relationship: String,
      phone: String,
    },
    insuranceInfo: {
      provider: String,
      policyNumber: String,
      expiresAt: Date,
    },
    height: Number,
    weight: Number,
  },
  { timestamps: true }
);

export const PatientProfile = mongoose.model<IPatientProfile>('PatientProfile', patientProfileSchema);
