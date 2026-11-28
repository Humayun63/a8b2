import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import { validateSignupPayload } from "../../utils/validation";
import type { TSignupPayload } from "./auth.interface";

const getUserByEmailFromDB = async (email: string) => {
  const result = await pool.query(
    `
      SELECT * FROM users WHERE email=$1
    `,
    [email],
  );

  return result;
};

const CreateUserToDB = async (payload: TSignupPayload) => {
  const { name, email, password, role } = payload;

  if (!validateSignupPayload(payload)) {
    throw new AppError("Validation failure", 400);
  }

  const existingUser = await getUserByEmailFromDB(email);

  if (existingUser.rowCount === 1) {
    throw new AppError("Email already registered", 409);
  }

  const hashPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
        INSERT INTO users (name, email, password, role) VALUES
        ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *
    `,
    [name, email, hashPassword, role],
  );

  delete result.rows[0].password;
  return result;
};
export const authService = {
  CreateUserToDB,
};
