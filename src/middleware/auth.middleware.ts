import { RequestHandler, Request, Response, NextFunction } from "express";
import { jwtHelper } from "../utils/jwtHelpers";
import { JwtPayload } from "jsonwebtoken";
const verifyToken: RequestHandler = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new Error("Access Denied! Token Not Found!!");
  }
  try {
    const decoded = jwtHelper.verifyToken(authHeader);
    // console.log(decoded);
    req.user = decoded as JwtPayload;
    next();
  } catch (error: any) {
    res.status(401).json({
      success: false,
      message:error.message || "Invalid or expired token",
    });
  }
};

const authorizedRoles = (...role: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !role.includes(req.user.role)) {
     return res.status(403).json({
        success: false,
        message: "Forbidden: You don't have access!",
      });
    }
    next();
  };
};

export const authMiddleware = {
  verifyToken,
  authorizedRoles,
};
