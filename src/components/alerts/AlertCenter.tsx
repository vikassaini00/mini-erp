'use client';

// ⛔️ We no longer need useState as the state is now global.
// import { useState } from 'react'; 
import { AlertItem } from './AlertItem';
import type { UserAlert } from '@/lib/types/alertTypes';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from '@/components/ui/card';

// ✅ 1. Import the global Zustand store.
import { useAlertStore } from 'stores/alertStore';

// ✅ 2. The component no longer needs to accept `initialAlerts` as a prop.
// It will get its data directly from the store, which is initialized by the AlertDropdown.
interface AlertCenterProps {
  // initialAlerts prop is removed
}

export function AlertCenter({}: AlertCenterProps) {
  // ✅ 3. Get the live, always up-to-date alert data directly from the global store.
  // Whenever an alert is added or marked as read anywhere in the app, this component will automatically re-render.
  const { alerts, unreadCount } = useAlertStore();
  
  // The unread filter is now just for local display logic within this component.
  const unreadAlerts = alerts.filter(a => !a.is_read);

  return (
    <Card>
      {/* The CardHeader can be managed by the parent page.tsx for better SEO */}
      <CardContent className="pt-6">
        <Tabs defaultValue="all">
          <TabsList className="grid w-full grid-cols-2">
            {/* Display the live counts from the store */}
            <TabsTrigger value="all">All Alerts ({alerts.length})</TabsTrigger>
            <TabsTrigger value="unread">Unread ({unreadCount})</TabsTrigger>
          </TabsList>
          
          <TabsContent value="all" className="mt-4 min-h-[400px]">
            <div className="space-y-2">
              {alerts.length > 0 ? (
                // Map over the live `alerts` array from the store
                alerts.map(alert => <AlertItem key={alert.id} alert={alert} />)
              ) : (
                <p className="text-center text-muted-foreground pt-10">You have no alerts.</p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="unread" className="mt-4 min-h-[400px]">
            <div className="space-y-2">
              {unreadAlerts.length > 0 ? (
                // Map over the filtered `unreadAlerts` array
                unreadAlerts.map(alert => <AlertItem key={alert.id} alert={alert} />)
              ) : (
                <p className="text-center text-muted-foreground pt-10">You have no unread alerts.</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}