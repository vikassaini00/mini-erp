// src/lib/actions/adminDashboardActions.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import type { PreschoolDashboardData } from "@/lib/types/preschoolDashboard"
import { Database } from "../types/database.types";

interface PreschoolDetails {
  id: string; // UUID
  name: string;
}

// Action to get basic preschool details
export async function getPreschoolDetailsByIdentifier(
  preschoolIdentifier: string
): Promise<PreschoolDetails | null> {
  console.log(`[ADMIN_DASH_ACTION] ENTER getPreschoolDetailsByIdentifier(${preschoolIdentifier})`);
  const supabase = await createClient();

  try {
    console.log(`[ADMIN_DASH_ACTION] Querying preschool by ID or slug...`);
    const { data, error } = await supabase
      .from("preschool")
      .select("preschool_id, name")
      .or(`preschool_id.eq.${preschoolIdentifier},slug.eq.${preschoolIdentifier}`)
      .single();

    if (error || !data) {
      console.error(`[ADMIN_DASH_ACTION] ERROR in getPreschoolDetailsByIdentifier`, error);
      return null;
    }

    console.log(`[ADMIN_DASH_ACTION] SUCCESS getPreschoolDetailsByIdentifier ->`, data);
    return { id: data.preschool_id, name: data.name };
  } catch (e: unknown) {
    console.error(`[ADMIN_DASH_ACTION] CRITICAL ERROR getPreschoolDetailsByIdentifier`, e);
    return null;
  } finally {
    console.log(`[ADMIN_DASH_ACTION] EXIT getPreschoolDetailsByIdentifier(${preschoolIdentifier})`);
  }
}

// Action to fetch dashboard statistics
// Action to fetch dashboard statistics (sequential for reliability)
export async function fetchAdminDashboardStats(
  actualPreschoolUUID: string
): Promise<PreschoolDashboardData["stats"] | null> {
  console.log(`[ADMIN_DASH_ACTION] ENTER fetchAdminDashboardStats(${actualPreschoolUUID})`);
  const supabase = await createClient();

  let activeStudents = 0;
  let activeStaff = 0;
  let upcomingEvents = 0;

  try {
    console.log(`[ADMIN_DASH_ACTION] Running student query...`);
    const studentResult = await supabase
      .from("student")
      .select("*", { count: "exact", head: true })
      .eq("preschool_id", actualPreschoolUUID)
      .eq("status", "Enrolled");

    if (studentResult.error) {
      console.error(`[ADMIN_DASH_ACTION] Student query error:`, studentResult.error);
    } else {
      activeStudents = studentResult.count ?? 0;
      console.log(`[ADMIN_DASH_ACTION] Student count ->`, activeStudents);
    }

    console.log(`[ADMIN_DASH_ACTION] Running staff query...`);
    const staffResult = await supabase
      .from("staff")
      .select("*", { count: "exact", head: true })
      .eq("preschool_id", actualPreschoolUUID)
      .eq("is_active", true);

    if (staffResult.error) {
      console.error(`[ADMIN_DASH_ACTION] Staff query error:`, staffResult.error);
    } else {
      activeStaff = staffResult.count ?? 0;
      console.log(`[ADMIN_DASH_ACTION] Staff count ->`, activeStaff);
    }

    console.log(`[ADMIN_DASH_ACTION] Running event query...`);
    const eventResult = await supabase
      .from("event")
      .select("*", { count: "exact", head: true })
      .eq("preschool_id", actualPreschoolUUID)
      .eq("status", "upcoming")
      .gte("event_date", new Date().toISOString().split("T")[0]);

    if (eventResult.error) {
      console.error(`[ADMIN_DASH_ACTION] Event query error:`, eventResult.error);
    } else {
      upcomingEvents = eventResult.count ?? 0;
      console.log(`[ADMIN_DASH_ACTION] Event count ->`, upcomingEvents);
    }

    const stats = {
      activeStudents,
      activeStaff,
      upcomingEvents,
      pendingTasks: 0,
      unreadMessages: 0,
    };

    console.log(`[ADMIN_DASH_ACTION] SUCCESS fetchAdminDashboardStats ->`, stats);
    return stats;
  } catch (e: unknown) {
    console.error(`[ADMIN_DASH_ACTION] CRITICAL ERROR fetchAdminDashboardStats`, e);
    return null;
  } finally {
    console.log(`[ADMIN_DASH_ACTION] EXIT fetchAdminDashboardStats(${actualPreschoolUUID})`);
  }
}


