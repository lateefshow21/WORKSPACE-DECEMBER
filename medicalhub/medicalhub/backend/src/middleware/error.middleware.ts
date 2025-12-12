import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { AppError } from '../utils/AppError';
import { logger } from '../config/logger';
import { env } from '../config/env';

function handleCastErrorDB(err: mongoose.Error.CastError): AppError {
  return AppError.badRequest(`Invalid ${err.path}: ${err.value}.`);
}

function handleDuplicateFieldsDB(err: Record<string, unknown>): AppError {
  const keyValue = err.keyValue as Record<string, string>;
  const field = Object.keys(keyValue)[0];
  const value = keyValue[field];
  return AppError.conflict(`Duplicate value for field '${field}': "${value}". Please use another value.`);
}

function handleValidationErrorDB(err: mongoose.Error.ValidationError): AppError {
  const errors = Object.values(err.errors).map((e) => e.message);
  return AppError.badRequest(`Validation failed: ${errors.join('. ')}`);
}

function handleJWTError(): AppError {
  return AppError.unauthorized('Invalid token. Please log in again.');
}

function handleJWTExpiredError(): AppError {
  return AppError.unauthorized('Your session has expired. Please log in again.');
}

const sendErrorDev = (err: AppError, res: Response) => {
  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack,
  });
};

const sendErrorProd = (err: AppError, res: Response) => {
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      code: err.code,
    });
  } else {
    logger.error('UNHANDLED ERROR:', err);
    res.status(500).json({
      status: 'error',
      message: 'Something went very wrong. Please try again later.',
    });
  }
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const globalErrorHandler = (err: unknown, req: Request, res: Response, _next: NextFunction) => {
  let error = err instanceof AppError ? err : new AppError('An unexpected error occurred', 500);

  if (err instanceof mongoose.Error.CastError) error = handleCastErrorDB(err);
  if ((err as Record<string, number>).code === 11000) error = handleDuplicateFieldsDB(err as Record<string, unknown>);
  if (err instanceof mongoose.Error.ValidationError) error = handleValidationErrorDB(err);
  if ((err as Error).name === 'JsonWebTokenError') error = handleJWTError();
  if ((err as Error).name === 'TokenExpiredError') error = handleJWTExpiredError();

  if (env.NODE_ENV === 'development') {
    sendErrorDev(error, res);
  } else {
    sendErrorProd(error, res);
  }
};
