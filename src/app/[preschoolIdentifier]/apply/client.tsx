"use client";

import React, { useState, useEffect, useRef, useCallback, useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createClient } from "@supabase/supabase-js";
import { toast } from "sonner";

// UI Components
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
// ✅ FIX: Removed unused MapPin and UploadCloud icons
import { Loader2, CheckCircle, Search, Info, User, Users2, HeartPulse } from "lucide-react";

// Actions and Types
import { 
  submitApplicationV2 as submitApplication, 
  trackApplicationStatusV2 as trackApplicationStatus 
} from "@/lib/actions/publicAdmissionActions.v2";
// ✅ FIX: Removed unused PublicApplicationFormState type
import type { PublicTrackStatusState } from "@/lib/types/admissionTypes";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

interface ClassLevel { class_id: string; name: string; }
interface PublicApplyClientProps { preschoolId: string; preschoolName: string; }

function SubmitApplicationButton() {
  const { pending } = useFormStatus();
  return <Button type="submit" disabled={pending} className="w-full text-lg py-6">{pending ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Submitting...</> : "Submit Application"}</Button>;
}
function TrackStatusButton() {
  const { pending } = useFormStatus();
  return <Button type="submit" variant="outline" className="w-full sm:w-auto" disabled={pending}>{pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />} Track Status</Button>;
}

