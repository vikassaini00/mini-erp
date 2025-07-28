// src/lib/actions/nutrition/types.ts

// The state for the "Create Menu" form action
export interface CreateMenuFormState {
  success: boolean;
  message: string;
  errors?: {
    menuName?: string[];
  };
  menuId?: string;
}

// A simple type for dropdowns
export type MealTypeOption = { 
  meal_type_id: string; 
  name: string; 
};

// For the list of menus on the management page
export interface WeeklyMenuListSummary {
  menu_id: string;
  menu_name: string | null;
  week_start_date: string;
  week_end_date: string;
  status: 'draft' | 'published' | 'archived';
}

// For the detailed Edit page
export interface DetailedMenuItem {
  item_id: string;
  dish_name: string;
  description: string | null;
  meal_type: MealTypeOption;
}

export interface DetailedWeeklyMenu {
  menu_id: string;
  menu_name: string | null;
  week_start_date: string;
  daily_items: Record<number, DetailedMenuItem[]>; 
}

// For the main display page
export interface MenuItem {
  id: string;
  name: string;
  type: string;
}
export interface DailyMenu {
  date: string;
  items: MenuItem[];
}