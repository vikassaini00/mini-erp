"use client";

import React, { useState, useEffect, useId, useMemo } from "react";
import { useActionState } from "react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { HpcIndicator, HpcObservationScale, HpcObservationFormState, StudentHpcObservationData } from "@/lib/types/hpcTypes";
import { saveStudentHpcObservationAction } from "@/lib/actions/hpcActions"; // Ensure this action exists and is correctly typed
import { ObservationSubmitButton } from "./ObservationSubmitButton";

interface SingleIndicatorObservationFormProps {
  preschoolId: string;
  classId: string;
  studentId: string;
  academicTermId: string;
  indicator: HpcIndicator;
  currentStaffId: string;
  scales: HpcObservationScale[];
  existingObservation: StudentHpcObservationData | null;
  onSaveSuccess: (observation: StudentHpcObservationData) => void;
}

/**
 * A self-contained form for recording an observation for a single HPC indicator.
 * It manages its own state and server action communication.
 */
export function SingleIndicatorObservationForm({
  preschoolId, classId, studentId, academicTermId, indicator, currentStaffId, scales,
  existingObservation, onSaveSuccess,
}: SingleIndicatorObservationFormProps) {
  
  // Memoize the initial state for the action hook to prevent re-renders from resetting it.
  const initialActionState: HpcObservationFormState = useMemo(() => ({
    success: false, message: null, errors: [], fieldErrors: {},
    observation: existingObservation || null,
  }), [existingObservation]);

  const [state, formAction, isPending] = useActionState(saveStudentHpcObservationAction, initialActionState);

  // Local state for the controlled form inputs
  const [notes, setNotes] = useState(existingObservation?.qualitative_notes || "");
  const [selectedScaleId, setSelectedScaleId] = useState<string | null>(existingObservation?.observed_level_scale_id || null);

  // Effect to update the form's display values if the underlying data from the parent changes
  useEffect(() => {
    setNotes(existingObservation?.qualitative_notes || "");
    setSelectedScaleId(existingObservation?.observed_level_scale_id || null);
  }, [existingObservation]);

  // Effect to handle the result of the server action (show toast, call parent callback)
  useEffect(() => {
    // Only act on new, non-initial states from the server
    if (state !== initialActionState) {
      if (state.success && state.observation) {
        toast.success(state.message || "Observation saved!");
        onSaveSuccess(state.observation); // Inform the parent component of the successful save
      } else if (!state.success && state.message) {
        toast.error(state.message, { description: "Please check the form for details and try again." });
      }
    }
  }, [state, onSaveSuccess, initialActionState]);

  const reactBaseId = useId();

  return (
    <form action={formAction} className="space-y-3 p-4 border dark:border-neutral-700 rounded-lg bg-background dark:bg-neutral-800/40 shadow-sm">
      {/* Hidden fields to pass all necessary IDs to the server action */}
      <input type="hidden" name="preschool_id" value={preschoolId} />
      <input type="hidden" name="student_id" value={studentId} />
      <input type="hidden" name="class_id" value={classId} />
      <input type="hidden" name="academic_term_id" value={academicTermId} />
      <input type="hidden" name="indicator_id" value={indicator.indicator_id} />
      <input type="hidden" name="observed_by_staff_id" value={currentStaffId} />
      <input type="hidden" name="observation_date" defaultValue={new Date().toISOString().split('T')[0]} />
      {existingObservation?.observation_id && (
        <input type="hidden" name="observation_id" value={existingObservation.observation_id} />
      )}

      <p className="text-sm font-semibold text-primary">{indicator.name}</p>
      
      <div>
        <Label htmlFor={`${reactBaseId}-notes`} className="text-xs font-medium">Qualitative Notes</Label>
        <Textarea
          id={`${reactBaseId}-notes`}
          name="qualitative_notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
          className="mt-1 text-sm"
          placeholder="Enter detailed observations..."
          required
        />
        {state.fieldErrors?.qualitative_notes && <p className="text-xs text-destructive mt-1">{state.fieldErrors.qualitative_notes.join(", ")}</p>}
      </div>
      
      {scales.length > 0 && (
        <div>
          <Label htmlFor={`${reactBaseId}-scale`} className="text-xs font-medium">Observed Level</Label>
          <Select
            name="observed_level_scale_id"
            value={selectedScaleId || ""}
            onValueChange={(value) => setSelectedScaleId(value === "" ? null : value)}
          >
            <SelectTrigger id={`${reactBaseId}-scale`} className="mt-1 text-sm">
              <SelectValue placeholder="Select observed level..." />
            </SelectTrigger>
            <SelectContent>
              {scales.map(scale => (
                <SelectItem key={scale.scale_id} value={scale.scale_id}>
                  {scale.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {state.fieldErrors?.observed_level_scale_id && <p className="text-xs text-destructive mt-1">{state.fieldErrors.observed_level_scale_id.join(", ")}</p>}
        </div>
      )}

      <ObservationSubmitButton isPending={isPending} />
    </form>
  );
}