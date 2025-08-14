"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export type Lead = {
  id: string;
  created_at: string | null;
  full_name: string;
  school_name: string;
  email: string;
  phone: string | null;
  inquiry_type: string;
  status: string;
  assigned_to_user_id: string | null;
  assigned_to_email?: string | null; // Joined field
  notes: string | null;
  message: string;
};

// Fetch all leads for the main table
export async function fetchLeads(): Promise<Lead[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('product_leads')
    .select(`
      *,
      assigned_to:assigned_to_user_id ( email )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching leads:", error);
    return [];
  }
  
  // Map the data to flatten the assigned_to email
  return data.map(lead => ({
    ...lead,
    assigned_to_email: (lead.assigned_to as { email: string } | null)?.email,
  }));
}

// Fetch a list of superadmins to assign leads to
export async function fetchSuperAdminsForAssignment() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('super_admin_users')
    .select('user_id, email, first_name, last_name')
    .eq('is_active', true);

  if (error) return [];
  return data.map(admin => ({
      id: admin.user_id,
      name: `${admin.first_name || ''} ${admin.last_name || ''} (${admin.email})`.trim(),
  }));
}

// Action to update a lead's status and assignee
export async function updateLeadAction(formData: FormData) {
  const UpdateSchema = z.object({
    leadId: z.string().uuid(),
    status: z.string(),
    assignedTo: z.string().uuid().nullable(),
    notes: z.string().optional(),
  });

  const rawData = Object.fromEntries(formData.entries());
  // Handle 'null' string from form
  if (rawData.assignedTo === 'null') {
      delete rawData.assignedTo;
  }
  
  const validated = UpdateSchema.safeParse(rawData);
  if (!validated.success) {
    return { success: false, message: "Invalid data." };
  }

  const { leadId, status, assignedTo, notes } = validated.data;
  const supabase = await createClient();
  
  const { error } = await supabase
    .from('product_leads')
    .update({
      status: status,
      assigned_to_user_id: assignedTo,
      notes: notes,
    })
    .eq('id', leadId);
  
  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath('/leads');
  return { success: true, message: "Lead updated successfully." };
}