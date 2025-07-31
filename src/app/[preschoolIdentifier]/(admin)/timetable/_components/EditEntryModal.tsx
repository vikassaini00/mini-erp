"use client";

import React, { useState, useEffect, useTransition } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { upsertTimetableEntryAction, deleteTimetableEntryAction } from '@/lib/actions/timetable/timetable';
import type { EditModalProps  } from '@/lib/types/timetableTypes';

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const formatTime = (timeStr: string | null) => {
    if (!timeStr) return '';
    const date = new Date(`1970-01-01T${timeStr}Z`);
    return date.toLocaleTimeString('en-US', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', hour12: true });
}


export function EditEntryModal({
  modalState,
  onClose,
  onSave,
  preschoolId,
  classId,
  subjects,
  teachers,
}: EditModalProps) {
  const [isSaving, startSavingTransition] = useTransition();
  const { isOpen, entry, day, startTime, endTime } = modalState;
  
  const [formData, setFormData] = useState({
    subject_id: '',
    teacher_id: '',
    room_number: '',
  });

  useEffect(() => {
    if (isOpen) {
        setFormData({
            subject_id: entry?.subject_id || '',
            teacher_id: entry?.teacher_id || '',
            room_number: entry?.room_number || '',
        });
    }
  }, [entry, isOpen]);
  
  const handleSave = () => {
    if (!formData.subject_id) { toast.error("Please select a subject."); return; }
    if (!classId) { toast.error("No class selected. Please select a class first."); return; }
    
    startSavingTransition(async () => {
        const payload = {
            entry_id: entry?.entry_id, preschool_id: preschoolId, class_id: classId,
            day_of_week: day, start_time: startTime, end_time: endTime,
            subject_id: formData.subject_id,
            teacher_id: formData.teacher_id === 'none' ? null : formData.teacher_id || null,
            room_number: formData.room_number || null,
        };
        const result = await upsertTimetableEntryAction(payload);
        if (result.success) { toast.success("Entry saved successfully!"); onSave(); onClose(); } 
        else { toast.error("Failed to save", { description: JSON.stringify(result.error) }); }
    });
  };
  
  const handleDelete = () => {
    if (!entry?.entry_id) return;
    if (confirm("Are you sure you want to delete this entry?")) {
        startSavingTransition(async () => {
            const result = await deleteTimetableEntryAction(entry.entry_id, preschoolId);
            if (result.success) { toast.success("Entry deleted."); onSave(); onClose(); } 
            else { toast.error("Failed to delete", { description: result.error as string }); }
        });
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{entry ? "Edit" : "Add"} Timetable Entry</DialogTitle>
          <DialogDescription>{DAYS[day!-1]} at {formatTime(startTime)}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div>
            <Label>Subject</Label>
            <Select value={formData.subject_id} onValueChange={(v) => setFormData(p => ({...p, subject_id: v}))}>
              <SelectTrigger><SelectValue placeholder="Select a subject..." /></SelectTrigger>
              <SelectContent>{subjects.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Teacher (Optional)</Label>
            <Select value={formData.teacher_id || 'none'} onValueChange={(v) => setFormData(p => ({...p, teacher_id: v}))}>
              <SelectTrigger><SelectValue placeholder="Select a teacher..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {teachers.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Room / Location (Optional)</Label>
            <Input value={formData.room_number || ''} onChange={(e) => setFormData(p => ({...p, room_number: e.target.value}))} />
          </div>
        </div>
        <DialogFooter className="sm:justify-between">
            <div>{entry && <Button variant="destructive" onClick={handleDelete} disabled={isSaving}>Delete</Button>}</div>
            <div className="flex gap-2">
                <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save
                </Button>
            </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}