import {
  UserRole,
  type TLoginPayload,
  type TSignupPayload,
} from "../modules/auth/auth.interface";
import type { TCreateBookingPayload } from "../modules/booking/booking.interface";
import type {
  TCreateEventPayload,
  TUpdateEventPayload,
} from "../modules/event/event.interface";
import AppError, { type TError } from "./AppError";

export const validateSignupPayload = (payload: TSignupPayload) => {
  const { name, email, password, role } = payload;

  let errors: TError[] = [];

  if (typeof name !== "string") {
    errors.push({
      field: "name",
      message: "name should be a string",
    });
  } else if (!name.trim()) {
    errors.push({
      field: "name",
      message: "name is required",
    });
  }

  if (typeof email !== "string") {
    errors.push({
      field: "email",
      message: "email should be a string",
    });
  } else if (!email.trim()) {
    errors.push({
      field: "email",
      message: "email is required",
    });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({
      field: "email",
      message: "email is invalid",
    });
  }

  if (typeof password !== "string") {
    errors.push({
      field: "password",
      message: "password should be a string",
    });
  } else if (!password.trim()) {
    errors.push({
      field: "password",
      message: "password is required",
    });
  }

  if (
    role !== undefined &&
    ![UserRole.ATTENDEE, UserRole.ORGANIZER].includes(role)
  ) {
    errors.push({
      field: "role",
      message: "role must be either attendee or organizer",
    });
  }

  if (errors.length) {
    throw new AppError("Validation Error", 400, errors);
  }

  return true;
};

export const validateLoginPayload = (payload: TLoginPayload) => {
  const { email, password } = payload;

  const errors: TError[] = [];

  if (typeof email !== "string") {
    errors.push({
      field: "email",
      message: "email should be a string",
    });
  } else if (!email.trim()) {
    errors.push({
      field: "email",
      message: "email is required",
    });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({
      field: "email",
      message: "email is invalid",
    });
  }

  if (typeof password !== "string") {
    errors.push({
      field: "password",
      message: "password should be a string",
    });
  } else if (!password.trim()) {
    errors.push({
      field: "password",
      message: "password is required",
    });
  }

  if (errors.length > 0) {
    throw new AppError("Validation Error", 400, errors);
  }

  return true;
};

export const validateEventCreatePayload = (payload: TCreateEventPayload) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const errors: TError[] = [];

  if (typeof title !== "string") {
    errors.push({
      field: "title",
      message: "title should be a string",
    });
  } else if (!title.trim()) {
    errors.push({
      field: "title",
      message: "title is required",
    });
  }

  if (typeof description !== "string") {
    errors.push({
      field: "description",
      message: "description should be a string",
    });
  } else if (!description.trim()) {
    errors.push({
      field: "description",
      message: "description is required",
    });
  }

  if (typeof category !== "string") {
    errors.push({
      field: "category",
      message: "category should be a string",
    });
  } else if (!category.trim()) {
    errors.push({
      field: "category",
      message: "category is required",
    });
  }

  if (typeof date !== "string") {
    errors.push({
      field: "date",
      message: "date should be a string",
    });
  } else if (!date.trim()) {
    errors.push({
      field: "date",
      message: "date is required",
    });
  } else if (isNaN(Date.parse(date))) {
    errors.push({
      field: "date",
      message: "date is invalid",
    });
  }

  if (typeof location !== "string") {
    errors.push({
      field: "location",
      message: "location should be a string",
    });
  } else if (!location.trim()) {
    errors.push({
      field: "location",
      message: "location is required",
    });
  }

  if (typeof total_seats !== "number") {
    errors.push({
      field: "total_seats",
      message: "total_seats should be a number",
    });
  } else if (total_seats <= 0) {
    errors.push({
      field: "total_seats",
      message: "total_seats must be greater than 0",
    });
  }

  if (typeof price !== "number") {
    errors.push({
      field: "price",
      message: "price should be a number",
    });
  } else if (price < 0) {
    errors.push({
      field: "price",
      message: "price cannot be negative",
    });
  }

  if (errors.length > 0) {
    throw new AppError("Validation Error", 400, errors);
  }

  return true;
};

export const validateUpdateEventPayload = (payload: TUpdateEventPayload) => {
  const validFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  const errors: TError[] = [];
  const keys = Object.keys(payload);

  if (keys.length === 0) {
    errors.push({
      field: "payload",
      message: "at least one field is required",
    });
  }

  for (const key of keys) {
    if (!validFields.includes(key)) {
      errors.push({
        field: key,
        message: "invalid field",
      });
    }
  }

  if (payload.title !== undefined) {
    if (typeof payload.title !== "string") {
      errors.push({
        field: "title",
        message: "title should be a string",
      });
    } else if (!payload.title.trim()) {
      errors.push({
        field: "title",
        message: "title is required",
      });
    }
  }

  if (payload.description !== undefined) {
    if (typeof payload.description !== "string") {
      errors.push({
        field: "description",
        message: "description should be a string",
      });
    } else if (!payload.description.trim()) {
      errors.push({
        field: "description",
        message: "description is required",
      });
    }
  }

  if (payload.category !== undefined) {
    if (typeof payload.category !== "string") {
      errors.push({
        field: "category",
        message: "category should be a string",
      });
    } else if (!payload.category.trim()) {
      errors.push({
        field: "category",
        message: "category is required",
      });
    }
  }

  if (payload.date !== undefined) {
    if (typeof payload.date !== "string") {
      errors.push({
        field: "date",
        message: "date should be a string",
      });
    } else if (!payload.date.trim()) {
      errors.push({
        field: "date",
        message: "date is required",
      });
    } else if (isNaN(Date.parse(payload.date))) {
      errors.push({
        field: "date",
        message: "date is invalid",
      });
    }
  }

  if (payload.location !== undefined) {
    if (typeof payload.location !== "string") {
      errors.push({
        field: "location",
        message: "location should be a string",
      });
    } else if (!payload.location.trim()) {
      errors.push({
        field: "location",
        message: "location is required",
      });
    }
  }

  if (payload.total_seats !== undefined) {
    if (typeof payload.total_seats !== "number") {
      errors.push({
        field: "total_seats",
        message: "total_seats should be a number",
      });
    } else if (payload.total_seats <= 0) {
      errors.push({
        field: "total_seats",
        message: "total_seats must be greater than 0",
      });
    }
  }

  if (payload.price !== undefined) {
    if (typeof payload.price !== "number") {
      errors.push({
        field: "price",
        message: "price should be a number",
      });
    } else if (payload.price < 0) {
      errors.push({
        field: "price",
        message: "price cannot be negative",
      });
    }
  }

  if (errors.length > 0) {
    throw new AppError("Validation Error", 400, errors);
  }

  return true;
};

export const validateBookingCreatePayload = (
  payload: TCreateBookingPayload,
) => {
  const { event_id, tickets_booked } = payload;

  const errors: TError[] = [];

  if (typeof tickets_booked !== "number") {
    errors.push({
      field: "tickets_booked",
      message: "tickets_booked should be a number",
    });
  } else if (tickets_booked <= 0) {
    errors.push({
      field: "tickets_booked",
      message: "tickets_booked must be greater than 0",
    });
  }

  if (isNaN(Number(event_id))) {
    errors.push({
      field: "event_id",
      message: "event_id should be a number",
    });
  }

  if (errors.length > 0) {
    throw new AppError("Validation Error", 400, errors);
  }

  return true;
};
