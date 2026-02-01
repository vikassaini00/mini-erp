'use client';

import { useState, useEffect, useTransition } from 'react';
import { Bell, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { createClient } from '@/lib/supabase/client';
import type { UserAlert } from '@/lib/types/alertTypes';
import { markAlertsAsReadAction } from '@/lib/actions/alerts/markAsReadAction';
import { AlertItem } from './AlertItem';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface AlertDropdownProps {
  initialAlerts: UserAlert[];
  userId: string;
  preschoolIdentifier: string;
}

export function AlertDropdown({ initialAlerts, userId, preschoolIdentifier  }: AlertDropdownProps) {
  const [alerts, setAlerts] = useState(initialAlerts);
  const [isPending, startTransition] = useTransition();
  // State to manually control the popover's visibility
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = alerts.filter(a => !a.is_read).length;

  // Set up real-time listener for new alerts
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`user-alerts-${userId}`)
      .on<UserAlert>(
        'postgres_changes', 
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'user_alerts',
          filter: `recipient_user_id=eq.${userId}`
        }, 
        (payload) => {
          console.log('Real-time alert received!', payload);
          setAlerts(current => [payload.new, ...current]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const handleMarkAllAsRead = () => {
    const unreadIds = alerts.filter(a => !a.is_read).map(a => a.id);
    if (unreadIds.length === 0) return;

    startTransition(async () => {
      // Optimistic UI update
      setAlerts(current => current.map(a => ({ ...a, is_read: true })));
      // Server action
      await markAlertsAsReadAction(unreadIds);
    });
  };

  // This function is called when the popover's state changes
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    // When the popover is closing, and there are unread alerts, mark them as read.
    if (!open && unreadCount > 0) {
      handleMarkAllAsRead();
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`You have ${unreadCount} unread alerts.`}>
          <Bell className="h-5 w-5" />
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
        {/* --- Header --- */}
        <div className="flex justify-between items-center p-3 border-b border-border/50">
          <h4 className="font-semibold text-sm">Alerts</h4>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button variant="link" size="sm" className="h-auto p-0 text-xs" onClick={handleMarkAllAsRead} disabled={isPending}>
                <Check className="h-3 w-3 mr-1"/> Mark all as read
              </Button>
            )}
            {/* The Close Button now controls the `isOpen` state */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-6 w-6 rounded-full"
              onClick={() => setIsOpen(false)} // Manually set state to close
              aria-label="Close alerts"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        {/* --- Body --- */}
        <div className="max-h-96 overflow-y-auto p-1">
          {alerts.length > 0 ? (
            alerts.map(alert => <AlertItem key={alert.id} alert={alert} />)
          ) : (
            <p className="text-sm text-muted-foreground text-center py-12">You're all caught up!</p>
          )}
        </div>

        {/* --- Footer --- */}
        <div className="border-t border-border/50 p-2 text-center">
          <Button variant="link" size="sm" asChild className="text-xs w-full">
            <Link href={`/${preschoolIdentifier}/alerts`}>View All Alerts</Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}