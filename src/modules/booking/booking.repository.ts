import { pool } from "../../config/db";
import type { TUserID } from "../auth/auth.interface";
import type { TEventID } from "../event/event.interface";
import type { TBookingID } from "./booking.interface";

const create = async (
  eventID: TEventID,
  userID: TUserID,
  tickedBooked: number,
  price: number,
) => {
  const result = await pool.query(
    `
        INSERT INTO bookings(event_id, attendee_id, tickets_booked, total_price) VALUES($1, $2, $3, $4) RETURNING *
    `,
    [eventID, userID, tickedBooked, price],
  );

  return result;
};

const get = async (id: TBookingID) => {
  const result = await pool.query(
    `
      SELECT * FROM bookings WHERE id=$1
    `,
    [id],
  );

  return result;
};

const cancel = async (id: TBookingID) => {
  const result = await pool.query(
    `
      UPDATE bookings
        SET
          status = 'cancelled',
          updated_at = NOW() 
        WHERE id=$1 RETURNING *
    `,
    [id],
  );

  return result;
};

const getByUser = async (userId: TUserID) => {
  const result = await pool.query(
    `
      SELECT
        bookings.id,
        json_build_object(
          'id', events.id,
          'title', events.title,
          'date', events.date,
          'location', events.location
        ) as event,
        bookings.tickets_booked,
        bookings.total_price,
        bookings.status,
        bookings.created_at
      FROM bookings
      INNER JOIN events ON bookings.event_id = events.id
      WHERE bookings.attendee_id = $1
      ORDER BY bookings.created_at DESC
    `,
    [userId],
  );

  return result;
};

const getBookedSeatsByEvent = async (eventID: TEventID) => {
  const result = await pool.query(
    `
        SELECT tickets_booked FROM bookings WHERE event_id=$1 AND status='confirmed'
    `,
    [eventID],
  );

  return result;
};

export const bookingRepository = {
  create,
  get,
  cancel,
  getByUser,
  getBookedSeatsByEvent,
};
