// /src/app/subscribe/page.tsx
"use client";

import React, { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { updateSubscriptionAction } from "@/lib/actions/subscriptionActions";
import { toast } from "sonner";

type Plan = {
  plan_id: string;
  name: string;
  price_monthly: number;
  description: string;
};

type Subscription = {
  plan_id: string;
  status: string;
  trial_ends_at: string | null;
  current_period_end: string | null;
};

export default function SubscribePage() {
  const preschoolId = "446298b5-0fa9-4cf6-b959-610a31487622"; // ✅ You can dynamically inject this if needed
  const [plans, setPlans] = useState<Plan[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<Subscription | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch("/api/subscription");
      const json = await res.json();
      setPlans(json.plans);
      setCurrentSubscription(json.subscription);
      setSelectedPlan(json.subscription?.plan_id || "");
    };
    fetchData();
  }, []);

  const handleSubmit = () => {
    startTransition(() => {
      updateSubscriptionAction(preschoolId, selectedPlan)
        .then((res) => {
          if (res.success) {
            toast.success("Subscription updated!");
            location.reload();
          } else {
            toast.error(res.message || "Update failed");
          }
        })
        .catch(() => toast.error("Unexpected error"));
    });
  };

  return (
    <Card className="max-w-xl mx-auto mt-10">
      <CardHeader>
        <CardTitle>Manage Subscription</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {currentSubscription && (
          <div className="text-sm text-muted-foreground">
            Current Plan: <strong>{plans.find(p => p.plan_id === currentSubscription.plan_id)?.name}</strong> <br />
            Status: <strong>{currentSubscription.status}</strong> <br />
            {currentSubscription.trial_ends_at && (
              <>Trial Ends: {new Date(currentSubscription.trial_ends_at).toLocaleDateString()} <br /></>
            )}
            {currentSubscription.current_period_end && (
              <>Valid Till: {new Date(currentSubscription.current_period_end).toLocaleDateString()}</>
            )}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">Choose Plan</label>
          <Select value={selectedPlan} onValueChange={setSelectedPlan} disabled={isPending}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a Plan" />
            </SelectTrigger>
            <SelectContent>
              {plans.map(plan => (
                <SelectItem key={plan.plan_id} value={plan.plan_id}>
                  {plan.name} - ₹{plan.price_monthly}/mo
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button onClick={handleSubmit} disabled={isPending || !selectedPlan}>
          {isPending ? "Updating..." : "Update Subscription"}
        </Button>
      </CardContent>
    </Card>
  );
}
