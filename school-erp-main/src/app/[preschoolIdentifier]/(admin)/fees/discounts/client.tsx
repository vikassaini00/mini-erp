"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { Table, TableBody, TableCell, TableHeader, TableRow, TableHead } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MoreHorizontal, PlusCircle, CheckCircle, Ban, Eye, ThumbsUp, ThumbsDown, Users, Percent, FileText, UserCheck } from "lucide-react";
import { toast } from "sonner";
// You will need to create these new server actions
import { approveWaiver, rejectWaiver } from "@/lib/actions/fees/waivers/update-status"; 
import { toggleDiscountStatus } from "@/lib/actions/fees/discounts/toggle-status";
import { ApplyDiscountFormModal } from "./ApplyDiscountFormModal";

// --- Enriched Type Definitions for the Dashboard ---
export type FormattedDiscount = {
  discount_id: string;
  student_name: string;
  formatted_value: string; // e.g., "10%" or "₹500"
  reason: string;
  is_active: boolean;
};

export type PendingWaiver = {
  request_id: string;
  student_name: string;
  due_amount: number;
  reason: string;
  requested_by: string;
};

export interface DiscountsDashboardData {
  preschoolId: string;
  stats: {
    activeDiscountsCount: number;
    studentsWithDiscounts: number;
    totalDiscountedThisMonth: number;
    pendingWaiversCount: number;
    totalWaivedThisMonth: number;
  };
  pendingWaivers: PendingWaiver[];
  formattedDiscounts: FormattedDiscount[];
  // You would also fetch waiver history for the other tab
}

