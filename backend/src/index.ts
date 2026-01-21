import express from "express";
import cors from "cors";

import { healthRouter } from "./routes/health.routes";
import { quizzesRouter } from "./routes/quizzes.routes";

const app = express();
app.use(cors());
app.use(express.json());

// routes
app.use(healthRouter);
app.use(quizzesRouter);

const port = process.env.PORT ? Number(process.env.PORT) : 3001;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));