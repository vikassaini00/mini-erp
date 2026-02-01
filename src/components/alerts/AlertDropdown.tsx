'use client';

import { useState, useEffect, useTransition } from 'react';
import { Bell, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { markAlertsAsReadAction } from '@/lib/actions/alerts/markAsReadAction';
import { AlertItem } from './AlertItem';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { UserAlert } from '@/lib/types/alertTypes';
import { useAlertStore } from 'stores/alertStore'; // ✅ 1. Import the global store

interface AlertDropdownProps {
  initialAlerts: UserAlert[];
  userId: string;
  preschoolIdentifier: string;
}

export function AlertDropdown({ initialAlerts, userId, preschoolIdentifier }: AlertDropdownProps) {
  // ✅ 2. Get state and actions directly from the Zustand store.
  // We no longer need the local `useState` for alerts.
  const { alerts, unreadCount, initialize, subscribe, markAllAsRead } = useAlertStore();
  
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);

  // ✅ 3. This effect now runs only once to set up the store and the real-time listener.
  // It's the bridge between the server-fetched initial data and the live client state.
  useEffect(() => {
    initialize(initialAlerts);
    const unsubscribe = subscribe(userId);
    
    // This cleanup function will be called when the component unmounts (e.g., user logs out).
    return () => unsubscribe();
  }, [initialize, initialAlerts, subscribe, userId]);

  const handleMarkAllAsRead = () => {
    // We get the list of unread IDs from the store's current state.
    const unreadIds = alerts.filter(a => !a.is_read).map(a => a.id);
    if (unreadIds.length === 0) return;

    startTransition(async () => {
      markAllAsRead(); // Instantly update the UI via the store (optimistic update).
      await markAlertsAsReadAction(unreadIds); // Then, tell the server to update the database.
    });
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    // When the popover is closing, and there are unread alerts from the store, mark them as read.
    if (!open && unreadCount > 0) {
      handleMarkAllAsRead();
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`You have ${unreadCount} unread alerts.`}>
          <Bell className="h-5 w-5" />
          {/* This count now comes from the global store, so it's always live. */}
          {unreadCount > 0 && (
            <div className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-primary border-2 border-background" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent 
        align="end" 
        className={cn(
          "w-96 p-0 border-border/50 shadow-xl",
          "bg-gradient-to-br from-purple-50 via-background to-amber-50",
          "dark:from-purple-950/50 dark:via-background dark:to-amber-950/50"
        )}
      >
        {/* --- Header --- (Your UI is preserved) */}
        <div className="flex justify-between items-center p-3 border-b border-border/50">
          <h4 className="font-semibold text-sm">Alerts</h4>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button variant="link" size="sm" className="h-auto p-0 text-xs" onClick={handleMarkAllAsRead} disabled={isPending}>
                <Check className="h-3 w-3 mr-1"/> Mark all as read
              </Button>
            )}
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-6 w-6 rounded-full"
              onClick={() => setIsOpen(false)}
              aria-label="Close alerts"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        {/* --- Body --- (Your UI is preserved) */}
        <div className="max-h-96 overflow-y-auto p-1">
          {/* ✅ The `alerts` array is now always the live, real-time list from the store. */}
          {alerts.length > 0 ? (
            alerts.map(alert => <AlertItem key={alert.id} alert={alert} />)
          ) : (
            <p className="text-sm text-muted-foreground text-center py-12">You're all caught up!</p>
          )}
        </div>

        {/* --- Footer --- (Your UI is preserved) */}
        <div className="border-t border-border/50 p-2 text-center">
          <Button variant="link" size="sm" asChild className="text-xs w-full">
            <Link href={`/${preschoolIdentifier}/alerts`}>View All Alerts</Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}