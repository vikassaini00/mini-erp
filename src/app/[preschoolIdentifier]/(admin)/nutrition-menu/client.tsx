// src/app/[preschoolId]/(admin)/nutrition-menu/client.tsx

"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
// ✅ FIX: Added the necessary icons for the getMealIcon function
import { PlusCircle, Loader2, Utensils, Apple, Carrot } from "lucide-react";
import { format, addDays, startOfWeek } from "date-fns";
import { getWeeklyMenuAction } from "@/lib/actions/nutrition";
import type { WeeklyMenuData} from "@/lib/types/nutritionTypes"  

type DailyMenu = WeeklyMenuData['dailyMenus'][0];
type MenuItem = DailyMenu['items'][0];


interface NutritionMenuClientProps {
  preschoolId: string;
  initialWeeklyMenu: WeeklyMenuData | null;
}

export default function NutritionMenuClientPage({
  preschoolId,
  initialWeeklyMenu,
}: NutritionMenuClientProps) {
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(
    initialWeeklyMenu ? new Date(initialWeeklyMenu.weekStartDate + 'T00:00:00') : startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const [weeklyMenu, setWeeklyMenu] = useState<WeeklyMenuData | null>(initialWeeklyMenu);
  
  const [isLoading, startTransition] = useTransition();

  const handleWeekChange = (offset: number) => {
    const newWeekStart = addDays(currentWeekStart, offset * 7);
    setCurrentWeekStart(newWeekStart);

    startTransition(async () => {
      const formattedStartDate = format(newWeekStart, "yyyy-MM-dd");
      const menu = await getWeeklyMenuAction({preschoolId:preschoolId, forDateStr: formattedStartDate });
      setWeeklyMenu(menu);
    });
  };

  // ✅ FIX: Implemented the function body to use the 'type' parameter.
  const getMealIcon = (type: string) => {
    const iconClass = "h-3.5 w-3.5 text-muted-foreground";
    // Use toLowerCase() to make the check case-insensitive
    switch (type.toLowerCase()) {
      case 'breakfast':
        return <Utensils className={iconClass} />;
      case 'lunch':
        return <Carrot className={iconClass} />;
      case 'snack':
        return <Apple className={iconClass} />;
      default:
        return <Utensils className={iconClass} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Nutrition & Menu Planning</h1>
          <p className="text-muted-foreground">Manage weekly meal plans for students.</p>
        </div>
        <Link href={`/${preschoolId}/nutrition-menu/manage`}>
          <Button variant="outline"><PlusCircle className="mr-2 h-4 w-4" /> Manage Menus</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
                <CardTitle>Weekly Menu</CardTitle>
                <CardDescription>
                    Week of {format(currentWeekStart, "MMMM d, yyyy")}
                </CardDescription>
            </div>
            <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => handleWeekChange(-1)} disabled={isLoading}>Previous Week</Button>
                <Button variant="outline" size="sm" onClick={() => handleWeekChange(1)} disabled={isLoading}>Next Week</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="min-h-[200px] flex items-center justify-center">
          {isLoading ? (
            <div className="text-center"><Loader2 className="h-8 w-8 animate-spin text-primary mx-auto"/><p className="mt-2 text-muted-foreground">Loading Menu...</p></div>
          ) : weeklyMenu ? (
            <div className="grid grid-cols-1 md:grid-cols-7 gap-2 w-full">
              {weeklyMenu.dailyMenus.map((day: DailyMenu) => (
                <div key={day.date} className="border rounded-lg p-3">
                  <h4 className="font-semibold text-sm text-center mb-2">{format(new Date(day.date + 'T00:00:00'), "EEE, d")}</h4>
                  <ul className="space-y-1.5 text-xs">
                    {day.items.length > 0 ? day.items.map((item: MenuItem) => (
                      <li key={item.id} className="flex items-start gap-1.5">
                        {getMealIcon(item.type)}
                        <span className="flex-grow">{item.name}</span>
                      </li>
                    )) : <li className="text-muted-foreground text-center italic text-xs py-4">No menu</li>}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
             <p className="text-center text-muted-foreground py-10">No active menu found for this week.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}