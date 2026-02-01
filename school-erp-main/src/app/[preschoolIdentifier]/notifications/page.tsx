// src/app/[preschoolIdentifier]/notifications/page.tsx

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import NotificationsClient from "./client";
import type { NotificationItem } from "@/lib/actions/notifications";

export default async function NotificationsPage() {
  const supabase = await createClient();

  // Fetch user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const userId = user.id;

  // Server-side call to your unified notification fetcher
  const { data } = await supabase.rpc("get_all_notifications_for_user", {
    p_user_id: userId,
  });

  // Define type for returned notification row from RPC to avoid 'any'
  interface NotificationRow {
    id: string;
    title: string;
    message: string;
    link_to: string | null;
    created_at: string;
    is_read: boolean;
    type: string;
  }

  const notifications: NotificationItem[] = (data as NotificationRow[] | null)?.map((n) => ({
    id: n.id,
    title: n.title,
    message: n.message,
    link_to: n.link_to ?? "",
    created_at: n.created_at,
    is_read: n.is_read,
    type: n.type,
  })) ?? [];

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold mb-6">All Notifications</h1>
      <NotificationsClient notifications={notifications} />
    </div>
  );
}
