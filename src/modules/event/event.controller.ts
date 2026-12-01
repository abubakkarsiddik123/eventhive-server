
import { RequestHandler } from 'express';
import { eventService } from "./event.service";
import { sendResponse } from '../../utils/sendResponse';
import { AppError } from '../../utils/appError';


const createEvent: RequestHandler = async (req, res, next) => {
  try {
    // console.log(req.user,"req user");
    const organizerId = req.user?.id;
    // console.log(typeof organizerId,"organizerId");

    if (!organizerId) {
      throw new AppError(401, "Unauthorized");
    }

    const result = await eventService.createEventIntoDB(
      req.body,
      Number(organizerId),
    );

    return sendResponse(res, 201, "Event created successfully", result);
  } catch (error) {
    next(error);
  }
};

const getEvent: RequestHandler = async (req, res, next) => {
  try {
    const result = await eventService.getEventsFromDB();

    return sendResponse(res, 200, "Events retrieved successfully", result);
  } catch (error) {
    next(error);
  }
};

const getSingleEvent: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await eventService.getSingleEvent(id as string);

    if (!result) {
      throw new AppError(404, "Event not found");
    }

    return sendResponse(res, 200, "Event retrieved successfully", result);
  } catch (error) {
    next(error);
  }
};

const updateEvent: RequestHandler = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    // console.log(typeof eventId,"eventId with req.params");

    const userId = req.user?.id;
    // console.log(typeof userId,"userId with req.user.id");

    if (!userId) {
      throw new AppError(401, "Unauthorized");
    }

    const result = await eventService.updateEvent(
      eventId as string,
      userId,
      req.body
    );

    return sendResponse(res, 200, "Event updated successfully", result);
  } catch (error) {
    next(error);
  }
};

const deleteEvent: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    // console.log(id,"id");

    if (!userId) {
      throw new AppError(401, "Unauthorized");
    }

    await eventService.deleteEvent(id as string, userId);

    return sendResponse(res, 200, "Event deleted successfully", null);
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEvent,
  getEvent,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
