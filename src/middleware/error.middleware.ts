import type { NextFunction, Request, Response } from "express";
import AppError, { type TError } from "../utils/AppError";

export type TErrorResponse = {
  success: boolean;
  message: string;
  errors?: TError[];
};

const globalErrorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const statusCode = err instanceof AppError ? err.statusCode : 500;

  const data: TErrorResponse = {
    success: false,
    message: err.message || "Internal Server Error",
  };

  if (err instanceof AppError && err.errors) {
    data.errors = err.errors;
  }

  res.status(statusCode).json(data);
};

export default globalErrorHandler;
