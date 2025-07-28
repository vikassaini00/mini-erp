// src/components/notifications/NotificationBar.tsx
"use client";

import { BellDot } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface Notification {
  id: string;
  title: string;
  description?: string;
  type: string;
  created_at: string;
}

export default function NotificationBar({ notifications }: { notifications: Notification[], preschoolId: string }) {
  return (
    <div className="flex justify-end px-4 py-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon">
            <BellDot className="w-5 h-5" />
            {notifications.length > 0 && (
              <span className="ml-1 text-xs text-red-500 font-bold">{notifications.length}</span>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[320px]">
          {notifications.length === 0 ? (
            <DropdownMenuItem disabled>No new notifications</DropdownMenuItem>
          ) : (
            notifications.map((n) => (
              <DropdownMenuItem key={n.id}>
                <div className="text-sm">
                  <div className="font-medium">{n.title}</div>
                  <div className="text-muted-foreground text-xs">{n.description}</div>
                </div>
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
