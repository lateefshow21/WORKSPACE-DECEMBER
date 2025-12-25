import mongoose, { Document, Schema } from 'mongoose';
import { CONSULTATION_STATUS, ConsultationStatus } from '../config/constants';

export interface IConsultation extends Document {
  _id: mongoose.Types.ObjectId;
  appointmentId: mongoose.Types.ObjectId;
  clinicId: mongoose.Types.ObjectId;
  patientId: mongoose.Types.ObjectId;
  doctorId: mongoose.Types.ObjectId;
  nurseIds: mongoose.Types.ObjectId[];
  status: ConsultationStatus;
  type: string;
  startedAt?: Date;
  endedAt?: Date;
  durationSeconds?: number;
  videoRoomId?: string;     // e.g. Daily.co / Agora room token
  videoRoomToken?: string;
  chiefComplaint: string;
  doctorNotes?: string;
  nurseNotes?: string;
  diagnosis?: string;
  icdCodes?: string[];       // International Classification of Diseases
  followUpDate?: Date;
  prescriptionId?: mongoose.Types.ObjectId;
  labOrderIds: mongoose.Types.ObjectId[];
}

const consultationSchema = new Schema<IConsultation>(
  {
    appointmentId: { type: Schema.Types.ObjectId, ref: 'Appointment', required: true, index: true },
    clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic', required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    nurseIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    status: {
      type: String,
      enum: Object.values(CONSULTATION_STATUS),
      default: CONSULTATION_STATUS.WAITING,
    },
    type: { type: String, required: true },
    startedAt: Date,
    endedAt: Date,
    durationSeconds: Number,
    videoRoomId: String,
    videoRoomToken: { type: String, select: false },
    chiefComplaint: { type: String, required: true },
    doctorNotes: String,
    nurseNotes: String,
    diagnosis: String,
    icdCodes: [String],
    followUpDate: Date,
    prescriptionId: { type: Schema.Types.ObjectId, ref: 'Prescription' },
    labOrderIds: [{ type: Schema.Types.ObjectId, ref: 'LabTest' }],
  },
  { timestamps: true }
);

export const Consultation = mongoose.model<IConsultation>('Consultation', consultationSchema);
