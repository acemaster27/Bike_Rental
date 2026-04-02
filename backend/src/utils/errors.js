/**
 * Custom application error with HTTP status code.
 * Thrown in services/controllers, caught by the global error handler.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }
}

/**
 * Wrap async route handlers to automatically catch errors
 * and forward them to Express error middleware.
 */
export const catchAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Global error handler middleware — must be registered last.
 * Formats errors consistently for the client.
 */
export const globalErrorHandler = (err, req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const isOperational = err.isOperational || false;

  // Log unexpected errors in full
  if (!isOperational) {
    console.error('🔥 Unexpected Error:', err);
  }

  res.status(statusCode).json({
    success: false,
    message: isOperational ? err.message : 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
      details: err.details,
    }),
  });
};
