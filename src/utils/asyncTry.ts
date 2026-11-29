import type { NextFunction, Request, Response } from "express";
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

      res.status(code).json({
        success: false,
        message:
          error instanceof AppError ? error.message : "Internal Server Error",
        errors: [error],
      });
    }
  };
};

export default asyncTry;
