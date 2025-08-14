'use client';

import React, { useState, useActionState, useEffect, useRef } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { loginAction as login, type LoginFormState } from "@/lib/actions/auth/loginAction";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, X } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

import { UserTypeSelector } from './_components/UserTypeSelector';
import { SchoolRoleSelector } from './_components/SchoolRoleSelector';
import { LoginForm } from './_components/LoginForm';

export type UserType = "parent" | "school";
export type StaffRole = "admin" | "principal" | "accountant" | "security" | "teacher";

export default function LoginPopover() {
  const initialState: LoginFormState = { message: "", success: false };
  const [state, formAction] = useActionState(login, initialState);
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  const [userType, setUserType] = useState<UserType>("parent");
  const [selectedStaffRole, setSelectedStaffRole] = useState<StaffRole>("admin");
  const [isOpen, setIsOpen] = useState(false);

  // Log when the component first mounts
  useEffect(() => {
    console.log('[LoginPopover] Component has mounted.');
  }, []);

  // Log whenever the state from the server action changes
  useEffect(() => {
    console.log('[LoginPopover] Server action state changed:', state);
    if (state.message && !state.success) {
      console.log(`[LoginPopover] Login failed with message: "${state.message}". Showing error toast.`);
      toast.error("Login Failed", { description: state.message });
      // Reset the reCAPTCHA on a failed login attempt
      recaptchaRef.current?.reset();
      console.log('[LoginPopover] ReCAPTCHA has been reset.');
    }
    // Success is handled by the server-side redirect, but this is a good place to log
    if (state.success) {
      console.log('[LoginPopover] Login successful. Closing popover.');
      setIsOpen(false);
    }
  }, [state]);
  
  // Log when the user type or role changes
  useEffect(() => {
    console.log(`[LoginPopover] User type changed to: ${userType}`);
    if (userType === 'school') {
      console.log(`[LoginPopover] Staff role is: ${selectedStaffRole}`);
    }
  }, [userType, selectedStaffRole]);

  // Log popover open/close state
  useEffect(() => {
    console.log(`[LoginPopover] Popover is now ${isOpen ? 'OPEN' : 'CLOSED'}.`);
  }, [isOpen]);

  const cardTitle = userType === "parent" ? "Parent Login" : "School Login";
  const cardDescription = "Sign in to access your dashboard.";

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline">Login</Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 p-0 border-none shadow-xl">
        <Card className="border-none shadow-none">
          <CardHeader className="relative text-center pb-4">
            <CardTitle>{cardTitle}</CardTitle>
            <CardDescription>{cardDescription}</CardDescription>
            <Button variant="ghost" size="icon" className="absolute top-3 right-3 h-7 w-7 rounded-full" onClick={() => setIsOpen(false)}><X className="h-4 w-4" /></Button>
          </CardHeader>
          <CardContent>
            {/* The form's `action` prop is a function that intercepts the submission */}
            <form 
              action={(formData) => {
                console.log('[LoginPopover] Form submitted. Intercepting to add reCAPTCHA token.');
                const token = recaptchaRef.current?.getValue();
                
                if (token) {
                  console.log('[LoginPopover] ReCAPTCHA token found. Adding to formData and calling server action.');
                  formData.set("recaptchaToken", token);
                  formAction(formData);
                } else {
                  console.error('[LoginPopover] ReCAPTCHA token MISSING. Aborting submission.');
                  toast.error("Please complete the reCAPTCHA challenge.");
                }
              }}
              className="grid gap-4"
            >
              <UserTypeSelector userType={userType} setUserType={setUserType} />
              
              {userType === "school" && (
                <SchoolRoleSelector selectedRole={selectedStaffRole} setSelectedRole={setSelectedStaffRole} />
              )}
              {/* This hidden input correctly has a `name` and `value` attribute */}
              {userType === "parent" && (
                <input type="hidden" name="role" value="parent" />
              )}

              {state.message && !state.success && (
                <div className="bg-destructive/10 p-3 rounded-md flex items-center text-sm text-destructive border border-destructive/20">
                  <AlertTriangle className="h-4 w-4 mr-2 flex-shrink-0" />
                  <p>{state.message}</p>
                </div>
              )}

              <LoginForm recaptchaRef={recaptchaRef} />
            </form>
          </CardContent>
          <CardFooter>
            <p className="text-xs text-muted-foreground w-full text-center">
              Don’t have an account?{" "}
              <Link href="/signup" className="underline hover:text-primary">Sign Up</Link>
            </p>
          </CardFooter>
        </Card>
      </PopoverContent>
    </Popover>
  );
}