import type { ErrorRequestHandler, RequestHandler } from 'express';

import { AppError } from '../errors.js';

export const notFoundHandler: RequestHandler = (request, response) => {
  const message = `No API route for ${request.method} ${request.originalUrl}`;
  console.error(`[API 404] ${message}`);
  response.status(404).json({
    error: { message: 'The requested API route was not found.', code: 'NOT_FOUND' },
  });
};

export const errorHandler: ErrorRequestHandler = (error, request, response, _next) => {
  console.error(`[API ERROR] ${request.method} ${request.originalUrl}`, error);
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      error: { message: error.message, code: error.code },
    });
    return;
  }

  response.status(500).json({
    error: { message: 'An unexpected server error occurred.', code: 'INTERNAL_ERROR' },
  });
};
