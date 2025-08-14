"use client";

// ✅ 1. Remove the unused `useTransition` import
import React, { useEffect } from "react";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Printer, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { finalizeAndPublishHPCAction } from "@/lib/actions/hpcAdmin/finalizeHPC";
import { generateDownloadToken } from "@/lib/actions/superadmin/generateDownloadToken";
import type { StudentHPCData } from '@/lib/types/hpcTypes';

interface HpcSummaryFormProps {
  preschoolId: string;
  studentId: string;
  adminStaffId: string;
  studentClassId: string;
  selectedPeriodId: string;
  initialHPCData: StudentHPCData | null;
}

export function HpcSummaryForm({
  preschoolId, studentId, adminStaffId, studentClassId, selectedPeriodId, initialHPCData
}: HpcSummaryFormProps) {
  
  // ✅ 2. The third value returned here is `isFinalizing`, which is the correct pending state.
  const [finalizeState, formAction, isFinalizing] = useActionState(
    finalizeAndPublishHPCAction, { success: false }
  );

  // The download logic needs its own pending state.
  // We can use a simple boolean for this.
  const [isDownloading, setIsDownloading] = React.useState(false);

  useEffect(() => {
    if (finalizeState.message) {
      finalizeState.success ? toast.success(finalizeState.message) : toast.error(finalizeState.message);
    }
  }, [finalizeState]);
  
  const handleDownload = async () => {
    setIsDownloading(true); // Set loading state
    try {
      const token = await generateDownloadToken();
      if (!token) {
        toast.error("Could not generate a secure download link.");
        return;
      }
      const url = `/api/hpc?preschoolId=${preschoolId}&studentId=${studentId}&termId=${selectedPeriodId}&token=${token}`;
      window.open(url, '_blank');
    } catch (error) {
      toast.error("An unexpected error occurred while preparing the download.");
    } finally {
      setIsDownloading(false); // Unset loading state
    }
  };

  const currentStatus = initialHPCData?.hpc_status ?? 'Draft';

  return (
    <form
      key={`${studentId}-${selectedPeriodId}`}
      action={formAction}
    >
      <Card>
        <CardHeader>
          <CardTitle>Overall Summary & Remarks by Admin/School</CardTitle>
          <CardDescription>
            This will appear on the final HPC. Once published, the report is finalized.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <input type="hidden" name="preschoolId" value={preschoolId} />
          <input type="hidden" name="studentId" value={studentId} />
          <input type="hidden" name="academicTermId" value={selectedPeriodId} />
          <input type="hidden" name="adminStaffId" value={adminStaffId} />
          <input type="hidden" name="classId" value={studentClassId} />

          {/* ✅ 3. FIX: Use `isFinalizing` to disable the textareas */}
          <div>
            <Label htmlFor="strengths">Identified Strengths</Label>
            <Textarea id="strengths" name="overall_strengths" defaultValue={initialHPCData?.summary?.overall_strengths ?? ""} disabled={isFinalizing || currentStatus === "Published"} />
          </div>
          <div>
            <Label htmlFor="areas">Areas for Development</Label>
            <Textarea id="areas" name="overall_areas_for_development" defaultValue={initialHPCData?.summary?.overall_areas_for_development ?? ""} disabled={isFinalizing || currentStatus === "Published"} />
          </div>
          <div>
            <Label htmlFor="summary">Overall Teacher/School Summary</Label>
            <Textarea id="summary" name="overall_teacher_summary" defaultValue={initialHPCData?.summary?.overall_teacher_summary ?? ""} disabled={isFinalizing || currentStatus === "Published"} />
          </div>
        </CardContent>
      </Card>
      
      <div className="flex justify-end items-center gap-3 mt-6 pt-6 border-t dark:border-neutral-700">
        <Button
          type="button"
          variant="outline"
          onClick={handleDownload}
          disabled={currentStatus !== "Published" || isDownloading}
        >
          {isDownloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Printer className="mr-2 h-4 w-4" />}
          {isDownloading ? "Preparing..." : "Download PDF"}
        </Button>

        {currentStatus === "Draft" && (
          // ✅ 4. FIX: Use `isFinalizing` to disable the submit button and show the spinner
          <Button type="submit" disabled={isFinalizing}>
            {isFinalizing ? <Loader2 className="animate-spin mr-2" /> : <CheckCircle className="mr-2" />}
            Save & Publish HPC
          </Button>
        )}
      </div>
    </form>
  );
}