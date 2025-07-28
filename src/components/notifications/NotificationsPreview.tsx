"use client";

import React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import type { NotificationItem } from "@/lib/actions/notifications";

interface Props {
  notifications?: NotificationItem[];
  preschoolIdentifier: string;
}

export function NotificationsPreview({ notifications = [], preschoolIdentifier }: Props) {
  const recent = notifications.slice(0, 5); // Safe now

  if (notifications.length === 0) {
    return null; // Or show "No notifications yet"
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Notifications</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {recent.map((n) => (
          <div key={n.id} className="text-sm">
            <p className="font-medium">{n.title}</p>
            <p className="text-muted-foreground text-xs">{n.message}</p>
            <p className="text-muted-foreground text-xs italic">
              {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
            </p>
          </div>
        ))}
        <Link
          href={`/${preschoolIdentifier}/notifications`}
          className="text-xs text-primary underline inline-block mt-2"
        >
          View All
        </Link>
      </CardContent>
    </Card>
  );
}
