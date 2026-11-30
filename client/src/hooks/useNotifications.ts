import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "./useAuth";
import { getErrorMessage } from "../services/api";
import {
  connectNotificationSocket,
  deleteAllNotifications,
  deleteNotification,
  fetchNotifications,
  fetchUnreadNotificationCount,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notificationService";
import type {
  NotificationFilter,
  NotificationItem as NotificationRecord,
} from "../types/notification.types";

const PAGE_SIZE = 20;

export function useNotifications() {
  const { status, user } = useAuth();
  const userId = user?.id;
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filter, setFilterState] = useState<NotificationFilter>("all");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [live, setLive] = useState(false);
  const [hasNewNotification, setHasNewNotification] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [deletingAll, setDeletingAll] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const newNotificationTimeout = useRef<number | null>(null);

  const refreshUnreadCount = useCallback(async () => {
    try {
      setUnreadCount(await fetchUnreadNotificationCount());
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }, []);

  useEffect(() => {
    if (status !== "authenticated" || !userId) return;

    let active = true;
    setLoading(true);
    setError(null);
    void fetchNotifications({ page: 1, limit: PAGE_SIZE, filter })
      .then((data) => {
        if (!active) return;
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
        setTotal(data.total);
        setPage(1);
      })
      .catch((requestError: unknown) => {
        if (active) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filter, reloadKey, status, userId]);

  useEffect(() => {
    if (status !== "authenticated" || !userId) return;

    const socket = connectNotificationSocket();
    const refresh = () => setReloadKey((key) => key + 1);
    socket?.on("notifications:changed", (event?: { type?: string }) => {
      if (event?.type === "new") {
        setHasNewNotification(true);
        setUnreadCount((count) => count + 1);
        void refreshUnreadCount();
        if (newNotificationTimeout.current !== null) {
          window.clearTimeout(newNotificationTimeout.current);
        }
        newNotificationTimeout.current = window.setTimeout(
          () => setHasNewNotification(false),
          2500,
        );
      }
      refresh();
    });
    socket?.on("connect", () => {
      setLive(true);
      refresh();
    });
    socket?.on("disconnect", () => setLive(false));
    socket?.on("connect_error", () => setLive(false));
    const refreshTimer = window.setInterval(refresh, 60000);

    return () => {
      window.clearInterval(refreshTimer);
      if (newNotificationTimeout.current !== null) {
        window.clearTimeout(newNotificationTimeout.current);
      }
      socket?.disconnect();
    };
  }, [refreshUnreadCount, status, userId]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  const setFilter = useCallback((nextFilter: NotificationFilter) => {
    setFilterState(nextFilter);
    setLoading(true);
  }, []);

  const loadMore = useCallback(async () => {
    if (loadingMore || notifications.length >= total) return;
    setLoadingMore(true);
    setError(null);
    try {
      const nextPage = page + 1;
      const data = await fetchNotifications({
        page: nextPage,
        limit: PAGE_SIZE,
        filter,
      });
      setNotifications((current) => [...current, ...data.notifications]);
      setUnreadCount(data.unreadCount);
      setTotal(data.total);
      setPage(nextPage);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoadingMore(false);
    }
  }, [filter, loadingMore, notifications.length, page, total]);

  const markRead = useCallback(async (notification: NotificationRecord) => {
    if (notification.readAt) return true;
    setBusyId(notification.id);
    setError(null);
    try {
      const updated = await markNotificationRead(notification.id);
      setNotifications((current) =>
        filter === "unread"
          ? current.filter((item) => item.id !== updated.id)
          : current.map((item) => (item.id === updated.id ? updated : item)),
      );
      setUnreadCount((count) => Math.max(0, count - 1));
      if (filter === "unread") setTotal((count) => Math.max(0, count - 1));
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      return false;
    } finally {
      setBusyId(null);
    }
  }, [filter]);

  const markAllRead = useCallback(async () => {
    setMarkingAll(true);
    setError(null);
    try {
      await markAllNotificationsRead();
      const readAt = new Date().toISOString();
      setNotifications((current) =>
        filter === "unread"
          ? []
          : current.map((item) => ({ ...item, readAt })),
      );
      setUnreadCount(0);
      if (filter === "unread") setTotal(0);
      if (filter === "read") setReloadKey((key) => key + 1);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setMarkingAll(false);
    }
  }, [filter]);

  const remove = useCallback(async (notification: NotificationRecord) => {
    setBusyId(notification.id);
    setError(null);
    try {
      await deleteNotification(notification.id);
      setNotifications((current) => current.filter((item) => item.id !== notification.id));
      setTotal((count) => Math.max(0, count - 1));
      if (!notification.readAt) setUnreadCount((count) => Math.max(0, count - 1));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyId(null);
    }
  }, []);

  const removeAll = useCallback(async () => {
    setDeletingAll(true);
    setError(null);
    try {
      await deleteAllNotifications();
      setNotifications([]);
      setUnreadCount(0);
      setTotal(0);
      setPage(1);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setDeletingAll(false);
    }
  }, []);

  return {
    notifications,
    unreadCount,
    total,
    page,
    pageSize: PAGE_SIZE,
    filter,
    loading,
    loadingMore,
    hasMore: page * PAGE_SIZE < total,
    live,
    hasNewNotification,
    error,
    busyId,
    markingAll,
    deletingAll,
    setFilter,
    refresh,
    loadMore,
    markRead,
    markAllRead,
    remove,
    removeAll,
  };
}
