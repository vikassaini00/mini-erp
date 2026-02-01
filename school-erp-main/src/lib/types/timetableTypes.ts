
export interface TimetableEntry {
  entry_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  subject_id: string; // <-- ADD THIS
  subject_name: string;
  teacher_id: string | null; // <-- ADD THIS
  teacher_name: string | null;
  room_number: string | null;
}
export interface DropdownOption { id: string; name: string; }

export interface TimetablePagePrerequisites {
  classes: DropdownOption[];
  subjects: DropdownOption[];
  teachers: DropdownOption[];
  error: string | null;
}

export interface TimetableEditorProps {
  preschoolId: string;
  allClasses: DropdownOption[];
  allSubjects: DropdownOption[];
  allTeachers: DropdownOption[];
}
export interface EditModalState {
  isOpen: boolean;
  day: number | null;
  startTime: string | null;
  endTime: string | null;
  entry: TimetableEntry | null;
}

export interface EditModalState {
  isOpen: boolean;
  day: number | null;
  startTime: string | null;
  endTime: string | null;
  entry: TimetableEntry | null;
}

export interface EditModalProps {
  modalState: EditModalState;
  onClose: () => void;
  onSave: () => void;
  preschoolId: string;
  classId: string;
  subjects: DropdownOption[];
  teachers: DropdownOption[];
}