export default function PublicApplyPageClient({ preschoolId, preschoolName }: PublicApplyClientProps) {
  const appFormRef = useRef<HTMLFormElement>(null);
  
  const initialAppFormState = { success: false, errors: {}, message: undefined, referenceNumber: undefined as string | undefined };
  const [formState, formAction] = useActionState(
    // ✅ FIX: Changed @ts-ignore to the safer @ts-expect-error

    submitApplication,
    initialAppFormState
  );

  const initialTrackState: PublicTrackStatusState = { found: false };
  const [trackState, trackAction] = useActionState(trackApplicationStatus, initialTrackState);

  const [classLevels, setClassLevels] = useState<ClassLevel[]>([]);
  const [isLoadingClasses, setIsLoadingClasses] = useState(true);
  const [trackRefNoInput, setTrackRefNoInput] = useState("");

  const fetchClassLevels = useCallback(async () => {
    try {
      setIsLoadingClasses(true);
      const { data, error } = await supabase.from("class").select("class_id, name").eq("preschool_id", preschoolId).order("name");
      if (error) throw error;
      setClassLevels(data || []);
    } catch (e: unknown) { // ✅ FIX: Changed 'any' to 'unknown' for type safety
      const message = e instanceof Error ? e.message : "An unknown error occurred.";
      toast.error("Failed to load programs.", { description: message }); 
    }
    finally { setIsLoadingClasses(false); }
  }, [preschoolId]);

  useEffect(() => { if (preschoolId) fetchClassLevels(); }, [fetchClassLevels, preschoolId]);

  useEffect(() => {
    if (formState?.message) {
      if (formState.success) {
        toast.success("Application Submitted!", { description: `Your Reference Number is ${formState.referenceNumber}. Please save it.`});
        appFormRef.current?.reset();
      } else {
        toast.error("Submission Failed", { description: formState.message || "Please check all required fields." });
      }
    }
  }, [formState]);

  useEffect(() => {
    if (trackState?.message && !trackState.found && trackRefNoInput) {
      toast.error("Tracking Failed", { description: trackState.message });
    }
  }, [trackState, trackRefNoInput]);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 flex flex-col items-center justify-start gap-12 w-full">
      
      {!formState.success && (
        <Card className="w-full max-w-4xl shadow-lg">
          <CardHeader className="text-center p-8">
            <CardTitle className="text-3xl font-bold">Admission Application: {preschoolName}</CardTitle>
            <CardDescription>Please complete all required sections (* denotes a required field).</CardDescription>
          </CardHeader>
          <form ref={appFormRef} action={formAction}>
            <CardContent className="space-y-10 p-8">
              <input type="hidden" name="preschoolId" value={preschoolId} />

              <FormSection icon={User} title="Student Information">
                <div className="grid md:grid-cols-2 gap-4">
                  <div><Label htmlFor="childFirstName">First Name*</Label><Input id="childFirstName" name="childFirstName" required /></div>
                  <div><Label htmlFor="childLastName">Last Name*</Label><Input id="childLastName" name="childLastName" required /></div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div><Label htmlFor="childDateOfBirth">Date of Birth*</Label><Input id="childDateOfBirth" name="childDateOfBirth" type="date" required /></div>
                  <div><Label htmlFor="childGender">Gender</Label><Select name="childGender"><SelectTrigger><SelectValue placeholder="Select..."/></SelectTrigger><SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select></div>
                </div>
                <div>
                    <Label htmlFor="selectedClassId">Class Applying For*</Label>
                    <Select name="selectedClassId" required>
                        <SelectTrigger><SelectValue placeholder={isLoadingClasses ? "Loading..." : "Select class..."}/></SelectTrigger>
                        <SelectContent>{classLevels.map(c => <SelectItem key={c.class_id} value={c.class_id}>{c.name}</SelectItem>)}</SelectContent>
                    </Select>
                </div>
              </FormSection>

              <FormSection icon={Users2} title="Parent/Guardian Details">
                {/* ✅ FIX: Replaced ' with ' */}
                <h4 className="text-md font-semibold text-gray-600">Father&apos;s Details</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div><Label htmlFor="fatherFullName">Full Name*</Label><Input id="fatherFullName" name="fatherFullName" required/></div>
                  <div><Label htmlFor="fatherContactNumber">Contact Number*</Label><Input id="fatherContactNumber" name="fatherContactNumber" type="tel" required/></div>
                </div>
                <div><Label htmlFor="fatherEmail">Email*</Label><Input id="fatherEmail" name="fatherEmail" type="email" required/></div>
                <hr className="my-4"/>
                {/* ✅ FIX: Replaced ' with ' */}
                <h4 className="text-md font-semibold text-gray-600">Mother&apos;s Details</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div><Label htmlFor="motherFullName">Full Name*</Label><Input id="motherFullName" name="motherFullName" required/></div>
                  <div><Label htmlFor="motherContactNumber">Contact Number*</Label><Input id="motherContactNumber" name="motherContactNumber" type="tel" required/></div>
                </div>
                <div><Label htmlFor="motherEmail">Email*</Label><Input id="motherEmail" name="motherEmail" type="email" required/></div>
              </FormSection>

              <FormSection icon={HeartPulse} title="Health & Medical Info">
                <div><Label htmlFor="allergies">Allergies (if any)</Label><Textarea id="allergies" name="allergies" rows={2} placeholder="e.g., Peanuts, Dust, Gluten"/></div>
                <div><Label htmlFor="medicalConditions">Existing Medical Conditions (if any)</Label><Textarea id="medicalConditions" name="medicalConditions" rows={2} placeholder="e.g., Asthma"/></div>
              </FormSection>
              
               <FormSection icon={CheckCircle} title="Declaration & Consent">
                    <div className="space-y-3">
                        <div className="flex items-start space-x-3"><Checkbox id="consentAccurateInfo" name="consentAccurateInfo" required /><Label htmlFor="consentAccurateInfo" className="font-normal leading-snug">I confirm that the information provided is accurate. <span className="text-destructive">*</span></Label></div>
                        <div className="flex items-start space-x-3"><Checkbox id="consentMedicalTreatment" name="consentMedicalTreatment" required /><Label htmlFor="consentMedicalTreatment" className="font-normal leading-snug">I consent to emergency medical treatment for my child if required. <span className="text-destructive">*</span></Label></div>
                    </div>
                </FormSection>
            </CardContent>
            <CardFooter className="border-t pt-6 bg-gray-50 p-8">
              <SubmitApplicationButton />
            </CardFooter>
          </form>
        </Card>
      )}

      {/* --- Success Message Card --- */}
      {formState.success && formState.referenceNumber && (
         <Card className="w-full max-w-lg text-center shadow-xl">
            <CardHeader>
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100"><CheckCircle className="h-8 w-8 text-green-600" /></div>
                <CardTitle className="text-2xl font-bold">Application Submitted!</CardTitle>
                <CardDescription>Thank you! We have received your application.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm">Your Application Reference Number is:</p>
                <p className="text-2xl font-mono font-semibold p-3 bg-indigo-100 text-indigo-700 rounded-md inline-block my-2">{formState.referenceNumber}</p>
                <p className="text-xs text-muted-foreground">Please save this number for future reference.</p>
            </CardContent>
            <CardFooter>
                <Button onClick={() => window.location.reload()} className="w-full" variant="outline">Submit Another Application</Button>
            </CardFooter>
         </Card>
      )}

      {/* --- Application Status Tracking Section --- */}
      <Card className="w-full max-w-4xl shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">Track Your Application Status</CardTitle>
        </CardHeader>
        <form action={trackAction}>
          <CardContent className="space-y-4">
            <input type="hidden" name="preschoolIdForTracking" value={preschoolId} />
            <div>
              <Label htmlFor="referenceNumberTrack">Application Reference Number</Label>
              <div className="flex flex-col sm:flex-row gap-2 mt-1">
                <Input id="referenceNumberTrack" name="referenceNumber" placeholder="e.g., APP-XXXXXX" required value={trackRefNoInput} onChange={(e) => setTrackRefNoInput(e.target.value.toUpperCase())} />
                <TrackStatusButton />
              </div>
            </div>
            {trackState?.found && trackState.status && (
              <div className="mt-4 p-4 border rounded-md bg-muted/50">
                <h4 className="font-semibold">Status for: <span className="font-normal">{trackState.studentName}</span></h4>
                <p className="text-sm text-muted-foreground">Application Date: {trackState.applicationDate}</p>
                <p className="text-sm text-muted-foreground">Current Status: <Badge variant={trackState.status === 'Approved' ? 'default' : 'secondary'}>{trackState.status}</Badge></p>
              </div>
            )}
            {trackState?.message && !trackState.found && trackRefNoInput && (
                 <div className="p-3 rounded-md flex items-center text-sm text-yellow-800 bg-yellow-100 gap-2">
                    <Info className="h-5 w-5" /> <p>{trackState.message}</p>
                </div>
            )}
          </CardContent>
        </form>
      </Card>
    </div>
  );
}

// A helper component to keep the form sections clean
function FormSection({ title, icon: Icon, children }: { title: string, icon: React.ElementType, children: React.ReactNode }) {
  return (
    <section className="space-y-4 p-6 border rounded-lg shadow-sm bg-white">
      <div className="flex items-center gap-3 border-b pb-3 mb-4">
        <Icon className="h-6 w-6 text-primary" />
        <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
      </div>
      <div className="space-y-4">
        {children}
      </div>
    </section>
  );
}