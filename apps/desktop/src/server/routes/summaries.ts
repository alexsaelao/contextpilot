import { Hono } from "hono";
import { summaryRepository } from "../runtime";

export const summariesRoutes = new Hono();

summariesRoutes.get("/", (c) => c.json({ summaries: summaryRepository.list() }));
