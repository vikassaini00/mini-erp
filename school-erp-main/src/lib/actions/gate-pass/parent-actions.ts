// CREATE NEW FILE AT: src/lib/actions/gate-pass/parent-actions.ts

'use server';
import { createClient } from '@/lib/supabase/server';
import { type StudentParentSelectData, type GatePassWithDetails } from '@/lib/types/gatePassTypes';

/**
 * Fetches the children linked to the currently authenticated parent.
 * Takes NO arguments.
 */
export async function getStudentsForParent(): Promise<StudentParentSelectData[]> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data: parentProfile } = await supabase
      .from('parent')
      .select('parent_id, first_name, last_name')
      .eq('auth_user_id', user.id)
      .single();
    if (!parentProfile) return [];
    
    const { data: links, error } = await supabase
      .from('student_parent_link')
      .select(`student:student_id(student_id, first_name, last_name, status)`)
      .eq('parent_id', parentProfile.parent_id);
    if (error) throw error;
    if (!links) return [];
    
    return links.reduce((acc: StudentParentSelectData[], link) => {
        const student = Array.isArray(link.student) ? link.student[0] : link.student;
        if (student && student.status === 'Enrolled') {
          acc.push({
            student_id: student.student_id,
            student_name: `${student.first_name} ${student.last_name}`,
            parent_id: parentProfile.parent_id,
            parent_name: `${parentProfile.first_name} ${parentProfile.last_name}`
          });
        }
        return acc;
    }, []);
  } catch (error) {
    console.error("Error fetching students for parent:", error);
    return [];
  }
}

/**
 * Fetches the gate pass history for the currently authenticated parent.
 * Takes NO arguments.
 */
export async function getGatePassesForParent(): Promise<GatePassWithDetails[]> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data: parentData } = await supabase
      .from('parent')
      .select('parent_id')
      .eq('auth_user_id', user.id)
      .single();
    if (!parentData) return [];

    const { data, error } = await supabase
      .from('gate_pass')
      .select(`
        *, 
        student:student_id!inner (
          first_name,
          last_name,
          profile_image_url,
          class:class_id ( name )
        ),
        parent:parent_id!inner (
          first_name,
          last_name
        )
      `)
      .eq('parent_id', parentData.parent_id)
      .order('created_at', { ascending: false });
    if (error) throw error;

    return (data as GatePassWithDetails[]) || [];
  } catch (error) {
    console.error("Error in getGatePassesForParent action:", error);
    return [];
  }
}