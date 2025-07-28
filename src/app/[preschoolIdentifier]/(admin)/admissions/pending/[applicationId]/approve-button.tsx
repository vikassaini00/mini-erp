// src/app/[preschoolIdentifier]/(admin)/admissions/pending/[applicationId]/approve-button.tsx

"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Check, Loader2 } from "lucide-react";
import { approvePublicApplication } from "@/lib/actions/admission"; // ✅ updated import

interface ApproveButtonProps {
  applicationId: string;
  preschoolId: string; // UUID
  preschoolIdentifier: string; // Slug (URL-friendly identifier)
}

export default function ApproveButton({
  applicationId,
  preschoolId,
  preschoolIdentifier,
}: ApproveButtonProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleApprove = () => {
    const isConfirmed = confirm(
      "Are you sure you want to approve this application? This will create a new admission record and cannot be undone."
    );
    if (!isConfirmed) return;

    startTransition(async () => {
      const result = await approvePublicApplication(applicationId, preschoolId); // ✅ updated call

      if (result.success && result.admissionId) {
        toast.success(result.message);
        router.push(`/${preschoolIdentifier}/admin/admissions/${result.admissionId}`);
      } else {
        toast.error(result.message || "An unknown error occurred.");
      }
    });
  };

  return (
    <Button onClick={handleApprove} disabled={isPending}>
      {isPending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Check className="mr-2 h-4 w-4" />
      )}
      Approve Application
    </Button>
  );
}
