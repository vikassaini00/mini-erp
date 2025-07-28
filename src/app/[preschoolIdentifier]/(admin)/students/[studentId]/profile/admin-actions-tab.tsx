"use client";

import React from 'react';
import { useActionState } from 'react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Loader2, ShieldCheck, ArrowUpCircle } from 'lucide-react';
import { toast } from 'sonner';

import {
  updateStudentStatusAction,
  promoteStudentAction
} from '@/lib/actions/studentProfileActions';
import type {
  UpdateStudentStatusFormState,
  PromoteStudentFormState,
  AdminStudentProfileData
} from '@/lib/types/studentProfileTypes';

type ClassOption = {
  class_id: string;
  name: string;
  section?: string | null;
};

interface AdminActionsTabProps {
  student: AdminStudentProfileData;
  availableClasses: ClassOption[];
}

export function AdminActionsTab({ student, availableClasses }: AdminActionsTabProps) {
  const initialStatusState: UpdateStudentStatusFormState = {
    success: false,
    message: ""
  };

  const statusActionWrapper = async (
    _prevState: UpdateStudentStatusFormState,
    formData: FormData
  ): Promise<UpdateStudentStatusFormState> => {
    const studentId = formData.get("student_id") as string;
    const status = formData.get("status") as string;
    const preschoolId = formData.get("preschool_id") as string;

    return updateStudentStatusAction(studentId, status, preschoolId);
  };

  const [statusState, statusFormAction, isStatusPending] = useActionState(
    statusActionWrapper,
    initialStatusState
  );

  const initialPromoState: PromoteStudentFormState = {
    success: false,
    message: ""
  };

  const promoActionWrapper = async (
    _prevState: PromoteStudentFormState,
    formData: FormData
  ): Promise<PromoteStudentFormState> => {
    const studentId = formData.get("student_id") as string;
    const preschoolId = formData.get("preschool_id") as string;
    const newClassId = formData.get("new_class_id") as string;

    return promoteStudentAction(studentId, newClassId, preschoolId);
  };

  const [promoState, promoFormAction, isPromoPending] = useActionState(
    promoActionWrapper,
    initialPromoState
  );

  React.useEffect(() => {
    if (!statusState?.message) return;

    if (statusState.success) {
      toast.success(statusState.message);
    } else {
      toast.error(statusState.message);
    }
  }, [statusState]);

  React.useEffect(() => {
    if (!promoState?.message) return;

    if (promoState.success) {
      toast.success(promoState.message);
    } else {
      toast.error(promoState.message);
    }
  }, [promoState]);


  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Update Student Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" />
            Update Student Status
          </CardTitle>
          <CardDescription>
            Change the student&apos;s enrollment status.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={statusFormAction} className="space-y-4">
            <input type="hidden" name="student_id" value={student.student_id} />
            <input type="hidden" name="preschool_id" value={student.preschool_id} />

            <div>
              <Label htmlFor="status">New Status</Label>
              <Select name="status" defaultValue={student.status || ''} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select status..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Enrolled">Enrolled</SelectItem>
                  <SelectItem value="Prospective">Prospective</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                  <SelectItem value="Withdrawn">Withdrawn</SelectItem>
                  <SelectItem value="Graduated">Graduated</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" disabled={isStatusPending}>
              {isStatusPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Status
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Promote Student */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowUpCircle className="h-5 w-5" />
            Promote Student
          </CardTitle>
          <CardDescription>
            Assign the student to a new class.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={promoFormAction} className="space-y-4">
            <input type="hidden" name="student_id" value={student.student_id} />
            <input type="hidden" name="preschool_id" value={student.preschool_id} />

            <div>
              <Label htmlFor="new_class_id">New Class Assignment</Label>
              <Select name="new_class_id" defaultValue={student.class_id || ''} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select new class..." />
                </SelectTrigger>
                <SelectContent>
                  {availableClasses.map((c) => (
                    <SelectItem key={c.class_id} value={c.class_id}>
                      {c.name}
                      {c.section ? ` (${c.section})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" disabled={isPromoPending}>
              {isPromoPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Promote
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
