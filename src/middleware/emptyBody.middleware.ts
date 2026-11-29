import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";

const emptyBody = () => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.body) {
        throw new AppError("Validation failure", 400);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default emptyBody;
