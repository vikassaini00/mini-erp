// src/lib/actions/nutritionActions.ts

"use server";

import { createClient as createActionClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { format, addDays } from "date-fns";
// Import all the necessary types from our new central file
import type {
  DetailedWeeklyMenu,
  DetailedMenuItem,
  WeeklyMenuData,
  WeeklyMenuListSummary,
  CreateMenuFormState,
  MealTypeOption,
  MenuItemFromDB,
  DailyMenu
} from "@/lib/types/nutritionTypes";

// --- Utility Functions ---

function isValidUUID(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
}

// --- Zod Schema ---

const CreateMenuSchema = z.object({
  preschoolId: z.string().uuid("Invalid Preschool ID."),
  menuName: z.string().min(3, "Menu name must be at least 3 characters long."),
  weekStartDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "A valid start date is required.",
  }),
});


// --- Server Actions ---

export async function getMenuForEditAction(menuId: string): Promise<DetailedWeeklyMenu | null> {
  if (!isValidUUID(menuId)) return null;
  const supabase = await createActionClient();

  const { data: menu, error: menuError } = await supabase
    .from('weekly_menu')
    .select('menu_id, menu_name, week_start_date')
    .eq('menu_id', menuId)
    .single();

  if (menuError || !menu) {
    console.error(`Error fetching menu for edit with ID ${menuId}:`, menuError);
    return null;
  }

  const { data: items, error: itemsError } = await supabase
    .from('menu_item')
    .select(`item_id, dish_name, description, day_of_week, meal_type:meal_type_id!inner(meal_type_id, name)`)
    .eq('menu_id', menuId);

  if (itemsError) {
    console.error(`Error fetching items for menu ID ${menuId}:`, itemsError);
    return { ...menu, daily_items: {} };
  }

  const daily_items: Record<number, DetailedMenuItem[]> = {};
  for (const item of items) {
    const detailedItem = item as unknown as DetailedMenuItem;
    if (!daily_items[detailedItem.day_of_week]) {
      daily_items[detailedItem.day_of_week] = [];
    }
    daily_items[detailedItem.day_of_week].push(detailedItem);
  }

  return { ...menu, daily_items };
}

export async function getMealTypesAction(preschoolId: string): Promise<MealTypeOption[]> {
  if (!isValidUUID(preschoolId)) return [];
  const supabase = await createActionClient();

  const { data, error } = await supabase
    .from('meal_type')
    .select('meal_type_id, name')
    .eq('preschool_id', preschoolId)
    .eq('is_active', true)
    .order('name');
        
  if (error) {
    console.error("Error fetching meal types:", error);
    return [];
  }
  return data || [];
}

export async function createWeeklyMenuAction(
  prevState: CreateMenuFormState,
  formData: FormData
): Promise<CreateMenuFormState> {
  const supabase = await createActionClient();
  const validatedFields = CreateMenuSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      success: false,
      message: "Invalid form data. Please correct the errors.",
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  const { preschoolId, menuName, weekStartDate } = validatedFields.data;

  const weekEndDate = format(addDays(new Date(weekStartDate), 6), 'yyyy-MM-dd');
  const { data: { user } } = await supabase.auth.getUser();

  const { data: newMenu, error } = await supabase
    .from("weekly_menu")
    .insert({
      preschool_id: preschoolId,
      menu_name: menuName,
      week_start_date: weekStartDate,
      week_end_date: weekEndDate,
      status: 'draft',
      created_by: user?.id,
    })
    .select('menu_id')
    .single();

  if (error) {
    console.error("Error creating weekly menu:", error);
    return { success: false, message: "Database Error: Failed to create menu." };
  }
  
  // On success, we don't redirect from the action anymore.
  // We return a success state so the client can handle the redirect.
  revalidatePath(`/${preschoolId}/nutrition-menu/manage`);
  return {
    success: true,
    message: "Menu created successfully!",
    menuId: newMenu.menu_id,
  };
}

export async function fetchAllWeeklyMenusAction(preschoolId: string): Promise<WeeklyMenuListSummary[]> {
  if (!isValidUUID(preschoolId)) return [];
  const supabase = await createActionClient();

  const { data, error } = await supabase
    .from('weekly_menu')
    .select('menu_id, menu_name, week_start_date, week_end_date, status')
    .eq('preschool_id', preschoolId)
    .order('week_start_date', { ascending: false });

  if (error) {
    console.error("Error fetching all weekly menus:", error.message);
    return [];
  }
  return data;
}

export async function getWeeklyMenuAction(params: { preschoolId: string; forDateStr: string }): Promise<WeeklyMenuData | null> {
  const { preschoolId, forDateStr } = params;

  if (!isValidUUID(preschoolId)) return null;
  const supabase = await createActionClient();
  
  try {
    const { data: menu, error: menuError } = await supabase
      .from('weekly_menu')
      .select('menu_id, week_start_date')
      .eq('preschool_id', preschoolId)
      .eq('status', 'published')
      .lte('week_start_date', forDateStr)
      .gte('week_end_date', forDateStr)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (menuError || !menu) return null;
    
    const { data: menuItems, error: itemsError } = await supabase
      .from('menu_item')
      .select('item_id, dish_name, day_of_week, meal_type: meal_type_id (name)')
      .eq('menu_id', menu.menu_id);

    if (itemsError) throw itemsError;

    const weekStart = new Date(menu.week_start_date + 'T00:00:00');
    
    const dailyMenus: DailyMenu[] = [];
    for (let i = 0; i < 7; i++) {
      const dayNumber = i + 1;
      const date = format(addDays(weekStart, i), 'yyyy-MM-dd');

      const itemsForDay = (menuItems as MenuItemFromDB[] ?? [])
        .filter((item) => item.day_of_week === dayNumber)
        .map((item) => ({
          id: item.item_id,
          name: item.dish_name,
          type: Array.isArray(item.meal_type) ? (item.meal_type[0]?.name ?? 'General') : 'General',
        }));

      dailyMenus.push({ date, items: itemsForDay });
    }

    return {
      weekStartDate: format(weekStart, 'yyyy-MM-dd'),
      dailyMenus,
    };
  } catch (error) {
    console.error("Unexpected error in getWeeklyMenuAction:", error);
    return null;
  }
}