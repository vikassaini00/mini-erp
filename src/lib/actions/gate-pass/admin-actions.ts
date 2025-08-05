// CREATE NEW FILE AT: src/lib/actions/gate-pass/admin-actions.ts

'use server';
import { createClient } from '@/lib/supabase/server';
import { type StudentParentSelectData, type GatePassForAdmin } from '@/lib/types/gatePassTypes';

/**
 * Fetches ALL enrolled students and their parents for a specific preschool.
 * Takes a `preschoolId` as an argument.
 */
export async function getStudentsWithParents(preschoolId: string): Promise<StudentParentSelectData[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('student')
      .select(`
        student_id, first_name, last_name,
        student_parent_link(parent:parent_id(parent_id, first_name, last_name))
      `)
      .eq('preschool_id', preschoolId)
      .eq('status', 'Enrolled');
    if (error) throw error;
    if (!data) return [];
    
    return data.flatMap(student => {
        if (!student.student_parent_link || student.student_parent_link.length === 0) return [];
        return student.student_parent_link.reduce((acc: StudentParentSelectData[], link) => {
            const parentData = Array.isArray(link.parent) ? link.parent[0] : link.parent;
            if (parentData) {
                acc.push({
                    student_id: student.student_id,
                    student_name: `${student.first_name} ${student.last_name}`,
                    parent_id: parentData.parent_id,
                    parent_name: `${parentData.first_name} ${parentData.last_name}`,
                });
            }
            return acc;
        }, []);
    });
  } catch (error) {
    console.error("Error fetching students with parents for admin:", error);
    return [];
  }
}

/**
 * Fetches ALL gate passes for a specific preschool.
 * Takes a `preschoolId` as an argument.
 */
export async function getGatePassesForAdmin(preschoolId: string, status?: string): Promise<GatePassForAdmin[]> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from('gate_pass')
      .select(`*, student:student_id!inner(first_name, last_name), parent:parent_id!inner(first_name, last_name)`)
      .eq('preschool_id', preschoolId)
      .order('created_at', { ascending: false });
    if (status) {
      query = query.eq('status', status);
    }
    const { data, error } = await query;
    if (error) throw error;
    return (data as GatePassForAdmin[]) || [];
  } catch (error) {
    console.error("Error in getGatePassesForAdmin action:", error);
    return [];
  }
}