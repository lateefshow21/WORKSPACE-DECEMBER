import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { AppError } from '../utils/AppError';

/**
 * Validates request body, params, and query using a Zod schema.
 * Throws a 400 AppError with field-level errors on failure.
 */
export const validate =
  (schema: AnyZodObject) =>
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      await schema.parseAsync({
        body: req.body,
        params: req.params,
        query: req.query,
      });
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const message = err.errors.map((e) => `${e.path.slice(1).join('.')}: ${e.message}`).join('; ');
        next(AppError.badRequest(message, 'VALIDATION_ERROR'));
      } else {
        next(err);
      }
    }
  };
