import express from "express";
import cors from "cors";

import { healthRouter } from "./routes/health.routes";
import { quizzesRouter } from "./routes/quizzes.routes";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use("/", healthRouter);
  app.use("/quizzes", quizzesRouter);

  return app;
}