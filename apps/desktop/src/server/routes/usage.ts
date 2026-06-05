import { Hono } from "hono";
import { usageHistoryRepository } from "../runtime";

export const usageRoutes = new Hono();

usageRoutes.get("/", (c) => c.json({ usageHistory: usageHistoryRepository.list() }));
