export class ApiError extends Error {
  constructor(statusCode, message = "Something went wrong") {
    super(message);

    this.name = "ApiError";
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace?.(this, ApiError);
  }
}
