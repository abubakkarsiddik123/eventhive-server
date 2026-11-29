import { Router } from 'express';
import { eventController } from './event.controller';
const eventRouter=Router()

eventRouter.post("/",eventController.createEvent)

export default eventRouter