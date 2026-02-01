// src/lib/types/promotionTypes.ts

/**
 * A generic type for populating select dropdowns.
 */
export interface SelectOption {
  id: string;
  name: string;
}

/**
 * The shape of a student object fetched for the promotion UI.
 */
export interface StudentForPromotion {
  student_id: string;
  first_name: string;
  last_name: string;
  // The name of the class they are currently in.
  current_class_name: string;
}

/**
* The shape of the data payload for a single student's promotion decision,
* which will be sent from the client to the server action.
*/
export interface StudentPromotionDecision {
  student_id: string;
  from_class_id: string; // The class ID they are being promoted FROM.
  action: "Promote" | "Repeat" | "Withdraw";
  to_class_id: string | null; // The class ID they are being promoted TO. Null if repeating or withdrawing.
}

/**
 * The complete data shape required by the client component,
 * fetched by the server component.
 */
export interface PromotionPageData {
  students: StudentForPromotion[];
  allClasses: SelectOption[];
  allAcademicYears: SelectOption[];
}