// src/app/[preschoolIdentifier]/(teacher)/class/[classId]/assessments/client.tsx
"use client";

import React, { useState, useEffect, useCallback, useRef,useId, useMemo } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { toast } from "sonner";
import { Save, User, Calendar, Loader2, AlertCircle } from "lucide-react";
import type { HpcDomain, HpcIndicator, HpcObservationScale, HpcObservationFormState, StudentHpcObservationData } from "@/lib/types/hpcTypes";
import type { StudentRosterItem } from "@/lib/types/studentTypes";
import { saveStudentHpcObservationAction } from "@/lib/actions/studentActions";

interface AcademicTermClient {
  id: string;
  name: string;
}

interface HpcAssessmentClientProps {
  preschoolId: string;
  classId: string;
  currentStaffId: string;
  students: StudentRosterItem[];
  academicTerms: AcademicTermClient[];
  hpcStructure: HpcDomain[];
  observationScales: HpcObservationScale[];
  initialSelectedStudentId?: string;
  initialSelectedTermId?: string;
  initialObservations: StudentHpcObservationData[];
}

function ObservationSubmitButton({ isPending }: { isPending: boolean }) {
  return (
    <Button type="submit" size="sm" disabled={isPending} className="mt-3 w-full sm:w-auto">
      {isPending ? (
        <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</>
      ) : (
        <><Save className="mr-2 h-4 w-4" />Save Observation</>
      )}
    </Button>
  );
}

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

