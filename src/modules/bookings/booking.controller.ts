import { RequestHandler } from 'express';
import { bookingService } from './booking.service';
const createBooking:RequestHandler=async(req,res)=>{
try {
    
    const userId=req.user?.id
    // console.log(userId,"userid");
    const result=await bookingService.createBookingIntoDB(
        Number(userId)
        ,req.body)
    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
} catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
      error:error
    });
  }
};

export const bookingController={
    createBooking,
}