import type { Request } from "express";
import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import type { IEvent } from "../event/event.interface";
import type { TCreateBookingPayload } from "./booking.interface";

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

export const bookingService = {
  createBookingIntoDB,
};
