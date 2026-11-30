import { pool } from "../../config/db";
import type { TSignupPayload } from "./auth.interface";

const getUser = async (email: string) => {
  const result = await pool.query(
    `
      SELECT * FROM users WHERE email=$1
    `,
    [email],
  );

  return result;
};

const createUser = async (payload: TSignupPayload) => {
  const { name, email, password, role } = payload;
  const result = await pool.query(
    `
        INSERT INTO users (name, email, password, role) VALUES
        ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *
    `,
    [name, email, password, role],
  );

  delete result.rows[0].password;
  return result;
};

export const authRepository = {
  getUser,
  createUser,
};
