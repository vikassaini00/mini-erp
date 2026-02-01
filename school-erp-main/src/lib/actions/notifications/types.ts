export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  link_to: string | null;
  created_at: string;
  is_read: boolean;
  type: "broadcast" | "fee_reminder" | "holiday" | "message" | string; // extend as needed
}
