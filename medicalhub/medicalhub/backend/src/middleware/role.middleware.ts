import { Request, Response, NextFunction } from 'express';
import { Role } from '../config/constants';
import { AppError } from '../utils/AppError';

/**
 * Restricts route access to specific roles.
 * Must be used AFTER the `authenticate` middleware.
 *
 * @example
 * router.get('/admin', authenticate, restrictTo('superAdmin'), handler)
 */
export const restrictTo = (...roles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(AppError.unauthorized());
    }

    if (!roles.includes(req.user.role as Role)) {
      return next(
        AppError.forbidden(
          `This action requires one of the following roles: ${roles.join(', ')}.`
        )
      );
    }

    next();
  };
};

/**
 * Ensures the authenticated user belongs to the clinic specified
 * in route params (req.params.clinicId) or body (req.body.clinicId).
 * SuperAdmins bypass this check.
 */
export const belongsToClinic = (req: Request, _res: Response, next: NextFunction) => {
  const { user } = req;
  if (!user) return next(AppError.unauthorized());

  if (user.role === 'superAdmin') return next();

  const clinicId = req.params.clinicId || req.body.clinicId || req.query.clinicId;

  if (!clinicId) return next(AppError.badRequest('Clinic ID is required.'));

  if (user.clinicId?.toString() !== clinicId.toString()) {
    return next(AppError.forbidden('You do not have access to this clinic.'));
  }

  next();
};
