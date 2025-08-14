"use client";

import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { HPCPeriodOption } from "@/lib/types/hpcTypes";

interface HpcHeaderProps {
  studentName: string;
  studentClassName: string;
  availablePeriods: HPCPeriodOption[];
  selectedPeriodId?: string;
  onPeriodChange: (newPeriodId: string) => void;
}

export function HpcHeader({ studentName, studentClassName, availablePeriods, selectedPeriodId, onPeriodChange }: HpcHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Holistic Progress Card: {studentName}</h1>
        <p className="text-muted-foreground">Class: {studentClassName} | Review and compile the final HPC.</p>
      </div>
      <div className="w-full sm:w-auto">
        <Label htmlFor="hpcPeriodSelect">Select Reporting Period</Label>
        <Select value={selectedPeriodId || ""} onValueChange={onPeriodChange} disabled={availablePeriods.length === 0}>
          <SelectTrigger id="hpcPeriodSelect" className="w-full sm:w-[280px] mt-1">
            <SelectValue placeholder="Select period..." />
          </SelectTrigger>
          <SelectContent>
            {availablePeriods.map((p) => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}