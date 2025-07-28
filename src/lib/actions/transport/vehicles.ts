"use server";

import { createClient } from "@/lib/supabase/server";
// You will need to define these types in transportTypes.ts
import type { VehicleWithRoute, VehicleDetails } from "@/lib/types/transportTypes";

// --- Data Fetching ---

/**
 * Fetches a list of all vehicles for the main vehicle management page.
 * Includes the route it is currently assigned to, if any.
 * @param preschoolId The UUID of the preschool.
 * @returns A promise that resolves to an array of vehicles.
 */
export async function getVehiclesList(preschoolId: string): Promise<VehicleWithRoute[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('transport_vehicles')
      .select(`*, route:transport_routes ( route_id, route_name )`)
      .eq('preschool_id', preschoolId)
      .order('vehicle_number');

    if (error) {
        console.error("Server Action Error: getVehiclesList:", error.message);
        return [];
    }
    return data.map(v => ({ ...v, route: v.route[0] || null }));
}

/**
 * Fetches all detailed information for a single vehicle, including documents,
 * maintenance history, and fuel logs.
 * @param vehicleId The UUID of the vehicle.
 * @returns A promise that resolves to a comprehensive vehicle details object.
 */
export async function getVehicleDetails(vehicleId: string): Promise<VehicleDetails | null> {
    const supabase = await createClient();
    const [vehicleRes, documentsRes, maintenanceRes, fuelLogsRes] = await Promise.all([
        supabase.from('transport_vehicles').select('*').eq('vehicle_id', vehicleId).single(),
        supabase.from('vehicle_documents').select('*').eq('vehicle_id', vehicleId).order('expiry_date'),
        supabase.from('vehicle_maintenance').select('*').eq('vehicle_id', vehicleId).order('service_date', { ascending: false }),
        supabase.from('vehicle_fuel_logs').select('*').eq('vehicle_id', vehicleId).order('log_date', { ascending: false }),
    ]);

    if (vehicleRes.error) {
        console.error("Server Action Error: getVehicleDetails:", vehicleRes.error.message);
        return null;
    }

    return {
        vehicle: vehicleRes.data,
        documents: documentsRes.data || [],
        maintenance: maintenanceRes.data || [],
        fuelLogs: fuelLogsRes.data || [],
    };
}


// --- Data Mutations ---

// ... (Your Zod schemas and create/update actions for vehicles, documents, etc. go here)