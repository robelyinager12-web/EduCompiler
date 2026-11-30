import { Router } from "express";
import {
  deleteNotificationHandler,
  deleteAllNotificationsHandler,
  getUnreadCountHandler,
  listNotificationsHandler,
  markAllNotificationsReadHandler,
  markNotificationReadHandler,
} from "../controllers/notification.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  notificationIdSchema,
  notificationListQuerySchema,
} from "../validators/notification.validator";

const notificationRouter = Router();

notificationRouter.use(requireAuth);
notificationRouter.get("/", validate(notificationListQuerySchema, "query"), listNotificationsHandler);
notificationRouter.get("/unread-count", getUnreadCountHandler);
notificationRouter.patch("/read-all", markAllNotificationsReadHandler);
notificationRouter.patch(
  "/:id/read",
  validate(notificationIdSchema, "params"),
  markNotificationReadHandler,
);
notificationRouter.delete("/", deleteAllNotificationsHandler);
notificationRouter.delete(
  "/:id",
  validate(notificationIdSchema, "params"),
  deleteNotificationHandler,
);

export default notificationRouter;
