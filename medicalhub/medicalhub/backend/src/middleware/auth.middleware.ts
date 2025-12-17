import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JwtPayload } from '../utils/jwt';
import { AppError } from '../utils/AppError';
import { User, IUser } from '../models/User';
import { catchAsync } from '../utils/catchAsync';

// Extend Express Request to include authenticated user
declare global {
  namespace Express {
    interface Request {
      user: IUser;
      jwtPayload: JwtPayload;
    }
  }
}

export const authenticate = catchAsync(async (req: Request, _res: Response, next: NextFunction) => {
  let token: string | undefined;

  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    throw AppError.unauthorized('You are not logged in. Please log in to get access.');
  }

  let decoded: JwtPayload;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    throw AppError.unauthorized('Invalid or expired session. Please log in again.');
  }

  const user = await User.findById(decoded.sub).select('+passwordChangedAt');
  if (!user) {
    throw AppError.unauthorized('The user belonging to this token no longer exists.');
  }

  if (!user.isActive) {
    throw AppError.forbidden('Your account has been deactivated. Contact support.');
  }

  if (user.changedPasswordAfter(decoded.iat!)) {
    throw AppError.unauthorized('Your password was recently changed. Please log in again.');
  }

  req.user = user;
  req.jwtPayload = decoded;
  next();
});
