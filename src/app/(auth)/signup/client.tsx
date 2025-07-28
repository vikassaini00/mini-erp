// src/app/(auth)/signup/client.tsx
"use client";
import Link from "next/link";
import { useFormState } from "react-dom";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { SubscriptionPlan } from "@/lib/types/planTypes";
import { createAccountAndSubscription } from "./actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, UserPlus, Mail, KeyRound, Building, AlertTriangle } from "lucide-react";

type Props = {
  plans: SubscriptionPlan[];
};

const initialState = {
  success: false,
  message: "",
  errors: {},
};

export default function SignupClientPage({ plans }: Props) {
  const router = useRouter();
  const [state, formAction] = useFormState(createAccountAndSubscription, initialState);

  useEffect(() => {
    if (state.success) {
      router.push("/signup/confirm-email");
    }
  }, [state.success, router]);

  return (
    <Card className="w-full">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="text-2xl">Create Your Playschool Account</CardTitle>
        <CardDescription>
          Get started with Early Explorer by setting up your preschool.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-4">
          {state.message && !state.success && (
            <div className="bg-destructive/10 p-3 rounded-md flex items-center text-sm text-destructive">
              <AlertTriangle className="h-4 w-4 mr-2" />
              {state.message}
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="schoolName">Playschool Name</Label>
            <div className="relative">
              <Building className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input id="schoolName" name="schoolName" placeholder="e.g., Bright Stars Academy" className="pl-8" required />
              {state.errors?.schoolName && <p className="text-xs text-red-500 mt-1">{state.errors.schoolName[0]}</p>}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="adminName">Your Full Name (Admin)</Label>
            <div className="relative">
              <UserPlus className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input id="adminName" name="adminName" placeholder="e.g., Jane Doe" className="pl-8" required />
              {state.errors?.adminName && <p className="text-xs text-red-500 mt-1">{state.errors.adminName[0]}</p>}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="email">Admin Email</Label>
            <div className="relative">
              <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input id="email" name="email" type="email" placeholder="admin@yourplayschool.com" className="pl-8" required />
              {state.errors?.email && <p className="text-xs text-red-500 mt-1">{state.errors.email[0]}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <KeyRound className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input id="password" name="password" type="password" className="pl-8" required />
                {state.errors?.password && <p className="text-xs text-red-500 mt-1">{state.errors.password[0]}</p>}
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <KeyRound className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input id="confirmPassword" name="confirmPassword" type="password" className="pl-8" required />
              </div>
            </div>
          </div>

          {/* ✅ Plan dropdown */}
          <div className="grid gap-2">
            <Label htmlFor="planId">Subscription Plan</Label>
            <select
              id="planId"
              name="planId"
              required
              defaultValue={plans?.[0]?.plan_id}
              className="border rounded-md px-3 py-2 bg-background text-foreground"
            >
              {plans.map((plan) => (
                <option key={plan.plan_id} value={plan.plan_id}>
                  {plan.name} — {plan.price > 0 ? `₹${plan.price}/month` : "Free Trial"}
                </option>
              ))}
            </select>
            {state.errors?.planId && <p className="text-xs text-red-500 mt-1">{state.errors.planId[0]}</p>}
          </div>

          <Button type="submit" className="w-full mt-2" disabled={state.success}>
            {state.success ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Redirecting...
              </>
            ) : (
              <>
                <UserPlus className="mr-2 h-4 w-4" />
                Create Account
              </>
            )}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col space-y-2 text-center text-sm">
        <Separator className="mb-2" />
        <p className="text-muted-foreground">
          Already have an account?
          <Link href="/login" className="font-semibold underline hover:text-primary ml-1">
            Login
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
