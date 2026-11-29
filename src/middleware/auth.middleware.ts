import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { pool } from "../config/db";
import envConfig from "../config/env";
import type {
  IUser,
  TJwtPayload,
  UserRole,
} from "../modules/auth/auth.interface";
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

      const decode = jwt.verify(
        token as string,
        envConfig.jwt_secret,
      ) as TJwtPayload;

      const result = await pool.query(`SELECT * FROM users WHERE id=$1`, [
        decode.id,
      ]);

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
