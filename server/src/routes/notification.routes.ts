import { Router } from "express";
import {
  deleteNotificationHandler,
  listNotificationsHandler,
  markAllNotificationsReadHandler,
  markNotificationReadHandler,
} from "../controllers/notification.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { notificationIdSchema } from "../validators/notification.validator";

const notificationRouter = Router();

notificationRouter.use(requireAuth);
notificationRouter.get("/", listNotificationsHandler);
notificationRouter.patch("/read-all", markAllNotificationsReadHandler);
notificationRouter.patch(
  "/:id/read",
  validate(notificationIdSchema, "params"),
  markNotificationReadHandler,
);
notificationRouter.delete(
  "/:id",
  validate(notificationIdSchema, "params"),
  deleteNotificationHandler,
);

export default notificationRouter;