// Action to fetch recent activities
export async function fetchRecentActivitiesForAdmin(
  preschoolId: string
): Promise<PreschoolDashboardData["recentActivities"]> {
  console.log(`[ADMIN_DASH_ACTION] ENTER fetchRecentActivitiesForAdmin(${preschoolId})`);
  const supabase = await createClient();

  try {
    console.log(`[ADMIN_DASH_ACTION] Querying audit_log for preschool ${preschoolId}...`);
    const { data, error } = await supabase
      .from("audit_log")
      .select("log_id, action, table_name, timestamp")
      .eq("preschool_id", preschoolId)
      .order("timestamp", { ascending: false })
      .limit(5);

    if (error) {
      console.error(`[ADMIN_DASH_ACTION] ERROR fetchRecentActivitiesForAdmin`, error);
      return [];
    }

    const activities = (data || []).map((row) => {
      const formattedAction = row.action.charAt(0) + row.action.slice(1).toLowerCase();
      const formattedTableName = row.table_name.replace(/_/g, " ");

      return {
        id: row.log_id,
        type: row.action,
        description: `${formattedAction} on ${formattedTableName}`,
        timestamp: row.timestamp,
        actor: { name: "System/User" },
      };
    });

    console.log(`[ADMIN_DASH_ACTION] SUCCESS fetchRecentActivitiesForAdmin ->`, activities);
    return activities;
  } catch (e: unknown) {
    console.error(`[ADMIN_DASH_ACTION] CRITICAL ERROR fetchRecentActivitiesForAdmin`, e);
    return [];
  } finally {
    console.log(`[ADMIN_DASH_ACTION] EXIT fetchRecentActivitiesForAdmin(${preschoolId})`);
  }
}

// Action to fetch upcoming events preview
export async function fetchUpcomingEventsPreviewForAdmin(
  actualPreschoolUUID: string,
  limit: number = 3
): Promise<PreschoolDashboardData["upcomingEventsPreview"]> {
  console.log(`[ADMIN_DASH_ACTION] ENTER fetchUpcomingEventsPreviewForAdmin(${actualPreschoolUUID}, limit=${limit})`);
  const supabase = await createClient();

  try {
    console.log(`[ADMIN_DASH_ACTION] Querying upcoming events for preschool ${actualPreschoolUUID}...`);
    const { data, error } = await supabase
      .from("event")
      .select("event_id, title, event_date")
      .eq("preschool_id", actualPreschoolUUID)
      .eq("status", "upcoming")
      .gte("event_date", new Date().toISOString().split("T")[0])
      .order("event_date", { ascending: true })
      .limit(limit);

    if (error) {
      console.error(`[ADMIN_DASH_ACTION] ERROR fetchUpcomingEventsPreviewForAdmin`, error);
      return [];
    }

    const events = (data || []).map((event) => ({
      id: event.event_id,
      title: event.title,
      date: event.event_date,
    }));

    console.log(`[ADMIN_DASH_ACTION] SUCCESS fetchUpcomingEventsPreviewForAdmin ->`, events);
    return events;
  } catch (e: unknown) {
    console.error(`[ADMIN_DASH_ACTION] CRITICAL ERROR fetchUpcomingEventsPreviewForAdmin`, e);
    return [];
  } finally {
    console.log(`[ADMIN_DASH_ACTION] EXIT fetchUpcomingEventsPreviewForAdmin(${actualPreschoolUUID}, limit=${limit})`);
  }
}

export async function fetchAdmissionsFunnel(preschoolId: string) {
  console.log(`[ADMIN_DASH_ACTION] ENTER fetchAdmissionsFunnel(${preschoolId})`);
  // ✅ FIX: Call createClient without the generic type. It's already typed.
  const supabase = await createClient(); 

  try {
    const { data, error } = await supabase.rpc('get_admission_funnel', { 
      p_preschool_id: preschoolId 
    });

    if (error) {
      console.error(`[ADMIN_DASH_ACTION] ERROR fetchAdmissionsFunnel`, error.message);
      return null;
    }

    console.log(`[ADMIN_DASH_ACTION] SUCCESS fetchAdmissionsFunnel ->`, data);
    return data;
  } catch (e: unknown) {
    console.error(`[ADMIN_DASH_ACTION] CRITICAL ERROR fetchAdmissionsFunnel`, e);
    return null;
  } finally {
    console.log(`[ADMIN_DASH_ACTION] EXIT fetchAdmissionsFunnel(${preschoolId})`);
  }
}

/**
 * Fetches data for the monthly collections bar chart using an RPC call.
 */
export async function fetchMonthlyCollections(preschoolId: string) {
  console.log(`[ADMIN_DASH_ACTION] ENTER fetchMonthlyCollections(${preschoolId})`);
  // ✅ FIX: Call createClient without the generic type. It's already typed.
  const supabase = await createClient();

  try {
    const { data, error } = await supabase.rpc('get_monthly_collection_trend', { 
      p_preschool_id: preschoolId 
    });

    if (error) {
      console.error(`[ADMIN_DASH_ACTION] ERROR fetchMonthlyCollections`, error.message);
      return null;
    }
    console.log(`[DATABASE_RPC_OUTPUT] get_monthly_collection_trend returned:`, JSON.stringify(data, null, 2));
    console.log(`[ADMIN_DASH_ACTION] SUCCESS fetchMonthlyCollections ->`, data);
    return data;
  } catch (e: unknown) {
    console.error(`[ADMIN_DASH_ACTION] CRITICAL ERROR fetchMonthlyCollections`, e);
    return null;
  } finally {
    console.log(`[ADMIN_DASH_ACTION] EXIT fetchMonthlyCollections(${preschoolId})`);
  }
}