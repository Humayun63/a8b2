import cors from "cors";
import type { Application, Request, Response } from "express";
import express from "express";
import globalErrorHandler from "./middleware/error.middleware";
import notFoundHandler from "./middleware/notFound.middleware";
import { authRoute } from "./modules/auth/auth.route";
import { bookingRoute } from "./modules/booking/booking.route";
import { eventRoute } from "./modules/event/event.route";

const app: Application = express();

const corsOptins = {
  oriign: ["https://a8b2.vercel.app"],
  optionsSuccessStatus: 200,
};

app.use(express.json());
app.use(cors(corsOptins));

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
  });
});

app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
