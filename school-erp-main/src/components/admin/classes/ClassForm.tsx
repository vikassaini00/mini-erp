"use client";

import React, { useMemo, useEffect, useState, useActionState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, Loader2, BookOpenCheck } from "lucide-react";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";

// ✅ IMPORT THE UNIFIED TYPE AND BOTH ACTIONS
import {
  createClassAction,
  updateClassAction,
  type ClassFormActionState,
  type AcademicYearOption,
  type TeacherOption
} from "@/lib/actions/classSetupActions";

export interface ClassLocalFormState {
  name: string;
  section: string;
  capacity: string;
  room_number: string;
  description: string;
  academic_year_id: string;
  is_active: boolean;
  homeroom_teacher_id: string;
}

interface ClassFormProps {
  preschoolId: string;
  preschoolIdentifierFromUrl: string;
  classId?: string;
  initialData?: Partial<ClassLocalFormState>;
  academicYears: AcademicYearOption[];
  availableTeachers: TeacherOption[];
}

const NONE_SELECT_VALUE = "_NONE_";

const getDefaultFormValues = (academicYears: AcademicYearOption[], initialData?: ClassFormProps['initialData']): ClassLocalFormState => {
  const defaults: ClassLocalFormState = {
    name: "",
    section: "",
    capacity: "20",
    room_number: "",
    description: "",
    academic_year_id: academicYears.find(ay => ay.is_current)?.academic_year_id || (academicYears[0]?.academic_year_id || NONE_SELECT_VALUE),
    is_active: true,
    homeroom_teacher_id: NONE_SELECT_VALUE,
  };
  if (initialData) {
    return {
      ...defaults,
      ...initialData,
      capacity: String(initialData.capacity || defaults.capacity),
      academic_year_id: initialData.academic_year_id || defaults.academic_year_id,
      homeroom_teacher_id: initialData.homeroom_teacher_id || defaults.homeroom_teacher_id,
    };
  }
  return defaults;
};

