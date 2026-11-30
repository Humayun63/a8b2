import type { Request } from "express";
import AppError from "../../utils/AppError";
import {
  validateEventCreatePayload,
  validateUpdateEventPayload,
} from "../../utils/validation";
import type { TJwtPayload, TUserID } from "../auth/auth.interface";
import { bookingRepository } from "../booking/booking.repository";
import type {
  IEvent,
  TCreateEventPayload,
  TUpdateEventPayload,
} from "./event.interface";
import { eventRepository } from "./event.repository";

const createEventIntoDB = async (
  req: Request,
  payload: TCreateEventPayload,
) => {
  if (!validateEventCreatePayload(payload)) {
    throw new AppError("Validation failure", 400);
  }

  const result = await eventRepository.create({
    ...payload,
    organizer_id: req.user?.id as TUserID,
  });

  return result;
};

const getEventsFromDB = async (req: Request) => {
  const result = await eventRepository.getAll(req.query.search as string);

  return result;
};

const getEventByIDFromDB = async (id: string | number) => {
  if (isNaN(Number(id))) {
    throw new AppError("Invalid id", 400);
  }

  const result = await eventRepository.getWithUser(id);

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

  const { total_seats } = payload;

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
    const bookedSeats = await bookingRepository.getBookedSeatsByEvent(id);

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
    } else {
      availableSeat = total_seats;
    }
  }

  const result = eventRepository.update({
    ...payload,
    available_seats: availableSeat,
    id: id,
  });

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

  const bookedSeats = await bookingRepository.getBookedSeatsByEvent(id);

  if (bookedSeats.rowCount !== 0) {
    throw new AppError("Event has confirmed bookings ", 400);
  }

  const result = await eventRepository.deleteEvent(id);

  return result;
};

export const eventService = {
  createEventIntoDB,
  getEventsFromDB,
  getEventByIDFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
