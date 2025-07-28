"use client";

import { useFormStatus } from "react-dom";
import React, { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import { format } from 'date-fns';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { UserPlus, Loader2, Info, Save } from "lucide-react";
import DetailItem from "@/components/admin/shared/DetailItem";
import { updateApplicationDetails } from "@/lib/actions/admission"; // Assuming this is the correct action path
import type { AdmissionApplicationDetails, ApplicationStatus } from "@/lib/types/admissionTypes";

// ✅ The availableClasses prop is no longer needed here
interface ManageSingleAdmissionClientProps {
  preschoolIdentifier: string;
  application: AdmissionApplicationDetails;
}

function SaveChangesButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
      Save Changes
    </Button>
  );
}

export default function ManageSingleAdmissionClient({
  preschoolIdentifier,
  application,
}: ManageSingleAdmissionClientProps) {
  const router = useRouter();
  
  
  // ✅ REMOVED all unused state and transition hooks:
  // const [isEnrolling, startEnrollTransition] = useTransition();
  // const [assignedClassId, setAssignedClassId] = useState<string>(...);
  
  const [updateState, formAction] = useActionState(updateApplicationDetails, { success: false, message: "" });

  useEffect(() => {
    if (updateState.message) {
      if (updateState.success) {
        toast.success(updateState.message);
        router.refresh();
      } else {
        toast.error(updateState.message);
      }
    }
  }, [updateState, router]);

  const isEnrolled = application.application_status === "Enrolled";
  const statusOptions: ApplicationStatus[] = ["Pending", "Under Review", "Interview Scheduled", "Waitlisted", "Approved", "Rejected"];

  // ✅ REMOVED the unused `handleEnrollStudent` function.

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Applicant Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{application.child_first_name} {application.child_last_name}</CardTitle>
              <CardDescription>Applied on: {format(new Date(application.application_date), 'PPP')}</CardDescription>
            </CardHeader>
            <CardContent>
              <Separator className="mb-4" />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <DetailItem label="Date of Birth" value={format(new Date(application.child_dob), 'dd MMM yyyy')} />
                <DetailItem label="Gender" value={application.child_gender} />
                <DetailItem label="Target Class" value={application.target_class_name} />
              </div>
              <Separator className="my-6" />
              <h4 className="font-semibold text-md mb-4">Parent/Guardian Information</h4>
              <div className="space-y-4">
                <DetailItem label={`Name (${application.parent1_relationship})`} value={application.parent1_full_name} />
                <DetailItem label="Email" value={application.parent1_email} />
                <DetailItem label="Phone" value={application.parent1_phone} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Status & Actions */}
        <div className="space-y-6">
          <form action={formAction}>
            <input type="hidden" name="preschoolId" value={application.preschool_id} />
            <input type="hidden" name="admissionId" value={application.admission_id} />
            <Card>
              <CardHeader><CardTitle>Application Status & Actions</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="application_status">Change Status</Label>
                  <Select name="application_status" defaultValue={application.application_status} disabled={isEnrolled}>
                    <SelectTrigger id="application_status"><SelectValue /></SelectTrigger>
                    <SelectContent>{statusOptions.map((s) => (<SelectItem key={s} value={s}>{s}</SelectItem>))}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="interview_date">Schedule Interview</Label>
                  <Input id="interview_date" name="interview_date" type="datetime-local" defaultValue={application.interview_date ? new Date(application.interview_date).toISOString().substring(0, 16) : ""} />
                </div>
                <div>
                  <Label htmlFor="remarks">Admin Remarks</Label>
                  {/* Note: This should ideally be part of the form state */}
                  <Textarea id="remarks" name="remarks" defaultValue={application.remarks || ''} rows={3} placeholder="Internal notes..." />
                </div>
              </CardContent>
              <CardFooter className="flex justify-end">
                <SaveChangesButton />
              </CardFooter>
            </Card>
          </form>

          {/* ✅ UPDATED "Next Steps" Card */}
          {!isEnrolled && (
            <Card>
              <CardHeader><CardTitle>Next Steps</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground flex items-start gap-2">
                  <Info className="h-5 w-5 mt-0.5 shrink-0" />
                  Once the application status is set to &apos;Approved&apos;, you can proceed to the final enrollment page.
                </p>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full" disabled={application.application_status !== "Approved"}>
                  <Link href={`/${preschoolIdentifier}/admissions/${application.admission_id}/complete-enrollment`}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Complete Enrollment Process
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          )}

          {isEnrolled && application.student_id && (
            <Card>
              <CardHeader><CardTitle>Student Enrolled</CardTitle></CardHeader>
              <CardContent>
                <p>This applicant has been enrolled as a student.</p>
                <Link href={`/${preschoolIdentifier}/students/${application.student_id}/profile`} className="w-full mt-4 inline-block">
                  <Button variant="outline" className="w-full">View Student Profile</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}