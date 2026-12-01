
import { ErrorRequestHandler } from "express";
import { AppError } from "../utils/appError";

export const errorMiddleware: ErrorRequestHandler = (
  err,
  req,
  res,
  next
) => {
  let statusCode = 500;
  let message = "Internal Server Error";

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err?.code === "23505") {
    statusCode = 409;
    message = "Resource already exists";
  } else if (err?.code === "23503") {
    statusCode = 400;
    message = "Invalid related resource";
  } else {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};
