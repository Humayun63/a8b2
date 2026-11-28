import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";

const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 400));
};

export default notFoundHandler;
