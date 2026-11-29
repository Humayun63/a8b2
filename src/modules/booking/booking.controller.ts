import type { Request, Response } from "express";
import asyncTry from "../../utils/asyncTry";
import sendResponse from "../../utils/sendResponse";
import type { TJwtPayload } from "../auth/auth.interface";
import type { IBooking } from "./booking.interface";
import { bookingService } from "./booking.service";

const createBooking = asyncTry(async (req: Request, res: Response) => {
  const result = await bookingService.createBookingIntoDB(req, req.body);
  const booking = result?.rows[0] as IBooking;

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Tickets booked successfully",
    data: booking,
  });
});

const cancelBooking = asyncTry(async (req: Request, res: Response) => {
  const result = await bookingService.cancleBookingIntoDB(
    req.params.id as string,
    req.user as TJwtPayload,
  );
  const booking = result?.rows[0] as IBooking;

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Booking cancelled successfully",
    data: booking,
  });
});

const getAllBookingsByUser = asyncTry(async (req: Request, res: Response) => {
  const result = await bookingService.getAllBookingsByUserFromDB(
    req.user as TJwtPayload,
  );
  const bookings = result?.rows as IBooking[];

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
});

export const bookingController = {
  createBooking,
  cancelBooking,
  getAllBookingsByUser,
};
