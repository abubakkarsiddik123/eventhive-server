import { Router } from 'express';
import { eventController } from './event.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { authController } from '../auth/auth.controller';
const eventRouter=Router()

eventRouter.post("/",authMiddleware.verifyToken,authMiddleware.authorizedRoles("organizer"), eventController.createEvent)
eventRouter.get("/",eventController.getEvent)
eventRouter.get("/:id",eventController.getSingleEvent)
export default eventRouter