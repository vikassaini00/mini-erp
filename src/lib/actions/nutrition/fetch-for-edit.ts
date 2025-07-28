// src/lib/actions/nutrition/fetch-for-edit.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { isValidUUID } from "./utils";
// Assuming types are in a shared file. You might need to adjust this path.
import type { DetailedWeeklyMenu, DetailedMenuItem } from '@/lib/types/nutritionTypes';

// Define the shape of the raw data from Supabase for type safety
type MenuItemFromSupabase = {
  item_id: string;
  dish_name: string;
  description: string | null;
  day_of_week: number; // Assuming day_of_week is a number (e.g., 0 for Sunday)
  meal_type: { // This is an array from the query
    meal_type_id: string;
    name: string;
  }[];
};

export async function getMenuForEditAction(menuId: string): Promise<DetailedWeeklyMenu | null> {
  if (!isValidUUID(menuId)) {
    return null;
  }
  const supabase = await createClient();

  const { data: menu, error: menuError } = await supabase
    .from('weekly_menu')
    .select('menu_id, menu_name, week_start_date')
    .eq('menu_id', menuId)
    .single();

  if (menuError || !menu) {
    console.error("Error fetching menu details:", menuError?.message);
    return null;
  }

  // Use .returns<T>() to get type safety on your query result
  const { data: items, error: itemsError } = await supabase
    .from('menu_item')
    .select(`
      item_id,
      dish_name,
      description,
      day_of_week,
      meal_type:meal_type_id!inner(meal_type_id, name)
    `)
    .eq('menu_id', menuId)
    .returns<MenuItemFromSupabase[]>();


  if (itemsError) {
    console.error("Error fetching menu items:", itemsError.message);
    // Return the basic menu data even if items fail to load
    return { ...menu, daily_items: {} };
  }

  // Initialize the daily_items object
  const daily_items: Record<number, DetailedMenuItem[]> = {};
  
  // Loop through the raw items from the database
  for (const item of (items || [])) {
    if (item.day_of_week === null || item.day_of_week === undefined) {
      continue; // Skip items without a valid day
    }

    if (!daily_items[item.day_of_week]) {
      daily_items[item.day_of_week] = [];
    }

    // FIX: Create a new object with the correct shape before pushing.
    // This resolves the "Conversion of type" error.
    const formattedItem: DetailedMenuItem = {
      item_id: item.item_id,
      dish_name: item.dish_name,
      description: item.description,
      day_of_week: item.day_of_week,
      // Extract the single meal_type object from the array.
      // The `|| null` ensures it matches types that expect null instead of undefined.
      meal_type: item.meal_type?.[0] || null,
    };

    // Push the new, correctly formatted object. No 'as' cast is needed.
    daily_items[item.day_of_week].push(formattedItem);
  }

  return {
    menu_id: menu.menu_id,
    menu_name: menu.menu_name,
    week_start_date: menu.week_start_date,
    daily_items: daily_items
  };
}