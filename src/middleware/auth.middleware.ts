import { RequestHandler, Request, Response, NextFunction } from "express";
import { jwtHelper } from "../utils/jwtHelpers";
import { JwtPayload } from "jsonwebtoken";
import { AppError } from "../utils/appError";
const verifyToken: RequestHandler = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new AppError(401, "Access Denied! Token Not Found!");
  }

  try {
    const decoded = jwtHelper.verifyToken(authHeader);

    req.user = decoded as JwtPayload;

    next();
  } catch (error) {
    next(new AppError(401, "Invalid or expired token"));
  }
};

const authorizedRoles = (...roles: string[]): RequestHandler => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError(403, "Forbidden: You don't have access!")
      );
    }

    next();
  };
};

export const authMiddleware = {
  verifyToken,
  authorizedRoles,
};
