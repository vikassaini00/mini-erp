"use client";

import React, { useState, useEffect, useTransition, useRef, useActionState } from "react";
import { useRouter } from "next/navigation";
import type { DetailedAttendanceRecord } from '@/lib/types/studentTypes';
// Icons
import {
    User, Info, Phone, Edit, Users, DollarSign, Fingerprint, X, UserPlus,
    CalendarCheck2, Loader2, Cake, PersonStanding, CalendarPlus, Droplet, Flag, Notebook,
    HeartPulse, ShieldCheck, BookOpenText
} from "lucide-react";

// UI Components
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { format } from 'date-fns';

// Actions and Types
import { linkParentToStudentAction, unlinkParentFromStudentAction, updateStudentProfileByAdminAction } from "@/lib/actions/studentProfileActions";
import type { AdminStudentProfileData, ParentForLinking, StudentProfileEditFormState } from "@/lib/types/studentProfileTypes";
import type { StudentHPCData } from "@/lib/types/hpcTypes";
import { type StudentLedgerData } from "@/lib/types/feeTypes";

// Custom Tab Components
import { HpcTabContent } from "./hpc-tab-content";
import { AdminActionsTab } from "./admin-actions-tab";
import { AttendanceTabContent } from './attendance-tab-content';
import { FeesTabContent } from './fees-tab-content';

// =======================================================================
//   Reusable Helper Components & Sub-Components
// =======================================================================

const InfoItem = ({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: React.ReactNode; }) => (
    <div className="flex items-start gap-3">
        <Icon className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
        <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <div className="font-medium text-sm">{value || <span className="text-muted-foreground/70">N/A</span>}</div>
        </div>
    </div>
);

function StudentEditForm({ student, actualPreschoolUUID, onSuccess, onCancel }: { student: AdminStudentProfileData; actualPreschoolUUID: string; onSuccess: () => void; onCancel: () => void; availableClasses: Array<{ class_id: string; name: string; section?: string | null; }>; }) {
    // 1. REMOVED useTransition as it's redundant with useActionState
    const initialFormState: StudentProfileEditFormState = { success: false, message: "" };
    
    // 2. GET `isPending` DIRECTLY from useActionState
    const [state, formAction, isPending] = useActionState(updateStudentProfileByAdminAction, initialFormState);

    useEffect(() => {
        if (state.success) {
            toast.success(state.message || "Profile updated!");
            onSuccess();
        } else if (state.message) {
            toast.error(state.message);
        }
    }, [state, onSuccess]);
    
    return (
        // 3. PASS `formAction` DIRECTLY to the form's `action` prop
        <form action={formAction} className="space-y-6 p-1">
            <input type="hidden" name="student_id" value={student.student_id} />
            <input type="hidden" name="preschool_id" value={actualPreschoolUUID} />
            <Card>
                <CardHeader><CardTitle className="text-md">Basic & Personal Information</CardTitle></CardHeader>
                <CardContent className="pt-2 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><Label htmlFor="first_name">First Name*</Label><Input name="first_name" id="first_name" defaultValue={student.first_name} required /></div>
                        <div><Label htmlFor="last_name">Last Name*</Label><Input name="last_name" id="last_name" defaultValue={student.last_name} required /></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><Label htmlFor="date_of_birth">Date of Birth*</Label><Input type="date" name="date_of_birth" id="date_of_birth" defaultValue={student.date_of_birth || ''} required /></div>
                        <div><Label htmlFor="gender">Gender</Label><Input name="gender" id="gender" defaultValue={student.gender || ''} /></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><Label htmlFor="blood_group">Blood Group</Label><Input name="blood_group" id="blood_group" defaultValue={student.blood_group || ''} /></div>
                        <div><Label htmlFor="nationality">Nationality</Label><Input name="nationality" id="nationality" defaultValue={student.nationality || ''} /></div>
                    </div>
                </CardContent>
            </Card>
            {/* 4. Use `isPending` from useActionState for the button's loading state */}
            <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                <Button type="submit" disabled={isPending}>
                    {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                    Save Changes
                </Button>
            </div>
        </form>
    );
}

function LinkParentForm({ studentProfile, availableParents, onFinished }: { studentProfile: AdminStudentProfileData; availableParents: ParentForLinking[]; onFinished: () => void; }) {
  const formRef = useRef<HTMLFormElement>(null);
  
  // Get `isPending` directly from useActionState
  const [state, formAction, isPending] = useActionState(linkParentToStudentAction, { success: false, message: "" });
  
  const unlinkedParents = availableParents.filter(p => !studentProfile.parents.some((linked) => linked.parent_id === p.parent_id));

  useEffect(() => {
    if (state.message) {
      if (state.success) toast.success(state.message);
      else toast.error(state.message);
      if (state.success) {
        formRef.current?.reset();
        onFinished();
      }
    }
  }, [state, onFinished]);

  return (
    // Pass `formAction` directly to the `action` prop
    <form ref={formRef} action={formAction} className="p-4 border bg-muted/20 rounded-lg space-y-4">
      <h4 className="font-semibold">Link an Existing Parent</h4>
      <input type="hidden" name="student_id" value={studentProfile.student_id} />
      <input type="hidden" name="preschool_id" value={studentProfile.preschool_id} />
      <div>
        <Label htmlFor="parent_id">Select Parent*</Label>
        <Select name="parent_id" required>
            <SelectTrigger><SelectValue placeholder="Choose a parent..." /></SelectTrigger>
            <SelectContent>
                {unlinkedParents.length > 0 ? (
                    unlinkedParents.map(p => (<SelectItem key={p.parent_id} value={p.parent_id}>{p.first_name} {p.last_name} ({p.email || 'No email'})</SelectItem>))
                ) : (
                    <p className="p-2 text-xs text-muted-foreground">No unlinked parents.</p>
                )}
            </SelectContent>
        </Select>
      </div>
      <div><Label htmlFor="relationship_type">Relationship*</Label><Input name="relationship_type" id="relationship_type" required /></div>
      <div className="flex gap-2">
        <Button type="submit" disabled={isPending || unlinkedParents.length === 0}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>} 
            Link Parent
        </Button>
        <Button type="button" variant="ghost" onClick={onFinished}>Cancel</Button>
      </div>
    </form>
  );
}

