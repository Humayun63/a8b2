export enum UserRole {
  ATTENDEE = "attendee",
  ORGANIZER = "organizer",
}

export type TUserID = number | string;

export interface IUser {
  id: TUserID;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export type TSignupPayload = Pick<IUser, "name" | "email" | "password"> & {
  role?: UserRole;
};

export type TLoginPayload = Pick<IUser, "email" | "password">;

export type TJwtPayload = Pick<IUser, "id" | "role">;
