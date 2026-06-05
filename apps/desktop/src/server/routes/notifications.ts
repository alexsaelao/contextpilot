import { Hono } from "hono";
import { notificationRepository } from "../runtime";

export const notificationsRoutes = new Hono();

notificationsRoutes.get("/", (c) => {
  return c.json({ notifications: notificationRepository.list() });
});

notificationsRoutes.post("/:id/read", (c) => {
  const id = c.req.param("id");
  notificationRepository.markAsRead(id);

  return c.json({ id, isRead: true });
});
