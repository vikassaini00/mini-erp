"use client";

import React, { useState, useEffect, useTransition } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Plus, Loader2, Save, Copy } from 'lucide-react';
import { getTimetableDataForClass} from '@/lib/actions/timetable/timetable';
// ✅ Import the updated types
import type { TimetableEntry, TimetableEditorProps, EditModalState } from '@/lib/types/timetableTypes';
import { EditEntryModal } from '../_components/EditEntryModal';
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const TIME_SLOTS = [
  { start: '09:00:00', end: '09:45:00' }, { start: '09:45:00', end: '10:30:00' },
  { start: '10:30:00', end: '11:15:00' }, { start: '11:15:00', end: '12:00:00' },
];


export function TimetableEditorClient({ preschoolId, allClasses, allSubjects, allTeachers }: TimetableEditorProps) {
  const [selectedClassId, setSelectedClassId] = useState<string>(allClasses[0]?.id || '');
  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [isFetching, startFetchingTransition] = useTransition();
  const [isSavingAll, startSavingAllTransition] = useTransition();
  const [editModal, setEditModal] = useState<EditModalState>({ isOpen: false, day: null, startTime: null, endTime: null, entry: null });

  useEffect(() => {
    if (selectedClassId) {
      startFetchingTransition(async () => {
        const data = await getTimetableDataForClass(selectedClassId);
        setEntries(data);
      });
    } else {
        setEntries([]); // Clear entries if no class is selected
    }
  }, [selectedClassId]);

  const handleOpenModal = (day: number, startTime: string, endTime: string, entry: TimetableEntry | null) => {
    setEditModal({ isOpen: true, day, startTime, endTime, entry });
  };
  
  const handleCloseModal = () => setEditModal({ isOpen: false, day: null, startTime: null, endTime: null, entry: null });
  
  const refreshTimetable = () => {
    if (selectedClassId) {
      startFetchingTransition(async () => {
        const data = await getTimetableDataForClass(selectedClassId);
        setEntries(data);
      });
    }
  };

  const handleRepeatDay = (dayToRepeat: number) => {
    if (!confirm(`Are you sure you want to copy ${DAYS[dayToRepeat - 1]}'s schedule to all other days? This will overwrite existing entries.`)) {
      return;
    }
    const sourceEntries = entries.filter(e => e.day_of_week === dayToRepeat);
    if (sourceEntries.length === 0) {
        toast.info("There is nothing to copy from this day.");
        return;
    }
    const sourceSchedule = new Map(sourceEntries.map(e => [e.start_time, e]));
    const newEntriesMap = new Map<string, TimetableEntry>();

    for (let day = 1; day <= 5; day++) {
      for (const slot of TIME_SLOTS) {
        const sourceEntry = sourceSchedule.get(slot.start);
        if (sourceEntry) {
          newEntriesMap.set(`${day}-${slot.start}`, {
            ...sourceEntry,
            entry_id: `temp-${day}-${slot.start}`,
            day_of_week: day,
          });
        }
      }
    }
    setEntries(Array.from(newEntriesMap.values()));
    toast.success(`${DAYS[dayToRepeat - 1]}'s schedule copied. Click "Save Full Timetable" to apply.`);
  };

  const handleSaveAll = () => {
    startSavingAllTransition(async () => {
        toast.info("Saving full timetable...");
        // This is where you would call your new server action
        // const result = await updateFullTimetableAction(preschoolId, selectedClassId, entries);
        console.log("Saving this payload:", entries);
        toast.success("Placeholder: Full timetable saved! Check console for payload.");
    });
  };

  return (
    <>
      <Card>
        <CardHeader className="flex-row justify-between items-center">
          <CardTitle>Class Schedule</CardTitle>
          <Select value={selectedClassId} onValueChange={setSelectedClassId} disabled={isFetching}>
            <SelectTrigger className="w-[280px]"><SelectValue placeholder="Select a class..." /></SelectTrigger>
            <SelectContent>{allClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-x-auto">
            <table className="min-w-full divide-y">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase w-32">Time</th>
                  {DAYS.map((day, dayIndex) => (
                    <th key={day} className="px-6 py-3 text-left text-xs font-medium uppercase">
                      <div className="flex items-center justify-between">
                        <span>{day}</span>
                        <Button
                          variant="ghost" size="icon" className="h-6 w-6"
                          onClick={() => handleRepeatDay(dayIndex + 1)}
                          title={`Copy ${day}'s schedule to all other days`}
                          disabled={isFetching}
                        ><Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {TIME_SLOTS.map(slot => (
                  <tr key={slot.start}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{formatTime(slot.start)} - {formatTime(slot.end)}</td>
                    {DAYS.map((day, dayIndex) => {
                      const dayNumber = dayIndex + 1;
                      const entry = entries.find(e => e.day_of_week === dayNumber && e.start_time === slot.start);
                      return (
                        <td key={day} className="px-2 py-2 align-top h-24">
                          {entry ? (
                            <button onClick={() => handleOpenModal(dayNumber, slot.start, slot.end, entry)} className="w-full h-full text-left p-2 rounded-md bg-primary/10 hover:bg-primary/20 transition">
                              <p className="font-bold text-primary">{entry.subject_name}</p>
                              <p className="text-xs text-muted-foreground">{entry.teacher_name}</p>
                            </button>
                          ) : (
                            <button onClick={() => handleOpenModal(dayNumber, slot.start, slot.end, null)} className="w-full h-full flex items-center justify-center text-muted-foreground hover:bg-accent rounded-md transition"><Plus size={16} /></button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {isFetching && <div className="text-center p-4 text-sm text-muted-foreground flex items-center justify-center"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading schedule...</div>}
        </CardContent>
      </Card>
      
      {/* ✅ 2. CALL the new, separate modal component */}
      <EditEntryModal 
        modalState={editModal}
        onClose={handleCloseModal}
        onSave={refreshTimetable}
        preschoolId={preschoolId}
        classId={selectedClassId}
        subjects={allSubjects}
        teachers={allTeachers}
      />
      
      <div className="flex justify-end mt-6">
          <Button onClick={handleSaveAll} disabled={isSavingAll || isFetching}>
              {isSavingAll ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save Full Timetable
          </Button>
      </div>
    </>
  );
}

const formatTime = (timeStr: string | null) => {
    if (!timeStr) return '';
    const date = new Date(`1970-01-01T${timeStr}Z`);
    return date.toLocaleTimeString('en-US', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', hour12: true });
}
