'use client';

import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AlertBellProps {
  unreadCount: number;
}

export function AlertBell({ unreadCount }: AlertBellProps) {
  return (
    <Button variant="ghost" size="icon" className="relative" aria-label={`You have ${unreadCount} unread alerts.`}>
      <Bell className="h-5 w-5" />
      {unreadCount > 0 && (
        <div 
          className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-primary border-2 border-background" 
          aria-hidden="true" 
        />
      )}
    </Button>
  );
}