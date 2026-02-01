"use client";

import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useActionState } from "react";
import { toast } from "sonner";
import { Upload, File, X } from "lucide-react";

import { createFullAdmission } from "@/lib/actions/admission";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { AdmissionFormActionState } from "@/lib/types/admissionTypes";
import type { RequiredDocType } from "@/app/[preschoolIdentifier]/(admin)/admissions/new/page";

interface ClassOption {
  class_id: string;
  name: string;
}

interface FeeStructure {
  fee_structure_id: string;
  name: string;
}

interface ManualAdmissionFormProps {
  preschoolId: string;
  adminStaffId: string;
  availableClasses: ClassOption[];
  availableFeeStructures: FeeStructure[];
  requiredDocuments: RequiredDocType[];
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? "Enrolling Student..." : "Complete Enrollment"}
    </Button>
  );
}

export default function ManualAdmissionForm({
  preschoolId,
  adminStaffId,
  availableClasses,
  availableFeeStructures,
  requiredDocuments,
}: ManualAdmissionFormProps) {
  const router = useRouter();
  const [selectedFiles, setSelectedFiles] = useState<Record<string, File | null>>({});

  const initialState: AdmissionFormActionState = {
    success: false,
    message: "",
    admissionId: "",
  };

  const [state, formAction] = useActionState(createFullAdmission, initialState);

  useEffect(() => {
    if (state.message) {
      if (state.success) {
        toast.success("Enrollment Successful", { description: state.message });
        if (state.admissionId) {
          router.push(`/${preschoolId}/admissions/${state.admissionId}`);
        }
      } else {
        toast.error("Enrollment Failed", { description: state.message });
      }
    }
  }, [state, router, preschoolId]);

  const handleFileChange = (docTypeId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setSelectedFiles(prev => ({ ...prev, [docTypeId]: file || null }));
  };

  const handleFileRemove = (docTypeId: string) => {
    setSelectedFiles(prev => ({ ...prev, [docTypeId]: null }));
    const input = document.getElementById(`file-input-${docTypeId}`) as HTMLInputElement;
    if (input) input.value = '';
  };

  return (
    <form action={formAction}>
      <input type="hidden" name="preschoolId" value={preschoolId} />
      <input type="hidden" name="recordedByStaffId" value={adminStaffId} />

      <div className="space-y-8">

        {/* Student Details */}
        <Card>
          <CardHeader><CardTitle>Student Details</CardTitle></CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="studentFirstName">First Name*</Label>
              <Input id="studentFirstName" name="studentFirstName" required />
            </div>
            <div>
              <Label htmlFor="studentLastName">Last Name*</Label>
              <Input id="studentLastName" name="studentLastName" required />
            </div>
            <div>
              <Label htmlFor="studentDob">Date of Birth*</Label>
              <Input id="studentDob" name="studentDob" type="date" required />
            </div>
            <div>
              <Label htmlFor="studentGender">Gender</Label>
              <Input id="studentGender" name="studentGender" />
            </div>
          </CardContent>
        </Card>

        {/* Parent Details */}
        <Card>
          <CardHeader><CardTitle>Parent/Guardian Details</CardTitle></CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="parent1FirstName">First Name*</Label>
              <Input id="parent1FirstName" name="parent1FirstName" required />
            </div>
            <div>
              <Label htmlFor="parent1LastName">Last Name*</Label>
              <Input id="parent1LastName" name="parent1LastName" required />
            </div>
            <div>
              <Label htmlFor="parent1Email">Email*</Label>
              <Input id="parent1Email" name="parent1Email" type="email" required />
            </div>
            <div>
              <Label htmlFor="parent1Phone">Phone*</Label>
              <Input id="parent1Phone" name="parent1Phone" required />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="parent1Relationship">Relationship to Child*</Label>
              <Input id="parent1Relationship" name="parent1Relationship" required />
            </div>
          </CardContent>
        </Card>

        {/* Enrollment */}
        <Card>
          <CardHeader><CardTitle>Enrollment & Financials</CardTitle></CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="enrollmentDate">Enrollment Date*</Label>
              <Input id="enrollmentDate" name="enrollmentDate" type="date" defaultValue={new Date().toISOString().split("T")[0]} required />
            </div>
            <div className="flex flex-col">
              <Label>Initial Status*</Label>
              <Select name="studentStatus" defaultValue="Enrolled" required>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Enrolled">Enrolled</SelectItem>
                  <SelectItem value="Admitted">Admitted</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col">
              <Label>Assign to Class*</Label>
              <Select name="classId" required>
                <SelectTrigger><SelectValue placeholder="Select a class..." /></SelectTrigger>
                <SelectContent>
                  {availableClasses.map(c => (
                    <SelectItem key={c.class_id} value={c.class_id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col">
              <Label>Assign Fee Structure*</Label>
              <Select name="feeStructureId" required>
                <SelectTrigger><SelectValue placeholder="Select a fee plan..." /></SelectTrigger>
                <SelectContent>
                  {availableFeeStructures.map(fs => (
                    <SelectItem key={fs.fee_structure_id} value={fs.fee_structure_id}>{fs.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Document Upload */}
        {requiredDocuments.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Required Documents</CardTitle>
              <CardDescription>Upload necessary documents for the applicant.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {requiredDocuments.map(doc => (
                <div key={doc.doc_type_id}>
                  <Label htmlFor={`file-input-${doc.doc_type_id}`}>
                    {doc.name} {doc.is_mandatory && <span className="text-destructive">*</span>}
                  </Label>
                  {!selectedFiles[doc.doc_type_id] ? (
                    <label htmlFor={`file-input-${doc.doc_type_id}`} className="mt-2 flex items-center justify-center w-full h-24 px-4 transition bg-background border-2 border-border border-dashed rounded-md appearance-none cursor-pointer hover:border-primary focus:outline-none">
                      <span className="flex items-center space-x-2">
                        <Upload className="w-6 h-6 text-muted-foreground" />
                        <span className="font-medium text-muted-foreground">Click or drag file to upload</span>
                      </span>
                      <input id={`file-input-${doc.doc_type_id}`} name={doc.doc_type_id} type="file" className="hidden" onChange={(e) => handleFileChange(doc.doc_type_id, e)} />
                    </label>
                  ) : (
                    <div className="mt-2 flex items-center justify-between p-3 bg-muted/50 border rounded-md">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <File className="w-5 h-5 text-primary flex-shrink-0" />
                        <span className="text-sm font-medium truncate">{selectedFiles[doc.doc_type_id]?.name}</span>
                      </div>
                      <Button type="button" variant="ghost" size="icon" onClick={() => handleFileRemove(doc.doc_type_id)}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      <div className="mt-8 flex justify-end">
        <SubmitButton />
      </div>
    </form>
  );
}
