// src/lib/actions/notifications/types.ts

export interface Notification {
  id: string;
  preschool_id: string;
  title: string;
  description: string | null;
  type: "broadcast" | "fee_reminder" | "holiday" | "message";
  created_at: string;
  target_roles: string[] | null;
  target_user_ids: string[] | null;
  is_global: boolean | null;
}
