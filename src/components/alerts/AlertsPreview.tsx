'use client';

import { AlertItem } from './AlertItem';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import Link from 'next/link';
import type { UserAlert } from '@/lib/types/alertTypes';

interface AlertsPreviewProps {
  alerts: UserAlert[];
  unreadCount: number;
  onMarkAllAsRead: () => void;
  isMarkingAsRead: boolean;
}

export function AlertsPreview({ 
  alerts, 
  unreadCount,
  onMarkAllAsRead,
  isMarkingAsRead
}: AlertsPreviewProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex justify-between items-center p-3 border-b">
        <h4 className="font-semibold text-sm">Alerts</h4>
        {unreadCount > 0 && (
          <Button 
            variant="link" 
            size="sm" 
            className="h-auto p-0 text-xs" 
            onClick={onMarkAllAsRead} 
            disabled={isMarkingAsRead}
          >
            <Check className="h-3 w-3 mr-1"/> Mark all as read
          </Button>
        )}
      </div>

      {/* Body */}
      <div className="flex-grow max-h-96 overflow-y-auto">
        {alerts.length > 0 ? (
          <div className="p-1">
            {alerts.map(alert => <AlertItem key={alert.id} alert={alert} />)}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-12">
            You're all caught up!
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="border-t p-2 text-center">
        <Button variant="link" size="sm" asChild className="text-xs w-full">
          <Link href="/alerts">View All Alerts</Link>
        </Button>
      </div>
    </div>
  );
}