import {
  UserRole,
  type TLoginPayload,
  type TSignupPayload,
} from "../modules/auth/auth.interface";
import type { TCreateEventPayload } from "../modules/event/event.interface";

export const validateSignupPayload = (payload: TSignupPayload) => {
  const { name, email, password, role } = payload;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password.trim()
  ) {
    return false;
  }

  if (role && ![UserRole.ATTENDEE, UserRole.ORGANIZER].includes(role)) {
    return false;
  }

  return true;
};

export const validateLoginPayload = (payload: TLoginPayload) => {
  const { email, password } = payload;
  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password.trim()
  ) {
    return false;
  }

  return true;
};

export const validateEventCreatePayload = (payload: TCreateEventPayload) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof description !== "string" ||
    !description.trim() ||
    typeof category !== "string" ||
    !category.trim() ||
    typeof date !== "string" ||
    !date.trim() ||
    isNaN(Date.parse(date)) ||
    typeof location !== "string" ||
    !location.trim() ||
    typeof total_seats !== "number" ||
    total_seats <= 0 ||
    typeof price !== "number" ||
    price < 0
  ) {
    return false;
  }

  return true;
};