function ParentsTabContent({ studentProfile, availableParents }: { studentProfile: AdminStudentProfileData; availableParents: ParentForLinking[]; }) {
  const router = useRouter();
  const [isLinking, setIsLinking] = useState(false);
  const [isUnlinking, startUnlinkTransition] = useTransition();

  const handleUnlink = (parentId: string, parentName: string) => {
    if (window.confirm(`Are you sure you want to unlink ${parentName}?`)) {
      startUnlinkTransition(async () => {
        const result = await unlinkParentFromStudentAction(
          studentProfile.preschool_id,
          studentProfile.student_id,
          parentId
        );
        if (result.success) toast.success(result.message);
        else toast.error(result.message);
        router.refresh();
     });
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Parent/Guardian Information</CardTitle>
        {!isLinking && (<Button variant="outline" size="sm" onClick={() => setIsLinking(true)}><UserPlus className="mr-2 h-4 w-4"/> Link Parent</Button>)}
      </CardHeader>
      <CardContent className="space-y-4">
        {isLinking && (<LinkParentForm studentProfile={studentProfile} availableParents={availableParents} onFinished={() => { setIsLinking(false); router.refresh(); }}/>)}
        {studentProfile.parents.length > 0 ? (
          <div className="space-y-3">
            {studentProfile.parents.map(p => (
              <div key={p.parent_id} className="p-4 border rounded-md flex justify-between items-center gap-2">
                <div>
                  <p className="font-semibold">{p.first_name} {p.last_name} <Badge variant="secondary" className="ml-2">{p.relationship_type}</Badge></p>
                  <p className="text-sm text-muted-foreground">{p.email} | {p.phone_number}</p>
                </div>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive flex-shrink-0" onClick={() => handleUnlink(p.parent_id, `${p.first_name} ${p.last_name}`)} disabled={isUnlinking}><X className="h-4 w-4"/></Button>
              </div>
            ))}
          </div>
        ) : (!isLinking && <p className="text-muted-foreground text-center p-4">No parents are linked.</p>)}
      </CardContent>
    </Card>
  );
}


// =======================================================================
//   MAIN CLIENT PAGE COMPONENT
// =======================================================================
interface AdminStudentProfileClientProps {
  preschoolIdentifier: string;
  actualPreschoolUUID: string;
  studentProfile: AdminStudentProfileData | null;
  academicTerms: Array<{
    term_id: string;
    name: string;
    start_date: string;
    end_date: string;
  academic_year_name: string;
  }>
  initialHpcDataForTerm: StudentHPCData | null;
  initialSelectedTermIdForHpc?: string;
  ledgerData: StudentLedgerData | null;
  initialActiveTab: string;
  showEditFormInitially: boolean;
  availableClassesForEdit: Array<{ class_id: string; name: string; section?: string | null; }>;
  availableParentsForLinking: ParentForLinking[];
  initialMonthlyAttendance: DetailedAttendanceRecord[];
  initialAttendanceMonthISO: string;
}

export default function StudentProfileClientPage({
  preschoolIdentifier,
  actualPreschoolUUID,
  studentProfile,
  academicTerms,
  initialHpcDataForTerm,
  initialSelectedTermIdForHpc,
  ledgerData,
  initialActiveTab,
  showEditFormInitially,
  availableClassesForEdit,
  availableParentsForLinking,
  initialMonthlyAttendance,
  initialAttendanceMonthISO
}: AdminStudentProfileClientProps) {

  const router = useRouter();
  const [currentTab, setCurrentTab] = useState(initialActiveTab);
  const [isEditing, setIsEditing] = useState(showEditFormInitially);

  if (!studentProfile) {
    return (
      <Card>
        <CardHeader><CardTitle className="text-destructive">Critical Error</CardTitle></CardHeader>
        <CardContent>Client component did not receive valid student profile data.</CardContent>
      </Card>
    );
  }
  
  const formattedDob = (studentProfile.date_of_birth && !isNaN(new Date(studentProfile.date_of_birth).getTime()))
    ? format(new Date(studentProfile.date_of_birth), "dd MMM, yyyy")
    : "N/A";

  const formattedEnrollmentDate = (studentProfile.enrollment_date && !isNaN(new Date(studentProfile.enrollment_date).getTime()))
    ? format(new Date(studentProfile.enrollment_date), "dd MMM, yyyy")
    : "N/A";

  const handleEditSuccess = () => { setIsEditing(false); router.refresh(); };
  const toggleEditMode = () => setIsEditing((prev) => !prev);
  const handleTabChange = (tab: string) => setCurrentTab(tab);
  
  const initialAttendanceMonth = new Date(initialAttendanceMonthISO);

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div className="p-6 flex flex-col sm:flex-row items-start gap-6">
          <Avatar className="h-28 w-28 border-4 border-background shadow-md">
            <AvatarImage src={studentProfile.profile_image_url || undefined} />
            <AvatarFallback className="text-4xl">{studentProfile.first_name?.[0]}{studentProfile.last_name?.[0]}</AvatarFallback>
          </Avatar>
          <div className="flex-grow">
            {isEditing ? (
              <StudentEditForm student={studentProfile} actualPreschoolUUID={actualPreschoolUUID} onSuccess={handleEditSuccess} onCancel={toggleEditMode} availableClasses={availableClassesForEdit} />
            ) : (
              <>
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold">{studentProfile.first_name} {studentProfile.last_name}</h2>
                    <p className="text-sm text-muted-foreground">
                      Class: {studentProfile.class_name || "Unassigned"} {studentProfile.class_section && `(${studentProfile.class_section})`}
                      <span className="mx-2">|</span>
                      Status: <Badge variant={studentProfile.status === 'Enrolled' ? 'default' : 'outline'}>{studentProfile.status}</Badge>
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={toggleEditMode}><Edit className="mr-2 h-4 w-4"/>Edit Profile</Button>
                </div>
                <div className="mt-6 border-t pt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-4">
                  <InfoItem icon={Cake} label="Date of Birth" value={formattedDob} />
                  <InfoItem icon={PersonStanding} label="Gender" value={studentProfile.gender} />
                  <InfoItem icon={CalendarPlus} label="Enrollment Date" value={formattedEnrollmentDate} />
                  <InfoItem icon={Droplet} label="Blood Group" value={studentProfile.blood_group} />
                </div>
              </>
            )}
          </div>
        </div>
      </Card>
      
      {!isEditing && (
        <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:max-w-3xl">
            <TabsTrigger value="overview"><Info className="mr-1.5 h-4 w-4"/>Details</TabsTrigger>
            <TabsTrigger value="parents"><Users className="mr-1.5 h-4 w-4"/>Parents</TabsTrigger>
            <TabsTrigger value="hpc"><BookOpenText className="mr-1.5 h-4 w-4"/>HPC</TabsTrigger>
            <TabsTrigger value="attendance"><CalendarCheck2 className="mr-1.5 h-4 w-4"/>Attendance</TabsTrigger>
            <TabsTrigger value="fees"><DollarSign className="mr-1.5 h-4 w-4"/>Fees</TabsTrigger>
            <TabsTrigger value="actions"><ShieldCheck className="mr-1.5 h-4 w-4"/>Actions</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 mt-4">
                {/* Cards for overview tab */}
                <Card>
                    <CardHeader><CardTitle className="flex items-center text-lg"><Info className="mr-2 h-5 w-5" />Personal & Enrollment Details</CardTitle></CardHeader>
                    <CardContent className="grid grid-cols-1 gap-y-4 gap-x-2 pt-2 sm:grid-cols-2">
                        <InfoItem icon={Fingerprint} label="Student ID" value={studentProfile.student_id} />
                        <InfoItem icon={CalendarPlus} label="Enrollment Date" value={formattedEnrollmentDate} />
                        <InfoItem icon={Cake} label="Date of Birth" value={formattedDob} />
                        <InfoItem icon={PersonStanding} label="Gender" value={studentProfile.gender} />
                        <InfoItem icon={Droplet} label="Blood Group" value={studentProfile.blood_group} />
                        <InfoItem icon={Flag} label="Nationality" value={studentProfile.nationality} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader><CardTitle className="flex items-center text-lg"><HeartPulse className="mr-2 h-5 w-5" />Emergency & Health</CardTitle></CardHeader>
                    <CardContent className="grid grid-cols-1 gap-y-4 gap-x-2 pt-2 sm:grid-cols-2">
                        <InfoItem icon={User} label="Emergency Contact" value={studentProfile.emergency_contact_name} />
                        <InfoItem icon={Phone} label="Emergency Phone" value={studentProfile.emergency_contact_phone} />
                        <div className="sm:col-span-2"><InfoItem icon={ShieldCheck} label="Allergies" value={<p className="text-sm font-medium whitespace-pre-wrap break-words">{studentProfile.allergies || <span className="text-muted-foreground/70">N/A</span>}</p>} /></div>
                        <div className="sm:col-span-2"><InfoItem icon={ShieldCheck} label="Medical Conditions" value={<p className="text-sm font-medium whitespace-pre-wrap break-words">{studentProfile.medical_conditions || <span className="text-muted-foreground/70">N/A</span>}</p>}/></div>
                    </CardContent>
                </Card>
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader><CardTitle className="flex items-center text-lg"><Notebook className="mr-2 h-5 w-5" />Additional Notes</CardTitle></CardHeader>
                        <CardContent className="pt-2"><p className="text-sm text-foreground whitespace-pre-wrap break-words">{studentProfile.notes || <span className="text-muted-foreground">No additional notes provided.</span>}</p></CardContent>
                    </Card>
                </div>
            </div>
          </TabsContent>
          <TabsContent value="parents"><ParentsTabContent studentProfile={studentProfile} availableParents={availableParentsForLinking} /></TabsContent>
          <TabsContent value="hpc"><HpcTabContent studentId={studentProfile.student_id} preschoolIdentifier={preschoolIdentifier} academicTerms={academicTerms} initialSelectedTermId={initialSelectedTermIdForHpc} initialHpcData={initialHpcDataForTerm} /></TabsContent>
          <TabsContent value="attendance"><AttendanceTabContent studentId={studentProfile.student_id} initialData={initialMonthlyAttendance} initialMonth={initialAttendanceMonth} /></TabsContent>
          <TabsContent value="fees"><FeesTabContent
              ledgerData={ledgerData}
              preschoolIdentifier={preschoolIdentifier}
              studentId={studentProfile.student_id}
            /></TabsContent>
          <TabsContent value="actions"><AdminActionsTab student={studentProfile} availableClasses={availableClassesForEdit} /></TabsContent>
        </Tabs>
      )}
    </div>
  );
}