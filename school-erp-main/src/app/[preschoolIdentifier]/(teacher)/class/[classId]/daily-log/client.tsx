// src/app/[preschoolIdentifier]/(teacher)/class/[classId]/daily-log/client.tsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  PlusCircle,
  Save,
  Edit2,
  Trash2,
  Loader2,
  Filter,
  X,
  MessageSquareText,
  Smile,
  UserCircle,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import {
  saveDailyLogAction,
  deleteDailyLogAction,
} from "@/lib/actions/dailyLogActions";
import {
  type DailyLogItem,
  type StudentRosterItemForDropdown,
  type DailyLogFormState,
} from "@/lib/types/dailyLogTypes";
import { Badge } from "@/components/ui/badge";

interface DailyLogClientProps {
  preschoolId: string;
  classId: string;
  currentStaffId: string;
  students: StudentRosterItemForDropdown[];
  initialLogs: DailyLogItem[];
  totalLogCount: number;
  initialFilterDate: string;
  initialFilterStudentId?: string;
  activityTypes: string[];
  moods: string[];
}

function LogSubmitButton({ isPending, text = "Save Log" }: { isPending: boolean, text?: string }) {
  return (
    <Button type="submit" disabled={isPending}>
      {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
      {text}
    </Button>
  );
}

interface LogFormProps {
  preschoolId: string;
  classId: string;
  currentStaffId: string;
  students: StudentRosterItemForDropdown[];
  activityTypes: string[];
  moods: string[];
  existingLog?: DailyLogItem | null;
  onFormSuccess: (log: DailyLogItem) => void;
  closeDialog?: () => void;
}

function DailyLogForm({
  preschoolId, classId, currentStaffId, students, activityTypes, moods,
  existingLog, onFormSuccess, closeDialog
}: LogFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const initialFormState: DailyLogFormState = { success: false, log: null, message: null, errors: [], fieldErrors: {} };
  const [state, formAction, isPending] = useActionState(saveDailyLogAction, initialFormState);

  const [selectedStudentIdInForm, setSelectedStudentIdInForm] = useState(
    existingLog?.student_id || (students.length === 1 ? students[0].student_id : "")
  );

  useEffect(() => {
    if (state.success && state.log) {
      toast.success(state.message || "Log entry saved!");
      onFormSuccess(state.log);
      if (formRef.current && !existingLog) {
        formRef.current.reset();
        setSelectedStudentIdInForm(students.length === 1 ? students[0].student_id : "");
      }
      if (closeDialog) closeDialog();
    } else if (!state.success && state.message) {
      let errorMessage = state.message;
      if (state.fieldErrors && Object.keys(state.fieldErrors).length > 0) {
        errorMessage = "Validation errors: " + Object.entries(state.fieldErrors)
          .map(([field, errs]) => `${field.replace(/_/g, ' ')}: ${errs?.join(', ')}`)
          .join('; ');
      }
      toast.error(errorMessage || "Failed to save log.", { duration: 5000 });
    }
  }, [state, onFormSuccess, closeDialog, students, existingLog]);

  useEffect(() => {
    if (existingLog) {
      setSelectedStudentIdInForm(existingLog.student_id);
    } else if (students.length === 1) {
      setSelectedStudentIdInForm(students[0].student_id);
    } else {
      setSelectedStudentIdInForm("");
    }
  }, [existingLog, students]);

  return (
    <form action={formAction} ref={formRef} className="space-y-4 py-2 max-h-[70vh] overflow-y-auto pr-2 sm:pr-3 md:pr-4">
      <input type="hidden" name="preschool_id" value={preschoolId} />
      <input type="hidden" name="class_id" value={classId} />
      <input type="hidden" name="logged_by_staff_id" value={currentStaffId} />
      {existingLog?.log_id && <input type="hidden" name="log_id" value={existingLog.log_id} />}

      <div>
        <Label htmlFor="student_id_form">Student <span className="text-destructive">*</span></Label>
        <Select
          name="student_id"
          required
          value={selectedStudentIdInForm}
          onValueChange={setSelectedStudentIdInForm}
          disabled={!!existingLog} // Disable student change when editing
        >
          <SelectTrigger id="student_id_form" className="mt-1">
            <SelectValue placeholder="Select student..." />
          </SelectTrigger>
          <SelectContent>
            {students.map(s => (
              <SelectItem key={s.student_id} value={s.student_id}>
                {s.first_name} {s.last_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {state.fieldErrors?.student_id && <p className="text-xs text-destructive mt-1">{state.fieldErrors.student_id.join(", ")}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="log_date_form">Date <span className="text-destructive">*</span></Label>
          <Input id="log_date_form" name="log_date" type="date" defaultValue={existingLog?.log_date || new Date().toISOString().split('T')[0]} required className="mt-1" />
          {state.fieldErrors?.log_date && <p className="text-xs text-destructive mt-1">{state.fieldErrors.log_date.join(", ")}</p>}
        </div>
        <div>
          <Label htmlFor="log_time_form">Time</Label>
          <Input id="log_time_form" name="log_time" type="time" defaultValue={existingLog?.log_time?.substring(0, 5) || new Date().toTimeString().substring(0, 5)} className="mt-1" />
          {state.fieldErrors?.log_time && <p className="text-xs text-destructive mt-1">{state.fieldErrors.log_time.join(", ")}</p>}
        </div>
      </div>

      <div>
        <Label htmlFor="activity_type_form">Activity Type <span className="text-destructive">*</span></Label>
        <Select name="activity_type" required defaultValue={existingLog?.activity_type || ""}>
          <SelectTrigger id="activity_type_form" className="mt-1">
            <SelectValue placeholder="Select activity type..." />
          </SelectTrigger>
          <SelectContent>
            {activityTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
          </SelectContent>
        </Select>
        {state.fieldErrors?.activity_type && <p className="text-xs text-destructive mt-1">{state.fieldErrors.activity_type.join(", ")}</p>}
      </div>

      <div>
        <Label htmlFor="description_form">Description / Notes <span className="text-destructive">*</span></Label>
        <Textarea id="description_form" name="description" rows={4} defaultValue={existingLog?.description} placeholder="Enter details about the activity or observation..." required className="mt-1" />
        {state.fieldErrors?.description && <p className="text-xs text-destructive mt-1">{state.fieldErrors.description.join(", ")}</p>}
      </div>

      <div>
        <Label htmlFor="mood_form">Mood</Label>
        <Select
          name="mood"
          defaultValue={existingLog?.mood || ""} // If mood is null/undefined, "" shows placeholder
        >
          <SelectTrigger id="mood_form" className="mt-1">
            <SelectValue placeholder="Select mood (optional)..." />
          </SelectTrigger>
          <SelectContent>
            {/* No explicit <SelectItem value=""> for "No mood". Placeholder handles it. */}
            {/* Server action converts "" to null for mood. */}
            {moods.map(mood => (
              <SelectItem key={mood} value={mood}>
                {mood}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {state.fieldErrors?.mood && <p className="text-xs text-destructive mt-1">{state.fieldErrors.mood.join(", ")}</p>}
      </div>

      <div className="flex items-center space-x-2 pt-2">
        <Checkbox id="shared_with_parents_form" name="shared_with_parents" defaultChecked={existingLog?.shared_with_parents || false} />
        <Label htmlFor="shared_with_parents_form" className="text-sm font-normal cursor-pointer">Share this log with parents?</Label>
      </div>

      <DialogFooter className="pt-4 sm:justify-between">
        <div className="text-xs text-muted-foreground hidden sm:block">Fields marked <span className="text-destructive">*</span> are required.</div>
        <div>
          {closeDialog && <DialogClose asChild><Button type="button" variant="outline" className="mr-2">Cancel</Button></DialogClose>}
          <LogSubmitButton isPending={isPending} text={existingLog ? "Update Log" : "Add Log"} />
        </div>
      </DialogFooter>
    </form>
  )
}

// Special value for "All Students" option in the filter
const ALL_STUDENTS_FILTER_VALUE = "_ALL_STUDENTS_";

export default function DailyLogClientPage({
  preschoolId, classId, currentStaffId, students,
  initialLogs, initialFilterDate, initialFilterStudentId,
  activityTypes, moods
}: DailyLogClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const getSafeSearchParams = () => searchParams ?? new URLSearchParams();

  const [logs, setLogs] = useState<DailyLogItem[]>(initialLogs);
  const [filterDate, setFilterDate] = useState(initialFilterDate);
  const [filterStudentId, setFilterStudentId] = useState<string | undefined>(initialFilterStudentId);

  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<DailyLogItem | null>(null);

  useEffect(() => {
    console.log("[DAILY_LOG_CLIENT] Props changed. Syncing filters and logs.");
    setFilterDate(initialFilterDate);
    setFilterStudentId(initialFilterStudentId);
    setLogs(initialLogs);
  }, [initialFilterDate, initialFilterStudentId, initialLogs]);

  const handleFilterChange = () => {
    const current = new URLSearchParams(getSafeSearchParams().toString());
    if (filterDate) current.set("date", filterDate); else current.delete("date");
    if (filterStudentId) current.set("studentId", filterStudentId); else current.delete("studentId");
    router.push(`${pathname}?${current.toString()}`, { scroll: false });
  };

  const resetFilters = () => {
    const today = new Date().toISOString().split('T')[0];
    setFilterDate(today);
    setFilterStudentId(undefined); // Represents "All Students"

    const current = new URLSearchParams(); // Start fresh for reset
    current.set("date", today);
    // studentId is effectively cleared by not being set
    router.push(`${pathname}?${current.toString()}`, { scroll: false });
  };

  const onFormSuccess = (savedLog: DailyLogItem) => {
    if (editingLog) {
      setLogs(prevLogs => prevLogs.map(l => l.log_id === savedLog.log_id ? savedLog : l));
    } else {
      if (savedLog.log_date === filterDate && (!filterStudentId || savedLog.student_id === filterStudentId)) {
        setLogs(prevLogs => [savedLog, ...prevLogs.filter(l => l.log_id !== savedLog.log_id)]);
      } else {
        toast.info("Log saved. It may not appear in the current view due to active filters. Clear or adjust filters to see all logs.");
      }
    }
    setIsFormDialogOpen(false);
    setEditingLog(null);
  };

  const openEditDialog = (log: DailyLogItem) => { setEditingLog(log); setIsFormDialogOpen(true); };
  const openNewDialog = () => { setEditingLog(null); setIsFormDialogOpen(true); };

  const handleDeleteLog = async (log: DailyLogItem) => {
    if (confirm(`Are you sure you want to delete this log for ${log.student_name || 'this student'} on ${log.log_date}?`)) {
      const result = await deleteDailyLogAction(preschoolId, log.log_id, classId);
      if (result.success) {
        toast.success("Log entry deleted.");
        setLogs(prev => prev.filter(l => l.log_id !== log.log_id));
      } else {
        toast.error(result.error || "Failed to delete log entry.");
      }
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle>Activity Records & Filters</CardTitle>
            <Dialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={openNewDialog}><PlusCircle className="mr-2 h-4 w-4" /> Add New Log</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg md:max-w-xl">
                <DialogHeader>
                  <DialogTitle>{editingLog ? "Edit" : "Add New"} Daily Log Entry</DialogTitle>
                  <CardDescription>Record observations, meals, naps, activities, and milestones for students.</CardDescription>
                </DialogHeader>
                <DailyLogForm
                  preschoolId={preschoolId}
                  classId={classId}
                  currentStaffId={currentStaffId}
                  students={students}
                  activityTypes={activityTypes}
                  moods={moods}
                  existingLog={editingLog}
                  onFormSuccess={onFormSuccess}
                  closeDialog={() => setIsFormDialogOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 md:grid-cols-[1fr_1fr_auto_auto] gap-3 items-end border-t pt-4">
          <div className="flex-grow">
            <Label htmlFor="filter-date">Date</Label>
            <Input id="filter-date" type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="mt-1" />
          </div>
          <div className="flex-grow">
            <Label htmlFor="filter-student">Student</Label>
            <Select
              value={filterStudentId || ALL_STUDENTS_FILTER_VALUE} // Use special value if filterStudentId is undefined
              onValueChange={(value) => {
                setFilterStudentId(value === ALL_STUDENTS_FILTER_VALUE ? undefined : value);
              }}
            >
              <SelectTrigger id="filter-student" className="mt-1">
                <SelectValue placeholder="All Students in Class" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_STUDENTS_FILTER_VALUE}>All Students in Class</SelectItem>
                {students.map((s) => (
                  <SelectItem key={s.student_id} value={s.student_id}>
                    {s.first_name} {s.last_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleFilterChange} variant="outline" className="w-full sm:w-auto self-end h-10">
            <Filter className="mr-2 h-4 w-4" /> Apply Filters
          </Button>
          {(filterDate !== initialFilterDate || filterStudentId !== (initialFilterStudentId || undefined)) && (
            <Button onClick={resetFilters} variant="ghost" size="sm" className="w-full sm:w-auto self-end h-10">
              <X className="mr-1 h-4" /> Reset Filters
            </Button>
          )}
        </CardContent>
      </Card>

      {logs.length > 0 ? (
        <div className="space-y-4">
          {logs.map(log => (
            <Card key={log.log_id} className="dark:bg-neutral-800/30">
              <CardHeader className="pb-3 pt-4">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 hidden sm:flex">
                      <AvatarImage src={students.find(s => s.student_id === log.student_id)?.profile_image_url || undefined} />
                      <AvatarFallback>
                        {log.student_name?.split(" ").map(n => n[0]).join("").toUpperCase() || <UserCircle size={16} />}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <MessageSquareText className="h-4 w-4 text-sky-500" /> {log.activity_type}
                        {log.mood && <span className="text-xs font-normal flex items-center text-muted-foreground">(<Smile className="inline h-3 w-3 mr-1 ml-0.5" />{log.mood})</span>}
                      </CardTitle>
                      <CardDescription className="text-xs mt-0.5">
                        For: <span className="font-medium text-foreground">{log.student_name || "N/A"}</span> | By: {log.staff_name || "N/A"}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    {log.shared_with_parents && <Badge variant="outline" className="text-xs mr-2 h-6 px-2 py-0.5">Shared</Badge>}
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditDialog(log)} title="Edit Log"><Edit2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => handleDeleteLog(log)} title="Delete Log"><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="text-sm pt-1 pb-4 space-y-1">
                <p className="whitespace-pre-wrap">{log.description}</p>
                <p className="text-xs text-muted-foreground">
                  Logged: {new Date(log.log_date + (log.log_time ? `T${log.log_time}` : 'T00:00:00Z')).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: log.log_time ? 'short' : undefined })}
                </p>
                {/* TODO: Display media_urls (images/videos) if present */}
              </CardContent>
            </Card>
          ))}
          {/* TODO: Pagination if totalLogCount > logs.length */}
        </div>
      ) : (
        <Card>
          <CardContent className="p-10 text-center text-muted-foreground">
            No log entries found for the selected date and student.
          </CardContent>
        </Card>
      )}
    </div>
  );
}