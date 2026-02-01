// src/app/[preschoolIdentifier]/(admin)/events/[eventId]/registrations/client.tsx

"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type EventRegistrationItem, updateEventRegistrationStatusAction } from "@/lib/actions/eventActions";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface EventRegistrationsClientProps {
  preschoolId: string;
  eventId: string;
  initialRegistrations: EventRegistrationItem[];
}

export default function EventRegistrationsClient({
  preschoolId,
  initialRegistrations,
}: EventRegistrationsClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // === FIX: Use `format` for consistent date formatting ===
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'PPP p'); // e.g., "Sep 22, 2023, 12:00 PM"
    }   catch {
      return "Invalid Date";
    }  
  };


  const handleStatusChange = (registrationId: string, newStatus: EventRegistrationItem['status']) => {
    startTransition(async () => {
      const result = await updateEventRegistrationStatusAction(preschoolId, registrationId, newStatus);
      if (result.success) {
        toast.success("Registration status updated.");
        router.refresh(); // The simplest way to get fresh data from the server
      } else {
        toast.error(`Failed to update status: ${result.error || 'Unknown error'}`);
      }
    });
  };

  const getParticipantName = (reg: EventRegistrationItem): string => {
    if (reg.student_name) return `${reg.student_name} (Student)`;
    if (reg.parent_name) return `${reg.parent_name} (Parent)`;
    if (reg.user_name) return `${reg.user_name} (User)`;
    return "Anonymous / Guest";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Participant List ({initialRegistrations.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {initialRegistrations.length > 0 ? (
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Participant</TableHead>
                  <TableHead>Registered On</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead className="text-right w-[180px]">Update Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {initialRegistrations.map((reg) => (
                  <TableRow key={reg.registration_id}>
                    <TableCell className="font-medium">{getParticipantName(reg)}</TableCell>
                    <TableCell>{formatDate(reg.registration_date)}</TableCell>
                    <TableCell>
                      <Badge variant={reg.status === 'attended' ? 'default' : reg.status === 'cancelled' || reg.status === 'no_show' ? 'destructive' : 'secondary'}>
                          {reg.status.charAt(0).toUpperCase() + reg.status.slice(1).replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>{reg.notes || "N/A"}</TableCell>
                    <TableCell className="text-right">
                      {isPending ? (
                        <div className="flex justify-end items-center h-full">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      ) : (
                        <Select
                          value={reg.status}
                          onValueChange={(newStatus) => handleStatusChange(reg.registration_id, newStatus as EventRegistrationItem['status'])}
                          disabled={isPending}
                        >
                          <SelectTrigger className="w-full h-8 text-xs">
                              <SelectValue placeholder="Change status" />
                          </SelectTrigger>
                          <SelectContent>
                              <SelectItem value="registered">Registered</SelectItem>
                              <SelectItem value="attended">Attended</SelectItem>
                              <SelectItem value="no_show">No Show</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-10">No registrations for this event yet.</p>
        )}
      </CardContent>
    </Card>
  );
}