// src/app/(auth)/signup/page.tsx
import { Suspense } from "react";
import { getActiveSubscriptionPlans } from "@/lib/actions/subscriptionActions";
import { SignupForm } from "@/components/layout/signup-form";
import { createAccountAndSubscription } from "./actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = {
  title: "Create Your Account",
};

// ✅ Fetch plans and pass to form with action
async function PlanAndFormLoader() {
  const plans = await getActiveSubscriptionPlans();

  return (
    <SignupForm
      plans={plans}
      createAccountAction={createAccountAndSubscription}
    />
  );
}

export default function SignupPage() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen w-full bg-muted/40 p-4">
      <div className="w-full max-w-6xl">
        <Card>
          <CardHeader className="text-center px-6 pt-8">
            <CardTitle className="text-3xl font-bold tracking-tight">
              Start Your Journey with Early Explorer
            </CardTitle>
            <CardDescription className="text-md text-muted-foreground pt-1">
              Choose a plan to get started. All plans begin with a full-featured
              3-month free trial.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 md:p-8">
            <Suspense fallback={<div className="text-center p-12">Loading plans...</div>}>
              <PlanAndFormLoader />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
