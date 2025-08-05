// CREATE NEW FILE AT: src/lib/types/visitorTypes.ts

import type { Database } from './database.types';

/** The raw data structure of a row in the `visitor_log` table. */
export type BaseVisitorLog = Database['public']['Tables']['visitor_log']['Row'];

/** The data structure for a visitor currently on-site, including joined data. */
export interface ActiveVisitor {
  id: string; // uuid
  full_name: string;
  phone_number: string;
  check_in_time: string; // ISO timestamp string
  person_to_meet: {
    first_name: string;
    last_name: string | null;
  } | null;
}


/** The data structure for the staff dropdown in the check-in form. */
export type StaffForSelect = {
  staff_id: string;
  full_name: string;
};

export interface VisitorHistoryEntry {
  id: string;
  full_name: string;
  phone_number: string;
  purpose_of_visit: string;
  check_in_time: string;
  check_out_time: string | null;
  status: 'CheckedIn' | 'CheckedOut';
  person_to_meet: string; // Simplified for display
}