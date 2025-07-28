"use client";

import React, { useState } from "react";
import { format, addDays } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { addMenuItemAction } from "@/lib/actions/nutrition";
import { SubmitButton } from "@/components/ui/submit-button";
import type { DetailedWeeklyMenu } from "@/lib/types/nutritionTypes";
// Dedicated type for meal types to ensure reusability and clarity
type MealTypeOption = { meal_type_id: string; name: string };

interface EditMenuClientProps {
  initialMenuData: DetailedWeeklyMenu;
  mealTypes: MealTypeOption[];
}

interface AddItemFormProps {
  menuId: string;
  dayOfWeek: number;
  mealTypes: MealTypeOption[];
}

function AddItemForm({ menuId, dayOfWeek, mealTypes }: AddItemFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Using onSubmit to toggle the pending state if you want:
  // You may want to improve this to properly await action and then reset state
  const handleSubmit = () => setIsSubmitting(true);

  return (
    <form action={addMenuItemAction} className="mt-4 p-4 border-t space-y-3" onSubmit={handleSubmit}>
      <input type="hidden" name="menuId" value={menuId} />
      <input type="hidden" name="dayOfWeek" value={String(dayOfWeek)} />
      <h5 className="text-sm font-semibold">Add New Item</h5>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor={`dishName-${dayOfWeek}`}>Dish Name</Label>
          <Input id={`dishName-${dayOfWeek}`} name="dishName" required />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`mealType-${dayOfWeek}`}>Meal Type</Label>
          <Select name="mealTypeId" required>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {mealTypes.map(mt => (
                <SelectItem key={mt.meal_type_id} value={mt.meal_type_id}>
                  {mt.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor={`desc-${dayOfWeek}`}>Description (Optional)</Label>
        <Textarea id={`desc-${dayOfWeek}`} name="description" rows={2} />
      </div>
      <SubmitButton size="sm" pending={isSubmitting}>
        Add Item
      </SubmitButton>
    </form>
  );
}

export default function EditMenuClientPage({ initialMenuData, mealTypes }: EditMenuClientProps) {
  const weekStartDate = new Date(initialMenuData.week_start_date + "T00:00:00");
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStartDate, i));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{initialMenuData.menu_name || "Edit Menu"}</CardTitle>
          <CardDescription>
            Week of {format(weekStartDate, "MMMM d, yyyy")}. Add or edit items for each day.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {weekDays.map((day, index) => {
          const dayOfWeek = index + 1; // 1 for Monday, etc.
          const itemsForDay = initialMenuData.daily_items[dayOfWeek] || [];

          return (
            <Card key={day.toISOString()}>
              <CardHeader>
                <CardTitle className="text-base">{format(day, "EEEE")}</CardTitle>
                <CardDescription>{format(day, "MMMM d")}</CardDescription>
              </CardHeader>
              <CardContent>
                {itemsForDay.length > 0 ? (
                  <ul className="space-y-3">
                    {itemsForDay.map(item => (
                      <li key={item.item_id} className="text-sm p-2 rounded-md bg-muted/50">
                        <p className="font-semibold">{item.dish_name}</p>
                        <p className="text-xs text-muted-foreground">{item.meal_type?.name ?? "Uncategorized"}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-center text-muted-foreground py-4 italic">No items added yet.</p>
                )}

                <AddItemForm menuId={initialMenuData.menu_id} dayOfWeek={dayOfWeek} mealTypes={mealTypes} />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
