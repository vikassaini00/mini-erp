import CrmClientPage from './client';
import { fetchLeads, fetchSuperAdminsForAssignment } from '@/lib/actions/superadmin/leadActions';

const ITEMS_PER_PAGE = 10;
const ALL_STATUSES = ["New", "Contacted", "Proposal Sent", "Closed - Won", "Closed - Lost"];

// Define the props interface to show that searchParams is a Promise
interface CrmPageProps {
  searchParams: Promise<{ page?: string; query?: string; status?: string; assignee?: string; }>;
}

/**
 * The main Server Component for the CRM page, updated for Next.js 15.
 * It now correctly awaits the `searchParams` promise before processing.
 */
export default async function CrmPage({ searchParams }: CrmPageProps) {
  // ✅ THIS IS THE FIX for Next.js 15:
  // Await the `searchParams` promise to get the resolved object of parameters.
  const resolvedSearchParams = await searchParams;

  const currentPage = Number(resolvedSearchParams?.page) || 1;

  // Fetch all necessary data concurrently.
  const [allLeads, assignableUsers] = await Promise.all([
    fetchLeads(), // In production, this should accept filters: fetchLeads(resolvedSearchParams)
    fetchSuperAdminsForAssignment(),
  ]);

  // --- Server-Side Filtering Logic ---
  const filteredLeads = allLeads.filter(lead => {
      const query = resolvedSearchParams?.query?.toLowerCase() || '';
      const status = resolvedSearchParams?.status;
      const assignee = resolvedSearchParams?.assignee;
      
      const matchesQuery = query === '' || 
                           lead.full_name.toLowerCase().includes(query) || 
                           lead.email.toLowerCase().includes(query) || 
                           lead.school_name.toLowerCase().includes(query);
                           
      const matchesStatus = !status || lead.status === status;
      const matchesAssignee = !assignee || lead.assigned_to_user_id === assignee;
      
      return matchesQuery && matchesStatus && matchesAssignee;
  });

  // --- Pagination Logic ---
  const totalFilteredLeads = filteredLeads.length;
  const pageCount = Math.ceil(totalFilteredLeads / ITEMS_PER_PAGE);
  const paginatedLeads = filteredLeads.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );
  
  // --- Dashboard Stats Logic ---
  const newLeadsCount = allLeads.filter(l => l.status === "New").length;
  const wonDealsCount = allLeads.filter(l => l.status === "Closed - Won").length;
  const lostDealsCount = allLeads.filter(l => l.status === "Closed - Lost").length;

  return (
    <CrmClientPage 
      initialLeads={paginatedLeads}
      assignableUsers={assignableUsers}
      statuses={ALL_STATUSES}
      pageCount={pageCount}
      totalLeads={allLeads.length}
      newLeadsCount={newLeadsCount}
      wonDealsCount={wonDealsCount}
      lostDealsCount={lostDealsCount}
    />
  );
}