"use client";

import React, { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Upload, File, X } from 'lucide-react';
import { toast } from 'sonner';

// ✅ Import the specific action and types
import { finalizeEnrollmentAction } from '@/lib/actions/admission/enrollment/enrollmentActions';
import type { EnrollmentFormState } from '@/lib/actions/admission/enrollment/enrollmentActions';
import type { AdmissionDataForEnrollment, EnrollmentFormData } from '@/lib/types/admissionTypes';
import type { TransportStop } from '@/lib/types/transportTypes'; // Assuming stops are in transport types

// ✅ Define the component's props with our new, specific types
interface EnrollmentCompletionFormProps {
  preschoolId: string;
  initialData: AdmissionDataForEnrollment;
  formData: EnrollmentFormData;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {pending ? "Finalizing Enrollment..." : "Finalize Enrollment & Create Profile"}
    </Button>
  );
}

export function EnrollmentCompletionForm({ preschoolId, initialData, formData }: EnrollmentCompletionFormProps) {
  const router = useRouter();
  
  const initialState: EnrollmentFormState = { success: false };
  const [state, formAction] = useActionState(finalizeEnrollmentAction, initialState);

  const [selectedFiles, setSelectedFiles] = useState<Record<string, File | null>>({});
  const [selectedRouteId, setSelectedRouteId] = useState('');
  
  // ✅ The `availableStops` are now correctly typed as `TransportStop[]`
  const availableStops: TransportStop[] = formData.availableTransportRoutes.find(r => r.route_id === selectedRouteId)?.stops || [];

  useEffect(() => {
    if (state.message) {
      if (state.success && state.studentId) {
        toast.success(state.message);
        router.push(`/${preschoolId}/students/${state.studentId}/profile`);
      } else {
        toast.error("Enrollment Failed", { description: state.message });
      }
    }
  }, [state, preschoolId, router]);

  const FieldError = ({ fieldName }: { fieldName: string }) => {
    const error = state.fieldErrors?.[fieldName]?.[0];
    return error ? <p className="text-sm text-destructive mt-1">{error}</p> : null;
  };
  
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
      <input type="hidden" name="preschool_id" value={preschoolId} />
      <input type="hidden" name="admission_id" value={initialData.admission_id} />

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Finalize Enrollment: {initialData.child_first_name} {initialData.child_last_name}</CardTitle>
            <CardDescription>Verify and complete all details to create the student&apos;s permanent profile.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            {/* --- Student Information --- */}
            <div className="p-4 border rounded-lg space-y-4">
              <h3 className="font-semibold text-lg">Student Information</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div><Label>First Name*</Label><Input name="student_first_name" defaultValue={initialData.child_first_name} required /><FieldError fieldName="student_first_name" /></div>
                <div><Label>Last Name*</Label><Input name="student_last_name" defaultValue={initialData.child_last_name} required /><FieldError fieldName="student_last_name" /></div>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div><Label>Date of Birth*</Label><Input type="date" name="student_dob" defaultValue={initialData.child_dob} required /><FieldError fieldName="student_dob" /></div>
                <div><Label>Gender</Label><Input name="student_gender" defaultValue={initialData.child_gender || ''} /><FieldError fieldName="student_gender" /></div>
                <div><Label>Blood Group</Label><Input name="blood_group" placeholder="e.g., O+" /><FieldError fieldName="blood_group" /></div>
              </div>
            </div>
            
            {/* --- Document Upload Section --- */}
            {formData.requiredDocuments.length > 0 && (
              <div className="p-4 border rounded-lg space-y-4">
                <h3 className="font-semibold text-lg">Required Documents</h3>
                {formData.requiredDocuments.map((doc) => (
                  <div key={doc.doc_type_id}>
                    <Label htmlFor={`file-input-${doc.doc_type_id}`}>{doc.name} {doc.is_mandatory && <span className="text-destructive">*</span>}</Label>
                    {!selectedFiles[doc.doc_type_id] ? (
                      <label htmlFor={`file-input-${doc.doc_type_id}`} className="mt-2 flex items-center justify-center w-full h-24 px-4 transition bg-background border-2 border-border border-dashed rounded-md cursor-pointer hover:border-primary">
                        <span className="flex items-center space-x-2"><Upload className="w-6 h-6 text-muted-foreground" /><span className="font-medium text-muted-foreground">Click or drag file to upload</span></span>
                        <input id={`file-input-${doc.doc_type_id}`} name={doc.doc_type_id} type="file" className="hidden" onChange={(e) => handleFileChange(doc.doc_type_id, e)} />
                      </label>
                    ) : (
                      <div className="mt-2 flex items-center justify-between p-3 bg-muted/50 border rounded-md">
                        <div className="flex items-center gap-2 overflow-hidden"><File className="w-5 h-5 text-primary flex-shrink-0" /><span className="text-sm font-medium truncate">{selectedFiles[doc.doc_type_id]?.name}</span></div>
                        <Button type="button" variant="ghost" size="icon" className="flex-shrink-0" onClick={() => handleFileRemove(doc.doc_type_id)}><X className="w-4 h-4" /></Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* --- Assignments --- */}
            <div className="p-4 border rounded-lg space-y-4">
              <h3 className="font-semibold text-lg">Assignments</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div><Label>Enrollment Date*</Label><Input type="date" name="enrollment_date" defaultValue={new Date().toISOString().split('T')[0]} required /><FieldError fieldName="enrollment_date" /></div>
                <div><Label>Assign to Class*</Label><Select name="class_id" defaultValue={initialData.target_class_id || ''} required><SelectTrigger><SelectValue placeholder="Select class..."/></SelectTrigger><SelectContent>{formData.availableClasses.map(c=><SelectItem key={c.class_id} value={c.class_id}>{c.name}</SelectItem>)}</SelectContent></Select><FieldError fieldName="class_id"/></div>
              </div>
              <div><Label>Assign Fee Structure*</Label><Select name="fee_structure_id" required><SelectTrigger><SelectValue placeholder="Select fee structure..."/></SelectTrigger><SelectContent>{formData.availableFeeStructures.map(fs=><SelectItem key={fs.fee_structure_id} value={fs.fee_structure_id}>{fs.name}</SelectItem>)}</SelectContent></Select><FieldError fieldName="fee_structure_id"/></div>
            </div>

            {/* --- Transport Allocation Section --- */}
            <div className="p-4 border rounded-lg space-y-4">
              <h3 className="font-semibold text-lg">Transport (Optional)</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Assign to Route</Label>
                  <Select name="transport_route_id" onValueChange={setSelectedRouteId} defaultValue="none">
                    <SelectTrigger><SelectValue placeholder="No transport" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No transport</SelectItem>
                      {formData.availableTransportRoutes.map(r => <SelectItem key={r.route_id} value={r.route_id}>{r.route_name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Assign to Stop</Label>
                  <Select name="transport_stop_id" disabled={selectedRouteId === 'none' || availableStops.length === 0}>
                    <SelectTrigger><SelectValue placeholder="Select a stop..." /></SelectTrigger>
                    <SelectContent>
                      {availableStops.map(s => <SelectItem key={s.stop_id} value={s.stop_id}>{s.stop_name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="flex justify-end mt-6">
          <SubmitButton />
        </div>
      </div>
    </form>
  );
}