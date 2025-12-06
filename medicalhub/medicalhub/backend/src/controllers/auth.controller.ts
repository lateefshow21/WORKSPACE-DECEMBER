import { Request, Response } from 'express';
import { z } from 'zod';
import { authService } from '../services/auth.service';
import { catchAsync, sendSuccess } from '../utils/catchAsync';

// Zod schemas for auth routes
export const registerSchema = z.object({
  body: z.object({
    firstName: z.string().min(2).max(50),
    lastName: z.string().min(2).max(50),
    email: z.string().email(),
    phone: z.string().min(7).max(20),
    password: z.string().min(8).max(128),
    dateOfBirth: z.string().optional(),
    gender: z.enum(['male', 'female', 'other']).optional(),
    clinicId: z.string().optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email(),
  }),
});

export const resetPasswordSchema = z.object({
  params: z.object({ token: z.string() }),
  body: z.object({
    password: z.string().min(8).max(128),
    confirmPassword: z.string(),
  }).refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  }),
});

export const authController = {
  register: catchAsync(async (req: Request, res: Response) => {
    const result = await authService.register(req.body);
    sendSuccess(res, result, 201, 'Account created successfully.');
  }),

  login: catchAsync(async (req: Request, res: Response) => {
    const result = await authService.login(req.body);
    sendSuccess(res, result, 200, 'Login successful.');
  }),

  refreshToken: catchAsync(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    const tokens = await authService.refreshTokens(refreshToken);
    sendSuccess(res, { tokens });
  }),

  forgotPassword: catchAsync(async (req: Request, res: Response) => {
    const message = await authService.forgotPassword(req.body.email);
    sendSuccess(res, null, 200, message);
  }),

  resetPassword: catchAsync(async (req: Request, res: Response) => {
    const result = await authService.resetPassword(req.params.token, req.body.password);
    sendSuccess(res, result, 200, 'Password reset successful.');
  }),

  me: catchAsync(async (req: Request, res: Response) => {
    sendSuccess(res, { user: req.user });
  }),

  logout: catchAsync(async (_req: Request, res: Response) => {
    // Stateless JWT — client drops the token.
    // For refresh token blacklisting, store invalidated tokens in Redis.
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    sendSuccess(res, null, 200, 'Logged out successfully.');
  }),
};
