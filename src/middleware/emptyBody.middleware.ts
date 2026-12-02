import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";

const emptyBody = () => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.body || Object.keys(req.body).length === 0) {
        throw new AppError("Validation failure", 400, [
          {
            field: "payload",
            message: "payload cannot be empty",
          },
        ]);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default emptyBody;