function SubmitButton({ isPending, text }: { isPending: boolean, text: string }) {
  return (
    <Button type="submit" disabled={isPending} className="min-w-[120px]">
      {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
      {text}
    </Button>
  );
}

export default function ClassForm({
  preschoolId,
  preschoolIdentifierFromUrl,
  classId,
  initialData,
  academicYears,
  availableTeachers,
}: ClassFormProps) {
  const router = useRouter();
  const isEditing = !!classId;

  const [formData, setFormData] = useState<ClassLocalFormState>(() => getDefaultFormValues(academicYears, initialData));

  // ✅ INITIAL STATE NOW MATCHES THE SERVER-DEFINED TYPE
  const initialActionState = useMemo<ClassFormActionState>(() => ({
    success: false,
    message: null,
    errors: null,
    createdClass: null,
  }), []);

  // ✅ CORRECTLY CHOOSES BETWEEN CREATE AND UPDATE ACTIONS
  const actionToUse = isEditing ? updateClassAction : createClassAction;
  const [state, formAction, isPending] = useActionState(actionToUse, initialActionState);

  useEffect(() => {
    setFormData(getDefaultFormValues(academicYears, initialData));
  }, [initialData, academicYears]);

  useEffect(() => {
    if (state === initialActionState) return; // Ignore initial state

    if (state.success) {
      toast.success(state.message || `Class ${isEditing ? "updated" : "created"} successfully!`);
      router.push(`/${preschoolIdentifierFromUrl}/admin/classes`);
    } else {
      let description = "Please check the form for errors.";
      if (state.errors?.fieldErrors && Object.keys(state.errors.fieldErrors).length > 0) {
        description = Object.entries(state.errors.fieldErrors)
          .map(([field, errors]) => `${field.replace(/_/g, " ")}: ${errors?.join(", ")}`)
          .join("; ");
      }
      toast.error(state.message || `Failed to ${isEditing ? "update" : "create"} class.`, {
        description,
        duration: 7000,
      });
    }
  }, [state, router, preschoolIdentifierFromUrl, isEditing, initialActionState]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (fieldName: keyof Pick<ClassLocalFormState, 'academic_year_id' | 'homeroom_teacher_id'>, value: string) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }));
  };

  const handleSwitchChange = (checked: boolean) => {
    setFormData(prev => ({ ...prev, is_active: checked }));
  };
  
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fd = new FormData();
    
    // Populate from the state
    fd.set("preschool_id", preschoolId);
    if (isEditing && classId) fd.set("class_id", classId);
    fd.set("name", formData.name);
    fd.set("section", formData.section);
    fd.set("capacity", formData.capacity);
    fd.set("room_number", formData.room_number);
    fd.set("description", formData.description);
    fd.set("is_active", String(formData.is_active));
    fd.set("academic_year_id", formData.academic_year_id === NONE_SELECT_VALUE ? "" : formData.academic_year_id);
    fd.set("homeroom_teacher_id", formData.homeroom_teacher_id === NONE_SELECT_VALUE ? "" : formData.homeroom_teacher_id);
    
    formAction(fd);
  };

  const fieldErrors = state.errors?.fieldErrors;

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpenCheck className="h-6 w-6 text-primary" />
            {isEditing ? "Edit Class Details" : "Create New Class"}
          </CardTitle>
          <CardDescription>
            {isEditing ? `Modifying class: ${initialData?.name || 'Class'}` : "Define a new class or section for students."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="name">Class Name <span className="text-destructive">*</span></Label>
              <Input id="name" name="name" value={formData.name} onChange={handleChange} required disabled={isPending} />
              {fieldErrors?.name && <p className="text-xs text-destructive mt-1">{fieldErrors.name.join(", ")}</p>}
            </div>
            <div>
              <Label htmlFor="section">Section</Label>
              <Input id="section" name="section" value={formData.section} onChange={handleChange} disabled={isPending} />
              {fieldErrors?.section && <p className="text-xs text-destructive mt-1">{fieldErrors.section.join(", ")}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
              <Label htmlFor="capacity">Capacity <span className="text-destructive">*</span></Label>
              <Input id="capacity" name="capacity" type="number" value={formData.capacity} onChange={handleChange} required min="1" disabled={isPending} />
              {fieldErrors?.capacity && <p className="text-xs text-destructive mt-1">{fieldErrors.capacity.join(", ")}</p>}
            </div>
            <div>
              <Label htmlFor="room_number">Room Number/Name</Label>
              <Input id="room_number" name="room_number" value={formData.room_number} onChange={handleChange} disabled={isPending} />
               {fieldErrors?.room_number && <p className="text-xs text-destructive mt-1">{fieldErrors.room_number.join(", ")}</p>}
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <Label htmlFor="academic_year_id">Academic Year <span className="text-destructive">*</span></Label>
                <Select
                  value={formData.academic_year_id}
                  onValueChange={(value) => handleSelectChange('academic_year_id', value)}
                  disabled={isPending}
                >
                  <SelectTrigger id="academic_year_id"><SelectValue placeholder="Select academic year..." /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE_SELECT_VALUE} disabled>Select academic year...</SelectItem>
                    {academicYears.map(ay => <SelectItem key={ay.academic_year_id} value={ay.academic_year_id}>{ay.year_name}</SelectItem>)}
                  </SelectContent>
                </Select>
                {fieldErrors?.academic_year_id && <p className="text-xs text-destructive mt-1">{fieldErrors.academic_year_id.join(", ")}</p>}
            </div>
             <div className="flex items-center space-x-2 pt-8">
                <Switch id="is_active" checked={formData.is_active} onCheckedChange={handleSwitchChange} disabled={isPending}/>
                <Label htmlFor="is_active" className="cursor-pointer select-none">Class is Active</Label>
              </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" value={formData.description || ''} onChange={handleChange} rows={3} disabled={isPending}/>
            {fieldErrors?.description && <p className="text-xs text-destructive mt-1">{fieldErrors.description.join(", ")}</p>}
          </div>

          <Separator />

          <div>
            <Label>Homeroom Teacher</Label>
            <Select
                value={formData.homeroom_teacher_id}
                onValueChange={(value) => handleSelectChange('homeroom_teacher_id', value)}
                disabled={isPending}
            >
                <SelectTrigger><SelectValue placeholder="Select Homeroom Teacher..." /></SelectTrigger>
                <SelectContent>
                    <SelectItem value={NONE_SELECT_VALUE}>No specific homeroom teacher</SelectItem>
                    {availableTeachers.map(teacher => (
                        <SelectItem key={teacher.staff_id} value={teacher.staff_id}>{teacher.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {fieldErrors?.homeroom_teacher_id && <p className="text-xs text-destructive mt-1">{fieldErrors.homeroom_teacher_id.join(", ")}</p>}
          </div>
        </CardContent>
        <CardFooter className="border-t pt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={isPending}>Cancel</Button>
          <SubmitButton isPending={isPending} text={isEditing ? "Save Changes" : "Create Class"} />
        </CardFooter>
      </form>
    </Card>
  );
}