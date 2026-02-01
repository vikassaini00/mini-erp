// src/app/(superadmin)/plans/client.tsx
"use client";

import React from "react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, PlusCircle, Edit3, CheckCircle, XCircle } from "lucide-react";

// Data type expected from the server
export interface SubscriptionPlanItem {
  plan_id: string;
  name: string;
  price_monthly?: number | null;
  price_yearly?: number | null;
  max_students?: number | null;
  max_staff?: number | null;
  is_active: boolean;
  // We might also want to show number of active subscriptions on this plan
  active_subscriptions_count?: number;
}

interface ManagePlansClientPageProps {
  plans: SubscriptionPlanItem[];
}

export default function ManagePlansClientPage({ plans }: ManagePlansClientPageProps) {

  const formatPrice = (price?: number | null) => {
    if (price === null || typeof price === 'undefined') return "N/A";
    return `$${price.toFixed(2)}`;
  };

  const handleDeactivate = async (planId: string, planName: string) => {
    if (confirm(`Are you sure you want to DEACTIVATE the plan "${planName}"? New preschools will not be able to subscribe to it.`)) {
      // TODO: Server Action to deactivate plan
      console.log("Deactivating plan:", planId);
      // Optimistically update UI or refetch
      alert(`Plan "${planName}" deactivated (simulated).`);
    }
  };

  const handleActivate = async (planId: string, planName: string) => {
     // TODO: Server Action to activate plan
     console.log("Activating plan:", planId);
     alert(`Plan "${planName}" activated (simulated).`);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Subscription Plans</h1>
          <p className="text-muted-foreground">
            Manage the subscription tiers offered on your platform.
          </p>
        </div>
        <Link href="/(superadmin)/plans/new">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" /> Create New Plan
          </Button>
        </Link>
      </div>

      {/* Plans Table */}
      <div className="border rounded-lg overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[200px]">Plan Name</TableHead>
              <TableHead>Monthly Price</TableHead>
              <TableHead>Yearly Price</TableHead>
              <TableHead>Max Students</TableHead>
              <TableHead>Max Staff</TableHead>
              <TableHead>Status</TableHead>
              {/* <TableHead>Active Subs</TableHead> */}
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {plans.length > 0 ? (
              plans.map((plan) => (
                <TableRow key={plan.plan_id}>
                  <TableCell className="font-medium">{plan.name}</TableCell>
                  <TableCell>{formatPrice(plan.price_monthly)}</TableCell>
                  <TableCell>{formatPrice(plan.price_yearly)}</TableCell>
                  <TableCell>{plan.max_students ?? "Unlimited"}</TableCell>
                  <TableCell>{plan.max_staff ?? "Unlimited"}</TableCell>
                  <TableCell>
                    <Badge variant={plan.is_active ? "default" : "outline"}
                      className={plan.is_active
                        ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700"
                        : "bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-700/30 dark:text-gray-400 dark:border-gray-600"
                      }
                    >
                      {plan.is_active ? <CheckCircle className="mr-1 h-3 w-3"/> : <XCircle className="mr-1 h-3 w-3"/>}
                      {plan.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  {/* <TableCell>{plan.active_subscriptions_count ?? 0}</TableCell> */}
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <Link href={`/(superadmin)/plans/${plan.plan_id}/edit`}>
                            <Edit3 className="mr-2 h-4 w-4" /> Edit Plan
                          </Link>
                        </DropdownMenuItem>
                        {/* <DropdownMenuItem>
                          <Eye className="mr-2 h-4 w-4" /> View Subscribers
                        </DropdownMenuItem> */}
                        <DropdownMenuSeparator />
                        {plan.is_active ? (
                            <DropdownMenuItem
                                className="text-yellow-600 dark:text-yellow-400 focus:bg-yellow-100 dark:focus:bg-yellow-800/50 focus:text-yellow-700 dark:focus:text-yellow-300"
                                onClick={() => handleDeactivate(plan.plan_id, plan.name)}
                            >
                                <XCircle className="mr-2 h-4 w-4" /> Deactivate Plan
                            </DropdownMenuItem>
                        ) : (
                            <DropdownMenuItem
                                className="text-green-600 dark:text-green-400 focus:bg-green-100 dark:focus:bg-green-800/50 focus:text-green-700 dark:focus:text-green-300"
                                onClick={() => handleActivate(plan.plan_id, plan.name)}
                            >
                                <CheckCircle className="mr-2 h-4 w-4" /> Activate Plan
                            </DropdownMenuItem>
                        )}
                        {/* Add Delete option if plan has no subscribers, or a "soft delete" */}
                        {/* <DropdownMenuItem className="text-red-600 ...">
                          <Trash2 className="mr-2 h-4 w-4" /> Delete Plan
                        </DropdownMenuItem> */}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  No subscription plans found. Create one to get started.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}