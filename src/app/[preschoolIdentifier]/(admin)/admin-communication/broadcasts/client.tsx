"use client";

import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { FileText, Search, Inbox } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { PaginationControls } from "@/components/ui/pagination-controls";
import PageHeader from "@/components/admin/layout/PageHeader";

import type { BroadcastDetails } from "@/lib/types/communication";

interface BroadcastHistoryClientProps {
  initialBroadcasts: BroadcastDetails[];
  preschoolIdentifier: string;
  totalPages: number;
  currentPage: number;
}

export default function BroadcastHistoryClient({
  initialBroadcasts,
  preschoolIdentifier,
  totalPages: initialTotalPages,
  currentPage: initialPage,
}: BroadcastHistoryClientProps) {
  const [viewingContent, setViewingContent] = useState<string | null>(null);
  const [viewingTitle, setViewingTitle] = useState<string>("");

  const [broadcasts, setBroadcasts] = useState<BroadcastDetails[]>(initialBroadcasts);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [isLoading, setIsLoading] = useState(false);

  const handleViewContent = (broadcast: BroadcastDetails) => {
    setViewingTitle(broadcast.title);
    setViewingContent(broadcast.content || "No content found.");
  };

  // Fetch when page changes
  useEffect(() => {
    // Skip the initial fetch since we have initialData
    if (currentPage === initialPage) return;

    const fetchPageData = async () => {
      setIsLoading(true);
      try {
        // This is a great pattern for client-side fetching from a Route Handler
        const res = await fetch(
          `/api/communication/history?preschoolId=${preschoolIdentifier}&page=${currentPage}`
        );
        if (!res.ok) throw new Error("Failed to fetch");
        const { broadcasts, totalPages } = await res.json();
        setBroadcasts(broadcasts);
        setTotalPages(totalPages);
      } catch (err) {
        console.error("Error loading broadcasts:", err);
        // You could add a toast notification here for the user
      } finally {
        setIsLoading(false);
      }
    };

    fetchPageData();
  }, [currentPage, initialPage, preschoolIdentifier]);

  return (
    <>
      {/* ✅✅✅ THE FIX IS HERE ✅✅✅ */}
      {/* Added `showBackButton` and `backButtonHref` to render the back link */}
      <PageHeader
        title="Broadcast History"
        description="An audit trail of all mass communications sent from the system."
        showBackButton={true}
        backButtonHref={`/${preschoolIdentifier}/admin-communication`}
      />

      <Tabs defaultValue="sent" className="space-y-4">
        <TabsList>
          <TabsTrigger value="sent">All Sent</TabsTrigger>
          <TabsTrigger value="scheduled" disabled>Scheduled</TabsTrigger>
          <TabsTrigger value="drafts" disabled>Drafts</TabsTrigger>
        </TabsList>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Sent Messages</CardTitle>
              <div className="relative max-w-sm">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by title or sender..." className="pl-8" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead>Sent To</TableHead>
                    <TableHead>Sent By</TableHead>
                    <TableHead>Date Sent</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center p-10 text-muted-foreground">
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : broadcasts.length > 0 ? (
                    broadcasts.map((broadcast) => (
                      <TableRow key={broadcast.id}>
                        <TableCell className="font-medium">{broadcast.title}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {broadcast.sent_to_groups.slice(0, 2).map((g) => (
                              <Badge key={g} variant="secondary">
                                {g.replace(/_/g, " ")}
                              </Badge>
                            ))}
                            {broadcast.sent_to_groups.length > 2 && (
                              <Badge variant="outline">
                                +{broadcast.sent_to_groups.length - 2} more
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {broadcast.sent_by_name}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {format(new Date(broadcast.sent_at), "dd MMM, yyyy")}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewContent(broadcast)}
                          >
                            <FileText className="mr-2 h-4 w-4" /> View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="h-48 text-center">
                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                          <Inbox className="h-12 w-12 mb-4" />
                          <h3 className="font-semibold">No Broadcasts Sent</h3>
                          <p className="text-sm">Messages you send will appear here.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {totalPages > 1 && (
              <div className="mt-4">
                <PaginationControls
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChangeAction={setCurrentPage}
                />
              </div>
            )}
          </CardContent>
        </Card>
      </Tabs>

      <Dialog open={!!viewingContent} onOpenChange={() => setViewingContent(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{viewingTitle}</DialogTitle>
          </DialogHeader>
          <div className="prose prose-sm max-w-none dark:prose-invert whitespace-pre-wrap max-h-[60vh] overflow-y-auto">
            {viewingContent}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}