import mongoose, { Document, Schema } from 'mongoose';

export interface IAvailabilitySlot {
  dayOfWeek: number; // 0=Sun, 6=Sat
  startTime: string; // "09:00"
  endTime: string;   // "17:00"
  slotDurationMinutes: number;
}

export interface IDoctorProfile extends Document {
  userId: mongoose.Types.ObjectId;
  clinicId: mongoose.Types.ObjectId;
  specialization: string;
  subSpecializations: string[];
  licenseNumber: string;
  licenseExpiresAt: Date;
  qualifications: Array<{ degree: string; institution: string; year: number }>;
  yearsOfExperience: number;
  bio?: string;
  availability: IAvailabilitySlot[];
  isAcceptingPatients: boolean;
  averageRating: number;
  totalRatings: number;
  isApproved: boolean;      // superAdmin must approve
  approvedAt?: Date;
  approvedBy?: mongoose.Types.ObjectId;
}

const availabilitySlotSchema = new Schema<IAvailabilitySlot>(
  {
    dayOfWeek: { type: Number, min: 0, max: 6, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    slotDurationMinutes: { type: Number, default: 30, min: 10, max: 120 },
  },
  { _id: false }
);

const doctorProfileSchema = new Schema<IDoctorProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic', required: true, index: true },
    specialization: { type: String, required: true },
    subSpecializations: [String],
    licenseNumber: { type: String, required: true, unique: true },
    licenseExpiresAt: { type: Date, required: true },
    qualifications: [
      {
        degree: String,
        institution: String,
        year: Number,
      },
    ],
    yearsOfExperience: { type: Number, min: 0 },
    bio: String,
    availability: [availabilitySlotSchema],
    isAcceptingPatients: { type: Boolean, default: true },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    totalRatings: { type: Number, default: 0 },
    isApproved: { type: Boolean, default: false },
    approvedAt: Date,
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const DoctorProfile = mongoose.model<IDoctorProfile>('DoctorProfile', doctorProfileSchema);
