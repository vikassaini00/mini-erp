"use client";

import React, { useState, useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
// ✅ CORRECTED: Import the new, centralized server action
import { loginAction as login, type LoginFormState } from "@/lib/actions/auth/loginAction"; 
import {
  Popover, PopoverContent, PopoverTrigger
} from "@/components/ui/popover";
import {
  Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, KeyRound, LogIn, Loader2, AlertTriangle, X } from "lucide-react";
import { toast } from "sonner";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import Link from "next/link";


function LoginButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? (
        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Logging in...</>
      ) : (
        <><LogIn className="mr-2 h-4 w-4" /> Login</>
      )}
    </Button>
  );
}

type UserType = "parent" | "school";
type StaffRole = "admin" | "principal" | "accountant" | "security" | "teacher";

export default function LoginPopover() {
  const initialState: LoginFormState = { message: "", success: false };
  const [state, formAction] = useActionState(login, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  const [userType, setUserType] = useState<UserType>("parent");
  const [selectedStaffRole, setSelectedStaffRole] = useState<StaffRole>("admin");
  const [isOpen, setIsOpen] = useState(false);

  const finalRoleToSend = userType === "parent" ? "parent" : selectedStaffRole;

  useEffect(() => {
    if (state.message && !state.success) {
      toast.error("Login Failed", { description: state.message });
    }
    // Note: The success case is handled by the redirect in the server action.
    // If the redirect happens, this component will unmount, so a success toast is not needed here.
    if (state.success) {
      setIsOpen(false);
    }
  }, [state]);
  
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  const cardTitle = userType === "parent" ? "Parent Login" : "School Login";
  const cardDescription = "Sign in to your dashboard below.";

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline">Login</Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 p-0 border-none shadow-xl">
        <Card className="border-none shadow-none bg-gradient-to-br from-blue-50 via-white to-yellow-50 rounded-xl">
          <CardHeader className="relative pt-6 pr-10">
            <CardTitle className="text-lg">{cardTitle}</CardTitle>
            <CardDescription className="text-xs">{cardDescription}</CardDescription>
            <Button variant="ghost" size="icon" className="absolute top-3 right-3 h-7 w-7 rounded-full" onClick={() => setIsOpen(false)} aria-label="Close">
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form action={formAction} ref={formRef} key={userType} className="grid gap-4">
              <input type="hidden" name="role" value={finalRoleToSend} />
              
              <div className="flex space-x-2 mb-2">
                <Button type="button" variant={userType === "parent" ? "default" : "outline"} onClick={() => setUserType("parent")} className="flex-1">Parent</Button>
                <Button type="button" variant={userType === "school" ? "default" : "outline"} onClick={() => setUserType("school")} className="flex-1">School</Button>
              </div>
              
              {userType === "school" && (
                <div className="grid gap-2">
                  <Label htmlFor="role-select">I am a...</Label>
                  <Select name="role-select" value={selectedStaffRole} onValueChange={(value) => setSelectedStaffRole(value as StaffRole)}>
                    <SelectTrigger id="role-select"><SelectValue placeholder="Select your role..." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="principal">Principal</SelectItem>
                      <SelectItem value="accountant">Accountant</SelectItem>
                      <SelectItem value="security">Security</SelectItem>
                      <SelectItem value="teacher">Teacher</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
              
              {state.message && !state.success && ( <div className="bg-destructive/10 p-3 rounded-md flex items-center text-sm text-destructive border border-destructive/20"><AlertTriangle className="h-4 w-4 mr-2 flex-shrink-0" /><p>{state.message}</p></div> )}
              
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input id="email" type="email" name="email" placeholder="you@example.com" required className="pl-8" onKeyDown={handleKeyDown} />
                </div>
              </div>
              
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                  {/* ✅ Added a standard "Forgot Password?" link */}
                  <Link href="/forgot-password" className="ml-auto inline-block text-xs underline hover:text-primary">
                    Forgot your password?
                  </Link>
                </div>
                <div className="relative">
                  <KeyRound className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input id="password" type="password" name="password" required className="pl-8" onKeyDown={handleKeyDown} />
                </div>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="captcha">Captcha (placeholder)</Label>
                <Input id="captcha" name="captcha" placeholder="Not required for now" />
              </div>
              
              <LoginButton />
            </form>
          </CardContent>
          <CardFooter>
            <p className="text-xs text-muted-foreground w-full text-center">
              Don’t have an account?{" "}
              <Link href="/signup" className="underline hover:text-primary">
                Sign Up
              </Link>
            </p>
          </CardFooter>
        </Card>
      </PopoverContent>
    </Popover>
  );
}