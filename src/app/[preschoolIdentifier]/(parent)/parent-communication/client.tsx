"use client";

import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Megaphone, X, ChevronLeft } from "lucide-react";

import { getPaginatedBroadcasts } from "@/lib/actions/communication/broadcasts/fetch-broadcasts";
import type { BroadcastSummary, BroadcastDetails } from "@/lib/types/communication";

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ParentBroadcastClientProps {
  preschoolId: string;
  broadcasts: BroadcastSummary[];
  
}

export default function ParentBroadcastClient({ preschoolId }: ParentBroadcastClientProps) {
  const [broadcasts, setBroadcasts] = useState<BroadcastSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [details, setDetails] = useState<BroadcastDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch list on mount
  useEffect(() => {
    getPaginatedBroadcasts(preschoolId, 1)
      .then(data => setBroadcasts(data.broadcasts))
      .catch(() => toast.error("Unable to load announcements."));
  }, [preschoolId]);

  // Fetch details from API route
  useEffect(() => {
    if (!selectedId) return setDetails(null);
    setIsLoading(true);
    fetch(`/api/broadcasts/${selectedId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch details");
        return res.json();
      })
      .then(setDetails)
      .catch(() => toast.error("Failed to load details."))
      .finally(() => setIsLoading(false));
  }, [selectedId]);

  return (
    <>
      <section className="space-y-4 max-w-3xl mx-auto">
        <h2 className="text-2xl font-semibold text-gray-800 flex items-center">
          <Megaphone className="h-6 w-6 text-blue-600 mr-2" />
          Recent Announcements
        </h2>

        {broadcasts.map((b) => (
          <Card
            key={b.id}
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setSelectedId(b.id)}
          >
            <CardHeader>
              <CardTitle className="text-xl">{b.title}</CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                {format(new Date(b.sent_at), "PPP 'at' p")}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-between">
              <span className="text-sm text-gray-600">By {b.sent_by_name}</span>
              <span className="text-sm font-medium text-blue-600">
                {b.recipient_count || ""} recipients
              </span>
            </CardContent>
          </Card>
        ))}

        {broadcasts.length === 0 && (
          <p className="text-center text-muted-foreground py-12">No announcements yet.</p>
        )}
      </section>

      {/* 📣 Message Modal */}
      <Dialog open={!!selectedId} onOpenChange={() => setSelectedId(null)}>
        <DialogContent className="max-w-3xl w-full animate-fade-in slide-y-5">
          <DialogHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => setSelectedId(null)}>
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <DialogTitle className="text-xl font-semibold">
                {isLoading ? "Loading..." : details?.title}
              </DialogTitle>
            </div>
            <Button variant="ghost" onClick={() => setSelectedId(null)}>
              <X className="h-5 w-5" />
            </Button>
          </DialogHeader>

          <Separator />

          <div className="px-4 py-2 text-sm text-muted-foreground">
            <p>Sent on: {details && format(new Date(details.sent_at), "PPP 'at' p")}</p>
            <p>Sent by: {details?.sent_by_name}</p>
          </div>

          <Separator />

          <ScrollArea className="max-h-[60vh] p-4 whitespace-pre-wrap space-y-2">
            {isLoading ? (
              <p>Loading content...</p>
            ) : (
              <>{details?.content}</>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
}
