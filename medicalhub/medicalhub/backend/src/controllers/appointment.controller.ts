import { Request, Response } from 'express';
import { z } from 'zod';
import { appointmentService } from '../services/appointment.service';
import { catchAsync, sendSuccess } from '../utils/catchAsync';
import { ROLES } from '../config/constants';

export const bookAppointmentSchema = z.object({
  body: z.object({
    clinicId: z.string().min(1),
    doctorId: z.string().min(1),
    scheduledAt: z.string().datetime({ message: 'scheduledAt must be a valid ISO datetime' }),
    reason: z.string().min(5).max(500),
    type: z.enum(['video', 'text', 'inPerson']).optional(),
    durationMinutes: z.number().min(10).max(120).optional(),
  }),
});

export const appointmentController = {
  book: catchAsync(async (req: Request, res: Response) => {
    const patientId =
      req.user.role === ROLES.PATIENT
        ? req.user._id.toString()
        : req.body.patientId;

    const appointment = await appointmentService.book(
      { ...req.body, patientId },
      req.user._id.toString()
    );

    sendSuccess(res, { appointment }, 201, 'Appointment booked successfully.');
  }),

  confirm: catchAsync(async (req: Request, res: Response) => {
    const appointment = await appointmentService.confirm(
      req.params.id,
      req.user._id.toString()
    );
    sendSuccess(res, { appointment }, 200, 'Appointment confirmed.');
  }),

  cancel: catchAsync(async (req: Request, res: Response) => {
    const appointment = await appointmentService.cancel(
      req.params.id,
      req.user._id.toString(),
      req.body.reason
    );
    sendSuccess(res, { appointment }, 200, 'Appointment cancelled.');
  }),

  list: catchAsync(async (req: Request, res: Response) => {
    const query: Record<string, unknown> = { ...req.query };

    // Scope queries to the authenticated user's role
    if (req.user.role === ROLES.PATIENT) query.patientId = req.user._id.toString();
    if (req.user.role === ROLES.DOCTOR) query.doctorId = req.user._id.toString();
    if (req.user.role === ROLES.CLINIC_ADMIN) query.clinicId = req.user.clinicId?.toString();

    const result = await appointmentService.list(query);
    sendSuccess(res, result);
  }),

  getById: catchAsync(async (req: Request, res: Response) => {
    const appointment = await appointmentService.getById(req.params.id);
    sendSuccess(res, { appointment });
  }),
};
