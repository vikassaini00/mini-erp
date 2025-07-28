// src/app/(superadmin)/settings/page.tsx
import PlatformSettingsClientPage from "./client";
import type { PlatformSettingItem } from "./client";
// import { createSupabaseServerAdminClient } from "@/lib/supabase/server-admin";

export const metadata = {
  title: "Platform Settings | Super Admin",
};

async function fetchPlatformSettings(): Promise<PlatformSettingItem[]> {
  console.log("SERVER: Fetching platform settings.");
  // --- TODO: ACTUAL SUPABASE QUERY from `platform_settings` table ---
  // const supabase = createSupabaseServerAdminClient();
  // const { data, error } = await supabase
  //   .from('platform_settings')
  //   .select('*')
  //   .order('setting_key', { ascending: true });
  //
  // if (error) {
  //   console.error("Error fetching platform settings:", error);
  //   return [];
  // }
  // return data.map(s => ({
  //   ...s,
  //   value_type: s.value_type as PlatformSettingItem['value_type'] // Ensure type
  // }));

  // Dummy Data
  return [
    { setting_id: "ps_1", setting_key: "site_name", setting_value: "Early Explorer ERP", description: "The public name of the platform.", value_type: "string", is_editable_by_superadmin: true },
    { setting_id: "ps_2", setting_key: "maintenance_mode", setting_value: "false", description: "Put the entire platform into maintenance mode.", value_type: "boolean", is_editable_by_superadmin: true },
    { setting_id: "ps_3", setting_key: "default_trial_duration_days", setting_value: "14", description: "Default trial length for new preschools (in days).", value_type: "number", is_editable_by_superadmin: true },
    { setting_id: "ps_4", setting_key: "support_email", setting_value: "support@earlyexplorer.com", description: "Public facing support email address.", value_type: "string", is_editable_by_superadmin: true },
    { setting_id: "ps_5", setting_key: "platform_version", setting_value: "1.0.2-beta", description: "Current internal version of the platform.", value_type: "string", is_editable_by_superadmin: false },
     { setting_id: "ps_6", setting_key: "feature_flags", setting_value: JSON.stringify({"newDashboard": true, "aiAssistant": false}, null, 2), description: "Global feature flags (JSON).", value_type: "json", is_editable_by_superadmin: true },
  ];
}

export default async function PlatformSettingsServerPage() {
  const settings = await fetchPlatformSettings();
  return <PlatformSettingsClientPage settings={settings} />;
}