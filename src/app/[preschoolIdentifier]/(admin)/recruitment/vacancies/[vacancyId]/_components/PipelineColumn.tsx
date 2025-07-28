import React from 'react';
import { Badge } from '@/components/ui/badge';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ApplicantCard } from './ApplicantCard';
import { SheetTrigger } from '@/components/ui/sheet'; // ✅ Import SheetTrigger
import type { ApplicantForPipeline } from '@/lib/actions/recruitmentActions';

interface PipelineColumnProps {
  stage: ApplicantForPipeline['pipeline_stage'];
  applicants: ApplicantForPipeline[];
  onCardClick: (applicantId: string) => void;
}

export function PipelineColumn({ stage, applicants, onCardClick }: PipelineColumnProps) {
  return (
    <div className="flex-shrink-0 w-72 bg-muted/50 rounded-lg">
      <div className="flex justify-between items-center p-3 mb-2 border-b">
        <h3 className="font-semibold text-md">{stage}</h3>
        <Badge variant="secondary">{applicants.length}</Badge>
      </div>
      <div className="h-full overflow-y-auto p-2">
        <SortableContext items={applicants.map(a => a.applicant_id)} strategy={verticalListSortingStrategy}>
          {applicants.map(applicant => (
            // ✅ Wrap each card in its own trigger
            <SheetTrigger key={applicant.applicant_id} asChild onClick={() => onCardClick(applicant.applicant_id)}>
              <ApplicantCard applicant={applicant} />
            </SheetTrigger>
          ))}
        </SortableContext>
      </div>
    </div>
  );
}