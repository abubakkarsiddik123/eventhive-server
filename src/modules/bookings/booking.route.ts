import { Router } from 'express';
import { bookingController } from './booking.controller';
import { jwtHelper } from '../../utils/jwtHelpers';
import { authMiddleware } from '../../middleware/auth.middleware';
const bookingRouter=Router();
bookingRouter.post("/", authMiddleware.verifyToken,authMiddleware.authorizedRoles("attendee", "organizer"), bookingController.createBooking)

export default bookingRouter