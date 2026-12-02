import type { Request } from "express";
import AppError from "../../utils/AppError";
import { validateBookingCreatePayload } from "../../utils/validation";
import type { TJwtPayload } from "../auth/auth.interface";
import type { IEvent } from "../event/event.interface";
import { eventRepository } from "../event/event.repository";
import type {
  IBooking,
  TBookingID,
  TCreateBookingPayload,
} from "./booking.interface";
import { bookingRepository } from "./booking.repository";

const createBookingIntoDB = async (
  req: Request,
  payload: TCreateBookingPayload,
) => {
  const { event_id, tickets_booked } = payload;

  if (validateBookingCreatePayload(payload) || !req?.user?.id) {
    throw new AppError("Validation failure", 400);
  }

  const eventQuery = await eventRepository.get(event_id);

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

  const result = await bookingRepository.create(
    event_id,
    req.user.id,
    tickets_booked,
    totalPrice,
  );

  const eventSeatDecriment = await eventRepository.update({
    id: event_id,
    available_seats: remainingSeats,
  });

  return result;
};

const getBookingByIDFromDB = async (id: TBookingID) => {
  if (isNaN(Number(id))) {
    throw new AppError("Invalid id", 400);
  }

  const result = await bookingRepository.get(id);

  if (result.rowCount === 0) {
    throw new AppError("Bookings not found", 404);
  }

  return result;
};

const cancleBookingIntoDB = async (id: TBookingID, user: TJwtPayload) => {
  const booking = (await getBookingByIDFromDB(id)).rows[0] as IBooking;
  if (booking.attendee_id !== user.id) {
    throw new AppError("Booking belongs to another user", 403);
  }

  if (booking.status === "cancelled") {
    throw new AppError("Booking already cancled", 409);
  }

  const eventQuery = await eventRepository.get(booking.event_id);

  const event = eventQuery.rows[0] as IEvent;

  if (new Date(event.date) < new Date()) {
    throw new AppError("Event already passe", 400);
  }

  const availableSeats = event.available_seats + booking.tickets_booked;

  const result = await bookingRepository.cancel(id);

  const updateEvent = await eventRepository.update({
    id: event.id,
    available_seats: availableSeats,
  });

  return result;
};

const getAllBookingsByUserFromDB = async (user: TJwtPayload) => {
  const result = await bookingRepository.getByUser(user.id);

  return result;
};

export const bookingService = {
  createBookingIntoDB,
  cancleBookingIntoDB,
  getAllBookingsByUserFromDB,
};
