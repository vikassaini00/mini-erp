import ManagePreschoolsClientPage from "./client";
import { createAdminClient } from "@/lib/supabase/server";
import type { PreschoolListItem } from "@/lib/types/superAdminTypes";

export const metadata = {
  title: "Manage Preschools | Super Admin",
};

// Supabase expected row type
type SupabasePreschoolRow = {
  preschool_id: string;
  name: string;
  status: string;
  slug: string | null;
  created_at: string;
  preschool_subscriptions: {
    status: string;
    subscription_plans: {
      name: string;
    } | null;
  } | null;
  users: {
    email: string;
    role: string;
  }[] | null;
};

// Fetch preschools from Supabase with optional filters
async function fetchPreschoolsData(
  query?: string,
  status?: string
): Promise<{ preschools: PreschoolListItem[]; totalCount: number }> {
  const supabase = createAdminClient();

  let supabaseQuery = supabase
    .from("preschool")
    .select(
      `
      preschool_id,
      name,
      status,
      slug,
      created_at,
      preschool_subscriptions (
        status,
        subscription_plans (
          name
        )
      ),
      users (
        email,
        role
      )
    `,
      { count: "exact" }
    );

  if (query) {
    supabaseQuery = supabaseQuery.ilike("name", `%${query}%`);
  }

  if (status && status !== "all") {
    supabaseQuery = supabaseQuery.eq("status", status);
  }

  const { data, count, error } = await supabaseQuery.returns<SupabasePreschoolRow[]>();

  if (error || !data) {
    console.error("❌ Error fetching preschools:", error?.message);
    return { preschools: [], totalCount: 0 };
  }

  const preschools: PreschoolListItem[] = data.map((p) => {
    const owner = p.users?.find((u) => u.role === "admin");

    return {
      preschool_id: p.preschool_id,
      name: p.name,
      status: p.status as PreschoolListItem["status"],
      joined_date: p.created_at,
      domain_info: p.slug || "N/A",
      owner_email: owner?.email || "N/A",
      subscription_plan_name: p.preschool_subscriptions?.subscription_plans?.name || "N/A",
      subscription_status:
        (p.preschool_subscriptions?.status as PreschoolListItem["subscription_status"]) || "N/A",
    };
  });

  return { preschools, totalCount: count ?? preschools.length };
}

// ✅ Async `searchParams` destructure
export default async function ManagePreschoolsServerPage({
  searchParams,
}: {
  searchParams?: Promise<{ query?: string; status?: string }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams?.query;
  const status = resolvedParams?.status;

  const { preschools, totalCount } = await fetchPreschoolsData(query, status);

  return (
    <ManagePreschoolsClientPage
      initialPreschools={preschools}
      totalCount={totalCount}
    />
  );
}
