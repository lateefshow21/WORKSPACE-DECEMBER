import mongoose, { Document, Schema } from 'mongoose';
import {
  APPOINTMENT_STATUS,
  AppointmentStatus,
  CONSULTATION_TYPE,
} from '../config/constants';

export interface IAppointment extends Document {
  _id: mongoose.Types.ObjectId;
  clinicId: mongoose.Types.ObjectId;
  patientId: mongoose.Types.ObjectId;
  doctorId: mongoose.Types.ObjectId;
  nurseId?: mongoose.Types.ObjectId;
  type: string;
  status: AppointmentStatus;
  scheduledAt: Date;
  durationMinutes: number;
  reason: string;
  notes?: string;
  consultationId?: mongoose.Types.ObjectId;
  paymentId?: mongoose.Types.ObjectId;
  reminderSentAt?: Date;
  cancelledAt?: Date;
  cancelledBy?: mongoose.Types.ObjectId;
  cancellationReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new Schema<IAppointment>(
  {
    clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic', required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    nurseId: { type: Schema.Types.ObjectId, ref: 'User' },
    type: {
      type: String,
      enum: Object.values(CONSULTATION_TYPE),
      default: CONSULTATION_TYPE.VIDEO,
    },
    status: {
      type: String,
      enum: Object.values(APPOINTMENT_STATUS),
      default: APPOINTMENT_STATUS.PENDING,
    },
    scheduledAt: { type: Date, required: true, index: true },
    durationMinutes: { type: Number, default: 30, min: 10 },
    reason: { type: String, required: true, trim: true },
    notes: String,
    consultationId: { type: Schema.Types.ObjectId, ref: 'Consultation' },
    paymentId: { type: Schema.Types.ObjectId, ref: 'Payment' },
    reminderSentAt: Date,
    cancelledAt: Date,
    cancelledBy: { type: Schema.Types.ObjectId, ref: 'User' },
    cancellationReason: String,
  },
  { timestamps: true }
);

// Compound indexes for common queries
appointmentSchema.index({ clinicId: 1, scheduledAt: 1 });
appointmentSchema.index({ doctorId: 1, scheduledAt: 1, status: 1 });
appointmentSchema.index({ patientId: 1, status: 1 });

export const Appointment = mongoose.model<IAppointment>('Appointment', appointmentSchema);