function SingleIndicatorObservationForm({
  preschoolId, classId, studentId, academicTermId, indicator, currentStaffId, scales,
  existingObservation,
  onSaveSuccess,
}: SingleIndicatorObservationFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const instanceLogId = useMemo(() => indicator.indicator_id.substring(0,8), [indicator.indicator_id]);

  console.log(`[OBS_FORM_RENDER] ID:${instanceLogId} (Indicator: ${indicator.name.substring(0,10)}). ExistingObs ID:`, existingObservation?.observation_id);

  const memoizedInitialActionState = useMemo<HpcObservationFormState>(() => {
    console.log(`[OBS_FORM_INIT_STATE] ID:${instanceLogId}. Memoizing initialActionState. ExistingObs ID:`, existingObservation?.observation_id);
    return {
        success: false, message: null, errors: [], fieldErrors: {},
        observation: existingObservation || null,
    };
  }, [existingObservation, instanceLogId]);

  const [state, formAction, isPending] = useActionState<HpcObservationFormState, FormData>(
    saveStudentHpcObservationAction,
    memoizedInitialActionState
  );

  const [notes, setNotes] = useState(existingObservation?.qualitative_notes || "");
  const [selectedScaleId, setSelectedScaleId] = useState<string | null>(
    existingObservation?.observed_level_scale_id || null
  );

  // Ref to track the 'state' object reference from useActionState that was last processed by Effect 2.
  const lastProcessedActionStateRef = useRef<HpcObservationFormState | null>(null);

  // Effect 1: Sync local controlled input values (notes, selectedScaleId)
  // when the existingObservation prop changes. This prop is the source of truth for display.
  useEffect(() => {
    console.log(`[OBS_FORM_EFFECT_1] ID:${instanceLogId}. ExistingObs prop changed. New ExistingObs ID:`, existingObservation?.observation_id);
    setNotes(existingObservation?.qualitative_notes || "");
    setSelectedScaleId(existingObservation?.observed_level_scale_id || null);
  }, [existingObservation, instanceLogId]);

  // Effect 2: Handles the result from the server action when 'state' (from useActionState) updates.
  useEffect(() => {
    const logPrefix = `[OBS_FORM_EFFECT_2] ID:${instanceLogId}.`;
    console.log(`${logPrefix} Action 'state' changed. state.success: ${state?.success}, state.message: ${state?.message}`);

    if (state && state !== lastProcessedActionStateRef.current && (typeof state.success === 'boolean' || state.message)) {
        console.log(`${logPrefix} Processing NEW action state.`);
        lastProcessedActionStateRef.current = state;

        if (state.success && state.observation) {
            console.log(`${logPrefix} SUCCESS from action. Obs ID: ${state.observation.observation_id}. Calling onSaveSuccess.`);
            toast.success(state.message || "Observation saved!");
            onSaveSuccess(state.observation);
            // DO NOT setNotes or setSelectedScaleId here. Let Effect 1 handle it when existingObservation prop updates.
        } else if (!state.success && state.message) {
            let errorMessage = state.message || "An error occurred.";
            if (state.fieldErrors && Object.keys(state.fieldErrors).length > 0) {
                 errorMessage = state.message?.includes("Validation failed.") ? state.message : `Validation error(s): ${state.message}`;
                Object.entries(state.fieldErrors).forEach(([field, fieldErrors]) => {
                    if (fieldErrors) errorMessage += `\n- ${field.replace(/_/g, ' ')}: ${fieldErrors.join(', ')}`;
                });
            } else if (state.errors && state.errors.length > 0) {
                errorMessage += state.errors.map(e => `\n- ${e.path.join('.')}: ${e.message}`).join('');
            }
            console.error(`${logPrefix} FAILURE/ERROR from action:`, errorMessage);
            toast.error(errorMessage, { duration: 7000, description: "Please check the form for details." });
        }
    } else {
         console.log(`${logPrefix} Skipping state processing (already processed, initial state, or not a final action result).`);
    }
  }, [state, onSaveSuccess, instanceLogId]); // `indicator.name` removed as instanceLogId now uses indicator_id

  // Unique IDs for form elements using React's useId hook
  const reactBaseId = useId();
  const notesInputId = `${reactBaseId}-notes`;
  const scaleSelectId = `${reactBaseId}-scale`;

  return (
    <form action={formAction} ref={formRef} className="space-y-3 p-4 border dark:border-neutral-700 rounded-lg bg-background dark:bg-neutral-800/40 shadow-sm">
      <input type="hidden" name="preschool_id" value={preschoolId} />
      <input type="hidden" name="student_id" value={studentId} />
      <input type="hidden" name="class_id" value={classId} />
      <input type="hidden" name="academic_term_id" value={academicTermId} />
      <input type="hidden" name="indicator_id" value={indicator.indicator_id} />
      <input type="hidden" name="observed_by_staff_id" value={currentStaffId} />
      <input type="hidden" name="observation_date" defaultValue={existingObservation?.observation_date || new Date().toISOString().split('T')[0]} />
      {existingObservation?.observation_id && (
        <input type="hidden" name="observation_id" value={existingObservation.observation_id} />
      )}

      <p className="text-sm font-semibold text-primary dark:text-sky-400">{indicator.name}</p>
      {indicator.description && <p className="text-xs text-muted-foreground mb-2">{indicator.description}</p>}
      
      <div>
        <Label htmlFor={notesInputId} className="text-xs font-medium">Qualitative Notes</Label>
        <Textarea
          id={notesInputId}
          name="qualitative_notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
          className="mt-1 text-sm dark:bg-neutral-700/50 dark:border-neutral-600"
          placeholder="Enter detailed observations..."
          required
        />
        {state && !state.success && state.fieldErrors?.qualitative_notes && (<p className="text-xs text-destructive mt-1">{state.fieldErrors.qualitative_notes.join(", ")}</p>)}
      </div>
      
      {scales.length > 0 && (
        <div>
          <Label htmlFor={scaleSelectId} className="text-xs font-medium">Observed Level</Label>
          <Select
            name="observed_level_scale_id"
            value={selectedScaleId || ""}
            onValueChange={(value) => { setSelectedScaleId(value === "" ? null : value); }}
          >
            <SelectTrigger id={scaleSelectId} className="mt-1 text-sm dark:bg-neutral-700/50 dark:border-neutral-600">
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
          {state && !state.success && state.fieldErrors?.observed_level_scale_id && (<p className="text-xs text-destructive mt-1">{state.fieldErrors.observed_level_scale_id.join(", ")}</p>)}
        </div>
      )}
      <ObservationSubmitButton isPending={isPending} />
    </form>
  );
}


