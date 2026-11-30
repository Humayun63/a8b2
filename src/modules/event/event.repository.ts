import { pool } from "../../config/db";
import type { TEventID, TUpdateEventPayload } from "./event.interface";

const get = async (id: TEventID) => {
  const result = await pool.query(`SELECT * FROM events WHERE id=$1`, [id]);

  return result;
};

const getAll = async (searchQuery?: string) => {
  const result = await pool.query(
    `
       SELECT * FROM events 
       WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC
    `,
    [`%${searchQuery ?? ""}%`],
  );

  return result;
};

const getWithUser = async (id: TEventID) => {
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

  return result;
};

const create = async (payload: TUpdateEventPayload) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = payload;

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
      organizer_id,
    ],
  );

  return result;
};

const update = async (payload: TUpdateEventPayload) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    available_seats,
    id,
  } = payload;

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
            available_seats = COALESCE($8, available_seats),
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
      available_seats,
      id,
    ],
  );

  return result;
};

const deleteEvent = async (id: TEventID) => {
  const result = await pool.query(
    `
       DELETE FROM events WHERE id=$1
    `,
    [id],
  );

  return result;
};

export const eventRepository = {
  create,
  update,
  get,
  getAll,
  getWithUser,
  deleteEvent,
};
