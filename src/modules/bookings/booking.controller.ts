import type { RequestHandler } from "express";

import { bookingService } from "./booking.service";
import { sendResponse } from "../../utils/sendResponse";
import { AppError } from "../../utils/appError";

const createBooking: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      throw new AppError(401, "User not authenticated");
    }

    const result = await bookingService.createBookingIntoDB(
      Number(userId),
      req.body,
    );

    return sendResponse(res, 201, "Tickets booked successfully", result);
  } catch (error) {
    next(error);
  }
};

const getBookings: RequestHandler = async (req, res, next) => {
  try {
    const id = req.user?.id;

    if (!id) {
      throw new AppError(401, "User not authenticated");
    }

    const result = await bookingService.getAllBookingFromDB(Number(id));

    return sendResponse(res, 200, "Bookings retrieved successfully", result);
  } catch (error) {
    next(error);
  }
};

const cancelBooking: RequestHandler = async (req, res, next) => {
  try {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw new AppError(400, "Invalid booking ID");
    }
    const userId = req.user?.id;

    if (!userId) {
      throw new AppError(401, "User not authenticated");
    }

    const result = await bookingService.cancleBooking(
      bookingId,
      Number(userId),
    );

    return sendResponse(res, 200, "Booking cancelled successfully", result);
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  createBooking,
  getBookings,
  cancelBooking,
};
