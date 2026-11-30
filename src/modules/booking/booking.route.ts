import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import emptyBody from "../../middleware/emptyBody.middleware";
import { UserRole } from "../auth/auth.interface";
import { bookingController } from "./booking.controller";

const router = Router();

router.post(
  "/",
  auth(UserRole.ORGANIZER, UserRole.ATTENDEE),
  emptyBody(),
  bookingController.createBooking,
);

router.patch(
  "/:id/cancel",
  auth(UserRole.ATTENDEE, UserRole.ORGANIZER),
  bookingController.cancelBooking,
);

router.get(
  "/",
  auth(UserRole.ATTENDEE, UserRole.ORGANIZER),
  bookingController.getAllBookingsByUser,
);

export const bookingRoute = router;
