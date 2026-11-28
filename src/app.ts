import cors from "cors";
import type { Application, Request, Response } from "express";
import express from "express";

const app: Application = express();

const corsOptins = {
  oriign: ["http://localhost:5000"],
  optionsSuccessStatus: 200,
};

app.use(express.json());
app.use(cors(corsOptins));

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
  });
});

export default app;
