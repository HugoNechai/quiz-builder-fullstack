import { Router } from "express";

export const healthRouter = Router();

healthRouter.get("/health", (_req, res) => {
  res.json({ ok: true });
});

healthRouter.get("/", (_req, res) => {
  res.json({ ok: true, message: "API is running" });
});