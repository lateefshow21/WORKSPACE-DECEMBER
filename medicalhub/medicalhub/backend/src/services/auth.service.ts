import crypto from 'crypto';
import { User } from '../models/User';
import { PatientProfile } from '../models/PatientProfile';
import { AppError } from '../utils/AppError';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { ROLES, Role } from '../config/constants';
import { logger } from '../config/logger';

export interface RegisterDto {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role?: Role;
  clinicId?: string;
  dateOfBirth?: string;   // for patients
  gender?: 'male' | 'female' | 'other';
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult {
  user: Record<string, unknown>;
  tokens: AuthTokens;
}

const generateTokens = (userId: string, role: Role, clinicId?: string): AuthTokens => ({
  accessToken: signAccessToken({ sub: userId, role, clinicId }),
  refreshToken: signRefreshToken({ sub: userId, role, clinicId }),
});

export const authService = {
  async register(dto: RegisterDto): Promise<AuthResult> {
    const existing = await User.findOne({ email: dto.email.toLowerCase() });
    if (existing) throw AppError.conflict('An account with this email already exists.');

    // Only patients can self-register; other roles are created by admins
    const role = dto.role || ROLES.PATIENT;
    if (![ROLES.PATIENT].includes(role as typeof ROLES.PATIENT)) {
      throw AppError.forbidden('Only patient accounts can self-register.');
    }

    const user = await User.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      phone: dto.phone,
      password: dto.password,
      role,
      clinicId: dto.clinicId,
    });

    // Create patient profile automatically
    if (role === ROLES.PATIENT && dto.dateOfBirth && dto.gender) {
      await PatientProfile.create({
        userId: user._id,
        clinicId: dto.clinicId,
        dateOfBirth: new Date(dto.dateOfBirth),
        gender: dto.gender,
      });
    }

    logger.info(`New user registered: ${user.email} [${role}]`);

    const tokens = generateTokens(user._id.toString(), user.role as Role, user.clinicId?.toString());
    return { user: user.toJSON(), tokens };
  },

  async login(dto: LoginDto): Promise<AuthResult> {
    const user = await User.findOne({ email: dto.email.toLowerCase() }).select('+password');
    if (!user) throw AppError.unauthorized('Invalid email or password.');

    const isPasswordCorrect = await user.comparePassword(dto.password);
    if (!isPasswordCorrect) throw AppError.unauthorized('Invalid email or password.');

    if (!user.isActive) throw AppError.forbidden('Your account has been deactivated.');

    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    logger.info(`User logged in: ${user.email}`);

    const tokens = generateTokens(user._id.toString(), user.role as Role, user.clinicId?.toString());
    return { user: user.toJSON(), tokens };
  },

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      throw AppError.unauthorized('Invalid refresh token. Please log in again.');
    }

    const user = await User.findById(decoded.sub);
    if (!user || !user.isActive) throw AppError.unauthorized('Session is no longer valid.');

    return generateTokens(user._id.toString(), user.role as Role, user.clinicId?.toString());
  },

  async forgotPassword(email: string): Promise<string> {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Security: don't reveal whether email exists
      return 'If an account with that email exists, a reset link has been sent.';
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 min
    await user.save({ validateBeforeSave: false });

    // TODO: send email with resetToken
    logger.info(`Password reset token generated for: ${user.email}`);

    return 'If an account with that email exists, a reset link has been sent.';
  },

  async resetPassword(token: string, newPassword: string): Promise<AuthResult> {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) throw AppError.badRequest('Token is invalid or has expired.');

    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    const tokens = generateTokens(user._id.toString(), user.role as Role, user.clinicId?.toString());
    return { user: user.toJSON(), tokens };
  },
};
