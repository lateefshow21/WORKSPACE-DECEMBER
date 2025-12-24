import { Request, Response, NextFunction } from 'express';

type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

/**
 * Wraps async route handlers so unhandled promise rejections
 * are forwarded to Express's global error handler automatically.
 */
export const catchAsync =
  (fn: AsyncHandler) =>
  (req: Request, res: Response, next: NextFunction): void => {
    fn(req, res, next).catch(next);
  };

/**
 * Standard JSON success response helper.
 */
export const sendSuccess = (
  res: Response,
  data: unknown,
  statusCode = 200,
  message?: string
) => {
  res.status(statusCode).json({
    status: 'success',
    ...(message && { message }),
    data,
  });
};
