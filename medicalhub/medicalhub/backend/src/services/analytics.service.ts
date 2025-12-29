import { Appointment } from '../models/Appointment';
import { User } from '../models/User';
import { Consultation } from '../models/Consultation';
import { Prescription } from '../models/Prescription';
import { Payment } from '../models/Payment';
import { Clinic } from '../models/Clinic';
import { ROLES, APPOINTMENT_STATUS, PAYMENT_STATUS } from '../config/constants';

export const analyticsService = {
  /** Stats for a specific doctor */
  async getDoctorStats(doctorId: string, clinicId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      todayAppointments,
      pendingAppointments,
      totalConsultations,
      totalPatients,
      weeklyRevenue,
    ] = await Promise.all([
      Appointment.countDocuments({ doctorId, scheduledAt: { $gte: today, $lt: tomorrow } }),
      Appointment.countDocuments({ doctorId, status: APPOINTMENT_STATUS.PENDING }),
      Consultation.countDocuments({ doctorId, status: 'completed' }),
      Appointment.distinct('patientId', { doctorId, clinicId }),
      Payment.aggregate([
        { $match: { 'metadata.doctorId': doctorId, status: PAYMENT_STATUS.SUCCESS } },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' },
          },
        },
      ]),
    ]);

    return {
      todayAppointments,
      pendingAppointments,
      totalConsultationsCompleted: totalConsultations,
      totalPatientsServed: totalPatients.length,
      weeklyRevenue: weeklyRevenue[0]?.total || 0,
    };
  },

  /** Stats for a clinic admin */
  async getClinicStats(clinicId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      totalStaff,
      todayAppointments,
      monthlyAppointments,
      monthlyRevenue,
      activePatients,
    ] = await Promise.all([
      User.countDocuments({
        clinicId,
        role: { $in: [ROLES.DOCTOR, ROLES.NURSE, ROLES.PHARMACIST] },
        isActive: true,
      }),
      Appointment.countDocuments({
        clinicId,
        scheduledAt: { $gte: today, $lt: tomorrow },
      }),
      Appointment.countDocuments({
        clinicId,
        createdAt: { $gte: thirtyDaysAgo },
      }),
      Payment.aggregate([
        {
          $match: {
            clinicId,
            status: PAYMENT_STATUS.SUCCESS,
            createdAt: { $gte: thirtyDaysAgo },
          },
        },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Appointment.distinct('patientId', {
        clinicId,
        createdAt: { $gte: thirtyDaysAgo },
      }),
    ]);

    return {
      totalStaff,
      todayAppointments,
      monthlyAppointments,
      monthlyRevenue: monthlyRevenue[0]?.total || 0,
      activePatients: activePatients.length,
    };
  },

  /** Platform-wide stats for superAdmin */
  async getPlatformStats() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      totalClinics,
      activeClinics,
      totalUsers,
      totalDoctors,
      totalPatients,
      monthlyRevenue,
      newClinicsThisMonth,
    ] = await Promise.all([
      Clinic.countDocuments(),
      Clinic.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ role: ROLES.DOCTOR, isActive: true }),
      User.countDocuments({ role: ROLES.PATIENT, isActive: true }),
      Payment.aggregate([
        {
          $match: {
            status: PAYMENT_STATUS.SUCCESS,
            createdAt: { $gte: thirtyDaysAgo },
          },
        },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Clinic.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
    ]);

    return {
      totalClinics,
      activeClinics,
      totalUsers,
      totalDoctors,
      totalPatients,
      monthlyRevenue: monthlyRevenue[0]?.total || 0,
      newClinicsThisMonth,
    };
  },
};
