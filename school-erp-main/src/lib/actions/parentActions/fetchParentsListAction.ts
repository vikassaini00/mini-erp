"use server";

import { createClient } from "@/lib/supabase/server";

export async function fetchParentsListAction(params: {
  preschoolId: string;
  query?: string;
  status?: 'active' | 'inactive' | 'all';
  page?: number;
  limit?: number;
}) {
  const supabase = await createClient();

  let queryBuilder = supabase
    .from('parent')
    .select(`
      parent_id,
      first_name,
      last_name,
      email,
      phone_number,
      is_active,
      student_parent_link:student_parent_link!inner (
        student:student_id (
          first_name,
          last_name
        )
      )
    `, { count: 'exact' })
    .eq('preschool_id', params.preschoolId)
    .order('created_at', { ascending: false })
    .range((params.page! - 1) * params.limit!, params.page! * params.limit! - 1);

  if (params.status && params.status !== 'all') {
    queryBuilder = queryBuilder.eq('is_active', params.status === 'active');
  }

  if (params.query) {
    // You can also search last_name, email etc. using an 'or' filter for better search
    queryBuilder = queryBuilder.ilike('first_name', `%${params.query}%`);
  }

  const { data, count, error } = await queryBuilder;

  if (error) {
    return { parents: [], totalCount: 0, error: error.message };
  }

  const parents = data?.map((p) => ({
    parent_id: p.parent_id,
    first_name: p.first_name,
    last_name: p.last_name,
    email: p.email,
    phone_number: p.phone_number,
    is_active: p.is_active,
    // FIX: Add `?.[0]` to access the student object inside the nested array.
    children: p.student_parent_link?.map((link) => {
        const student = link.student?.[0]; // Safely get the student object
        if (!student) return 'N/A'; // Handle cases where student might be missing
        return `${student.first_name} ${student.last_name}`;
      }) || [],
  })) || [];

  return { parents, totalCount: count || 0, error: null };
}