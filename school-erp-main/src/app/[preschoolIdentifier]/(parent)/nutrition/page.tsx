// src/app/[preschoolIdentifier]/(parent)/nutrition/page.tsx
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import NutritionClientPage from "./client";

export default async function NutritionServerPage(
  props: {
    params: Promise<{ preschoolIdentifier: string }>;
  }
) {
  const params = await props.params;
  const supabase = await createClient();

  const { data: preschool, error: preschoolError } = await supabase
    .from("preschool")
    .select("preschool_id")
    .eq("preschool_id", params.preschoolIdentifier)
    .maybeSingle();

  if (preschoolError || !preschool) {
    console.error("❌ Error fetching preschool:", preschoolError);
    redirect("/unauthorized");
  }

  const { data: menus } = await supabase
    .from("weekly_menu")
    .select("*, menu_item(*, meal_type(name))")
    .eq("preschool_id", preschool.preschool_id)
    .order("week_start_date", { ascending: false });

  return (
    <NutritionClientPage
      menus={menus || []}
      preschoolId={preschool.preschool_id} // ✅ Pass to match client props
    />
  );
}
