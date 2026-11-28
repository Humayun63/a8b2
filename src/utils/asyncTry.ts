import type { NextFunction, Request, Response } from "express";
import AppError from "./AppError";
import sendResponse from "./sendResponse";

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
      console.error(error);

      const code = error instanceof AppError ? error.statusCode : 500;
      sendResponse(res, {
        statusCode: code,
        success: false,
        message:
          error instanceof AppError ? error.message : "Internal Server Error",
      });
    }
  };
};

export default asyncTry;
