// src/lib/types/dailyLogTypes.ts

import type { ZodIssue } from "zod"; // Import ZodIssue if you want to type errors specifically

// Interface for a single daily log item (data fetched from DB or returned by actions)
export interface DailyLogItem {
  log_id: string;
  preschool_id: string;
  class_id?: string | null;
  student_id: string;
  student_name?: string; // Populated by join for display
  log_date: string; // YYYY-MM-DD
  log_time?: string | null; // HH:MM or HH:MM:SS
  activity_type: string;
  description: string;
  mood?: string | null;
  media_urls?: string[] | null;
  shared_with_parents: boolean;
  logged_by_staff_id: string;
  staff_name?: string; // Populated by join for display
  created_at: string;
  updated_at: string;
}

// Type for the form state returned by saveDailyLogAction
export type DailyLogFormState = {
  message?: string | null;
  errors?: ZodIssue[]; // For a list of all Zod issues
  fieldErrors?: { [key: string]: string[] | undefined }; // For field-specific errors
  success: boolean;
  log?: DailyLogItem | null; // The created or updated log item
};

// Type for student roster items used in dropdowns
export interface StudentRosterItemForDropdown {
  student_id: string;
  first_name: string;
  last_name: string;
  profile_image_url?: string | null; // Optional, can be undefined if not available
  // No need for profile_image_url here if just for a selector
}


// Predefined constants for form dropdowns
export const PREDEFINED_ACTIVITY_TYPES: string[] = [
    "Meal - Breakfast", "Meal - Lunch", "Meal - Snack", "Nap / Rest",
    "Play - Indoor", "Play - Outdoor", "Learning Activity", "Group Time",
    "Arts & Crafts", "Music & Movement", "Story Time",
    "Toilet Training / Diaper Change", "Milestone Achieved",
    "Observation - Social", "Observation - Emotional", "Observation - Cognitive", "Observation - Physical",
    "Incident / Boo-boo", "Mood Update", "General Note"
];

export const PREDEFINED_MOODS: string[] = [
    "Happy", "Playful", "Quiet", "Tired", "Cranky",
    "Upset", "Content", "Excited", "Focused", "Not Applicable"
];