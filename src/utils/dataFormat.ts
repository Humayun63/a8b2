import type { IUser } from "../modules/auth/auth.interface";

export const formatSignupResData = (user: IUser) => {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    created_at: user.created_at,
    updated_at: user.updated_at,
  };
};
