"use client";

import { useEffect, useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { toast } from "sonner";
import type { BroadcastCorrectionData } from '@/lib/types/communication';
import { createBroadcastAction } from "@/lib/actions/communication/broadcasts/create";
import { MultiSelect } from "@/components/ui/multi-select";
import { BroadcastFileUploader } from "@/components/communication/BroadcastFileUploader";

// FIX 1: Import the new server action we created.
import { getRecipientsForModalAction } from "./getRecipientsForModal.action";


interface BroadcastModalProps {
  isOpen: boolean;
  onClose: () => void;
  preschoolId: string;
  correctionData?: BroadcastCorrectionData | null;
}

// The MultiSelect component often works with an array of { label, value }
type SelectOption = {
  label: string;
  value: string;
};

export function BroadcastModal({
  isOpen,
  onClose,
  preschoolId,
  correctionData,
}: BroadcastModalProps) {
  const [isPending, startTransition] = useTransition();

  // This state will now hold options formatted for the MultiSelect component
  const [recipientOptions, setRecipientOptions] = useState<SelectOption[]>([]);
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]);
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  useEffect(() => {
    // This function now calls our safe server action.
    const fetchRecipients = async () => {
      console.log("[BroadcastModal] Fetching recipients...");
      // FIX 2: Call the server action instead of a direct, incorrect database query.
      const result = await getRecipientsForModalAction(preschoolId);

      // FIX 3: Handle the success/error state returned by the action.
      if (result.success && result.data) {
        // Format the data from the action to match what the MultiSelect component expects
        const options = result.data.map(r => ({ label: r.name, value: r.id }));
        setRecipientOptions(options);
        console.log(`[BroadcastModal] Successfully loaded ${options.length} recipient options.`);
      } else {
        // The server action now provides a much clearer error message.
        console.error("Error fetching recipients:", result.error);
        toast.error("Failed to load recipients", { description: result.error });
      }
    };

    if (isOpen) {
      fetchRecipients();

      // Set form state if editing/correcting a broadcast
      setSubject(correctionData?.subject || "");
      setContent(correctionData?.content || "");
      setSelectedRecipients(correctionData?.recipientIds || []);
      setFileUrl(correctionData?.attachment_url || null);
      setFileName(correctionData?.attachment_name || null);
    }
  }, [isOpen, preschoolId, correctionData]);

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!subject.trim() || !content.trim() || selectedRecipients.length === 0) {
      toast.error("Subject, message, and at least one recipient are required.");
      return;
    }

    startTransition(async () => {
      const result = await createBroadcastAction({
        preschoolId,
        subject,
        content,
        recipientIds: selectedRecipients,
        attachment_url: fileUrl || undefined,
        attachment_name: fileName || undefined,
      });

      if (result.success) {
        toast.success("Broadcast sent successfully!");
        onClose();
      } else {
        console.error("Broadcast failed:", result);
        toast.error("Failed to send broadcast", { description: result.message });
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>{correctionData ? "Send Correction" : "Create Broadcast"}</DialogTitle>
          <DialogDescription>
            Send a one-way announcement to selected recipients.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleFormSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="recipients">Recipients</Label>
            {/* The MultiSelect now receives the correctly formatted options */}
            <MultiSelect
              options={recipientOptions}
              selected={selectedRecipients}
              onChange={setSelectedRecipients}
              placeholder="Select groups, classes, or individuals"
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Message</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={6}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Attachment</Label>
            <BroadcastFileUploader
              uploadedFile={fileUrl && fileName ? { url: fileUrl, name: fileName } : undefined}
              onUploadComplete={(url, name) => { setFileUrl(url); setFileName(name); }}
              onRemoveFile={() => { setFileUrl(null); setFileName(null); }}
            />
          </div>

          <div className="flex justify-end pt-4">
            <SubmitButton pending={isPending}>
              {correctionData ? "Send Correction" : "Send Broadcast"}
            </SubmitButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}