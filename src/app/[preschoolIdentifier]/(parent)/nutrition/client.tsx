// src/app/[preschoolIdentifier]/(parent)/nutrition/client.tsx
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getMealBenefitsFromNutrition } from "@/lib/utils/nutrition";
import { format } from "date-fns";

interface MenuItem {
  item_id: string;
  dish_name: string;
  description?: string;
  ingredients?: string[];
  allergens?: string[];
  nutritional_info?: Record<string, string | number>; // 👈 Fixed type from `any`
  day_of_week: number;
  meal_type: {
    name: string;
  };
}

interface WeeklyMenu {
  menu_id: string;
  week_start_date: string;
  week_end_date: string;
  menu_name?: string;
  menu_item: MenuItem[];
}

interface NutritionClientPageProps {
  menus: WeeklyMenu[];
  preschoolId: string; // ✅ Added to match server-side props
}

export default function NutritionClientPage({ menus }: NutritionClientPageProps) {
  if (!menus || menus.length === 0) {
    return (
      <div className="flex items-center justify-center h-40">
        <p className="text-center text-lg italic text-muted-foreground">
          This week’s tasty surprises are being crafted with love. Check back soon for your little explorer’s menu! 🍽️🧸
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10 px-4 md:px-12 py-10">
      {menus.map((menu) => (
        <Card key={menu.menu_id} className="rounded-2xl border">
          <CardHeader className="border-b">
            <CardTitle className="text-2xl font-bold">
              {menu.menu_name || "Weekly Little Bites Menu"}{" "}
              <span className="text-sm font-medium text-muted-foreground">
                ({format(new Date(menu.week_start_date), "dd MMM")} -{" "}
                {format(new Date(menu.week_end_date), "dd MMM")})
              </span>
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Curated with care to support energy, healthy growth, and joyful learning every day 🌱
            </p>
          </CardHeader>

          <CardContent className="space-y-6 py-6">
            {menu.menu_item.map((item) => (
              <div key={item.item_id} className="p-6 rounded-xl border">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="text-lg font-semibold">{item.dish_name}</h4>
                  <Badge variant="secondary">{item.meal_type?.name}</Badge> {/* ✅ safe variant */}
                </div>

                {item.description && (
                  <p className="text-sm italic mb-2 text-muted-foreground">{item.description}</p>
                )}

                {item.ingredients?.length ? (
                  <p className="text-sm">
                    <strong>Grown-Up Peek:</strong>{" "}
                    <span className="text-muted-foreground">{item.ingredients.join(", ")}</span>
                  </p>
                ) : null}

                {item.allergens?.length ? (
                  <p className="text-sm text-danger">
                    <strong>Allergen Reminder:</strong> {item.allergens.join(", ")}
                  </p>
                ) : null}

                <div className="text-sm mt-3">
                  <p>
                    <strong>Caregiver’s Note:</strong> This dish helps support your child’s{" "}
                    {item.meal_type?.name === "Breakfast"
                      ? "morning focus and happy start"
                      : item.meal_type?.name === "Lunch"
                      ? "growth and afternoon play"
                      : "calm evening and restful sleep"}.
                  </p>
                </div>

                {item.nutritional_info && (
                  <div className="mt-4 p-4 rounded-lg border">
                    <p className="font-medium mb-2">Nutrition in Every Bite:</p>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      {Object.entries(item.nutritional_info).map(([key, val]) => (
                        <li key={key}>
                          {key.replace(/_/g, " ")}: <span className="text-muted-foreground">{val}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3">
                      <p className="font-medium">Why It’s Good for Your Child:</p>
                      <ul className="list-disc list-inside text-sm space-y-1">
                        {getMealBenefitsFromNutrition(item.nutritional_info).map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            ))}

            <p className="text-center text-xs text-muted-foreground mt-6 italic">
              Thank you for trusting us with your child’s joyful journey through food 🍓✨
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
