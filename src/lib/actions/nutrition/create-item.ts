// src/lib/actions/nutrition/create-item.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const AddMenuItemSchema = z.object({
  menuId: z.string().uuid(),
  dayOfWeek: z.coerce.number().min(1).max(7),
  dishName: z.string().min(2, "Dish name is required."),
  description: z.string().optional(),
  mealTypeId: z.string().uuid(),
});

export async function addMenuItemAction(formData: FormData) {
  const supabase = await createClient();
  
  const validatedFields = AddMenuItemSchema.safeParse({
    menuId: formData.get('menuId'),
    dayOfWeek: formData.get('dayOfWeek'),
    dishName: formData.get('dishName'),
    description: formData.get('description'),
    mealTypeId: formData.get('mealTypeId'),
  });
  
  if (!validatedFields.success) {
    console.error("Add menu item validation failed:", validatedFields.error.flatten());
    // In a real app, you'd return state for the form hook here.
    return;
  }
  
  const { menuId, dayOfWeek, dishName, description, mealTypeId } = validatedFields.data;

  const { error } = await supabase.from('menu_item').insert({
    menu_id: menuId,
    day_of_week: dayOfWeek,
    dish_name: dishName,
    description: description,
    meal_type_id: mealTypeId,
  });

  if (error) {
    console.error("Error adding menu item:", error);
    // You could return an error state here.
    return;
  }
  
  // Revalidate the edit page to show the new item
  revalidatePath(`/.../nutrition-menu/manage/${menuId}/edit`); // Adjust path as needed
}