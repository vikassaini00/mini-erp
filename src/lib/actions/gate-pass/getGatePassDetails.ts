// In: src/lib/actions/gate-pass/getGatePassDetails.ts

'use server'

import { createClient } from '@/lib/supabase/server'

export async function getGatePassDetails(gatePassId: string) {
  const supabase = await createClient()

  // MODIFIED: Select statement now includes all new fields for the approval workflow.
  const { data, error } = await supabase
    .from('gate_pass')
    .select(`
      id,
      pass_type,
      purpose,
      valid_from,
      valid_until,
      delegated_to_name,
      delegated_to_phone,
      created_at,
      status,          -- NEW
      used_at,         -- NEW (replaces is_used)
      reviewed_at,     -- NEW
      review_notes,    -- NEW
      student:student_id (
        student_id,
        first_name,
        last_name,
        profile_image_url -- Important for visual verification
      ),
      parent:parent_id (
        parent_id,
        first_name,
        last_name
      ),
      reviewer:reviewed_by_staff_id ( -- NEW
        staff_id,
        first_name,
        last_name
      )
    `)
    .eq('id', gatePassId)
    .single()

  if (error) {
    console.error('Error fetching gate pass details:', error)
    return { success: false, error: error.message }
  }

  return { success: true, data }
}