// Main Client Component
export default function ManageDiscountsClientPage({ data }: { data: DiscountsDashboardData }) {
  const { preschoolId, stats, pendingWaivers, formattedDiscounts } = data;
  
  // State for the modal and server action transitions
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  
  // Optimistic UI state
  const [optimisticDiscounts, setOptimisticDiscounts] = useState(formattedDiscounts);
  const [optimisticWaivers, setOptimisticWaivers] = useState(pendingWaivers);

  const handleToggleStatus = (discountId: string, currentStatus: boolean) => {
    // Optimistically update the UI
    setOptimisticDiscounts(prev => prev.map(d => 
        d.discount_id === discountId ? { ...d, is_active: !currentStatus } : d
    ));

    startTransition(async () => {
      const result = await toggleDiscountStatus(preschoolId, discountId, !currentStatus);
      if (result.success) {
        toast.success("Discount status updated successfully.");
        // On success, the revalidated data from the server will confirm the change.
      } else {
        toast.error(result.error || "Failed to update status.");
        // On failure, revert the optimistic update
        setOptimisticDiscounts(formattedDiscounts);
      }
    });
  };
  
  const handleWaiverAction = (requestId: string, action: 'approve' | 'reject') => {
    // Optimistically remove the waiver from the pending list
    const originalWaivers = optimisticWaivers;
    setOptimisticWaivers(prev => prev.filter(w => w.request_id !== requestId));

    startTransition(async () => {
        const actionPromise = action === 'approve' 
            ? approveWaiver(preschoolId, requestId)
            : rejectWaiver(preschoolId, requestId);
            
        const result = await actionPromise;

        if (result.success) {
            toast.success(`Waiver request ${action}d.`);
        } else {
            toast.error(result.error || `Failed to ${action} waiver.`);
            // Revert on failure
            setOptimisticWaivers(originalWaivers);
        }
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
            <h1 className="text-2xl font-semibold md:text-3xl">Discounts & Waivers</h1>
            <p className="text-muted-foreground">Manage all fee concessions and write-offs.</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" /> Apply New Discount
        </Button>
      </div>
      
      {/* Row 1: KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Active Discount Plans" value={stats.activeDiscountsCount.toString()} description={`on ${stats.studentsWithDiscounts} students`} icon={<Percent />} />
        <StatCard title="Est. Discount Value (Month)" value={`₹${stats.totalDiscountedThisMonth.toLocaleString()}`} description="from all active plans" icon={<Users />} />
        <ActionableStatCard title="Pending Waivers" value={stats.pendingWaiversCount.toString()} description="Awaiting Approval" actionLabel="Review Below" actionHref="#action-center" icon={<UserCheck />} />
        <StatCard title="Total Waived (Month)" value={`₹${stats.totalWaivedThisMonth.toLocaleString()}`} description="from approved requests" icon={<FileText />} />
      </div>

      {/* Row 2: Action Center */}
      {optimisticWaivers.length > 0 && (
          <Card id="action-center" className="border-primary/20">
              <CardHeader>
                  <CardTitle className="flex items-center gap-2">Action Center: Pending Waiver Requests <Badge variant="destructive">{optimisticWaivers.length}</Badge></CardTitle>
                  <CardDescription>Review these one-time waiver requests submitted by staff.</CardDescription>
              </CardHeader>
              <CardContent>
                  <Table>
                      <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Amount</TableHead><TableHead>Reason</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                      <TableBody>
                          {optimisticWaivers.map(waiver => (
                              <TableRow key={waiver.request_id}>
                                  <TableCell className="font-medium">{waiver.student_name}</TableCell>
                                  <TableCell>₹{waiver.due_amount.toLocaleString()}</TableCell>
                                  <TableCell className="text-muted-foreground max-w-xs truncate">{waiver.reason}</TableCell>
                                  <TableCell className="text-right space-x-1">
                                      <Button variant="ghost" size="icon" disabled={isPending} onClick={() => alert("View details for " + waiver.student_name)}><Eye className="h-4 w-4" /></Button>
                                      <Button variant="outline" size="icon" className="text-red-500 hover:bg-red-50" disabled={isPending} onClick={() => handleWaiverAction(waiver.request_id, 'reject')}><ThumbsDown className="h-4 w-4" /></Button>
                                      <Button variant="outline" size="icon" className="text-green-500 hover:bg-green-50" disabled={isPending} onClick={() => handleWaiverAction(waiver.request_id, 'approve')}><ThumbsUp className="h-4 w-4" /></Button>
                                  </TableCell>
                              </TableRow>
                          ))}
                      </TableBody>
                  </Table>
              </CardContent>
          </Card>
      )}

      {/* Row 3: Management Tables */}
      <Tabs defaultValue="discounts">
          <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
              <TabsTrigger value="discounts">Discount Plans</TabsTrigger>
              <TabsTrigger value="waivers">Waiver History</TabsTrigger>
          </TabsList>
          <TabsContent value="discounts">
              <Card>
                  <CardHeader><CardTitle>Discount Plans</CardTitle><CardDescription>These are ongoing discounts applied to future fees.</CardDescription></CardHeader>
                  <CardContent>
                    <Table>
                        <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Discount</TableHead><TableHead>Reason</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                        <TableBody>
                        {optimisticDiscounts.map((discount) => (
                            <TableRow key={discount.discount_id}>
                                <TableCell className="font-medium">{discount.student_name}</TableCell>
                                <TableCell>{discount.formatted_value}</TableCell>
                                <TableCell className="text-muted-foreground">{discount.reason}</TableCell>
                                <TableCell><Badge variant={discount.is_active ? "default" : "outline"}>{discount.is_active ? "Active" : "Inactive"}</Badge></TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" disabled={isPending}><MoreHorizontal /></Button></DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuItem disabled={isPending} onClick={() => handleToggleStatus(discount.discount_id, discount.is_active)}>
                                                {discount.is_active ? <><Ban className="mr-2 h-4 w-4" /> Deactivate</> : <><CheckCircle className="mr-2 h-4 w-4" /> Reactivate</>}
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                        </TableBody>
                    </Table>
                  </CardContent>
              </Card>
          </TabsContent>
          <TabsContent value="waivers">
              <Card>
                  <CardContent className="pt-6 text-center text-muted-foreground">The history of all approved and rejected waivers will appear here.</CardContent>
              </Card>
          </TabsContent>
      </Tabs>

      <ApplyDiscountFormModal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} preschoolId={preschoolId} />
    </div>
  );
}

// --- Helper Components ---
const StatCard = ({ title, value, description, icon }: { title: string, value: string, description: string, icon: React.ReactNode }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <div className="h-5 w-5 text-muted-foreground">{icon}</div>
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            <p className="text-xs text-muted-foreground">{description}</p>
        </CardContent>
    </Card>
);

const ActionableStatCard = ({ title, value, description, actionLabel, actionHref, icon }: { title: string, value: string, description: string, actionLabel: string, actionHref: string, icon: React.ReactNode }) => (
    <Card className="ring-1 ring-primary/40">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <div className="h-5 w-5 text-primary">{icon}</div>
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            <p className="text-xs text-muted-foreground">{description}</p>
            <Button asChild size="sm" className="mt-4 w-full"><Link href={actionHref}>{actionLabel}</Link></Button>
        </CardContent>
    </Card>
);