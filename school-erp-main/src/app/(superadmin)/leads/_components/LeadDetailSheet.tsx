"use client";

import { useEffect, useRef, useTransition } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import type { Lead } from '@/lib/actions/superadmin/leadActions';
import { updateLeadAction } from '@/lib/actions/superadmin/leadActions';
import { format } from 'date-fns';

interface LeadDetailSheetProps {
  lead: Lead | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  assignableUsers: { id: string; name: string }[];
  onLeadUpdate: (updatedLead: Partial<Lead>) => void;
}

const statusOptions = ["New", "Contacted", "Proposal Sent", "Closed - Won", "Closed - Lost"];

export function LeadDetailSheet({ lead, isOpen, onOpenChange, assignableUsers, onLeadUpdate }: LeadDetailSheetProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();

  // Reset form when a new lead is selected
  useEffect(() => {
    formRef.current?.reset();
  }, [lead]);

  const handleSubmit = async (formData: FormData) => {
    startTransition(async () => {
      const result = await updateLeadAction(formData);
      if (result.success) {
        toast.success(result.message);
        // Optimistically update the UI
        onLeadUpdate({
          id: formData.get('leadId') as string,
          status: formData.get('status') as string,
          assigned_to_user_id: formData.get('assignedTo') as string | null,
          notes: formData.get('notes') as string,
        });
        onOpenChange(false);
      } else {
        toast.error(result.message);
      }
    });
  };

  if (!lead) return null;

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg w-[90vw]">
        <SheetHeader>
          <SheetTitle>{lead.full_name}</SheetTitle>
          <SheetDescription>Lead from {lead.school_name} - Received on {format(new Date(lead.created_at!), 'PPP')}</SheetDescription>
        </SheetHeader>
        <form ref={formRef} action={handleSubmit} className="flex flex-col h-full">
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <input type="hidden" name="leadId" value={lead.id} />
          
          <div className="p-4 bg-secondary/50 rounded-md">
            <h4 className="font-semibold mb-2 text-sm">Original Inquiry</h4>
            <p className="text-sm"><strong>Type:</strong> {lead.inquiry_type}</p>
            <p className="text-sm mt-2 whitespace-pre-wrap">{lead.message}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Email</Label><Input value={lead.email} readOnly /></div>
            <div><Label>Phone</Label><Input value={lead.phone || 'N/A'} readOnly /></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="status">Lead Status</Label>
              <Select name="status" defaultValue={lead.status}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{statusOptions.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="assignedTo">Assign To</Label>
              <Select name="assignedTo" defaultValue={lead.assigned_to_user_id || 'null'}>
                <SelectTrigger><SelectValue placeholder="Unassigned" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="null">Unassigned</SelectItem>
                  {assignableUsers.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Internal Notes</Label>
            <Textarea id="notes" name="notes" defaultValue={lead.notes || ''} rows={6} placeholder="Add notes about conversations, next steps, etc." />
          </div>
          </div>
          <SheetFooter className="mt-auto">
            <Button type="submit" disabled={isPending}>{isPending ? "Saving..." : "Save Changes"}</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}