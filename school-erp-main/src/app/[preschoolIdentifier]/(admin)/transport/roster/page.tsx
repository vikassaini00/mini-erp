import { createClient } from '@/lib/supabase/server';
import PageHeader from '@/components/admin/layout/PageHeader';
import { TransportRosterClient } from './_components/client';
import type { RosterRow, FilterData } from '@/lib/types/transportTypes';

// Helper to fetch data for the filter dropdowns
async function getFilterData(preschoolId: string): Promise<FilterData> {
  const supabase = await createClient();

  const [classesRes, routesRes] = await Promise.all([
    supabase
      .from('class')
      .select('class_id, name')
      .eq('preschool_id', preschoolId)
      .order('name'),
    supabase
      .from('transport_routes')
      .select('route_id, route_name, stops:transport_stops(stop_id, stop_name)')
      .eq('preschool_id', preschoolId)
      .order('route_name'),
  ]);

  if (classesRes.error) {
    throw new Error(`Failed to fetch classes: ${classesRes.error.message}`);
  }

  if (routesRes.error) {
    throw new Error(`Failed to fetch routes: ${routesRes.error.message}`);
  }

  return {
    classes: (classesRes.data || []).map((c) => ({
      id: c.class_id,
      name: c.name,
    })),
    routes: routesRes.data || [],
  };
}

export default async function TransportRosterPage(props: {
  params: Promise<{ preschoolIdentifier: string }>;
  searchParams: Promise<{
    classId?: string;
    routeId?: string;
    stopId?: string;
    query?: string;
  }>;
}) {
  try {
    const { preschoolIdentifier } = await props.params;
    const searchParams = await props.searchParams;

    const supabase = await createClient();

    const [rosterResult, filterData] = await Promise.all([
      supabase
        .rpc('get_transport_roster', {
          p_preschool_id: preschoolIdentifier,
          p_class_id: searchParams.classId,
          p_route_id: searchParams.routeId,
          p_stop_id: searchParams.stopId,
          p_query: searchParams.query,
        })
        .returns<RosterRow[]>(),
      getFilterData(preschoolIdentifier),
    ]);

    if (rosterResult.error) {
      throw new Error(rosterResult.error.message);
    }

    const roster = rosterResult.data;

    if (!Array.isArray(roster)) {
      throw new Error('Invalid data format received from the server for roster.');
    }

    return (
      <div className="space-y-6">
        <PageHeader
          title="Transport Roster"
          description="View and filter all students currently enrolled in the transport service."
        />
        <TransportRosterClient
          initialRoster={roster}
          filterData={filterData}
          currentFilters={searchParams}
        />
      </div>
    );
  } catch (error: any) {
    console.error('Error rendering Transport Roster page:', error);
    return (
      <div className="p-6">
        <PageHeader title="Error" description="Could not load the transport roster data." />
        <p className="mt-4 text-sm text-destructive">{error.message}</p>
      </div>
    );
  }
}
