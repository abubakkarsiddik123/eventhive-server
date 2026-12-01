import type { RequestHandler } from "express";

import { authService } from "./auth.service";
import { sendResponse } from "../../utils/sendResponse";

const register: RequestHandler = async (req, res, next) => {
  try {
    const result = await authService.signup(req.body);

    return sendResponse(
      res,
      201,
      "User registered successfully",
      result
    );
  } catch (error) {
    next(error);
  }
};

const login: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const result = await authService.login(email, password);

    return sendResponse(
      res,
      200,
      "Login successful",
      result
    );
  } catch (error) {
    next(error);
  }
};

export const authController = {
  register,
  login,
};