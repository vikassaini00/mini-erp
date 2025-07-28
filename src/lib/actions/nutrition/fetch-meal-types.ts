// src/lib/actions/nutrition/fetch-meal-types.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { isValidUUID } from "./utils";
import type { MealTypeOption } from './types';

export async function getMealTypesAction(preschoolId: string): Promise<MealTypeOption[]> {
    if (!isValidUUID(preschoolId)) return [];
    const supabase = await createClient();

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