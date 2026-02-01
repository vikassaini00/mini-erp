"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
// Assuming this is the correct path to your custom transport types
import type { TransportRouteWithDetails } from "@/lib/types/transportTypes";

// --- Data Fetching Actions ---

/**
 * Fetches all routes for a preschool, including their assigned vehicle,
 * staff, and a nested list of all their stops.
 * @param preschoolId The UUID of the preschool.
 * @returns A promise that resolves to an array of routes with details.
 */
export async function getRoutesAndStops(preschoolId: string): Promise<TransportRouteWithDetails[]> {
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
        console.error("Server Action Error: getRoutesAndStops:", error.message);
        return [];
    }

    // ✅ FIX: Map the data from the Supabase shape to your application shape.
    // This resolves the TS2352 conversion error.
    const formattedRoutes: TransportRouteWithDetails[] = (data || []).map(route => ({
      ...route,
      // Safely unpack the single object from the array that Supabase returns for joins.
      vehicle: Array.isArray(route.vehicle) ? route.vehicle[0] || null : route.vehicle,
      driver: route.driver, // This is already an object due to the foreign key relation
      attendant: route.attendant, // This is also an object
      stops: route.stops || [], // Ensure stops is always an array
    }));

    return formattedRoutes;
}

// --- Data Mutation Actions ---

const routeSchema = z.object({
  route_name: z.string().min(3, "Route name is required."),
  vehicle_id: z.string().uuid("Please select a valid vehicle.").nullable(),
  driver_staff_id: z.string().uuid("Please select a valid driver.").nullable(),
  attendant_staff_id: z.string().uuid("Please select a valid attendant.").nullable(),
  is_active: z.boolean(),
});

/**
 * Creates a new route or updates an existing one for a preschool.
 * @param preschoolId The UUID of the preschool.
 * @param payload The route data to save.
 * @returns A promise that resolves to a success or error object.
 */
export async function createOrUpdateRoute(preschoolId: string, payload: z.infer<typeof routeSchema> & { route_id?: string }) {
    const supabase = await createClient();
    const validated = routeSchema.safeParse(payload);
    if (!validated.success) {
      console.error("Validation Error (createOrUpdateRoute):", validated.error.flatten());
      return { error: "Invalid data provided. Please check the fields." };
    }

    // ✅ FIX: Get the route_id from the original payload, not the validated data.
    // This resolves the TS2339 property 'route_id' does not exist error.
    const { route_id } = payload;
    const dataToUpsert = validated.data;
    
    if (route_id) { // Update
        const { error } = await supabase.from('transport_routes').update(dataToUpsert).eq('route_id', route_id);
        if (error) {
          console.error("DB Error (Update Route):", error.message);
          return { error: "Failed to update the route." };
        }
    } else { // Create
        const { error } = await supabase.from('transport_routes').insert({ ...dataToUpsert, preschool_id: preschoolId });
        if (error) {
          console.error("DB Error (Create Route):", error.message);
          return { error: "Failed to create the new route." };
        }
    }
    
    revalidatePath('/[preschoolIdentifier]/transport/routes', 'page');
    return { success: true };
}


const stopSchema = z.object({
  stop_name: z.string().min(3, "Stop name is required."),
  pickup_time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Use HH:MM format").nullable().or(z.literal('')),
  drop_time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Use HH:MM format").nullable().or(z.literal('')),
  monthly_fee: z.coerce.number().min(0, "Fee must be a positive number.").nullable(),
});

/**
 * Creates a new stop or updates an existing one for a specific route.
 * @param routeId The UUID of the parent route.
 * @param payload The stop data to save.
 * @returns A promise that resolves to a success or error object.
 */
export async function createOrUpdateStop(routeId: string, payload: z.infer<typeof stopSchema> & { stop_id?: string }) {
    const supabase = await createClient();
    const validated = stopSchema.safeParse(payload);
    if (!validated.success) {
      console.error("Validation Error (createOrUpdateStop):", validated.error.flatten());
      return { error: "Invalid data provided. Please check the fields." };
    }

    // ✅ FIX: Apply the same logic for stops. Get stop_id from the original payload.
    // This resolves the TS2339 property 'stop_id' does not exist error.
    const { stop_id } = payload;
    const dataToUpsert = validated.data;

    if (stop_id) { // Update
        const { error } = await supabase.from('transport_stops').update(dataToUpsert).eq('stop_id', stop_id);
        if (error) {
          console.error("DB Error (Update Stop):", error.message);
          return { error: "Failed to update the stop." };
        }
    } else { // Create
        const { error } = await supabase.from('transport_stops').insert({ ...dataToUpsert, route_id: routeId });
        if (error) {
          console.error("DB Error (Create Stop):", error.message);
          return { error: "Failed to create the new stop." };
        }
    }
    
    revalidatePath('/[preschoolIdentifier]/transport/routes', 'page');
    return { success: true };
}