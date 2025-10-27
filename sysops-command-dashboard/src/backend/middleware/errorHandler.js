/**
 * Error Handling Middleware
 * 
 * Centralized error handling for Express application.
 * Provides consistent error responses and logging.
 */

const logger = require('../config/logger');
const config = require('../config');

/**
 * Custom API Error class
 */
class ApiError extends Error {
  constructor(message, statusCode = 500, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.timestamp = new Date().toISOString();
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Not Found (404) handler
 */
function notFoundHandler(req, res, next) {
  const error = new ApiError(
    `Route not found: ${req.method} ${req.path}`,
    404
  );
  next(error);
}

/**
 * Global error handler middleware
 */
function errorHandler(err, req, res, next) {
  let error = err;

  // Convert non-ApiError to ApiError
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || 'Internal Server Error';
    error = new ApiError(message, statusCode, false);
  }

  // Log error
  const logContext = {
    method: req.method,
    path: req.path,
    statusCode: error.statusCode,
    error: error.message,
    stack: error.stack,
    ip: req.ip,
    userAgent: req.get('user-agent'),
  };

  if (error.statusCode >= 500) {
    logger.error('Server error', logContext);
  } else if (error.statusCode >= 400) {
    logger.warn('Client error', logContext);
  }

  // Prepare error response
  const response = {
    success: false,
    error: {
      message: error.message,
      statusCode: error.statusCode,
      timestamp: error.timestamp,
    },
  };

  // Include stack trace in development
  if (config.server.env === 'development') {
    response.error.stack = error.stack;
    response.error.path = req.path;
    response.error.method = req.method;
  }

  // Send error response
  res.status(error.statusCode).json(response);
}

/**
 * Async handler wrapper to catch async errors
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Validation error handler
 */
function validationErrorHandler(errors) {
  const message = errors.map((err) => err.message).join(', ');
  return new ApiError(`Validation error: ${message}`, 400);
}

/**
 * Handle unhandled promise rejections
 */
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Promise Rejection', {
    reason: reason?.message || reason,
    stack: reason?.stack,
  });
  
  // In production, exit gracefully
  if (config.server.env === 'production') {
    process.exit(1);
  }
});

/**
 * Handle uncaught exceptions
 */
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', {
    error: error.message,
    stack: error.stack,
  });
  
  // Always exit on uncaught exceptions
  process.exit(1);
});

module.exports = {
  ApiError,
  notFoundHandler,
  errorHandler,
  asyncHandler,
  validationErrorHandler,
};
