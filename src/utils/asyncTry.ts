import type { NextFunction, Request, Response } from "express";
import type { TErrorResponse } from "../middleware/error.middleware";
import AppError from "./AppError";

type TAsyncTry = (
  req: Request,
  res: Response,
  next: NextFunction,
) => Promise<void>;

const asyncTry = (fn: TAsyncTry) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      const code = error instanceof AppError ? error.statusCode : 500;

      const data: TErrorResponse = {
        success: false,
        message:
          error instanceof AppError ? error.message : "Internal Server Error",
      };

      if (error instanceof AppError && error.errors) {
        data.errors = error.errors;
      }

      res.status(code).json(data);
    }
  };
};

export default asyncTry;
