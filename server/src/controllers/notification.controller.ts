import {
  broadcastNotification,
  deleteAllNotifications,
  deleteNotification,
  getUnreadNotificationCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notification.service";
import { asyncHandler } from "../utils/asyncHandler";
import { currentUser } from "../utils/currentUser";
import {
  notificationListQuerySchema,
  type NotificationBroadcastInput,
} from "../validators/notification.validator";

export const listNotificationsHandler = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const query = notificationListQuerySchema.parse(req.query);
  res.json({ success: true, data: await listNotifications(user.id, query) });
});

export const getUnreadCountHandler = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  const unreadCount = await getUnreadNotificationCount(user.id);
  res.json({ success: true, data: { unreadCount } });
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

export const deleteAllNotificationsHandler = asyncHandler(async (req, res) => {
  const user = currentUser(req);
  res.json({ success: true, data: await deleteAllNotifications(user.id) });
});

export const broadcastNotificationHandler = asyncHandler(async (req, res) => {
  const { audience, ...input } = req.body as NotificationBroadcastInput;
  const sentCount = await broadcastNotification(audience, input, currentUser(req).id);
  res.status(201).json({ success: true, data: { sentCount } });
});
