// REPLACE THIS FILE: src/app/[preschoolIdentifier]/(admin)/gatepass/_components/actions.tsx

'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { reviewGatePass } from '@/lib/actions/gate-pass/reviewGatePass';
import { useGatePassStore } from '@/lib/stores/gatePassStore'; // ✅ Import the store
import type { GatePassForAdmin } from '@/lib/types/gatePassTypes';
import { Check, X } from 'lucide-react';

interface GatePassActionsProps {
  pass: GatePassForAdmin;
  preschoolId: string;
}

export function GatePassActions({ pass, preschoolId }: GatePassActionsProps) {
  const [isPending, startTransition] = useTransition();
  const [rejectionReason, setRejectionReason] = useState('');
  const [isRejectDialogOpen, setRejectDialogOpen] = useState(false);
  
  // ✅ Get the update action from our Zustand store
  const { updateSinglePass } = useGatePassStore();
  
  const handleReview = (decision: 'Approved' | 'Rejected') => {
    startTransition(async () => {
      if (decision === 'Rejected' && !rejectionReason.trim()) {
        toast.error("A reason is required to reject a pass.");
        return;
      }

      // ✅ STEP 1: OPTIMISTIC UPDATE
      // Create a temporary version of the pass with the new status
      const optimisticPass = { ...pass, status: decision };
      // Update the central store immediately. The UI will change instantly!
      updateSinglePass(optimisticPass);

      // Close the dialog optimistically as well
      if (decision === 'Rejected') setRejectDialogOpen(false);
      
      // ✅ STEP 2: Call the server action in the background
      const result = await reviewGatePass({
        passId: pass.id,
        preschoolId,
        parentId: pass.parent_id,
        studentName: `${pass.student.first_name} ${pass.student.last_name}`,
        decision,
        reviewNotes: rejectionReason,
      });
      
      // ✅ STEP 3: HANDLE THE RESULT
      if (result.success) {
        toast.success(`Pass has been ${decision.toLowerCase()}.`);
        // The real-time subscription will eventually re-fetch and sync the true state,
        // but for the user, the change was instantaneous.
      } else {
        toast.error(result.error || "An error occurred.");
        // If the server call fails, revert the change in the UI.
        updateSinglePass(pass); // Put the original pass back
      }
    });
  };

  return (
    // ✅ FIX: The parent div is now a flex container to control button layout.
    <div className="flex w-full justify-end gap-2">
      <Dialog open={isRejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogTrigger asChild>
          {/* ✅ FIX: Button width is no longer 'w-full' */}
          <Button variant="outline"><X className="w-4 h-4 mr-2" /> Reject</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Gate Pass Request?</DialogTitle>
            <DialogDescription>Please provide a brief reason for the rejection.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Label htmlFor="rejection-reason" className="sr-only">Reason</Label>
            <Textarea 
              id="rejection-reason"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g., School event in progress..."
            />
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setRejectDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={() => handleReview('Rejected')} disabled={isPending || !rejectionReason}>
              {isPending ? 'Rejecting...' : 'Confirm Rejection'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* ✅ FIX: Button width is no longer 'w-full' */}
      <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={() => handleReview('Approved')} disabled={isPending}>
        <Check className="w-4 h-4 mr-2" /> {isPending ? 'Processing...' : 'Approve'}
      </Button>
    </div>
  );
}