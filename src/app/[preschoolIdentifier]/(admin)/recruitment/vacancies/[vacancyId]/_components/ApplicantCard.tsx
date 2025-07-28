import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { GripVertical } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { ApplicantForPipeline } from '@/lib/actions/recruitmentActions';

interface ApplicantCardProps {
  applicant: ApplicantForPipeline;
}

export function ApplicantCard({ applicant }: ApplicantCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: applicant.applicant_id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    // The onClick event will be attached to this div by the parent component
    <div ref={setNodeRef} style={style} {...attributes}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="p-3 flex items-start gap-2">
          <span {...listeners} className="cursor-grab touch-none p-1 -ml-1">
            <GripVertical className="h-5 w-5 text-muted-foreground/50" />
          </span>
          <div className="flex-grow">
            <p className="font-semibold text-sm">{applicant.full_name}</p>
            <p className="text-xs text-muted-foreground">{applicant.email}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}