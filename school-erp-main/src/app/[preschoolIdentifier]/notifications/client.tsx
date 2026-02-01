"use client";

import Link from "next/link";
import { format } from "date-fns";
import { FileText, Mail, CalendarCheck, BellRing } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

import type { NotificationItem } from "@/lib/actions/notifications";

// Optional icons per type
const typeIcons: Record<string, JSX.Element> = {
  broadcast: <BellRing className="w-4 h-4 mr-1" />,
  fee_reminder: <FileText className="w-4 h-4 mr-1" />,
  message: <Mail className="w-4 h-4 mr-1" />,
  holiday: <CalendarCheck className="w-4 h-4 mr-1" />,
};

interface NotificationsArchiveClientProps {
  notifications: NotificationItem[];
}

export default function SchoolNotificationsClient({
  notifications,
}: NotificationsArchiveClientProps) {
  // Group notifications by type
  const grouped = notifications.reduce((acc, item) => {
    const type = item.type || "others";
    if (!acc[type]) acc[type] = [];
    acc[type].push(item);
    return acc;
  }, {} as Record<string, NotificationItem[]>);

  const typeLabels: Record<string, string> = {
    broadcast: "Broadcast Announcements",
    fee_reminder: "Fee Reminders",
    message: "Direct Messages",
    holiday: "Holiday Notices",
    others: "Other Notifications",
  };

  return (
    <div className="space-y-8">
      {Object.entries(grouped).map(([type, items]) => (
        <Card key={type}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {typeIcons[type] || <BellRing className="w-4 h-4" />}
              {typeLabels[type] || "Notifications"}
            </CardTitle>
            <CardDescription>
              {`You have ${items.length} ${typeLabels[type]?.toLowerCase() || "notification(s)"}`}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div className="border rounded-lg overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[140px]">Date</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead className="text-right w-[100px]">Action</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{format(new Date(item.created_at), "PPP")}</TableCell>
                      <TableCell className="font-medium">{item.title}</TableCell>
                      <TableCell className="text-muted-foreground">{item.message}</TableCell>
                      <TableCell className="text-right">
                        {item.link_to ? (
                          <Button asChild variant="outline" size="sm">
                            <Link href={item.link_to}>
                              <FileText className="h-4 w-4 mr-2" />
                              View
                            </Link>
                          </Button>
                        ) : null}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
