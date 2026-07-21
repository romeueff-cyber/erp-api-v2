'use strict';

class AppError extends Error {
  constructor(code, message, statusCode = 500, retryable = false, cause = undefined) {
    super(message, { cause });
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.retryable = retryable;
  }
}

module.exports = { AppError };
