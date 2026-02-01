// src/lib/types/nutritionTypes.ts

// --- Data Structures from Database/API ---

export interface DetailedMenuItem {
  item_id: string;
  dish_name: string;
  description: string | null;
  day_of_week: number;
  meal_type: {
    meal_type_id: string;
    name: string;
  };
}

export interface DetailedWeeklyMenu {
  menu_id: string;
  menu_name: string | null;
  week_start_date: string;
  daily_items: Record<number, DetailedMenuItem[]>;
}

export interface MenuItem {
  id: string;
  name: string;
  type: string;
}

export interface DailyMenu {
  date: string;
  items: MenuItem[];
}

export interface WeeklyMenuData {
  weekStartDate: string;
  dailyMenus: DailyMenu[];
}

export interface WeeklyMenuListSummary {
  menu_id: string;
  menu_name: string | null;
  week_start_date: string;
  week_end_date: string;
  status: 'draft' | 'published' | 'archived';
}

export interface MealTypeOption {
  meal_type_id: string; 
  name: string;
}


// --- Form State Types ---

export type CreateMenuFormState = {
  success: boolean;
  message: string;
  menuId?: string; // For redirects
  errors?: {
    menuName?: string[];
    weekStartDate?: string[];
    preschoolId?: string[]; // From Zod schema
  };
};


// --- Utility Types for Internal Use ---

// Type for the raw data from the menu_item query in actions
export type MenuItemFromDB = {
    item_id: string;
    dish_name: string;
    day_of_week: number;
    // Supabase can return this as an array of objects
    meal_type: { name: string }[] | null;
};