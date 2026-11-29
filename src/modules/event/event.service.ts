import type { Request } from "express";
import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import {
  validateEventCreatePayload,
  validateUpdateEventPayload,
} from "../../utils/validation";
import type { TJwtPayload } from "../auth/auth.interface";
import type {
  IEvent,
  TCreateEventPayload,
  TUpdateEventPayload,
} from "./event.interface";

const createEventIntoDB = async (
  req: Request,
  payload: TCreateEventPayload,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  if (!validateEventCreatePayload(payload)) {
    throw new AppError("Validation failure", 400);
  }

  const result = await pool.query(
    `
            INSERT INTO events(title, description, category, date, location, total_seats, price, available_seats, organizer_id) VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *
        
        `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      total_seats,
      req.user?.id,
    ],
  );

  return result;
};

const getEventsFromDB = async (req: Request) => {
  const result = await pool.query(
    `
       SELECT * FROM events 
       WHERE title ILIKE $1 OR description ILIKE $1
    `,
    [`%${req.query.search ?? ""}%`],
  );

  return result;
};

const getEventByIDFromDB = async (id: string | number) => {
  if (isNaN(Number(id))) {
    throw new AppError("Invalid id", 400);
  }

  const result = await pool.query(
    `
       SELECT 
        events.*,
        json_build_object(
            'id', users.id,
            'name', users.name,
            'email', users.email
        ) as organizer
       FROM events 
       INNER JOIN users ON events.organizer_id = users.id
       WHERE events.id = $1
    `,
    [id],
  );

  if (result.rowCount === 0) {
    throw new AppError("Event not found", 404);
  }

  return result;
};

const updateEventIntoDB = async (
  id: string,
  payload: TUpdateEventPayload,
  user: TJwtPayload,
) => {
  if (isNaN(Number(id))) {
    throw new AppError("Invalid id", 400);
  }

  if (!validateUpdateEventPayload(payload)) {
    throw new AppError("Validation failure", 400);
  }

  const { title, description, category, date, location, total_seats, price } =
    payload;

  const eventQuery = await getEventByIDFromDB(id);

  if (eventQuery.rowCount === 0) {
    throw new AppError("Event not found", 404);
  }

  const event = eventQuery.rows[0] as IEvent;

  if (event.organizer_id !== user.id) {
    throw new AppError("Not the owner", 403);
  }

  let availableSeat = event.available_seats;

  if (total_seats) {
    const bookedSeats = await pool.query(
      `
        SELECT tickets_booked FROM bookings WHERE event_id=$1 AND status='confirmed'
    `,
      [id],
    );

    if (bookedSeats.rowCount) {
      const booked = bookedSeats.rows.reduce(
        (crr, acc) => crr + Number(acc.tickets_booked),
        0,
      );

      if (total_seats < booked) {
        throw new AppError("total_seats below tickets sold", 400);
      } else {
        availableSeat = total_seats - booked;
      }
    }
  }

  const result = await pool.query(
    `
       UPDATE events 
        SET 
            title = COALESCE($1, title),
            description = COALESCE($2, description),
            category = COALESCE($3, category),
            date = COALESCE($4, date),
            location = COALESCE($5, location),
            total_seats = COALESCE($6, total_seats),
            price = COALESCE($7, price),
            available_seats = $8,
            updated_at = NOW()
        WHERE id=$9 RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      availableSeat,
      id,
    ],
  );

  return result;
};

const deleteEventFromDB = async (id: string, user: TJwtPayload) => {
  if (isNaN(Number(id))) {
    throw new AppError("Invalid id", 400);
  }

  const eventQuery = await getEventByIDFromDB(id);

  if (eventQuery.rowCount === 0) {
    throw new AppError("Event not found", 404);
  }

  const event = eventQuery.rows[0] as IEvent;

  if (event.organizer_id !== user.id) {
    throw new AppError("Not the owner", 403);
  }

  const bookedSeats = await pool.query(
    `
            SELECT tickets_booked FROM bookings WHERE event_id=$1 AND status='confirmed'
        `,
    [id],
  );

  if (bookedSeats.rowCount !== 0) {
    throw new AppError("Event has confirmed bookings ", 400);
  }

  const result = await pool.query(
    `
       DELETE FROM events WHERE id=$1
    `,
    [id],
  );

  return result;
};

export const eventService = {
  createEventIntoDB,
  getEventsFromDB,
  getEventByIDFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
