import type { Request } from "express";
import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import type { TJwtPayload } from "../auth/auth.interface";
import type { IEvent } from "../event/event.interface";
import type { IBooking, TCreateBookingPayload } from "./booking.interface";

const createBookingIntoDB = async (
  req: Request,
  payload: TCreateBookingPayload,
) => {
  const { event_id, tickets_booked } = payload;

  if (!event_id || !tickets_booked || !req?.user?.id) {
    throw new AppError("Validation failure", 400);
  }

  const eventQuery = await pool.query(`SELECT * FROM events WHERE id=$1`, [
    event_id,
  ]);

  if (eventQuery.rowCount === 0) {
    throw new AppError("Event Not Found!", 404);
  }

  const event = eventQuery.rows[0] as IEvent;

  if (req.user.id === event.organizer_id) {
    throw new AppError("Organizers cannot book their own events", 403);
  }

  if (new Date(event.date) < new Date()) {
    throw new AppError("Event already passed", 400);
  }

  if (event.available_seats < tickets_booked) {
    throw new AppError("Insufficient seats", 400);
  }

  const totalPrice = event.price * tickets_booked;
  const remainingSeats = event.available_seats - tickets_booked;

  const result = await pool.query(
    `
        INSERT INTO bookings(event_id, attendee_id, tickets_booked, total_price) VALUES($1, $2, $3, $4) RETURNING *
    `,
    [event_id, req.user.id, tickets_booked, totalPrice],
  );

  const eventSeatDecriment = await pool.query(
    `
        UPDATE events 
        SET
            available_seats = $1,
            updated_at = NOW()
        WHERE id=$2 RETURNING *
    `,
    [remainingSeats, event_id],
  );

  return result;
};

const getBookingByIDFromDB = async (id: string | number) => {
  if (isNaN(Number(id))) {
    throw new AppError("Invalid id", 400);
  }

  const result = await pool.query(
    `
      SELECT * FROM bookings WHERE id=$1
    `,
    [id],
  );

  if (result.rowCount === 0) {
    throw new AppError("Bookings not found", 404);
  }

  return result;
};

const cancleBookingIntoDB = async (id: string | number, user: TJwtPayload) => {
  const booking = (await getBookingByIDFromDB(id)).rows[0] as IBooking;
  if (booking.attendee_id !== user.id) {
    throw new AppError("Booking belongs to another user", 403);
  }

  if (booking.status === "cancelled") {
    throw new AppError("Booking already cancled", 409);
  }

  const eventQuery = await pool.query(
    `
      SELECT * FROM events WHERE id=$1
    `,
    [booking.event_id],
  );

  const event = eventQuery.rows[0] as IEvent;

  if (new Date(event.date) < new Date()) {
    throw new AppError("Event already passe", 400);
  }

  const availableSeats = event.available_seats + booking.tickets_booked;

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

  const updateEvent = await pool.query(
    `
      UPDATE events 
        SET
          available_seats = $1,
          updated_at = NOW() 
        WHERE id = $2
    `,
    [availableSeats, event.id],
  );

  return result;
};

const getAllBookingsByUserFromDB = async (user: TJwtPayload) => {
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
    [user.id],
  );

  return result;
};

export const bookingService = {
  createBookingIntoDB,
  cancleBookingIntoDB,
  getAllBookingsByUserFromDB,
};
