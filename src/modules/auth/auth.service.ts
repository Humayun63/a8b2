import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import envConfig from "../../config/env";
import AppError from "../../utils/AppError";
import {
  validateLoginPayload,
  validateSignupPayload,
} from "../../utils/validation";
import type {
  IUser,
  TJwtPayload,
  TLoginPayload,
  TSignupPayload,
  UserRole,
} from "./auth.interface";
import { authRepository } from "./auth.repository";

const createUserToDB = async (payload: TSignupPayload) => {
  const { name, email, password, role } = payload;

  if (!validateSignupPayload(payload)) {
    // throw new AppError("Validation failure", 400);
  }

  const existingUser = await authRepository.getUser(email);

  if (existingUser.rowCount === 1) {
    throw new AppError("Email already registered", 409);
  }

  const hashPassword = await bcrypt.hash(password, 10);
  const result = await authRepository.createUser({
    name: name,
    email: email,
    password: hashPassword,
    role: role as UserRole,
  });

  return result;
};

const loginUserToDB = async (payload: TLoginPayload) => {
  const { email, password } = payload;

  if (!validateLoginPayload(payload)) {
    throw new AppError("Validation failure", 400);
  }

  const result = await authRepository.getUser(email);

  if (result.rowCount === 0) {
    throw new AppError("Invalid email or password", 401);
  }

  const user = result.rows[0] as IUser;

  const comparePassword = await bcrypt.compare(password, user.password);
  if (!comparePassword) {
    throw new AppError("Invalid email or password", 401);
  }

  const jwtPayload: TJwtPayload = {
    id: user.id,
    role: user.role,
  };

  const accessToken = jwt.sign(jwtPayload, envConfig.jwt_secret, {
    expiresIn: envConfig.jwt_expired_in,
  });

  return {
    token: accessToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  createUserToDB,
  loginUserToDB,
};
