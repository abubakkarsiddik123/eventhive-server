import { RequestHandler } from "express";
import { eventService } from "./event.service";

const createEvent: RequestHandler = async (req, res) => {
  try {
    // console.log(req.user,"req user");
    const organizerId = req.user?.id;
    // console.log(organizerId,"organizerId");

    if (!organizerId) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const result = await eventService.createEventIntoDB(
      req.body,
      Number(organizerId),
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getEvent:RequestHandler=async(req,res)=>{
try {
  const result=
  
} catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const eventController = {
  createEvent,
};