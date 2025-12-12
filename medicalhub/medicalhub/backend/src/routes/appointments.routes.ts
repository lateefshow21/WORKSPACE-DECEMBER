import { Router } from 'express';
import { appointmentController, bookAppointmentSchema } from '../controllers/appointment.controller';
import { authenticate } from '../middleware/auth.middleware';
import { restrictTo } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import { ROLES } from '../config/constants';

const router = Router();

router.use(authenticate);

router.get('/', appointmentController.list);
router.get('/:id', appointmentController.getById);
router.post(
  '/',
  restrictTo(ROLES.PATIENT, ROLES.CLINIC_ADMIN, ROLES.NURSE),
  validate(bookAppointmentSchema),
  appointmentController.book
);
router.patch(
  '/:id/confirm',
  restrictTo(ROLES.DOCTOR, ROLES.CLINIC_ADMIN),
  appointmentController.confirm
);
router.patch('/:id/cancel', appointmentController.cancel);

export default router;
