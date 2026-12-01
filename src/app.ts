import express from 'express';
import cors from "cors"
import authRouter from './modules/auth/auth.route';
import eventRouter from './modules/event/event.route';
import bookingRouter from './modules/bookings/booking.route';
import { notFoundMiddleware } from './middleware/notFound.middleware';
import { errorMiddleware } from './middleware/error.middleware';



const app = express()

app.use(express.json())
app.use(cors())

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.use("/api/v1/auth",authRouter)
app.use("/api/v1/events",eventRouter)
app.use("/api/v1/bookings",bookingRouter)


app.use(notFoundMiddleware)

app.use(errorMiddleware)

export default app