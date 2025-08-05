"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";

export interface ActionState {
  message: string;
  errors?: Record<string, string[] | undefined>;
  success: boolean;
}

type CreateAccountAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full text-md py-6" disabled={pending}>
      {pending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
      Create My Account
    </Button>
  );
}

export function SignupForm({
  createAccountAction,
}: {
  createAccountAction: CreateAccountAction;
}) {
  const initialState: ActionState = { message: "", errors: {}, success: false };
  const [state, dispatch] = useActionState(createAccountAction, initialState);

  return (
    <form action={dispatch} className="grid gap-6 bg-muted/30 p-6 rounded-lg border max-w-xl mx-auto">
      <h3 className="text-xl font-bold text-center">Create Your School Account</h3>

      <div className="space-y-1.5">
        <Label htmlFor="schoolName">School Name</Label>
        <Input
          id="schoolName"
          name="schoolName"
          required
          placeholder="e.g., Little Explorers Academy"
        />
        {state.errors?.schoolName && (
          <p className="text-sm text-destructive">{state.errors.schoolName.join(", ")}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="adminName">Your Full Name</Label>
        <Input
          id="adminName"
          name="adminName"
          required
          placeholder="e.g., Jane Doe"
        />
        {state.errors?.adminName && (
          <p className="text-sm text-destructive">{state.errors.adminName.join(", ")}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">Email Address</Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          placeholder="you@example.com"
        />
        {state.errors?.email && (
          <p className="text-sm text-destructive">{state.errors.email.join(", ")}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">Create a Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
        />
        {state.errors?.password && (
          <p className="text-sm text-destructive">{state.errors.password.join(", ")}</p>
        )}
      </div>

      <SubmitButton />

      {state.message && (
        <div
          className={`flex items-center gap-2 text-sm pt-2 ${
            state.success ? "text-green-600" : "text-destructive"
          }`}
        >
          {state.success ? (
            <CheckCircle className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <p>{state.message}</p>
        </div>
      )}
    </form>
  );
}
