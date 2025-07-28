"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
// Assuming this is the correct path to your custom transport types
import type { TransportRouteWithDetails } from "@/lib/types/transportTypes";

// --- Data Fetching Actions ---

export async function getRoutesPageData(preschoolId: string): Promise<TransportRouteWithDetails[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('transport_routes')
      .select(`
        *, 
        vehicle:transport_vehicles ( vehicle_id, vehicle_number ),
        driver:staff!driver_staff_id ( staff_id, first_name, last_name ),
        attendant:staff!attendant_staff_id ( staff_id, first_name, last_name ),
        stops:transport_stops ( * )
      `)
      .eq('preschool_id', preschoolId)
      .order('route_name', { ascending: true });

    if (error) {
        console.error("Error fetching routes data:", error.message);
        return [];
    }

    // ✅ FIX: Replace unsafe 'as' assertion with a type-safe .map() transformation.
    const formattedRoutes: TransportRouteWithDetails[] = (data || []).map(route => ({
      ...route,
      // Safely unpack the single object from the array Supabase returns for joins.
      vehicle: Array.isArray(route.vehicle) ? route.vehicle[0] || null : route.vehicle,
      driver: route.driver,
      attendant: route.attendant,
      stops: route.stops || [],
    }));

    return formattedRoutes;
}

// Fetches items for dropdowns in forms
export async function getRouteFormData(preschoolId: string) {
    const supabase = await createClient();
    const [vehiclesRes, staffRes] = await Promise.all([
        supabase.from('transport_vehicles').select('vehicle_id, vehicle_number').eq('preschool_id', preschoolId).eq('is_active', true),
        supabase.from('staff').select('staff_id, first_name, last_name').eq('preschool_id', preschoolId).eq('is_active', true)
    ]);
    return {
        vehicles: vehiclesRes.data || [],
        staff: staffRes.data || []
    };
}


// --- Data Mutation Actions ---

const routeSchema = z.object({
  route_name: z.string().min(3, "Route name is required."),
  vehicle_id: z.string().uuid().nullable(),
  driver_staff_id: z.string().uuid().nullable(),
  attendant_staff_id: z.string().uuid().nullable(),
  is_active: z.boolean(),
});

export async function createOrUpdateRoute(preschoolId: string, payload: z.infer<typeof routeSchema> & { route_id?: string }) {
    const supabase = await createClient();
    const validated = routeSchema.safeParse(payload);
    if (!validated.success) return { error: "Invalid data." };

    // ✅ FIX: Get the route_id from the original payload, not from validated.data.
    const { route_id } = payload;
    const dataToUpsert = validated.data;
    
    if (route_id) { // Update
        const { error } = await supabase.from('transport_routes').update(dataToUpsert).eq('route_id', route_id);
        if (error) return { error: error.message };
    } else { // Create
        const { error } = await supabase.from('transport_routes').insert({ ...dataToUpsert, preschool_id: preschoolId });
        if (error) return { error: error.message };
    }
    revalidatePath(`/${preschoolId}/transport/routes`); // Using template literal for clarity
    return { success: true };
}


const stopSchema = z.object({
  stop_name: z.string().min(3, "Stop name is required."),
  pickup_time: z.string().nullable(),
  drop_time: z.string().nullable(),
  monthly_fee: z.coerce.number().min(0).nullable(),
});

export async function createOrUpdateStop(routeId: string, payload: z.infer<typeof stopSchema> & { stop_id?: string }) {
    const supabase = await createClient();
    const validated = stopSchema.safeParse(payload);
    if (!validated.success) return { error: "Invalid data." };

    // ✅ FIX: Apply the same logic for stops. Get stop_id from the original payload.
    const { stop_id } = payload;
    const dataToUpsert = validated.data;

    if (stop_id) { // Update
        const { error } = await supabase.from('transport_stops').update(dataToUpsert).eq('stop_id', stop_id);
        if (error) return { error: error.message };
    } else { // Create
        const { error } = await supabase.from('transport_stops').insert({ ...dataToUpsert, route_id: routeId });
        if (error) return { error: error.message };
    }
    revalidatePath('/[preschoolIdentifier]/transport/routes', 'page');
    return { success: true };
}