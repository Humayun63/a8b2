import {
  UserRole,
  type TLoginPayload,
  type TSignupPayload,
} from "../modules/auth/auth.interface";
import type {
  TCreateEventPayload,
  TUpdateEventPayload,
} from "../modules/event/event.interface";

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

export const validateUpdateEventPayload = (payload: TUpdateEventPayload) => {
  const validFileds = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];
  const keys = Object.keys(payload);

  if (keys.length === 0) {
    return false;
  }

  let flag = true;

  for (let key of keys) {
    if (!validFileds.includes(key)) {
      flag = false;
      break;
    }
  }

  if (!flag) {
    return false;
  }

  if (payload.title) {
    if (typeof payload.title !== "string" || !payload.title.trim()) {
      return false;
    }
  }

  if (payload.description) {
    if (
      typeof payload.description !== "string" ||
      !payload.description.trim()
    ) {
      return false;
    }
  }

  if (payload.category) {
    if (typeof payload.category !== "string" || !payload.category.trim()) {
      return false;
    }
  }

  if (payload.date) {
    if (
      typeof payload.date !== "string" ||
      !payload.date.trim() ||
      isNaN(Date.parse(payload.date))
    ) {
      return false;
    }
  }

  if (payload.location) {
    if (typeof payload.location !== "string" || !payload.location.trim()) {
      return false;
    }
  }

  if (payload.total_seats) {
    if (typeof payload.total_seats !== "number" || payload.total_seats <= 0) {
      return false;
    }
  }

  if (payload.price) {
    if (typeof payload.price !== "number" || payload.price < 0) {
      return false;
    }
  }

  return true;
};
