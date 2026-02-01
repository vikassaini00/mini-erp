//src/lib/actions/nutrition/fetch-weekly-menu.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { isValidUUID } from "./utils";
import { format, addDays } from "date-fns";
import type { WeeklyMenuData, DailyMenu } from "@/lib/types/nutritionTypes";

// Define the shape Supabase should return
type RawMenuItem = {
  item_id: string;
  dish_name: string;
  day_of_week: number;
  meal_type: { name: string } | null;
};

export async function getWeeklyMenuAction(
  params: { preschoolId: string; forDateStr: string }
): Promise<WeeklyMenuData | null> {
  // De-structure the properties from the params object.
  const { preschoolId, forDateStr } = params;

  if (!isValidUUID(preschoolId)) return null;
  const supabase = await createClient();

  try {
    const { data: menu, error: menuError } = await supabase
      .from("weekly_menu")
      .select("menu_id, week_start_date")
      .eq("preschool_id", preschoolId)
      .eq("status", "published")
      // Use the 'forDateStr' from the params to find the correct menu week.
      .lte("week_start_date", forDateStr)
      .gte("week_end_date", forDateStr)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();


    if (menuError || !menu) {
      console.error("Failed to fetch latest weekly menu:", menuError);
      return null;
    }

    const { data: menuItemsRaw, error: itemsError } = await supabase
      .from("menu_item")
      .select(`
        item_id,
        dish_name,
        day_of_week,
        meal_type:meal_type_id (
          name
        )
      `)
      .eq("menu_id", menu.menu_id);

    if (itemsError || !menuItemsRaw) {
      console.error("Failed to fetch menu items:", itemsError);
      return null;
    }

    // Assert the correct type
    const menuItems = menuItemsRaw as unknown as RawMenuItem[];

    const weekStart = new Date(menu.week_start_date + "T00:00:00");
    const dailyMenus: DailyMenu[] = [];

    for (let i = 0; i < 7; i++) {
      const date = format(addDays(weekStart, i), "yyyy-MM-dd");
      const items = menuItems
        .filter((item) => item.day_of_week === i + 1)
        .map((item) => ({
          id: item.item_id,
          name: item.dish_name,
          type: item.meal_type?.name ?? "Uncategorized",
        }));

      dailyMenus.push({ date, items });
    }

    return {
      weekStartDate: format(weekStart, "yyyy-MM-dd"),
      dailyMenus,
    };
  } catch (err) {
    console.error("Unhandled error in getWeeklyMenuAction:", err);
    return null;
  }
}
