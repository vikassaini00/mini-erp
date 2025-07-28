// src/app/(auth)/login/client.tsx
"use client";

import React from "react";
import Link from "next/link";
import { useActionState } from "react"; // Custom hook for action state management
import { useSearchParams } from "next/navigation";
import { useFormStatus } from "react-dom"; // Use the modern hook
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, KeyRound, LogIn, Loader2, AlertTriangle } from "lucide-react";
import { login, type LoginFormState } from "./actions"; // Import the action and its state type

function LoginButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
      {pending ? "Logging in..." : "Login"}
    </Button>
  );
}
// If you need to use Supabase client-side, uncomment and configure the following:
// import { createClient } from '@supabase/supabase-js';
// const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

// Example usage (move this logic into an async function or your action handler):
// const { data, error } = await supabase.auth.signInWithPassword({
//   email,
//   password,
// }, {
//   auth: {
//     autoRefreshToken: true,
//     persistSession: true
//   }
// });

// (Removed direct usage of 'supabase' here as it's not defined in this file. Authentication should be handled in your action.)
export default function LoginClientPage() {
  const searchParams = useSearchParams();
  const role = searchParams.get('role') || 'parent'; // Default to parent if no role in URL
  const roleTitle = role.charAt(0).toUpperCase() + role.slice(1);

  const initialState: LoginFormState = { message: "", success: false };
  const [state, formAction] = useActionState(login, initialState);

  return (
    <Card className="w-full">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="text-2xl">{roleTitle} Login</CardTitle>
        <CardDescription>
          Enter your credentials to access your dashboard.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-4">
          {/* This hidden input is crucial. It tells the action which role is logging in. */}
          <input type="hidden" name="role" value={role} />

          {state.message && !state.success && (
            <div className="bg-destructive/10 p-3 rounded-md flex items-center text-sm text-destructive">
              <AlertTriangle className="h-4 w-4 mr-2" />
              {state.message}
            </div>
          )}
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input id="email" type="email" name="email" placeholder="you@example.com" required className="pl-8" />
            </div>
          </div>
          <div className="grid gap-2">
            <div className="flex items-center">
              <Label htmlFor="password">Password</Label>
              <Link href="/forgot-password" className="ml-auto inline-block text-xs underline hover:text-primary">
                Forgot your password?
              </Link>
            </div>
            <div className="relative">
              <KeyRound className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input id="password" type="password" name="password" required className="pl-8" />
            </div>
          </div>
          <LoginButton />
        </form>
      </CardContent>
      <CardFooter>
        <p className="text-sm text-muted-foreground text-center w-full">
          Don&apos;t have an account? 
          <Link href="/signup" className="font-semibold underline hover:text-primary ml-1">
            Sign Up
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}