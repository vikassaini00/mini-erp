"use server";

import { createClient } from "@/lib/supabase/server";

/**
 * Fetches common data needed for various transport-related forms,
 * such as lists of active vehicles and staff members.
 * @param preschoolId The UUID of the preschool.
 * @returns An object containing lists of vehicles and staff.
 */
export async function getTransportFormData(preschoolId: string) {
    const supabase = await createClient();
    const [vehiclesRes, staffRes] = await Promise.all([
        supabase.from('transport_vehicles').select('vehicle_id, vehicle_number').eq('preschool_id', preschoolId).eq('is_active', true),
        supabase.from('staff').select('staff_id, first_name, last_name').eq('preschool_id', preschoolId).eq('is_active', true)
    ]);

    if (vehiclesRes.error) console.error("Error fetching vehicles for form:", vehiclesRes.error.message);
    if (staffRes.error) console.error("Error fetching staff for form:", staffRes.error.message);

    return {
        vehicles: vehiclesRes.data || [],
        staff: staffRes.data || []
    };
}