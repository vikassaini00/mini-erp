"use client";

import { useState, useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import type { SubscriptionPlan } from "@/lib/types/planTypes";

export interface ActionState {
  message: string;
  errors?: Record<string, string[] | undefined>; // ✅ matches Zod's fieldErrors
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
      Create My Account & Start Trial
    </Button>
  );
}

export function SignupForm({
  plans,
  createAccountAction,
}: {
  plans: SubscriptionPlan[];
  createAccountAction: CreateAccountAction;
}) {
  const [selectedPlanId, setSelectedPlanId] = useState<string | undefined>(
    plans.find((p) => p.name === "Free Trial")?.plan_id
  );

  const initialState: ActionState = { message: "", errors: {}, success: false };
  const [state, dispatch] = useActionState(createAccountAction, initialState);

  return (
    <form action={dispatch} className="grid lg:grid-cols-2 gap-8 items-start">
      {/* --- Column 1: Plan Selection --- */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-center">1. Choose Your Plan</h3>
        <RadioGroup
          name="planId"
          value={selectedPlanId}
          onValueChange={setSelectedPlanId}
          className="space-y-4"
        >
          {plans.map((plan) => (
            <Label
              key={plan.plan_id}
              htmlFor={plan.plan_id}
              className="flex flex-col md:flex-row items-start gap-4 border-2 rounded-lg p-4 cursor-pointer transition-colors has-[:checked]:border-primary has-[:checked]:shadow-lg"
            >
              <RadioGroupItem value={plan.plan_id} id={plan.plan_id} className="mt-1" />
              <div className="flex-grow">
                <p className="font-semibold text-lg">{plan.name}</p>
                <p className="text-sm text-muted-foreground">{plan.description}</p>
                <p className="text-2xl font-bold mt-2">
                  ₹{plan.price_monthly?.toFixed(2)}
                  <span className="text-sm font-normal text-muted-foreground"> / month</span>
                </p>
              </div>
            </Label>
          ))}
        </RadioGroup>
      </div>

      {/* --- Column 2: Account Details --- */}
      <div className="space-y-6 bg-muted/30 p-6 rounded-lg border">
        <h3 className="text-xl font-bold text-center">2. Enter Your Details</h3>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="schoolName">Preschool Name</Label>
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
            <Label htmlFor="email">Your Email Address</Label>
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
      </div>
    </form>
  );
}
