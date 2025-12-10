import { Router } from 'express';
import authRoutes from './auth.routes';
import appointmentRoutes from './appointments.routes';

const router = Router();

/** Health check – does not require auth */
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/appointments', appointmentRoutes);
// Additional routers mounted below as they are implemented:
// router.use('/users', userRoutes);
// router.use('/consultations', consultationRoutes);
// router.use('/prescriptions', prescriptionRoutes);
// router.use('/pharmacy', pharmacyRoutes);
// router.use('/clinics', clinicRoutes);
// router.use('/notifications', notificationRoutes);
// router.use('/admin', adminRoutes);
// router.use('/analytics', analyticsRoutes);

export default router;
