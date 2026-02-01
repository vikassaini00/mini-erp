"use client";

import {
  updatePreschoolDetails,
  manageSubscription,
} from "@/lib/actions/superadmin";
import { toast } from "sonner";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge, badgeVariants } from "@/components/ui/badge";
import type { VariantProps } from "class-variance-authority";
import {
  Building,
  Mail,
  Globe,
  ShieldCheck,
  DollarSign,
  CalendarDays,
  Save,
  Ban,
  PlayCircle,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { ArrowHookUpLeftRegular, SettingsRegular } from "@fluentui/react-icons";
import type {
  PreschoolDetails,
  SubscriptionPlanOption,
} from "@/lib/types/superAdminTypes";


interface ManagePreschoolClientPageProps {
  preschool: PreschoolDetails;
  availablePlans: SubscriptionPlanOption[];
}

export default function ManagePreschoolClientPage({
  preschool: initialPreschool,
  availablePlans,
}: ManagePreschoolClientPageProps) {
  const router = useRouter();
  const [preschool, setPreschool] = useState<PreschoolDetails>(
    initialPreschool
  );
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [name, setName] = useState(initialPreschool.name);
  const [status, setStatus] = useState(initialPreschool.status);
  const [subdomain, setSubdomain] = useState(
    initialPreschool.subdomain || ""
  );
  const [newPlanId, setNewPlanId] = useState<string>("");

  const handleSaveChanges = async () => {
    setIsLoading(true);
    const result = await updatePreschoolDetails(preschool.preschool_id, {
      name,
      status,
      subdomain,
    });
    if (result.success) {
      toast.success(result.message);
      setPreschool((prev) => ({
        ...prev,
        name,
        status,
        subdomain: subdomain || null,
      }));
      setIsEditing(false);
    } else {
      toast.error(result.message);
    }
    setIsLoading(false);
  };

  const handleSubscriptionAction = async (
    action: "extend_trial" | "cancel_sub" | "change_plan",
    payload?: { newPlanId?: string }
  ) => {
    setIsLoading(true);
    const result = await manageSubscription(preschool.preschool_id, action, {
      newPlanId: payload?.newPlanId,
      trialDaysToAdd: action === "extend_trial" ? 7 : undefined,
    });
    if (result.success) {
      toast.success(result.message);
      router.refresh();
    } else {
      toast.error(result.message);
    }
    setIsLoading(false);
  };

  const formatDate = (dateString?: string | null) =>
    dateString ? new Date(dateString).toLocaleDateString() : "N/A";

  const getStatusBadgeVariant = (
    status: PreschoolDetails["status"]
  ): VariantProps<typeof badgeVariants>["variant"] => {
    switch (status) {
      case "active":
        return "default";
      case "trial":
        return "secondary";
      case "pending_setup":
        return "default";
      case "suspended":
        return "destructive";
      case "inactive":
        return "outline";
      default:
        return "default";
    }
  };

  const getSubscriptionStatusColor = (
    status?: NonNullable<PreschoolDetails["subscription"]>["status"]
  ) => {
    switch (status) {
      case "active":
        return "text-green-600";
      case "trialing":
        return "text-blue-600";
      case "past_due":
        return "text-orange-600";
      case "canceled":
        return "text-red-600";
      case "unpaid":
      case "incomplete":
      case "trial_expired":
        return "text-muted-foreground";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl flex items-center gap-2">
            <Building className="h-7 w-7 text-primary" /> {preschool.name}
          </h1>
          <p className="text-muted-foreground">
            Manage details and subscription for this preschool.
          </p>
        </div>
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowHookUpLeftRegular className="mr-2 h-4 w-4" /> Back to List
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Preschool Information</CardTitle>
                <CardDescription>View and edit core details.</CardDescription>
              </div>
              {!isEditing && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                >
                  <SettingsRegular className="mr-2 h-4 w-4" /> Edit
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {isEditing ? (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="name">Preschool Name</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="status">Platform Status</Label>
                    <Select
                      value={status}
                      onValueChange={(val) =>
                        setStatus(val as PreschoolDetails["status"])
                      }
                      disabled={isLoading}
                    >
                      <SelectTrigger id="status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="trial">Trial</SelectItem>
                        <SelectItem value="pending_setup">
                          Pending Setup
                        </SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="subdomain">Subdomain (Slug)</Label>
                    <Input
                      id="subdomain"
                      placeholder="e.g., myschool"
                      value={subdomain}
                      onChange={(e) => setSubdomain(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                </>
              ) : (
                <>
                  <InfoItem
                    icon={<Mail className="h-4 w-4" />}
                    label="Owner Email"
                    value={preschool.owner_email}
                  />
                  <InfoItem icon={<ShieldCheck className="h-4 w-4" />} label="Platform Status">
                    <Badge variant={getStatusBadgeVariant(preschool.status)}>
                      {preschool.status.charAt(0).toUpperCase() +
                        preschool.status.slice(1).replace("_", " ")}
                    </Badge>
                  </InfoItem>
                  <InfoItem
                    icon={<Globe className="h-4 w-4" />}
                    label="Subdomain"
                    value={
                      preschool.subdomain
                        ? `${preschool.subdomain}.yourdomain.com`
                        : "Not set"
                    }
                  />
                  <InfoItem
                    icon={<CalendarDays className="h-4 w-4" />}
                    label="Joined Date"
                    value={formatDate(preschool.created_at)}
                  />
                </>
              )}
            </CardContent>
            {isEditing && (
              <CardFooter className="border-t pt-4 flex justify-end gap-2">
                <Button
                  variant="ghost"
                  onClick={() => setIsEditing(false)}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button onClick={handleSaveChanges} disabled={isLoading}>
                  {isLoading ? (
                    "Saving..."
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" /> Save Changes
                    </>
                  )}
                </Button>
              </CardFooter>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Subscription Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {preschool.subscription ? (
                <>
                  <InfoItem
                    icon={<ShieldCheck className="h-4 w-4" />}
                    label="Current Plan"
                    value={preschool.subscription.plan_name}
                  />
                  <InfoItem
                    icon={<DollarSign className="h-4 w-4" />}
                    label="Status"
                  >
                    <span
                      className={getSubscriptionStatusColor(
                        preschool.subscription.status
                      )}
                    >
                      {preschool.subscription.status}
                    </span>
                  </InfoItem>
                  {preschool.subscription.status === "trialing" &&
                    preschool.subscription.trial_ends_at && (
                      <InfoItem
                        icon={
                          <AlertTriangle className="h-4 w-4 text-orange-500" />
                        }
                        label="Trial Ends"
                        value={formatDate(
                          preschool.subscription.trial_ends_at
                        )}
                      />
                    )}
                  {preschool.subscription.status === "active" &&
                    preschool.subscription.current_period_end && (
                      <InfoItem
                        icon={
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        }
                        label="Renews On"
                        value={formatDate(
                          preschool.subscription.current_period_end
                        )}
                      />
                    )}
                </>
              ) : (
                <p className="text-muted-foreground">
                  No active subscription found.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => handleSubscriptionAction("extend_trial")}
                disabled={
                  isLoading ||
                  preschool.subscription?.status !== "trialing"
                }
              >
                <PlayCircle className="mr-2 h-4 w-4" /> Extend Trial
              </Button>

              <div className="space-y-2 rounded-md border p-3">
                <Label
                  htmlFor="change-plan-select"
                  className="text-sm font-medium"
                >
                  Change Plan
                </Label>
                <div className="flex gap-2">
                  <Select value={newPlanId} onValueChange={setNewPlanId}>
                    <SelectTrigger
                      id="change-plan-select"
                      disabled={
                        isLoading || !preschool.subscription
                      }
                    >
                      <SelectValue placeholder="Select plan..." />
                    </SelectTrigger>
                    <SelectContent>
                      {availablePlans
                        .filter(
                          (p) =>
                            p.plan_id !== preschool.subscription?.plan_id
                        )
                        .map((plan) => (
                          <SelectItem
                            key={plan.plan_id}
                            value={plan.plan_id}
                          >
                            {plan.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={() =>
                      handleSubscriptionAction("change_plan", {
                        newPlanId,
                      })
                    }
                    disabled={isLoading || !newPlanId}
                  >
                    Change
                  </Button>
                </div>
              </div>

              <Button
                variant="destructive"
                className="w-full justify-start"
                onClick={() => {
                  if (confirm("Are you sure?"))
                    handleSubscriptionAction("cancel_sub");
                }}
                disabled={
                  isLoading ||
                  !preschool.subscription ||
                  preschool.subscription?.status === "canceled"
                }
              >
                <Ban className="mr-2 h-4 w-4" /> Cancel Subscription
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

const InfoItem = ({
  label,
  value,
  icon,
  children,
}: {
  label: string;
  value?: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}) => (
  <div className="flex items-center justify-between text-sm">
    <dt className="text-muted-foreground flex items-center gap-2">
      {icon}
      {label}
    </dt>
    <dd className="text-foreground font-medium">
      {children || value || "N/A"}
    </dd>
  </div>
);
