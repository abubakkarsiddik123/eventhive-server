import { RequestHandler } from "express";
import { eventService } from "./event.service";


const createEvent: RequestHandler = async (req, res) => {
  try {
    // console.log(req.user,"req user");
    const organizerId = req.user?.id;
    // console.log(typeof organizerId,"organizerId");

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
      error:error
    });
  }
};

const getEvent:RequestHandler=async(req,res)=>{
try {
  const result=await eventService.getEventsFromDB()
  res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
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

const getSingleEvent:RequestHandler=async(req,res)=>{
try {
  const {id}=req.params
  // console.log(id,"id");
  const result=await eventService.getSingleEvent(id as string)
   res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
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

const updateEvent:RequestHandler=async(req,res)=>{
try {
  const {id}=req.params
  const result=await eventService.updateEvent(id as string ,req.body)
     res.send({
      message: "Book updated successfully",
      // data: result,
    });
} catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
      error:error
    });
  }
};


export const eventController = {
  createEvent,
  getEvent,
  getSingleEvent
};