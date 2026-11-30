import { z } from "zod";

export const notificationIdSchema = z.object({
  id: z.string().min(1).max(50),
});

export const notificationListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  filter: z.enum(["all", "unread", "read"]).default("all"),
});

export const notificationBroadcastSchema = z.object({
  title: z.string().trim().min(1).max(120),
  message: z.string().trim().min(1).max(1000),
  category: z.enum(["ANNOUNCEMENT", "IMPORTANT"]),
  audience: z.enum(["ALL", "STUDENT", "TEACHER", "ADMIN"]),
  href: z
    .string()
    .trim()
    .max(200)
    .refine((value) => value.startsWith("/") && !value.startsWith("//"), {
      message: "Link must be an internal path.",
    })
    .optional(),
});

export type NotificationBroadcastInput = z.infer<typeof notificationBroadcastSchema>;
export type NotificationListQuery = z.infer<typeof notificationListQuerySchema>;
