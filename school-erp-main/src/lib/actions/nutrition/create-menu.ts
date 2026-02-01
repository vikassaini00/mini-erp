// src/lib/actions/nutrition/create-menu.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { CreateMenuFormState } from '@/lib/actions/nutrition/types';

const CreateMenuSchema = z.object({
  preschoolId: z.string().uuid("Invalid Preschool ID."),
  menuName: z.string().min(3, "Menu name must be at least 3 characters."),
  weekStartDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format."),
});

export async function createWeeklyMenuAction(
  prevState: CreateMenuFormState, 
  formData: FormData
): Promise<CreateMenuFormState> {
  const supabase = await createClient();

  const validatedFields = CreateMenuSchema.safeParse({
    preschoolId: formData.get('preschoolId'),
    menuName: formData.get('menuName'),
    weekStartDate: formData.get('weekStartDate'),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: "Validation failed.",
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { preschoolId, menuName, weekStartDate } = validatedFields.data;
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, message: "Authentication Error." };
  }

  try {
    const weekEndDate = new Date(weekStartDate);
    weekEndDate.setDate(weekEndDate.getDate() + 6);
    const weekEndDateStr = weekEndDate.toISOString().split('T')[0];

    const { data: newMenu, error } = await supabase
      .from('weekly_menu')
      .insert({
        preschool_id: preschoolId,
        menu_name: menuName,
        week_start_date: weekStartDate,
        week_end_date: weekEndDateStr,
        status: 'Draft',
        created_by: user.id,
      })
      .select('menu_id')
      .single();

    if (error) {
      console.error("Error creating menu:", error);
      return { success: false, message: "Database error: Could not create the menu." };
    }
    
    revalidatePath(`/${preschoolId}/nutrition-menu/manage`);
    
    return { success: true, message: "Menu created successfully!", menuId: newMenu.menu_id };

  } catch (err: unknown) {
    const error = err as Error;
    return { success: false, message: error.message || "An unexpected server error occurred." };
  }
}
