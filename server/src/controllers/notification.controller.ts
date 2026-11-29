import {
  broadcastNotification,
  deleteNotification,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notification.service";
import { asyncHandler } from "../utils/asyncHandler";
import { currentUser } from "../utils/currentUser";
import type { NotificationBroadcastInput } from "../validators/notification.validator";

export const listNotificationsHandler = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  res.json({ success: true, data: await listNotifications(user.id) });
});

export const markNotificationReadHandler = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  res.json({
    success: true,
    data: await markNotificationRead(user.id, String(req.params.id)),
  });
});

export const markAllNotificationsReadHandler = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  res.json({ success: true, data: await markAllNotificationsRead(user.id) });
});

export const deleteNotificationHandler = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  res.json({
    success: true,
    data: await deleteNotification(user.id, String(req.params.id)),
  });
});

export const broadcastNotificationHandler = asyncHandler(async (req, res) => {
  const { audience, ...input } = req.body as NotificationBroadcastInput;
  const sentCount = await broadcastNotification(audience, input);
  res.status(201).json({ success: true, data: { sentCount } });
});
