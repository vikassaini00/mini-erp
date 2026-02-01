"use client";

import React, { useState, useEffect } from "react";
import { useActionState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, Save } from "lucide-react";
import type { HpcReport } from "@/lib/types/hpcTypes";
import { updateHPCSummaryAction } from "@/lib/actions/hpcAdmin/updateHPCSummaryAction";

// Type for the state returned by our server action
type ActionState = {
  success: boolean;
  message?: string | null;
  data?: HpcReport | null; // The action will return the saved data
};

// Props for this component
interface AssessmentSummaryProps {
  preschoolId: string;
  studentId: string;
  termId: string;
  initialSummary: HpcReport | null;
  // ✅ ADDED: A callback function to notify the parent component of a successful save
  onSummarySaveSuccess: (updatedSummary: HpcReport) => void;
}

export function AssessmentSummary({
  preschoolId, studentId, termId, initialSummary, onSummarySaveSuccess
}: AssessmentSummaryProps) {
  const [strengths, setStrengths] = useState(initialSummary?.strengths || "");
  const [areas, setAreas] = useState(initialSummary?.areas_for_development || "");
  const [summary, setSummary] = useState(initialSummary?.teacher_summary || "");

  const [state, formAction, isPending] = useActionState<ActionState, FormData>(
    updateHPCSummaryAction,
    { success: false, message: null, data: null }
  );

  // Syncs the form fields if the initial data from the parent changes
  useEffect(() => {
    setStrengths(initialSummary?.strengths || "");
    setAreas(initialSummary?.areas_for_development || "");
    setSummary(initialSummary?.teacher_summary || "");
  }, [initialSummary]);

  // ✅ THIS IS THE KEY CHANGE:
  // This effect runs when the server action returns a new state.
  useEffect(() => {
    if (state.message) {
      if (state.success && state.data) {
        toast.success(state.message);
        // Call the parent's callback function with the new data from the server.
        onSummarySaveSuccess(state.data);
      } else if (!state.success) {
        toast.error(state.message);
      }
    }
  }, [state, onSummarySaveSuccess]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Teacher's Summary</CardTitle>
        <CardDescription>Write the overall summary for the student's report card. This will be saved as a draft.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="preschoolId" value={preschoolId} />
          <input type="hidden" name="studentId" value={studentId} />
          <input type="hidden" name="academicTermId" value={termId} />
          
          <div>
            <Label htmlFor="strengths">Identified Strengths</Label>
            <Textarea id="strengths" name="overall_strengths" value={strengths} onChange={e => setStrengths(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="areas">Areas for Development</Label>
            <Textarea id="areas" name="overall_areas_for_development" value={areas} onChange={e => setAreas(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="summary">Overall Teacher Comments</Label>
            <Textarea id="summary" name="overall_teacher_summary" value={summary} onChange={e => setSummary(e.target.value)} />
          </div>
          
          <Button type="submit" name="status" value="Draft" disabled={isPending}>
            {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Summary Draft
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}