"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

// UI Imports
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetClose } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { X, Download } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

// Action and Type Imports
import { getApplicantDetails, type ApplicantDetails, type VacancyDetails, type ApplicantNote, type ApplicantForPipeline } from '@/lib/actions/recruitmentActions';
import { ApplicantNotes } from './ApplicantNotes';

const PIPELINE_STAGES: ApplicantForPipeline['pipeline_stage'][] = ['Applied', 'Shortlisted', 'Interview', 'Offer Sent', 'Hired', 'Rejected'];

// --- Component Props ---
interface ApplicantDetailSheetProps {
  vacancy: VacancyDetails;
  selectedApplicantId: string | null;
  isOpen: boolean;
  onOpenChangeAction: (isOpen: boolean) => void;
  // Callback to notify the parent when a stage change is requested
  onStageChangeAction: (applicantId: string, newStage: ApplicantForPipeline['pipeline_stage']) => void;
  isUpdatingStage: boolean; // Prop to disable buttons while an update is in progress
}

// --- Helper Components ---
const DetailItem = ({ label, value }: { label: string, value: React.ReactNode }) => (
  <div>
    <h4 className="text-sm font-semibold text-muted-foreground">{label}</h4>
    <div className="text-md mt-1">{value || <span className="italic text-gray-400">Not provided</span>}</div>
  </div>
);

const LoadingSkeleton = () => (
  <div className="p-6 space-y-6">
    <Skeleton className="h-8 w-3/4" />
    <Skeleton className="h-5 w-1/2" />
    <div className="space-y-4 pt-4"><Skeleton className="h-5 w-1/4" /><Skeleton className="h-10 w-full" /></div>
    <div className="space-y-4 pt-4"><Skeleton className="h-5 w-1/4" /><Skeleton className="h-20 w-full" /></div>
  </div>
);

const ApplicantDetailContent = ({ applicant, onNoteAdded, onStageChangeAction, isUpdatingStage }: { applicant: ApplicantDetails; onNoteAdded: (newNote: ApplicantNote) => void; onStageChangeAction: (newStage: ApplicantForPipeline['pipeline_stage']) => void; isUpdatingStage: boolean; }) => (
  <div className="p-6 space-y-6">
    <div className="p-4 bg-muted/50 rounded-lg flex items-center justify-between">
      <div>
        <p className="text-sm text-muted-foreground">Status</p>
        <p className="font-semibold">{applicant.pipeline_stage}</p>
      </div>
      {applicant.pipeline_stage !== 'Hired' && applicant.pipeline_stage !== 'Rejected' && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button disabled={isUpdatingStage}>Move To...</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Change Status</DropdownMenuLabel>
            {PIPELINE_STAGES.filter(stage => stage !== applicant.pipeline_stage).map(stage => (
              <DropdownMenuItem key={stage} onSelect={() => onStageChangeAction(stage)}>
                Move to {stage}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
    <DetailItem label="Contact" value={<>{applicant.email}<br />{applicant.phone_number}</>} />
    {applicant.resume_url && <DetailItem label="Resume" value={<Button asChild variant="outline" size="sm"><a href={applicant.resume_url} target="_blank" rel="noopener noreferrer"><Download className="mr-2 h-4 w-4" /> Download Resume</a></Button>} />}
    <hr />
    <h3 className="text-lg font-semibold">Application Details</h3>
    {applicant.has_experience !== null && <DetailItem label="Prior Experience?" value={applicant.has_experience ? "✅ Yes" : "❌ No"} />}
    {applicant.has_first_aid !== null && <DetailItem label="First Aid/CPR Certified?" value={applicant.has_first_aid ? "✅ Yes" : "❌ No"} />}
    {applicant.teaching_philosophy && <DetailItem label="Teaching Philosophy" value={<p className="italic">&quot;{applicant.teaching_philosophy}&quot;</p>} />}
    {applicant.custom_question_answer && <DetailItem label="Custom Question Answer" value={<p className="italic">&quot;{applicant.custom_question_answer}&quot;</p>} />}
    <hr />
    <h3 className="text-lg font-semibold">Notes & Feedback</h3>
    <ApplicantNotes applicantId={applicant.applicant_id} initialNotes={applicant.notes} onNoteAdded={onNoteAdded} />
  </div>
);


// --- Main Sheet Component ---
export function ApplicantDetailSheet({ vacancy, selectedApplicantId, isOpen, onOpenChangeAction, onStageChangeAction, isUpdatingStage }: ApplicantDetailSheetProps) {
  const [applicant, setApplicant] = useState<ApplicantDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && selectedApplicantId) {
      setIsLoading(true);
      setApplicant(null); // Clear previous data
      getApplicantDetails(selectedApplicantId)
        .then(({ data, error }) => {
          if (error) {
            toast.error("Failed to fetch applicant details", { description: error });
            onOpenChangeAction(false);
          } else {
            setApplicant(data);
          }
        })
        .finally(() => setIsLoading(false));
    }
  }, [selectedApplicantId, isOpen, onOpenChangeAction]);
  
  const handleNoteAdded = useCallback((newNote: ApplicantNote) => {
    setApplicant(prev => prev ? { ...prev, notes: [newNote, ...prev.notes] } : null);
  }, []);

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChangeAction}>
      <SheetContent className="w-full sm:w-[540px] sm:max-w-none p-0 overflow-y-auto">
        <SheetHeader className="p-6 border-b sticky top-0 bg-background z-10">
          <SheetTitle className="text-2xl">{applicant?.full_name || "Applicant Details"}</SheetTitle>
          <SheetDescription>{applicant ? `Applied for ${vacancy.position_title}` : "Loading details..."}</SheetDescription>
          <SheetClose className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary">
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </SheetClose>
        </SheetHeader>
        {isLoading 
          ? <LoadingSkeleton /> 
          : applicant 
            ? <ApplicantDetailContent 
                applicant={applicant} 
                onNoteAdded={handleNoteAdded} 
                onStageChangeAction={(newStage) => onStageChangeAction(applicant.applicant_id, newStage)}
                isUpdatingStage={isUpdatingStage}
              /> 
            : <div className="p-6 text-center text-muted-foreground">Select an applicant to view details.</div>
        }
      </SheetContent>
    </Sheet>
  );
}