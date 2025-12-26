import { Router } from 'express';
import { authController, registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from '../controllers/auth.controller';
import { validate } from '../middleware/validate.middleware';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/refresh-token', authController.refreshToken);
router.post('/forgot-password', validate(forgotPasswordSchema), authController.forgotPassword);
router.patch('/reset-password/:token', validate(resetPasswordSchema), authController.resetPassword);

// Protected
router.use(authenticate);
router.get('/me', authController.me);
router.post('/logout', authController.logout);

export default router;
