"use client";

import React, { useState, useEffect, useActionState } from 'react';
import {  useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { type StaffOnboardingData, type StaffFormState } from "@/lib/types/staffTypes";
import { updateStaffAction } from '@/lib/actions/staff/update_staff'



// A dedicated button component that shows a pending state from the form action
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full md:w-auto">
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {pending ? "Saving Changes..." : "Save Changes"}
    </Button>
  );
}

interface StaffOnboardingFormProps {
  preschoolId: string;
  staffId: string; 
  initialData: Partial<StaffOnboardingData> | null; 
}

export default function StaffOnboardingForm({ preschoolId, staffId, initialData }: StaffOnboardingFormProps) {
  const router = useRouter();
  
  // State to hold and manage the form's data, making it a controlled component
  const [formData, setFormData] = useState<Partial<StaffOnboardingData>>(initialData || {});

  const initialState: StaffFormState = { 
    message: null, 
    success: false,
    fieldErrors: null, // Must be explicitly set to null
    staffId: null      // Must be explicitly set to null
  };
  const [state, formAction] = useActionState(updateStaffAction, initialState);

  // Effect to populate the form state when the initial data from the server arrives or changes
  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  // Effect to handle the result of the server action (success or error)
  useEffect(() => {
    if (state.success) {
      toast.success(state.message || "Profile updated successfully!");
      router.push(`/${preschoolId}/staff`);
    } else if (state.message && !state.success) {
      toast.error("Update Failed", { description: state.message });
    }
  }, [state, preschoolId, router]);

  // Generic handler for all text/date/number input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Specific handler for checkbox changes
  const handleCheckboxChange = (name: keyof StaffOnboardingData, checked: boolean) => {
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  // Helper component to display field-specific validation errors from Zod
  const FieldError = ({ fieldName }: { fieldName: keyof StaffOnboardingData }) => {
    const error = state.fieldErrors?.[fieldName]?.[0];
    return error ? <p className="text-sm text-red-500 mt-1">{error}</p> : null;
  };

  if (!initialData) {
    return <div>Error: Staff data could not be loaded. Please go back and try again.</div>;
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="preschool_id" value={preschoolId} />
      <input type="hidden" name="staff_id" value={staffId} />

      <Card>
        <CardHeader>
          <CardTitle>{`Editing ${formData.first_name || ''} ${formData.last_name || ''}`}</CardTitle>
          <CardDescription>Update the personal and professional details below.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          <div className="space-y-4 p-4 border rounded-lg">
            <h3 className="font-semibold text-lg">Personal Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="first_name">First Name*</Label>
                <Input id="first_name" name="first_name" value={formData.first_name || ''} onChange={handleInputChange} required />
                <FieldError fieldName="first_name" />
              </div>
              <div>
                <Label htmlFor="last_name">Last Name*</Label>
                <Input id="last_name" name="last_name" value={formData.last_name || ''} onChange={handleInputChange} required />
                <FieldError fieldName="last_name" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date_of_birth">Date of Birth</Label>
                <Input id="date_of_birth" name="date_of_birth" type="date" value={formData.date_of_birth || ''} onChange={handleInputChange} />
                <FieldError fieldName="date_of_birth" />
              </div>
              <div>
                <Label htmlFor="gender">Gender</Label>
                <Input id="gender" name="gender" value={formData.gender || ''} onChange={handleInputChange} />
                <FieldError fieldName="gender" />
              </div>
            </div>
          </div>

          <div className="space-y-4 p-4 border rounded-lg">
            <h3 className="font-semibold text-lg">Professional Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email">Work Email</Label>
                <Input id="email" name="email" type="email" value={formData.email || ''} onChange={handleInputChange} />
                <FieldError fieldName="email" />
              </div>
              <div>
                <Label htmlFor="phone_number">Phone Number</Label>
                <Input id="phone_number" name="phone_number" value={formData.phone_number || ''} onChange={handleInputChange} />
                <FieldError fieldName="phone_number" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="designation">Designation</Label>
                <Input id="designation" name="designation" value={formData.designation || ''} onChange={handleInputChange} />
                <FieldError fieldName="designation" />
              </div>
              <div>
                <Label htmlFor="role">Role*</Label>
                <Input id="role" name="role" value={formData.role || ''} onChange={handleInputChange} required />
                <FieldError fieldName="role" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date_of_joining">Date of Joining</Label>
                <Input id="date_of_joining" name="date_of_joining" type="date" value={formData.date_of_joining || ''} onChange={handleInputChange} />
                <FieldError fieldName="date_of_joining" />
              </div>
              <div>
                <Label htmlFor="employee_id">Employee ID</Label>
                <Input id="employee_id" name="employee_id" value={formData.employee_id || ''} onChange={handleInputChange} />
                <FieldError fieldName="employee_id" />
              </div>
            </div>
          </div>
          
          <div className="space-y-4 p-4 border rounded-lg">
            <h3 className="font-semibold text-lg">Salary & Statutory Details</h3>
            <div className="p-4 border rounded-md bg-slate-50 dark:bg-slate-800/50">
              <h4 className="font-medium mb-4">Salary Structure</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="effective_from_date">Effective From*</Label>
                  <Input id="effective_from_date" name="effective_from_date" type="date" value={formData.effective_from_date || ''} onChange={handleInputChange} required />
                  <FieldError fieldName="effective_from_date" />
                </div>
                <div>
                  <Label htmlFor="basic_salary">Basic Salary</Label>
                  <Input id="basic_salary" name="basic_salary" type="number" step="0.01" value={formData.basic_salary || 0} onChange={handleInputChange} />
                  <FieldError fieldName="basic_salary" />
                </div>
                <div>
                  <Label htmlFor="hra">HRA</Label>
                  <Input id="hra" name="hra" type="number" step="0.01" value={formData.hra || 0} onChange={handleInputChange} />
                  <FieldError fieldName="hra" />
                </div>
                <div>
                  <Label htmlFor="special_allowance">Special Allowance</Label>
                  <Input id="special_allowance" name="special_allowance" type="number" step="0.01" value={formData.special_allowance || 0} onChange={handleInputChange} />
                  <FieldError fieldName="special_allowance" />
                </div>
              </div>
            </div>

            <div className="p-4 border rounded-md bg-slate-50 dark:bg-slate-800/50">
              <h4 className="font-medium mb-4">Statutory Deductions</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="space-y-4 p-4 border rounded">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="is_pf_applicable" name="is_pf_applicable" checked={!!formData.is_pf_applicable} onCheckedChange={(checked) => handleCheckboxChange('is_pf_applicable', !!checked)} />
                    <Label htmlFor="is_pf_applicable" className="font-medium">PF Applicable?</Label>
                  </div>
                  <div>
                    <Label htmlFor="pf_account_number">PF Account Number</Label>
                    <Input id="pf_account_number" name="pf_account_number" value={formData.pf_account_number || ''} onChange={handleInputChange} />
                    <FieldError fieldName="pf_account_number" />
                  </div>
                  <div>
                    <Label htmlFor="pf_employee_contribution_percent">Employee PF Contrib. (%)</Label>
                    <Input id="pf_employee_contribution_percent" name="pf_employee_contribution_percent" type="number" step="0.01" value={formData.pf_employee_contribution_percent || ''} onChange={handleInputChange} />
                    <FieldError fieldName="pf_employee_contribution_percent" />
                  </div>
                </div>
                
                <div className="space-y-4 p-4 border rounded">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="is_esi_applicable" name="is_esi_applicable" checked={!!formData.is_esi_applicable} onCheckedChange={(checked) => handleCheckboxChange('is_esi_applicable', !!checked)} />
                    <Label htmlFor="is_esi_applicable" className="font-medium">ESI Applicable?</Label>
                  </div>
                  <div>
                    <Label htmlFor="esi_account_number">ESI Number</Label>
                    <Input id="esi_account_number" name="esi_account_number" value={formData.esi_account_number || ''} onChange={handleInputChange} />
                    <FieldError fieldName="esi_account_number" />
                  </div>
                  <div>
                    <Label htmlFor="esi_employee_contribution_percent">Employee ESI Contrib. (%)</Label>
                    <Input id="esi_employee_contribution_percent" name="esi_employee_contribution_percent" type="number" step="0.01" value={formData.esi_employee_contribution_percent || ''} onChange={handleInputChange} />
                    <FieldError fieldName="esi_employee_contribution_percent" />
                  </div>
                </div>
              </div>
            </div>
          </div>
      
          <div className="flex justify-end mt-6">
            <SubmitButton />
          </div>
        </CardContent>
      </Card>
    </form>
  );
}