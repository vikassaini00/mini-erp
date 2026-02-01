"use client";

import React, { useState } from 'react';
import { PlusCircle, MessageSquarePlus, Edit, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format } from 'date-fns';

// Import BOTH modal components
import { InquiryFormModal } from './inquiry-form-modal'; 
import { InteractionLogModal } from './InteractionLogModal'; 

// Other components
import { ShareLinkButton } from './share-link-button';

// Type Definitions
type InquiryWithJoins = Awaited<ReturnType<typeof import('@/lib/actions/admission/applications/inquiryActions').getInquiriesList>>[number];

interface InquiriesClientProps {
  preschoolId: string;
  preschoolIdentifier: string;
  staffId: string;
  initialInquiries: InquiryWithJoins[];
  availableClasses: { id: string; name: string }[];
}

// A helper to style status badges
const getStatusBadgeVariant = (status: string) => {
  switch (status.toLowerCase()) {
    case 'new': return 'destructive';
    case 'contacted': return 'secondary';
    case 'follow-up': return 'outline';
    case 'tour scheduled': return 'default';
    case 'converted': return 'default'; // Success variant is not standard in shadcn
    case 'dropped': return 'secondary';
    default: return 'secondary';
  }
};

export function InquiriesClient({ 
  preschoolId,
  preschoolIdentifier,
  initialInquiries, 
  availableClasses ,
  staffId
}: InquiriesClientProps) {
  // State for the main Edit/Create modal
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [activeInquiry, setActiveInquiry] = useState<InquiryWithJoins | null>(null);

  // State for the new "Log Interaction" modal
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [inquiryToLog, setInquiryToLog] = useState<InquiryWithJoins | null>(null);

  // Handlers for the main (Edit/Create) modal
  const handleOpenFormModal = (inquiry?: InquiryWithJoins) => {
    setActiveInquiry(inquiry || null);
    setIsFormModalOpen(true);
  };
  const handleCloseFormModal = () => setIsFormModalOpen(false);

  // Handlers for the new "Log Interaction" modal
  const handleOpenLogModal = (inquiry: InquiryWithJoins) => {
    setInquiryToLog(inquiry);
    setIsLogModalOpen(true);
  };
  const handleCloseLogModal = () => setIsLogModalOpen(false);

  return (
    <div className="space-y-6">
      {/* Both modals are rendered here but are hidden by default. */}
      {/* They only appear when their respective `isOpen` state is true. */}
      <InquiryFormModal
        isOpen={isFormModalOpen}
        onClose={handleCloseFormModal}
        initialData={activeInquiry}
        preschoolId={preschoolId}
        availableClasses={availableClasses}
      />
      <InteractionLogModal
        isOpen={isLogModalOpen}
        onClose={handleCloseLogModal}
        inquiry={inquiryToLog}
        staffId={staffId}
      />
      
      {/* --- Header Section --- */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Admission Inquiries</h1>
          <p className="text-muted-foreground">Manage all pre-application leads and track follow-ups.</p>
        </div>
        <div className="flex items-center gap-2">
          <ShareLinkButton preschoolIdentifier={preschoolIdentifier} />
          <Button onClick={() => handleOpenFormModal()}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Inquiry
          </Button>
        </div>
      </div>

      {/* --- Main Data Table Card --- */}
      <Card>
        <CardHeader><CardTitle>All Inquiries ({initialInquiries.length})</CardTitle></CardHeader>
        <CardContent>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Parent Name</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Next Follow-up</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {initialInquiries.length > 0 ? (
                  initialInquiries.map(inquiry => (
                    <TableRow key={inquiry.inquiry_id}>
                      <TableCell className="font-medium">{inquiry.parent_name}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span>{inquiry.parent_phone}</span>
                          <span className="text-xs text-muted-foreground">{inquiry.parent_email}</span>
                        </div>
                      </TableCell>
                      <TableCell><Badge variant={getStatusBadgeVariant(inquiry.status)}>{inquiry.status}</Badge></TableCell>
                      <TableCell>{inquiry.source || 'N/A'}</TableCell>
                      <TableCell>
                        {inquiry.next_follow_up_date 
                          ? format(new Date(inquiry.next_follow_up_date), 'dd MMM yyyy') 
                          : <span className="text-muted-foreground">Not Set</span>
                        }
                      </TableCell>
                      <TableCell className="text-right">
                        {/* --- NEW ACTION DROPDOWN --- */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onSelect={() => handleOpenLogModal(inquiry)}>
                              <MessageSquarePlus className="mr-2 h-4 w-4" />
                              Log Interaction
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => handleOpenFormModal(inquiry)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Full Details
                            </DropdownMenuItem>
                            {/* You can add a Delete action here in the future */}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">No inquiries found. Add one to get started!</TableCell>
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