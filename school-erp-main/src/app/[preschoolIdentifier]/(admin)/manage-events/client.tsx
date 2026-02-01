//src/app/[preschoolIdentifier]/(admin)/manage-events/client.tsx
"use client";

import React, { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, CalendarPlus, Edit3, Trash2, Users, Loader2 } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { deleteEventAction } from "@/lib/actions/eventActions";
import { toast } from "sonner";

// Type definitions...
export interface EventListItem {
  event_id: string;
  title: string;
  event_date: string;
  start_time?: string | null;
  location?: string | null;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  registrations_count?: number;
}

interface EventManagementClientProps {
  preschoolId: string;
  preschoolIdentifier: string;
  initialEvents: EventListItem[];
  totalCount: number;
}

// Helper function for badge colors
const getStatusBadgeClasses = (status: EventListItem['status']) => {
  switch (status) {
    case 'upcoming': return 'bg-blue-100 text-blue-800 border-transparent hover:bg-blue-200';
    case 'ongoing': return 'bg-green-100 text-green-800 border-transparent hover:bg-green-200';
    case 'completed': return 'bg-gray-100 text-gray-700 border-transparent hover:bg-gray-200';
    case 'cancelled': return 'bg-red-100 text-red-800 border-transparent hover:bg-red-200';
    default: return 'bg-yellow-100 text-yellow-800 border-transparent hover:bg-yellow-200';
  }
};

export default function EventManagementClient({ preschoolId, preschoolIdentifier, initialEvents, totalCount }: EventManagementClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const formatDate = (dateString: string) => format(new Date(dateString), 'PPP');
  const formatTime = (timeString?: string | null) => {
    if (!timeString) return "N/A";
    const [h, m] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(h), parseInt(m));
    return format(date, 'p');
  };

  const handleDeleteEvent = (eventId: string, eventTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${eventTitle}"?`)) return;
    startTransition(async () => {
      const result = await deleteEventAction(preschoolId, eventId);
      if (result.success) {
        toast.success("Event deleted successfully.");
        router.refresh();
      } else {
        toast.error(`Failed to delete event: ${result.error || 'Unknown error'}`);
      }
    });
  };

  const eventRows = initialEvents.map(event => (
    <TableRow key={event.event_id}>
      <TableCell className="font-medium">{event.title}</TableCell>
      <TableCell>{formatDate(event.event_date)}</TableCell>
      <TableCell>{formatTime(event.start_time)}</TableCell>
      <TableCell>{event.location || "N/A"}</TableCell>
      <TableCell>
        <Badge className={getStatusBadgeClasses(event.status)}>
          {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
        </Badge>
      </TableCell>
      <TableCell className="text-center">{event.registrations_count ?? 0}</TableCell>
      <TableCell className="text-right">
        {isPending ? <Loader2 className="h-4 w-4 animate-spin float-right" /> : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              {/* === FIX 1: Use 'manage-events' in the link === */}
              <DropdownMenuItem asChild><Link href={`/${preschoolIdentifier}/manage-events/${event.event_id}/edit`}><Edit3 className="mr-2 h-4 w-4"/>Edit</Link></DropdownMenuItem>
              {/* === FIX 2: Use 'manage-events' in the link === */}
              <DropdownMenuItem asChild><Link href={`/${preschoolIdentifier}/manage-events/${event.event_id}/registrations`}><Users className="mr-2 h-4 w-4"/>Registrations</Link></DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/events/${preschoolIdentifier}/${event.event_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline flex items-center gap-2"
                >
                <CalendarPlus className="h-4 w-4" />
                  View Public Link
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator/>
              <DropdownMenuItem onClick={() => handleDeleteEvent(event.event_id, event.title)} className="text-destructive focus:text-destructive focus:bg-destructive/10"><Trash2 className="mr-2 h-4 w-4"/>Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </TableCell>
    </TableRow>
  ));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">School Events</h1>
          <p className="text-muted-foreground">Manage and announce school activities and events. Total: {totalCount}</p>
        </div>
        {/* === FIX 3: Use 'manage-events' in the link === */}
        <Link href={`/${preschoolIdentifier}/admin/manage-events/new`}>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <CalendarPlus className="mr-2 h-4 w-4" /> Create New Event
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader><CardTitle>Event List</CardTitle></CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[200px]">Event Title</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Registrations</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {initialEvents.length > 0 ? eventRows : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-10">
                      No events found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}