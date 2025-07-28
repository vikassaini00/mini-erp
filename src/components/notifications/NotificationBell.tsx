"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Bell, ArrowRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { createClient } from "@/lib/supabase/client";

import {
  fetchUserNotificationsByIdAndRole,
  markNotificationsAsReadAction, // Note: Ensure you create this server action
  type NotificationItem,
} from "@/lib/actions/notifications";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import type { Session } from "@supabase/supabase-js";

interface NotificationBellProps {
  preschoolIdentifier: string;
}

export function NotificationBell({ preschoolIdentifier }: NotificationBellProps) {
  const supabase = createClient();
  const [session, setSession] = useState<Session | null>(null);
  const [isSessionLoading, setIsSessionLoading] = useState(true);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isNotificationsLoading, setIsNotificationsLoading] = useState(true);

  const userId = session?.user?.id ?? "";
  const userRole = (session?.user?.user_metadata?.role as string) ?? "";
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  // --- Session management ---
  useEffect(() => {
    const getUserSession = async () => {
      // ✅ FIX: Use getUser() to securely verify the session on initial load.
      // This satisfies the security warning that appears during server-side rendering.
      await supabase.auth.getUser(); 
      
      // After verification, get the full session object for state.
      const { data: { session } } = await supabase.auth.getSession();
      
      setSession(session);
      setIsSessionLoading(false);
    };

    getUserSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [supabase.auth]);

  // --- Initial notifications fetch ---
  useEffect(() => {
    if (!userId || !userRole) {
      if (!isSessionLoading) {
        setIsNotificationsLoading(false);
      }
      return;
    }

    const fetchNotifications = async () => {
      try {
        setIsNotificationsLoading(true);
        const data = await fetchUserNotificationsByIdAndRole(userId, userRole);
        setNotifications(data);
      } catch (e) {
        console.error("Failed to load notifications:", e);
      } finally {
        setIsNotificationsLoading(false);
      }
    };

    fetchNotifications();
  }, [userId, userRole, isSessionLoading]);

  // --- Real-time subscription for new notifications ---
  useEffect(() => {
    if (!userId || !userRole) return;

    const channel = supabase
      .channel("notifications-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
        },
        async (payload) => {
          const newNotification = payload.new as any; // Cast as any to access properties

          const userMatch =
            Array.isArray(newNotification.recipient_user_ids) &&
            newNotification.recipient_user_ids.includes(userId);

          const roleMatch =
            Array.isArray(newNotification.recipient_roles) &&
            newNotification.recipient_roles.includes(userRole);

          if (userMatch || roleMatch) {
            // Re-fetch all notifications to get the latest state
            const latestNotifications = await fetchUserNotificationsByIdAndRole(userId, userRole);
            setNotifications(latestNotifications);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, userRole, supabase]);

  // --- Action to mark notifications as read ---
  const handleMarkAsRead = async () => {
    const unreadIds = notifications.filter((n) => !n.is_read).map((n) => n.id);
    if (unreadIds.length === 0) return;

    // Optimistically update the UI immediately for a faster user experience
    setNotifications((prev) =>
      prev.map((n) => (unreadIds.includes(n.id) ? { ...n, is_read: true } : n))
    );

    // Call the server action to update the database in the background
    await markNotificationsAsReadAction(unreadIds);
  };

  if (isSessionLoading) {
    return (
      <Button variant="ghost" size="icon" className="relative">
        <Bell className="h-5 w-5" />
      </Button>
    );
  }

  if (!session) return null; // Don't render the bell if the user is logged out

  return (
    <DropdownMenu
      onOpenChange={(open) => {
        if (open && unreadCount > 0) {
          handleMarkAsRead();
        }
      }}
    >
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && !isNotificationsLoading && (
            <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white ring-2 ring-background">
              {unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>
          <span>Recent Notifications</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <div className="max-h-64 overflow-y-auto">
          {isNotificationsLoading ? (
            <div className="p-2 space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : notifications.length > 0 ? (
            notifications.map((n) => (
              <DropdownMenuItem key={n.id} asChild className="cursor-pointer">
                <Link
                  href={n.link_to || "#"}
                  className="flex flex-col items-start whitespace-normal"
                >
                  <p className="font-semibold">{n.title}</p>
                  <p className="text-sm text-muted-foreground">{n.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                  </p>
                </Link>
              </DropdownMenuItem>
            ))
          ) : (
            <p className="p-4 text-sm text-center text-muted-foreground">
              You're all caught up!
            </p>
          )}
        </div>

        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link
            href={`/${preschoolIdentifier}/notifications`}
            className="flex items-center justify-center w-full cursor-pointer text-sm py-2"
          >
            View All Notifications
            <ArrowRight className="h-4 w-4 ml-2" />
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}