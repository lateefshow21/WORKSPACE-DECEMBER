import mongoose from 'mongoose';
import { Appointment, IAppointment } from '../models/Appointment';
import { DoctorProfile } from '../models/DoctorProfile';
import { User } from '../models/User';
import { AppError } from '../utils/AppError';
import { APPOINTMENT_STATUS, ROLES } from '../config/constants';
import { notificationService } from './notification.service';
import { NOTIFICATION_TYPE } from '../config/constants';

export interface BookAppointmentDto {
  clinicId: string;
  patientId: string;
  doctorId: string;
  scheduledAt: string;
  reason: string;
  type?: string;
  durationMinutes?: number;
}

export interface AppointmentQuery {
  clinicId?: string;
  patientId?: string;
  doctorId?: string;
  status?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export const appointmentService = {
  async book(dto: BookAppointmentDto, requestingUserId: string): Promise<IAppointment> {
    const scheduledAt = new Date(dto.scheduledAt);
    if (scheduledAt <= new Date()) {
      throw AppError.badRequest('Appointment must be scheduled in the future.');
    }

    // Verify doctor exists and belongs to clinic
    const doctor = await User.findOne({
      _id: dto.doctorId,
      role: ROLES.DOCTOR,
      clinicId: dto.clinicId,
      isActive: true,
    });
    if (!doctor) throw AppError.notFound('Doctor');

    const doctorProfile = await DoctorProfile.findOne({ userId: dto.doctorId });
    if (!doctorProfile?.isAcceptingPatients) {
      throw AppError.badRequest('This doctor is not currently accepting patients.');
    }
    if (!doctorProfile.isApproved) {
      throw AppError.badRequest('This doctor is not yet approved on the platform.');
    }

    // Check for conflicting appointments
    const duration = dto.durationMinutes || 30;
    const endTime = new Date(scheduledAt.getTime() + duration * 60 * 1000);

    const conflict = await Appointment.findOne({
      doctorId: dto.doctorId,
      status: { $in: [APPOINTMENT_STATUS.CONFIRMED, APPOINTMENT_STATUS.PENDING] },
      $or: [
        {
          scheduledAt: { $lt: endTime },
          $expr: {
            $gt: [
              { $add: ['$scheduledAt', { $multiply: ['$durationMinutes', 60 * 1000] }] },
              scheduledAt.getTime(),
            ],
          },
        },
      ],
    });

    if (conflict) throw AppError.conflict('This time slot is already booked for this doctor.');

    const appointment = await Appointment.create({
      ...dto,
      patientId: dto.patientId,
      durationMinutes: duration,
      scheduledAt,
      status: APPOINTMENT_STATUS.PENDING,
    });

    // Notify patient and doctor
    await notificationService.create({
      userId: dto.patientId,
      type: NOTIFICATION_TYPE.APPOINTMENT_BOOKED,
      title: 'Appointment Booked',
      body: `Your appointment has been booked for ${scheduledAt.toLocaleString()}.`,
      metadata: { appointmentId: appointment._id },
    });

    await notificationService.create({
      userId: dto.doctorId,
      type: NOTIFICATION_TYPE.APPOINTMENT_BOOKED,
      title: 'New Appointment',
      body: `A new appointment has been booked for ${scheduledAt.toLocaleString()}.`,
      metadata: { appointmentId: appointment._id },
    });

    return appointment;
  },

  async confirm(appointmentId: string, doctorId: string): Promise<IAppointment> {
    const appointment = await Appointment.findOne({
      _id: appointmentId,
      doctorId,
      status: APPOINTMENT_STATUS.PENDING,
    });

    if (!appointment) throw AppError.notFound('Appointment');

    appointment.status = APPOINTMENT_STATUS.CONFIRMED;
    await appointment.save();

    return appointment;
  },

  async cancel(
    appointmentId: string,
    cancelledBy: string,
    reason?: string
  ): Promise<IAppointment> {
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) throw AppError.notFound('Appointment');

    if (
      [APPOINTMENT_STATUS.COMPLETED, APPOINTMENT_STATUS.CANCELLED].includes(
        appointment.status as typeof APPOINTMENT_STATUS.COMPLETED
      )
    ) {
      throw AppError.badRequest(`Cannot cancel an appointment that is already ${appointment.status}.`);
    }

    appointment.status = APPOINTMENT_STATUS.CANCELLED;
    appointment.cancelledAt = new Date();
    appointment.cancelledBy = new mongoose.Types.ObjectId(cancelledBy);
    appointment.cancellationReason = reason;
    await appointment.save();

    return appointment;
  },

  async list(query: AppointmentQuery) {
    const {
      clinicId,
      patientId,
      doctorId,
      status,
      from,
      to,
      page = 1,
      limit = 20,
    } = query;

    const filter: Record<string, unknown> = {};
    if (clinicId) filter.clinicId = clinicId;
    if (patientId) filter.patientId = patientId;
    if (doctorId) filter.doctorId = doctorId;
    if (status) filter.status = status;
    if (from || to) {
      filter.scheduledAt = {
        ...(from && { $gte: new Date(from) }),
        ...(to && { $lte: new Date(to) }),
      };
    }

    const skip = (page - 1) * limit;

    const [appointments, total] = await Promise.all([
      Appointment.find(filter)
        .sort({ scheduledAt: 1 })
        .skip(skip)
        .limit(limit)
        .populate('patientId', 'firstName lastName email phone')
        .populate('doctorId', 'firstName lastName')
        .lean(),
      Appointment.countDocuments(filter),
    ]);

    return {
      appointments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async getById(appointmentId: string): Promise<IAppointment> {
    const appointment = await Appointment.findById(appointmentId)
      .populate('patientId', 'firstName lastName email phone')
      .populate('doctorId', 'firstName lastName')
      .populate('consultationId');

    if (!appointment) throw AppError.notFound('Appointment');
    return appointment;
  },
};
