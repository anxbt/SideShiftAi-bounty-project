import { AxiosError } from 'axios';
import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

interface AppError {
  status?: number;
  message?: string;
  details?: unknown;
}

export const errorHandler = (err: Error | AppError, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) {
    return res.status(422).json({
      message: 'Validation error',
      issues: err.flatten()
    });
  }

  if ('isAxiosError' in err && (err as AxiosError).isAxiosError) {
    const axiosError = err as AxiosError;
    return res.status(axiosError.response?.status ?? 502).json({
      message: axiosError.response?.data || axiosError.message
    });
  }

  const status = (err as AppError).status ?? 500;
  const message = err.message || 'Internal server error';

  return res.status(status).json({
    message,
    details: (err as AppError).details
  });
};
