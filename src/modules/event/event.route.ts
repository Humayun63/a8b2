import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import emptyBody from "../../middleware/emptyBody.middleware";
import { UserRole } from "../auth/auth.interface";
import { eventController } from "./event.controller";

const router = Router();

router.post(
  "/",
  emptyBody(),
  auth(UserRole.ORGANIZER),
  eventController.createEvent,
);

router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventByID);

router.patch(
  "/:id",
  emptyBody(),
  auth(UserRole.ORGANIZER),
  eventController.updateEventByID,
);

export const eventRoute = router;
