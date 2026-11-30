import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import envConfig from "../config/env";
import type {
  IUser,
  TJwtPayload,
  UserRole,
} from "../modules/auth/auth.interface";
import { authRepository } from "../modules/auth/auth.repository";
import AppError from "../utils/AppError";

const auth = (...roles: `${UserRole}`[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        throw new AppError("Missing/invalid token", 401);
      }

      const token = authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : authHeader;

      if (!token) {
        throw new AppError("Missing/invalid token", 401);
      }

      let decode: TJwtPayload;

      try {
        decode = jwt.verify(
          token as string,
          envConfig.jwt_secret,
        ) as TJwtPayload;
      } catch (error) {
        throw new AppError("Missing/invalid token", 401);
      }

      const result = await authRepository.getByID(decode.id);

      if (result.rowCount === 0) {
        throw new AppError("User not found!", 400);
      }

      const user = result.rows[0] as IUser;

      if (!roles.includes(user.role)) {
        throw new AppError("Caller is not an organizer", 403);
      }

      req.user = decode;
      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
