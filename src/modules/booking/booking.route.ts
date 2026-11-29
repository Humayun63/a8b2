import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import emptyBody from "../../middleware/emptyBody.middleware";
import { UserRole } from "../auth/auth.interface";
import { bookingController } from "./booking.controller";

const router = Router();

router.post(
  "/",
  emptyBody(),
  auth(UserRole.ORGANIZER, UserRole.ATTENDEE),
  bookingController.createBooking,
);

export const bookingRoute = router;