export default function HpcAssessmentClientPage({
  preschoolId, classId, currentStaffId, students, academicTerms, hpcStructure, observationScales,
  initialSelectedStudentId, initialSelectedTermId, initialObservations,
}: HpcAssessmentClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const componentInstanceId = useMemo(() => Math.random().toString(36).substring(2,7), []);
  console.log(`[HPC_PAGE_RENDER] ID:${componentInstanceId} InitialStudent: ${initialSelectedStudentId}, InitialTerm: ${initialSelectedTermId}`);

  const [selectedStudentId, setSelectedStudentId] = useState<string | undefined>(initialSelectedStudentId);
  const [selectedTermId, setSelectedTermId] = useState<string | undefined>(initialSelectedTermId);
  
  const [observationsMap, setObservationsMap] = useState<Record<string, StudentHpcObservationData>>(() => {
    const map: Record<string, StudentHpcObservationData> = {};
    initialObservations.forEach(obs => { if (obs.indicator_id) map[obs.indicator_id] = obs; });
    console.log(`[HPC_PAGE_OBS_MAP_INIT] ID:${componentInstanceId} Initializing from initialObservations. Count: ${initialObservations.length}, Map size: ${Object.keys(map).length}`);
    return map;
  });

  // Effect to sync local selection state and observationsMap with props from server
  useEffect(() => {
  const logPrefix = `[HPC_PAGE_EFFECT_PROPS_SYNC] ID:${componentInstanceId}`;
  console.log(`${logPrefix} Triggered. InitialStudent_Prop: ${initialSelectedStudentId}, InitialTerm_Prop: ${initialSelectedTermId}, InitialObs_Prop count: ${initialObservations.length}`);

  setSelectedStudentId(initialSelectedStudentId);
  setSelectedTermId(initialSelectedTermId);

  const newMap: Record<string, StudentHpcObservationData> = {};
  initialObservations.forEach(obs => { if (obs.indicator_id) newMap[obs.indicator_id] = obs; });

  console.log(`${logPrefix} Rebuilding observationsMap from initialObservations prop. New map size: ${Object.keys(newMap).length}`);
  setObservationsMap(newMap);
}, [initialSelectedStudentId, initialSelectedTermId, initialObservations, componentInstanceId]);



  const handleFilterChange = useCallback((studentIdToSet?: string, termIdToSet?: string) => {
    console.log(`[HPC_PAGE_FILTER_CHANGE] ID:${componentInstanceId} Target Student: ${studentIdToSet}, Term: ${termIdToSet}`);
    const current = new URLSearchParams(searchParams.toString()); // Use searchParams from closure
    if (studentIdToSet) current.set("studentId", studentIdToSet); else current.delete("studentId");
    if (termIdToSet) current.set("termId", termIdToSet); else current.delete("termId");
    const query = current.toString();
    router.push(`${pathname}${query ? `?${query}` : ""}`, { scroll: false });
  }, [router, pathname, searchParams, componentInstanceId]); // searchParams is now stable from next/navigation

  const handleStudentChange = (newStudentId: string) => {
    if (newStudentId === selectedStudentId) return;
    console.log(`[HPC_PAGE_STUDENT_CHANGE] ID:${componentInstanceId} New student: ${newStudentId}`);
    let termToPush = selectedTermId;
    if (!termToPush && academicTerms.length > 0) {
      termToPush = academicTerms[0].id;
      console.log(`[HPC_PAGE_STUDENT_CHANGE] ID:${componentInstanceId} Defaulting to term: ${termToPush}`);
    }
    handleFilterChange(newStudentId, termToPush);
  };

  const handleTermChange = (newTermId: string) => {
    if (newTermId === selectedTermId) return;
    console.log(`[HPC_PAGE_TERM_CHANGE] ID:${componentInstanceId} New term: ${newTermId}`);
    if (selectedStudentId) {
      handleFilterChange(selectedStudentId, newTermId);
    } else {
      setSelectedTermId(newTermId); // Just update local state, wait for student selection to trigger URL
      console.log(`[HPC_PAGE_TERM_CHANGE] ID:${componentInstanceId} Student not selected, term set locally to: ${newTermId}`);
    }
  };

  const handleObservationSaveSuccess = useCallback((updatedObservation: StudentHpcObservationData) => {
    console.log(`[HPC_PAGE_SAVE_SUCCESS_CALLBACK] ID:${componentInstanceId} Received updated observation: ${updatedObservation.observation_id}, For Indicator: ${updatedObservation.indicator_id}`);
    setObservationsMap(prevMap => {
      console.log(`[HPC_PAGE_SAVE_SUCCESS_CALLBACK] ID:${componentInstanceId} Updating observationsMap optimistically for indicator: ${updatedObservation.indicator_id}`);
      return { ...prevMap, [updatedObservation.indicator_id]: updatedObservation };
    });
  }, [componentInstanceId]);

  if (students.length === 0) return (<Card className="mt-6"><CardContent className="p-10 text-center"><AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" /><p className="text-muted-foreground">No students found in this class.</p></CardContent></Card>);
  if (academicTerms.length === 0) return (<Card className="mt-6"><CardContent className="p-10 text-center"><AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" /><p className="text-muted-foreground">No academic terms configured for this preschool.</p></CardContent></Card>);

  return (
    <div className="space-y-6">
      <Card className="dark:bg-neutral-800/30">
        <CardHeader>
          <CardTitle>Select Student & Term</CardTitle>
          <CardDescription>Choose a student and academic term to record or view observations for the Holistic Progress Card.</CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="student-select" className="text-sm font-medium"><User className="inline h-4 w-4 mr-1 mb-0.5"/>Select Student</Label>
            <Select value={selectedStudentId || ""} onValueChange={handleStudentChange}>
              <SelectTrigger id="student-select" className="mt-1"><SelectValue placeholder="Select a student..." /></SelectTrigger>
              <SelectContent>{students.map(student => (<SelectItem key={student.student_id} value={student.student_id}>{student.first_name} {student.last_name}</SelectItem>))}</SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="term-select" className="text-sm font-medium"><Calendar className="inline h-4 w-4 mr-1 mb-0.5"/>Select Academic Term</Label>
            <Select value={selectedTermId || ""} onValueChange={handleTermChange} disabled={!selectedStudentId}>
              <SelectTrigger id="term-select" className="mt-1"><SelectValue placeholder="Select a term..." /></SelectTrigger>
              <SelectContent>{academicTerms.map(term => (<SelectItem key={term.id} value={term.id}>{term.name}</SelectItem>))}</SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {selectedStudentId && selectedTermId ? (
        hpcStructure.length > 0 ? (
            <Accordion type="multiple" className="w-full space-y-2" defaultValue={hpcStructure.map(d => d.domain_id)}>
            {hpcStructure.map(domain => (
                <AccordionItem value={domain.domain_id} key={domain.domain_id} className="border dark:border-neutral-700 rounded-lg bg-background dark:bg-neutral-900/50 shadow-sm">
                <AccordionTrigger className="px-4 py-3 text-md font-semibold hover:no-underline text-primary dark:text-sky-400">{domain.name}</AccordionTrigger>
                <AccordionContent className="px-4 pt-0 pb-3 space-y-4">
                    {domain.description && <p className="text-sm text-muted-foreground mb-3 pb-2 border-b dark:border-neutral-700">{domain.description}</p>}
                    {domain.indicators.length > 0 ? domain.indicators.map((indicator: HpcIndicator) => (
                    <SingleIndicatorObservationForm
                        key={`${selectedStudentId}-${selectedTermId}-${indicator.indicator_id}`}
                        preschoolId={preschoolId}
                        classId={classId}
                        studentId={selectedStudentId}
                        academicTermId={selectedTermId}
                        indicator={indicator}
                        currentStaffId={currentStaffId}
                        scales={observationScales}
                        existingObservation={observationsMap[indicator.indicator_id] || null}
                        onSaveSuccess={handleObservationSaveSuccess}
                    />
                    )) : <p className="text-sm text-muted-foreground p-3">No indicators defined for this domain.</p>}
                </AccordionContent>
                </AccordionItem>
            ))}
            </Accordion>
        ) : (
          <Card><CardContent className="p-10 text-center"><AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" /><p className="text-muted-foreground">Assessment structure (domains and indicators) has not been set up yet.</p></CardContent></Card>
        )
      ) : (
        <Card className="mt-6">
            <CardContent className="p-10 text-center">
                <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Please select a student and an academic term to view or record observations.</p>
            </CardContent>
        </Card>
      )}
    </div>
  );
}