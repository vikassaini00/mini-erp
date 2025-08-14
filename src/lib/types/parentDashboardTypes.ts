// src/lib/types.ts
import {
  Home, HeartPulse, Receipt, Utensils, MessageCircle, BookUser, Clock, Circle, ShieldCheck, Bell
} from "lucide-react";

// 1. This is now the SINGLE SOURCE OF TRUTH for your icons.
export const parentIconMap = {
  Home,
  HeartPulse,
  Receipt,
  Utensils,
  MessageCircle,
  BookUser, // It is correctly defined here
  Clock,
  Circle,
  ShieldCheck,
  Bell
} as const;

// 2. This is the SINGLE SOURCE OF TRUTH for the IconName type.
export type IconName = keyof typeof parentIconMap;
/**
 * This file contains all the shared TypeScript types and interfaces 
 * for the entire Parent Portal. By centralizing them here, we can ensure 
 * consistency between server actions, server pages, and client components.
 */

// =======================================================================
//   TYPES FOR THE MAIN PARENT LAYOUT
// =======================================================================

/**
 * @description Basic information about a child needed for display in the layout sidebar.
 */
export interface ChildInfoForLayout {
  student_id: string;
  first_name: string;
  last_name: string;
  profile_image_url?: string | null | undefined; 
}

/**
 * @description The core data required to render the main ParentLayout shell.
 * It identifies the parent and lists their children.
 */
export interface ParentLayoutData {
  parentId: string;
  parentFirstName: string;
  parentLastName: string;
  parentProfileImageUrl?: string | null;
  preschoolId: string;
  preschoolName: string;
  childrenInfo: ChildInfoForLayout[];
  logo_url?: string | null;
}


// =======================================================================
//   TYPES FOR THE PARENT DASHBOARD PAGE
// =======================================================================

/**
 * @description A summary of a student's attendance for the current day.
 */
export interface AttendanceSummary {
  status: 'Present' | 'Absent' | 'Holiday' | 'Not Marked';
  check_in_time?: string | null;
  check_out_time?: string | null;
}

/**
 * @description A summary of the student's most immediate fee obligations.
 */
export interface FeeSummary {
  next_due_amount: number;
  next_due_date: string;
  overdue_balance: number;
}

/**
 * @description A high-level summary of a student's health information.
 */
export interface HealthSummary {
  allergies: string[];
  recent_vaccination_name: string | null;
}

/**
 * @description A single upcoming school event for the dashboard widget.
 */
export interface UpcomingEventInfo {
  title: string;
  event_date: string;
}

/**
 * @description The comprehensive data structure for a single child's dashboard card.
 * This includes their full profile and summaries for various modules.
 */
export interface ChildDashboardInfo {
  // Core Profile
  student_id: string;
  first_name: string;
  last_name: string;
  profile_image_url: string | null;
  date_of_birth: string | null;
  gender: string | null;
  blood_group: string | null;
  
  // Class & Teacher Info
  className: string | null;
  classTeacherName: string | null;

  // Dashboard Widget Summaries
  attendance_today: AttendanceSummary;
  fee_summary: FeeSummary | null;
  health_summary: HealthSummary | null;
}

/**
 * @description The complete data payload for the entire Parent Dashboard page.
 */
export interface ParentDashboardData {
  children: ChildDashboardInfo[];
  upcoming_events: UpcomingEventInfo[];
}


// =======================================================================
//   TYPES FOR DEDICATED DETAIL PAGES (e.g., Health Page)
// =======================================================================

/**
 * @description A single vaccination record for the detailed health page.
 */
export interface VaccinationRecord {
  vaccination_id: string;
  vaccine_name: string;
  vaccination_date: string | null;
  status: string;
  dose_number: number | null;
}

export type ComprehensiveHealthData = ChildHealthData[];
export interface ChildHealthData {
  student_id: string;
  first_name: string;
  last_name: string;
  profile_image_url: string | null;
  allergies: string[];
  dietary_restrictions: string[];
  
  // FIX: Add the missing property here.
  // It should match the type from your database (likely string or text, which can be null).
  medical_conditions: string | null;
  medications: MedicationRecord[];
  vaccinations: VaccinationRecord[];
}
export interface PreschoolInfo {
  id: string;
  name: string;
  logo_url?: string | null;  // add if your preschool has a logo_url
}

export interface UserInfo {
  id: string;
  roleSpecificId: string;
  firstName: string;
  lastName: string;
  email: string;
  profileImageUrl?: string | null;
}

export interface MedicationRecord {
  medication_id: string;
  name: string;
  dosage: string;
  frequency: string;
  start_date: string;
  end_date: string | null;
  status: 'active' | 'inactive' | 'completed';
}

export interface ParentNavItem {
  href: string;
  label: string;
  iconName: IconName;
  disabled?: boolean;
}

export interface ParentMobileNavProps {
  navItems: ParentNavItem[];
  onLinkClick?: () => void;
}

export interface ParentNavProps {
  preschoolIdentifier: string;
  preschoolName: string;
  preschoolLogoUrl?: string | null;
  parentDisplayName: string;
  childrenInfo: ChildInfoForLayout[];
  navItems: ParentNavItem[];
}

export interface ParentMobileHeaderProps {
  preschoolIdentifier: string;
  preschoolName: string;
  preschoolLogoUrl?: string | null;
  navItems: ParentNavItem[];
}


// You can continue to add more types for Fees, Nutrition, etc. pages here.