// src/lib/actions/notifications/index.ts

export { createNotification } from "./create";
export { fetchBroadcastNotificationsAction } from '../notifications/fetch-broadcasts';
export { fetchUserNotificationsAction } from "./fetch";
export { markNotificationsAsReadAction } from "./mark-as-read";
export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  link_to: string | null;
  created_at: string;
  is_read: boolean;
  type: "broadcast" | "fee_reminder" | "holiday" | "message" | string; // extend as needed
}
export { fetchAllUserNotificationsHistoryAction } from "./fetch";
export { fetchUserNotificationsByIdAndRole } from "./fetch-by-user";
