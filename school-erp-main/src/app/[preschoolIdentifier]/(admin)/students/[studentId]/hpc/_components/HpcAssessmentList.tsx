"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Smile, Zap, BookCopy, Palette, CheckSquare, Info } from "lucide-react";
import type { StudentHPCData } from "@/lib/types/hpcTypes";
import { format, parseISO } from 'date-fns';
import { cn } from "@/lib/utils";

const domainIcons: Record<string, React.ElementType> = {
  "Physical Development": Zap, "Socio-emotional-ethical Development": Smile, "Cognitive Development": BookCopy,
  "Language and Literacy Development": FileText, "Aesthetic and Cultural Development": Palette, "Positive Learning Habits": CheckSquare, Default: Info,
};

function getDomainIcon(domainName?: string): React.ElementType {
  if (!domainName) return domainIcons.Default;
  const matchedKey = Object.keys(domainIcons).find(key => domainName.includes(key));
  return matchedKey ? domainIcons[matchedKey] : domainIcons.Default;
}

interface HpcAssessmentListProps {
  hpcData: StudentHPCData;
}

export function HpcAssessmentList({ hpcData }: HpcAssessmentListProps) {
  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>HPC - {hpcData.term} ({hpcData.academic_year_name})</CardTitle>
            <Badge variant={hpcData.hpc_status === "Published" ? "success" : "outline"}>{hpcData.hpc_status}</Badge>
          </div>
        </CardHeader>
      </Card>

      {hpcData.assessment_data_by_area.map((area) => {
        const AreaIcon = getDomainIcon(area.domain || undefined);
        return (
          <Card key={area.area_id}>
            <CardHeader><CardTitle className="flex items-center gap-2"><AreaIcon /> {area.name}</CardTitle></CardHeader>
            <CardContent className="space-y-3 pl-6 pr-4">
              {area.outcomes_with_assessments.map((outcome) => (
                <div key={outcome.outcome_id} className="ml-2 pl-4 border-l-2">
                  <h4 className="font-semibold text-sm mb-1">{outcome.outcome_description}</h4>
                  {outcome.assessments.length > 0 ? (
                    <ul className="space-y-2">{outcome.assessments.map((asm) => (
                        <li key={asm.assessment_id} className="p-2.5 text-xs bg-muted/50 rounded-md">
                          <div className="flex justify-between items-center mb-1">
                            <span>{format(parseISO(asm.assessment_date), "PP")}</span>
                            {asm.rating_scale_value && <Badge variant="secondary">{asm.rating_scale_value}</Badge>}
                          </div>
                          <p className="whitespace-pre-wrap">{asm.qualitative_remarks}</p>
                        </li>
                      ))}</ul>
                  ) : (<p className="text-xs italic">No observations for this outcome.</p>)}
                </div>
              ))}
            </CardContent>
          </Card>
        );
      })}
    </>
  );
}