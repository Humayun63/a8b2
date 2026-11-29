import type { Request, Response } from "express";
import asyncTry from "../../utils/asyncTry";
import sendResponse from "../../utils/sendResponse";
import type { IEvent } from "./event.interface";
import { eventService } from "./event.service";

const createEvent = asyncTry(async (req: Request, res: Response) => {
  const result = await eventService.createEventIntoDB(req, req.body);
  const event = result?.rows[0] as IEvent;

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Event created successfully",
    data: event,
  });
});

export const eventController = {
  createEvent,
};
