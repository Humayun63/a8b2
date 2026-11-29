import type { Request, Response } from "express";
import asyncTry from "../../utils/asyncTry";
import sendResponse from "../../utils/sendResponse";
import type { TJwtPayload } from "../auth/auth.interface";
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

const getAllEvents = asyncTry(async (req: Request, res: Response) => {
  const result = await eventService.getEventsFromDB(req);
  const events = result?.rows as IEvent[];

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Events retrieved successfully",
    data: events,
  });
});

const getEventByID = asyncTry(async (req: Request, res: Response) => {
  const result = await eventService.getEventByIDFromDB(req.params.id as string);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event retrieved successfully",
    data: result.rows[0],
  });
});

const updateEventByID = asyncTry(async (req: Request, res: Response) => {
  const result = await eventService.updateEventIntoDB(
    req.params.id as string,
    req.body,
    req.user as TJwtPayload,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event updated successfully",
    data: result.rows[0],
  });
});

const deleteEventByID = asyncTry(async (req: Request, res: Response) => {
  const result = await eventService.deleteEventFromDB(
    req.params.id as string,
    req.user as TJwtPayload,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event deleted successfully",
    data: null,
  });
});

export const eventController = {
  createEvent,
  getAllEvents,
  getEventByID,
  updateEventByID,
  deleteEventByID,
};
