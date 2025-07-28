// src/app/(superadmin)/audit-logs/page.tsx
import PlatformAuditLogsClientPage from "./client";
import type { AuditLogItem } from "./client";
// import { createSupabaseServerAdminClient } from "@/lib/supabase/server-admin";

export const metadata = {
  title: "Platform Audit Logs | Super Admin",
};

async function fetchAuditLogs(
  // filterParams: { user?: string; action?: string; dateStart?: string; dateEnd?: string }
): Promise<AuditLogItem[]> {
  console.log("SERVER: Fetching platform audit logs.");
  // --- TODO: ACTUAL SUPABASE QUERY from `platform_audit_log` table, join with users for email ---
  // const supabase = createSupabaseServerAdminClient();
  // const { data, error } = await supabase
  //   .from('platform_audit_log')
  //   .select(`
  //     *,
  //     adminUser:super_admin_users ( email )
  //   `)
  //   .order('timestamp', { ascending: false })
  //   .limit(50); // Example limit for recent logs
  //
  // if (error) {
  //   console.error("Error fetching audit logs:", error);
  //   return [];
  // }
  // return data.map(log => ({
  //   ...log,
  //   super_admin_user_email: log.adminUser?.email,
  //   timestamp: log.timestamp // Ensure it's string for client
  // })) as AuditLogItem[];

  // Dummy Data
  return [
    { log_id: "log_1", timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), super_admin_user_email: "superadmin@earlyexplorer.com", action: "Updated Platform Setting: maintenance_mode to true", target_entity: "platform_setting", target_entity_id: "ps_2", ip_address: "192.168.1.10" },
    { log_id: "log_2", timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), super_admin_user_email: "support@earlyexplorer.com", action: "Deactivated Subscription Plan: Pro Tier", target_entity: "subscription_plan", target_entity_id: "plan_pro_789", details_json: { reason: "Phasing out" } },
    { log_id: "log_3", timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), super_admin_user_email: "superadmin@earlyexplorer.com", action: "Suspended Preschool: Little Learners Hub", target_entity: "preschool", target_entity_id: "x1y2z3a4-b5c6-d7e8-f9g0-h1i2j3k4l5m" },
  ].sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export default async function PlatformAuditLogsServerPage() {
  const logs = await fetchAuditLogs();
  return <PlatformAuditLogsClientPage logs={logs} />;
}