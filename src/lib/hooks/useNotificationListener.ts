"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

// Define the notification data type based on your database columns
export interface Notification {
  id: string; // or number if your PK is numeric
  recipient_user_ids: string[]; // Assuming this is an array of user IDs
  message: string;
  created_at: string; // ISO date string
  // Add other notification columns here as needed
}

// Define a proper callback type using the Notification type
type OnNotificationCallback = (payload: Notification) => void;

/**
 * Listens for real-time notification inserts for a given user.
 * Useful for showing new alerts live without refresh.
 */
export function useNotificationListener(
  userId: string,
  onNewNotification: OnNotificationCallback
) {
  useEffect(() => {
    if (!userId) return;

    const supabase = createClient(); // ✅ no await

    const channel = supabase
      .channel(`notifications:user:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `recipient_user_ids=cs.{${userId}}`,
        },
        (payload) => {
          onNewNotification(payload.new as Notification);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, onNewNotification]);
}
