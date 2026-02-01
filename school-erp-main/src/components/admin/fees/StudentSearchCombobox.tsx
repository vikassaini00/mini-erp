"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// ✅ FIX #1: Import the correct custom type that includes 'class_name'.
import type { StudentSelectItem } from "@/lib/types/feeTypes";

// The props interface now uses the correct type.
interface StudentSearchComboboxProps {
  students: StudentSelectItem[];
  value: string | null;
  onSelect: (value: string | null) => void;
  disabled?: boolean;
}

export function StudentSearchCombobox({
  students,
  value,
  onSelect,
  disabled,
}: StudentSearchComboboxProps) {
  const [open, setOpen] = React.useState(false);

  const selectedStudent = students.find(
    (student) => student.student_id === value
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          disabled={disabled}
        >
          {selectedStudent
            ? `${selectedStudent.first_name} ${selectedStudent.last_name}`
            : "Select a student..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command>
          <CommandInput placeholder="Search student by name..." />
          <CommandList>
            <CommandEmpty>No student found.</CommandEmpty>
            <CommandGroup>
              {students.map((student) => (
                <CommandItem
                  key={student.student_id}
                  value={`${student.first_name} ${student.last_name}`}
                  onSelect={() => {
                    onSelect(student.student_id);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === student.student_id ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <div>
                    <p>{`${student.first_name} ${student.last_name}`}</p>
                    {/* ✅ FIX #2: This line is now correct because StudentSelectItem has class_name. */}
                    <p className="text-xs text-muted-foreground">
                      Class: {student.class_name || "N/A"}
                    </p>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}