//src/app/[preschoolIdentifier]/(parent)/children/[childId]/parent-fees/MultiStudentFeesClient.tsx

"use client";

import React, { useState } from "react";
import type { FeeDetailsForParent } from "@/lib/types/parentTypes";
import StudentFeeDetails from "./StudentFeeDetails";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface MultiStudentFeesClientProps {
  feeDataList: FeeDetailsForParent[];
  defaultStudentId?: string;
}

export default function MultiStudentFeesClient({
  feeDataList = [],
  defaultStudentId,
}: MultiStudentFeesClientProps) {
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    defaultStudentId || (feeDataList.length > 0 ? feeDataList[0].student_id : "")
  );

  const selectedFeeData = feeDataList.find(
    (item) => item.student_id === selectedStudentId
  );

  if (!selectedFeeData) {
    return (
      <div className="text-red-500">
        No fee data found for this child. Please check again later.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Student Selector */}
      <div className="block md:hidden">
        <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select student" />
          </SelectTrigger>
          <SelectContent>
            {feeDataList.map((student) => (
              <SelectItem key={student.student_id} value={student.student_id}>
                {student.student_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Side-by-side on desktop */}
      <div className="hidden md:flex gap-4">
        {/* Sidebar selector for desktop */}
        <div className="w-1/4 space-y-2">
          {feeDataList.map((student) => (
            <button
              key={student.student_id}
              onClick={() => setSelectedStudentId(student.student_id)}
              className={`w-full px-4 py-2 rounded-lg border text-left ${
                student.student_id === selectedStudentId
                  ? "bg-primary text-white"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              <div className="font-semibold">{student.student_name}</div>
            </button>
          ))}
        </div>

        {/* Details */}
        <div className="w-3/4">
          <StudentFeeDetails feeData={selectedFeeData} />
        </div>
      </div>

      {/* Mobile view details */}
      <div className="block md:hidden">
        <StudentFeeDetails feeData={selectedFeeData} />
      </div>
    </div>
  );
}
