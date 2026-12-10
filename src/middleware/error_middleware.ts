import { NextFunction, Request, Response } from "express";
import { DatabaseError } from "pg";
import { ZodError } from "zod";
import { JsonWebTokenError, TokenExpiredError } from "jsonwebtoken";
import multer from "multer";
import { AppError } from "../utils/app_error";

interface ApiError {
  status: number;
  code: string;
  message: string;
  details?: unknown;
}

// PostgreSQL error codes -> HTTP errors
// https://www.postgresql.org/docs/current/errcodes-appendix.html
const fromDatabaseError = (error: DatabaseError): ApiError => {
  switch (error.code) {
    case "23505": // unique_violation
      return { status: 409, code: "DUPLICATE_RECORD", message: "A record with the same unique value already exists" };
    case "23503": // foreign_key_violation
      return { status: 409, code: "FOREIGN_KEY_VIOLATION", message: "The operation conflicts with a related record" };
    case "23502": // not_null_violation
      return { status: 400, code: "MISSING_REQUIRED_VALUE", message: `Column "${error.column}" cannot be null` };
    case "23514": // check_violation
      return { status: 400, code: "CHECK_VIOLATION", message: "A value violates a database constraint" };
    case "22P02": // invalid_text_representation
    case "22003": // numeric_value_out_of_range
    case "22001": // string_data_right_truncation
    case "22007": // invalid_datetime_format
      return { status: 400, code: "INVALID_VALUE", message: "A value has an invalid format or is out of range" };
    default:
      return { status: 500, code: "DATABASE_ERROR", message: "A database error occurred" };
  }
};

const toApiError = (error: unknown): ApiError => {
  if (error instanceof AppError) {
    return { status: error.statusCode, code: error.code, message: error.message, details: error.details };
  }

  if (error instanceof ZodError) {
    return {
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Validation error",
      details: error.issues.map((issue) => ({
        field: issue.path.join(".") || "(body)",
        message: issue.message,
      })),
    };
  }

  if (error instanceof TokenExpiredError) {
    return { status: 401, code: "TOKEN_EXPIRED", message: "Your session has expired, please log in again" };
  }

  if (error instanceof JsonWebTokenError) {
    return { status: 401, code: "INVALID_TOKEN", message: "Invalid authentication token" };
  }

  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return { status: 413, code: "FILE_TOO_LARGE", message: "The uploaded file is too large" };
    }
    return { status: 400, code: "UPLOAD_ERROR", message: error.message };
  }

  if (error instanceof DatabaseError) {
    return fromDatabaseError(error);
  }

  // Errors thrown by express.json()
  const parserError = error as { type?: string };
  if (parserError?.type === "entity.parse.failed") {
    return { status: 400, code: "INVALID_JSON", message: "Request body contains invalid JSON" };
  }
  if (parserError?.type === "entity.too.large") {
    return { status: 413, code: "PAYLOAD_TOO_LARGE", message: "Request body is too large" };
  }

  return { status: 500, code: "INTERNAL_SERVER_ERROR", message: "Internal server error" };
};

// Unknown route -> 404 in the same format as every other error
export const notFoundHandler = (req: Request, _res: Response, next: NextFunction) => {
  next(new AppError(404, `Route ${req.method} ${req.originalUrl} not found`, "ROUTE_NOT_FOUND"));
};

// Global error handler. It must be registered last (4 arguments = Express error handler).
// Every error looks like: { success: false, message, code, details? }
export const errorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  const { status, code, message, details } = toApiError(error);

  if (status >= 500) {
    console.error(`[${req.method} ${req.originalUrl}]`, error);
  }

  // The "hook" lets other modules clean up (e.g. delete an uploaded file) when a request fails
  const onError = (req as Request & { onError?: () => void }).onError;
  if (onError) onError();

  res.status(status).json({
    success: false,
    message,
    code,
    ...(details !== undefined && details !== null ? { details } : {}),
  });
};
