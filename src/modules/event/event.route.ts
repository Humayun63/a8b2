import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import emptyBody from "../../middleware/emptyBody.middleware";
import { UserRole } from "../auth/auth.interface";
import { eventController } from "./event.controller";

const router = Router();

router.post(
  "/",
  auth(UserRole.ORGANIZER),
  emptyBody(),
  eventController.createEvent,
);

router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventByID);

router.patch(
  "/:id",
  auth(UserRole.ORGANIZER),
  emptyBody(),
  eventController.updateEventByID,
);

router.delete(
  "/:id",
  auth(UserRole.ORGANIZER),
  eventController.deleteEventByID,
);

export const eventRoute = router;
