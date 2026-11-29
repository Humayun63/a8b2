import type { Request } from "express";
import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import { validateEventCreatePayload } from "../../utils/validation";
import type { TCreateEventPayload } from "./event.interface";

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

const getEventByIDFromDB = async (req: Request) => {
  const id = req.params.id;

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

export const eventService = {
  createEventIntoDB,
  getEventsFromDB,
  getEventByIDFromDB,
};
