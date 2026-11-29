import type { Request, Response } from "express";
import asyncTry from "../../utils/asyncTry";
import sendResponse from "../../utils/sendResponse";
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

export const bookingController = {
  createBooking,
};
