// src/app/[preschoolIdentifier]/(admin)/students/[studentId]/profile/parents-tab-content.tsx
"use client";

import React, { useState, useTransition, useEffect, useRef } from 'react';
import { useActionState } from 'react'; // Or from 'react' in React 19
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { linkParentToStudentAction, unlinkParentFromStudentAction } from '@/lib/actions/studentProfileActions';
import { UserPlus, X, Loader2 } from 'lucide-react';
import type { AdminStudentProfileData } from '@/lib/types/studentProfileTypes';

interface ParentOption {
  parent_id: string;
  first_name: string;
  last_name: string;
  email: string | null;
}

interface ParentsTabProps {
  studentProfile: AdminStudentProfileData;
  availableParents: ParentOption[];
}

// --- Form for Linking a New Parent ---
function LinkParentForm({ studentProfile, availableParents, onFinished }: {
  studentProfile: AdminStudentProfileData;
  availableParents: ParentOption[];
  onFinished: () => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(linkParentToStudentAction, { success: false, message: "" });
  
  const unlinkedParents = availableParents.filter(
    p => !studentProfile.parents.some(linked => linked.parent_id === p.parent_id)
  );

  useEffect(() => {
    if (state.success) {
      toast.success(state.message);
      formRef.current?.reset();
      onFinished();
    } else if (state.message) {
      toast.error(state.message);
    }
  }, [state, onFinished]);

  return (
    <form ref={formRef} action={formAction} className="p-4 border bg-muted/20 rounded-lg space-y-4">
      <h4 className="font-semibold">Link an Existing Parent</h4>
      <input type="hidden" name="student_id" value={studentProfile.student_id} />
      <input type="hidden" name="preschool_id" value={studentProfile.preschool_id} />
      
      <div>
        <Label htmlFor="parent_id">Select Parent</Label>
        <Select name="parent_id" required>
          <SelectTrigger><SelectValue placeholder="Choose a parent..." /></SelectTrigger>
          <SelectContent>
            {unlinkedParents.length > 0 ? (
              unlinkedParents.map(p => (
                <SelectItem key={p.parent_id} value={p.parent_id}>
                  {p.first_name} {p.last_name} ({p.email || 'No email'})
                </SelectItem>
              ))
            ) : <p className="p-2 text-xs text-muted-foreground">No unlinked parents found.</p>}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="relationship_type">Relationship (e.g., Mother, Father)*</Label>
        <Input name="relationship_type" id="relationship_type" required />
      </div>
      
      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>} Link Parent
        </Button>
        <Button type="button" variant="ghost" onClick={onFinished}>Cancel</Button>
      </div>
    </form>
  );
}

// --- Main Component for the Parents Tab ---
export function ParentsTabContent({ studentProfile, availableParents }: ParentsTabProps) {
  const [isLinking, setIsLinking] = useState(false);
  const [isUnlinking, startUnlinkTransition] = useTransition();

  const handleUnlink = (parentId: string, parentName: string) => {
    if (window.confirm(`Are you sure you want to unlink ${parentName} from this student?`)) {
      startUnlinkTransition(async () => {
        const result = await unlinkParentFromStudentAction(studentProfile.preschool_id, studentProfile.student_id, parentId);
        if (result.success) {
          toast.success(result.message);
        } else {
          toast.error(result.message);
        }
      });
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Parent/Guardian Information</CardTitle>
        {!isLinking && (
          <Button variant="outline" size="sm" onClick={() => setIsLinking(true)}>
            <UserPlus className="mr-2 h-4 w-4"/> Link Parent
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {isLinking && (
          <LinkParentForm 
            studentProfile={studentProfile} 
            availableParents={availableParents}
            onFinished={() => setIsLinking(false)}
          />
        )}

        {studentProfile.parents.length > 0 ? (
          <div className="space-y-3">
            {studentProfile.parents.map(p => (
              <div key={p.parent_id} className="p-4 border rounded-md flex justify-between items-center">
                <div>
                  <p className="font-semibold">{p.first_name} {p.last_name} <Badge variant="secondary" className="ml-2">{p.relationship_type}</Badge></p>
                  <p className="text-sm text-muted-foreground">{p.email} | {p.phone_number}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleUnlink(p.parent_id, `${p.first_name} ${p.last_name}`)}
                  disabled={isUnlinking}
                >
                  <X className="h-4 w-4 text-destructive"/>
                </Button>
              </div>
            ))}
          </div>
        ) : (
          !isLinking && <p className="text-muted-foreground text-center p-4">No parents linked to this student.</p>
        )}
      </CardContent>
    </Card>
  );
}