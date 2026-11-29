import { RequestHandler } from "express";
import { bookingService } from "./booking.service";
const createBooking: RequestHandler = async (req, res) => {
  try {
    const userId = req.user?.id;
    // console.log(userId,"userid");
    const result = await bookingService.createBookingIntoDB(
      Number(userId),
      req.body,
    );
    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
      error: error,
    });
  }
};

const getBookings: RequestHandler = async (req, res) => {
  try {
    const id = req.user?.id;

    if (!id) {
      throw new Error("User id not found");
    }
    const result = await bookingService.getAllBookingFromDB(id);
    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
      error: error,
    });
  }
};

const cancleBooking: RequestHandler = async (req, res) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = req.user?.id;

    const result = await bookingService.cancleBooking(
      bookingId,
      userId as number,
    );
    res.status(200).json({
      success:true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
      error: error,
    });
  }
};

export const bookingController = {
  createBooking,
  getBookings,
  cancleBooking,
};
