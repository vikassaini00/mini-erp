'use client';

import { useState } from 'react';
import { AlertItem } from './AlertItem';
import type { UserAlert } from '@/lib/types/alertTypes';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

interface AlertCenterProps {
  initialAlerts: UserAlert[];
}

export function AlertCenter({ initialAlerts }: AlertCenterProps) {
  const [alerts, setAlerts] = useState(initialAlerts);
  
  const unreadAlerts = alerts.filter(a => !a.is_read);

  return (
    <Card>
      <CardHeader>
        {/* The CardHeader can be removed if the page.tsx already provides a title */}
      </CardHeader>
      <CardContent className="pt-6"> {/* Added pt-6 for better spacing */}
        <Tabs defaultValue="all">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="all">All Alerts</TabsTrigger>
            <TabsTrigger value="unread">Unread ({unreadAlerts.length})</TabsTrigger>
          </TabsList>
          
          {/* ✅ THE FIX: Wrap the content in a stable container */}
          <TabsContent value="all" className="mt-4 min-h-[200px]">
            <div className="space-y-2">
              {alerts.length > 0 ? (
                alerts.map(alert => <AlertItem key={alert.id} alert={alert} />)
              ) : (
                <p className="text-center text-muted-foreground pt-10">No alerts found.</p>
              )}
            </div>
          </TabsContent>

          {/* ✅ THE FIX: Wrap the content in a stable container */}
          <TabsContent value="unread" className="mt-4 min-h-[200px]">
            <div className="space-y-2">
              {unreadAlerts.length > 0 ? (
                unreadAlerts.map(alert => <AlertItem key={alert.id} alert={alert} />)
              ) : (
                <p className="text-center text-muted-foreground pt-10">No unread alerts.</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}