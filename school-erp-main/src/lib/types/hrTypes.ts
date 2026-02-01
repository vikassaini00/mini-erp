// src/lib/types/hrTypes.ts

import type { Database } from './database.types';
import { z } from 'zod';

// Base types derived directly from your database schema. These are correct.
export type LeaveType = Database['public']['Tables']['leave_types']['Row'];
export type LeaveApplication = Database['public']['Tables']['leave_applications']['Row'];
import type React from 'react';

export interface CardStat {
  value: string | number;
  label: string;
}

export interface QuickLink {
  href: string;
  label: string;
}
export interface HrHubNavItem {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
  badgeText?: string;
}
export interface HrHubModuleData {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
  badgeText?: string;
  accentColor: string; // e.g., "border-t-blue-500"
  stats: CardStat[];
  quickLinks: QuickLink[];
}
/**
 * Extends the NavItem with visual properties needed for the SpotlightCard.
 * This is the complete data object passed from the server to the client.
 */
export interface HrHubModuleData extends HrHubNavItem {
  gradientClass: string;
  image: string;
}

/**
 * Defines the props for the main client orchestrator component for the HR Hub page.
 */
export interface HrDashboardClientProps {
  modules: HrHubModuleData[];
}

/**
 * Defines the props for the SpotlightCard component.
 */
export interface SpotlightCardProps {
  data: HrHubModuleData;
}

/**
 * Defines the props for the VerticalNav component.
 */
export interface VerticalNavProps {
  navItems: HrHubNavItem[];
  activeId: string;
  onHover: (id: string) => void;
}
/**
 * Represents a single leave request with JOINED data for display in the admin list.
 * This correctly handles cases where the related staff or leave_type might be null.
 */
export interface LeaveRequestWithDetails extends LeaveApplication {
  staff: {
    first_name: string;
    last_name: string;
  } | null;
  leave_type: {
    name: string;
  } | null;
}

/**
 * Represents a single staff attendance record for a specific day.
 */
type StaffAttendanceRecord = Pick<Database['public']['Tables']['staff_attendance']['Row'], 'status' | 'check_in_time' | 'check_out_time'> | null;

/**
 * Represents a staff member with their attendance for a given day.
 */
export interface StaffWithAttendance {
  staff_id: string;
  first_name: string;
  last_name: string;
  role: string;
  attendance: StaffAttendanceRecord;
}

/**
 * Represents the calculated leave balance for a specific leave type.
 * This is the return type for the `get_staff_leave_balances` RPC.
 */
export interface LeaveBalance {
  leave_type_name: string;
  total_allocated: number;
  days_taken: number;
  balance: number;
}

/**
 * This is the official, shared type for a leave application with the joined leave_type name.
 * It accurately reflects that the `leave_type` property can be `null` if the
 * corresponding record was deleted or the join failed.
 */
export interface ApplicationWithTypeName extends LeaveApplication {
  leave_type: {
    name: string;
  };
}

export interface MutableStaffRosterItem extends StaffWithAttendance {
  // Add the fields that the user can edit in the form.
  status: 'Present' | 'Absent' | 'Half-day';
  check_in_time: string | null;
  check_out_time: string | null;
}

export interface RawApplicationWithTypeName extends LeaveApplication {
  leave_type: {
    name: string;
  } | null;
}

export type DailyRosterItem = {
    staff_id: string;
    first_name: string;
    last_name: string;
    role: string;
    calculated_status: string; // The read-only status from the server
    check_in_time: string | null;
    check_out_time: string | null;
};

export const attendanceItemSchema = z.object({
  staff_id: z.string().uuid(),
  attendance_date: z.string(), // Expects "YYYY-MM-DD" format
  status: z.enum(["Present", "Absent", "Half Day", "Leave"]),
  check_in_time: z.string().nullable().optional(),
  check_out_time: z.string().nullable().optional(),
});
export const attendanceUpdateSchema = z.array(attendanceItemSchema);

export interface NavItem {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  badgeText?: string;
  href: string;
}

export interface VerticalNavProps {
  navItems: NavItem[];
  activeId: string;
  onHover: (id: string) => void;
}