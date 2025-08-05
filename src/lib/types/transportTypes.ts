/**
 * @file Contains all TypeScript types related to the Transport module.
 * This includes raw database types and composed types for specific pages/components.
 */

import { Database } from "@/lib/types/database.types";

// =====================================================================
// 1. CORE DATABASE-DERIVED MODELS
//    Direct mappings from the 'database.types.ts' generated schema.
// =====================================================================

/** Represents a row from the 'transport_routes' table. */
export type TransportRoute = Database['public']['Tables']['transport_routes']['Row'];

/** Represents a row from the 'transport_stops' table. */
export type TransportStop = Database['public']['Tables']['transport_stops']['Row'];

/** Represents a row from the 'transport_vehicles' table. */
export type Vehicle = Database['public']['Tables']['transport_vehicles']['Row'];

/** Represents a row from the 'vehicle_documents' table. */
export type VehicleDocument = Database['public']['Tables']['vehicle_documents']['Row'];

/** Represents a row from the 'vehicle_maintenance' table. */
export type VehicleMaintenance = Database['public']['Tables']['vehicle_maintenance']['Row'];

/** Represents a row from the 'vehicle_fuel_logs' table. */
export type VehicleFuelLog = Database['public']['Tables']['vehicle_fuel_logs']['Row'];

/** Represents a row from the 'transport_requests' table. */
export type TransportRequest = Database['public']['Tables']['transport_requests']['Row'];

/** Represents a row from the 'student_transport_assignments' table. */
export type StudentTransportAssignment = Database['public']['Tables']['student_transport_assignments']['Row'];


// =====================================================================
// 2. COMPOSED & PAGE-LEVEL TYPES
//    Types composed from the core models, tailored for specific UI needs.
// =====================================================================

// --- Dashboard Types ---

/**
 * Data structure for the main Transport Dashboard page.
 */
// lib/types/transportTypes.ts

/**
 * Defines the shape of a single row of data returned by the `get_transport_roster` RPC.
 * This is the primary data type for the roster list.
 */
export type RosterRow = {
  student_id: string;
  student_name: string;
  class_name: string | null;
  route_name: string;
  stop_name: string;
  parent_name: string | null;
  parent_phone: string | null;
};

export type ClassFilter = { id: string; name: string; };
export type StopFilter = { stop_id: string; stop_name: string; };
export type RouteFilter = { route_id: string; route_name: string; stops: StopFilter[]; };
/**
 * Defines the shape of the data needed for the filter dropdowns.
 */
export interface FilterData {
  classes: {
    id: string;
    name: string;
  }[];
  routes: {
    route_id: string;
    route_name: string;
    stops: {
      stop_id: string;
      stop_name: string;
    }[];
  }[];
}

export interface TransportDashboardData {
  stats: {
    total_students_enrolled: number;
    total_active_vehicles: number;
    pending_requests_count: number;
    expiring_documents_count: number;
    maintenance_due_count: number;
  };
  route_occupancy: {
    name: string;
    capacity: number;
    enrolled_students: number;
    occupancy_percentage: number;
  }[];
}

// --- Route Management Types ---

/**
 * Represents a transport route with its associated vehicle, driver, attendant, and stops.
 * Used for the main route list and route detail pages.
 * Note: This extends the base TransportRoute type to avoid duplication.
 */
export interface TransportRouteWithDetails extends TransportRoute {
  vehicle: {
    vehicle_id: string;
    vehicle_number: string;
  } | null;
  driver: {
    staff_id: string;
    first_name: string;
    last_name: string;
  } | null;
  attendant: {
    staff_id: string;
    first_name: string;
    last_name: string;
  } | null;
  stops: TransportStop[];
}

// --- Vehicle Management Types ---

/**
 * Represents a vehicle with its assigned route information (if any).
 * Used for the main vehicle list view.
 */
export interface VehicleWithRoute extends Vehicle {
  route: {
    route_id: string;
    route_name: string;
  } | null;
}

/**
 * Complete data structure for a single vehicle's detail page,
 * including all related documents and logs.
 */
export interface VehicleDetails {
  vehicle: Vehicle;
  documents: VehicleDocument[];
  maintenance: VehicleMaintenance[];
  fuelLogs: VehicleFuelLog[];
}

// --- Student & Request Management Types ---

/**
 * Represents a single transport request with JOINED data for display in lists.
 */
export interface TransportRequestWithDetails extends TransportRequest {
  student: {
    first_name: string;
    last_name: string;
  };
  requested_route: {
    route_name: string;
  } | null;
  requested_stop: {
    stop_name: string;
  } | null;
}

export interface RawStudentAssignmentFromDB {
  assignment_id: string;
  route: Pick<TransportRoute, 'route_id' | 'route_name'>[]; // It's an array
  stop: Pick<TransportStop, 'stop_id' | 'stop_name' | 'monthly_fee'>[]; // It's an array
}

export interface FormattedStudentAssignment {
  assignment_id: string;
  route: Pick<TransportRoute, 'route_id' | 'route_name'> | null; // It's a single object or null
  stop: Pick<TransportStop, 'stop_id' | 'stop_name' | 'monthly_fee'> | null; // It's a single object or null
}