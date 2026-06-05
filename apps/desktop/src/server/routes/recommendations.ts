import { Hono } from "hono";
import { recommendationService } from "../runtime";

export const recommendationsRoutes = new Hono();

recommendationsRoutes.get("/", (c) =>
  c.json({ recommendations: recommendationService.list() }),
);
