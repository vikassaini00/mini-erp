// src/app/[preschoolIdentifier]/(admin)/staff/page.tsx
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import ManageStaffClientPage from "./client";
import type { RoleFilterItem } from "./client";
import type {StaffListItem } from '@/lib/types/staffTypes'
import {
  fetchStaffListAction,
  fetchStaffRolesAction,
} from "@/lib/actions/staffActions";
import { getPreschoolInfoByIdentifier } from "@/lib/actions/preschoolActions"; // Assuming this exists and works

// Interface for parameters passed to getStaffPageData
interface FetchStaffParamsForPage {
  actualPreschoolUUID: string;
  query?: string;
  role?: string;
  status?: 'active' | 'inactive' | 'all';
  page?: number;
}

export async function generateMetadata(props: { params: Promise<{ preschoolIdentifier: string }> }): Promise<Metadata> {
  const params = await props.params;
  const preschoolInfo = await getPreschoolInfoByIdentifier(params.preschoolIdentifier);
  return {
    title: preschoolInfo ? `Manage Staff - ${preschoolInfo.name}` : "Manage Staff",
  };
}

async function getStaffPageData({
  actualPreschoolUUID,
  query,
  role,
  status,
  page = 1,
}: FetchStaffParamsForPage): Promise<{
  initialStaff: StaffListItem[]; // Data formatted for the CLIENT
  availableRoles: RoleFilterItem[];
  totalCount: number;
  currentFilters: { query?: string; role?: string; status?: 'active' | 'inactive' | 'all' };
  fetchError?: string;
}> {
  const limit = 15;
  console.log(`[PAGE_LOG] Step 2.1: getStaffPageData called for actualPreschoolUUID: ${actualPreschoolUUID}`, { query, role, status, page, limit });

  // Fetch data using the action
  const { staff: rawStaffFromAction, totalCount, error: staffFetchError } =
    await fetchStaffListAction({
      preschoolId: actualPreschoolUUID,
      query,
      role,
      status,
      page,
      limit,
    });

  console.log(`[PAGE_LOG] Step 2.2: Data RECEIVED from fetchStaffListAction for UUID: ${actualPreschoolUUID}`, {
    countFromAction: totalCount,
    errorFromAction: staffFetchError,
    // Log only the first 2 items or just IDs to avoid overly verbose logs
    rawDataPreview: JSON.stringify(rawStaffFromAction?.slice(0, 2).map(s => ({ id: s.staff_id, name: `${s.first_name} ${s.last_name}`})), null, 2),
  });

  if (staffFetchError && (!rawStaffFromAction || rawStaffFromAction.length === 0)) {
    console.error(`[PAGE_LOG] Step 2.3: Error from fetchStaffListAction (UUID: ${actualPreschoolUUID}): ${staffFetchError}. Staff array is empty or undefined.`);
  }

  // Map data from StaffListItemForAction (action's type) to StaffListItem (client's type)
  // Ensure StaffListItem in client.tsx matches the structure created here.
  const formattedStaff: StaffListItem[] = (rawStaffFromAction || []).map(
    (s: StaffListItem) => ({
      staff_id: s.staff_id, // Must exist and be a string
      first_name: s.first_name,
      last_name: s.last_name,
      role: s.role,
      email: s.email || "", // Client expects non-optional email
      phone_number: s.phone_number || null, // Client's StaffListItem uses 'phone'
      is_active: typeof s.is_active === 'boolean' ? s.is_active : true, // Ensure boolean
      date_of_joining: s.date_of_joining || null, // Ensure ISO string or null
    })
  );

  const mappedIds = formattedStaff.map(item => item.staff_id);
  console.log(`[PAGE_LOG] Step 2.4: MAPPED staff_ids for client (UUID: ${actualPreschoolUUID}):`, JSON.stringify(mappedIds, null, 2));
  if (mappedIds.some(id => id === undefined || id === null || typeof id !== 'string')) {
    console.error(`[PAGE_LOG] Step 2.5: CRITICAL - UNDEFINED, NULL, or NON-STRING staff_id found in formattedStaff after mapping! (UUID: ${actualPreschoolUUID})`);
  }

  const rolesForFilter = await fetchStaffRolesAction(actualPreschoolUUID);

  return {
    initialStaff: formattedStaff,
    availableRoles: rolesForFilter || [],
    totalCount: totalCount || 0,
    currentFilters: { query, role, status: status || 'all' },
    fetchError: staffFetchError,
  };
}

export default async function ManageStaffServerPage(
  props: {
    params: Promise<{ preschoolIdentifier: string }>;
    searchParams?: Promise<{ query?: string; role?: string; status?: 'active' | 'inactive' | 'all'; page?: string }>;
  }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { preschoolIdentifier } = params;
  console.log(`[PAGE_LOG] Step 2.0: ManageStaffServerPage for preschoolIdentifier: ${preschoolIdentifier}`);

  const preschoolInfo = await getPreschoolInfoByIdentifier(preschoolIdentifier);
  console.log(`[PAGE_LOG] Step 2.0.1: PreschoolInfo for ${preschoolIdentifier}:`, JSON.stringify(preschoolInfo, null, 2));

  if (!preschoolInfo || !preschoolInfo.id) {
    console.warn(`[PAGE_LOG] Preschool not found or missing 'id' for identifier: ${preschoolIdentifier}. Check getPreschoolInfoByIdentifier.`);
    notFound(); // Ensure this is working as expected
  }
  const actualPreschoolUUID = preschoolInfo.id;

  const currentPage = Number(searchParams?.page) || 1;
  const query = searchParams?.query;
  const role = searchParams?.role;
  const status = searchParams?.status || 'all';

  const data = await getStaffPageData({
    actualPreschoolUUID,
    query,
    role,
    status,
    page: currentPage,
  });

  if (data.fetchError && data.initialStaff.length === 0) {
    // Optionally, display an error message to the user if fetch failed badly
    console.error(`[PAGE_LOG] Fetch error and no initial staff for UUID ${actualPreschoolUUID}: ${data.fetchError}`);
  }

  console.log(`[PAGE_LOG] Step 2.6: Data being PASSED to client component (UUID: ${actualPreschoolUUID}):`, {
        totalClientStaff: data.initialStaff.length,
        clientStaffPreview: JSON.stringify(data.initialStaff.slice(0,2).map(s => ({id: s.staff_id, name: `${s.first_name} ${s.last_name}`})), null, 2)
    });

  return (
    <div className="space-y-4">
      <ManageStaffClientPage
        preschoolId={actualPreschoolUUID}
        initialStaff={data.initialStaff}
        availableRoles={data.availableRoles}
        totalCount={data.totalCount}
        currentFilters={data.currentFilters}
      />
    </div>
  );
}