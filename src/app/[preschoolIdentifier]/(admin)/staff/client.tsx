"use client";

import React, {
  useState,
  useMemo,
  useCallback,
  useEffect,
  startTransition,
} from "react";
import Link from "next/link";
import {
  usePathname,
  useRouter,  
  useSearchParams,
} from "next/navigation";
import { useActionState } from "react";
import { Button,  } from "@/components/ui/button";
import { ClipboardPen } from "lucide-react";
import { UserCog } from "lucide-react";
import { toast } from "sonner";
import { debounce } from "@/lib/utils";
import { toggleStaffStatusAction } from "@/lib/actions/staffActions";
import { StaffFilters } from "./StaffFilters";
import { StaffTable } from "./StaffTable";
import { StaffListItem } from "@/lib/types/staffTypes"

// --- Type Definitions ---


export interface RoleFilterItem {
  value: string;
  label: string;
}

interface ManageStaffClientProps {
  preschoolId: string;
  initialStaff: StaffListItem[];
  availableRoles: RoleFilterItem[];
  totalCount: number;
  currentFilters: {
    query?: string;
    role?: string;
    status?: "active" | "inactive" | "all";
  };
}

// Used to track status toggle result
type ToggleStatusState = {
  error: string | null;
};

// --- Main Component ---

export default function ManageStaffClientPage({
  preschoolId,
  initialStaff,
  availableRoles,
  totalCount,
  currentFilters,
}: ManageStaffClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const getSafeSearchParams = () => searchParams ?? new URLSearchParams();
  const [staffList, setStaffList] = useState<StaffListItem[]>(initialStaff);
  const [searchTerm, setSearchTerm] = useState(currentFilters.query || "");
  const [selectedRole, setSelectedRole] = useState(
    currentFilters.role || "all"
  );
  const [selectedStatus, setSelectedStatus] = useState<
    "active" | "inactive" | "all"
  >(currentFilters.status || "all");

  const [, dispatchToggleStatus, isActionPending] =
  useActionState<ToggleStatusState, StaffListItem>(
    async (_prevState, staffToToggle) => {
      const result = await toggleStaffStatusAction(
        preschoolId,
        staffToToggle.staff_id,
        !staffToToggle.is_active
      );

      if (!result.success) {
        toast.error(`Failed to update status: ${result.error || "Unknown error"}`);
        return { error: result.error ?? "Unknown error" };
      }

      toast.success(`Status updated for ${staffToToggle.first_name}.`);
      return { error: null };
    },
    { error: null }
  );


  useEffect(() => {
    setStaffList(initialStaff);
  }, [initialStaff]);

  const applyFilters = useCallback(() => {
    const params = new URLSearchParams(getSafeSearchParams().toString());
    if (searchTerm) params.set("query", searchTerm);
    else params.delete("query");

    if (selectedRole && selectedRole !== "all")
      params.set("role", selectedRole);
    else params.delete("role");

    if (selectedStatus && selectedStatus !== "all")
      params.set("status", selectedStatus);
    else params.delete("status");

    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`);
  }, [searchTerm, selectedRole, selectedStatus, router, pathname, searchParams]);

  const debouncedApplyFilters = useMemo(
    () => debounce(applyFilters, 500),
    [applyFilters]
  );

  useEffect(() => {
    debouncedApplyFilters();
  }, [searchTerm, selectedRole, selectedStatus, debouncedApplyFilters]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedRole("all");
    setSelectedStatus("all");
  };

  const handleToggleActive = (staffMember: StaffListItem) => {
    startTransition(() => {
      dispatchToggleStatus(staffMember);
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Staff Management</h1>
          <p className="text-muted-foreground">
            Manage all staff members at your preschool ({totalCount} total).
          </p>
        </div>
        <Link href={`/${preschoolId}/recruitment`}>
          <Button variant="outline" disabled={isActionPending}>
          <ClipboardPen className="mr-2 h-4 w-4" />
          Manage Recruitment
          </Button>
        </Link>
        <Link href={`/${preschoolId}/staff/new`}>
          <Button disabled={isActionPending}>
            <UserCog className="mr-2 h-4 w-4" />
            Add New Staff
          </Button>
        </Link>
      </div>

      <StaffFilters
        searchTerm={searchTerm}
        selectedRole={selectedRole}
        selectedStatus={selectedStatus}
        availableRoles={availableRoles}
        hasActiveFilters={
          !!searchTerm || selectedRole !== "all" || selectedStatus !== "all"
        }
        onSearchChange={(e) => setSearchTerm(e.target.value)}
        onRoleChange={setSelectedRole}
        onStatusChange={setSelectedStatus}
        onClearFilters={clearFilters}
      />

      <StaffTable
        staffList={staffList}
        preschoolId={preschoolId}
        actionState={{
          pending: isActionPending,
        }}
        onToggleActive={handleToggleActive}
      />

      {/* Pagination component would go here */}
    </div>
  );
}
