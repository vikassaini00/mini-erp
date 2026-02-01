// src/app/api/parent/[id]/students/route.ts (or similar path)

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// ✅ FIX: The signature destructures `params`, which is now a Promise.
// This is the correct pattern for Next.js 15 Route Handlers.
export async function GET(
  request: Request, 
  { params }: { params: Promise<{ id: string }> }
) {
  // ✅ FIX: Await the `params` promise to get the resolved values.
  const { id: parentId } = await params;

  if (!parentId) {
    return NextResponse.json({ error: "Parent ID is missing" }, { status: 400 });
  }
  
  const supabase = await createClient()

  console.log(`[API_GET_STUDENTS] Fetching students for parent_id: ${parentId}`);

  const { data, error } = await supabase
    .from('student_parent_link')
    .select(`
      student_id,
      student:student (
        student_id,
        first_name,
        last_name
      )
    `)
    .eq('parent_id', parentId)

  if (error) {
    console.error('Error fetching students for parent:', error)
    return NextResponse.json({ students: [], error: error.message }, { status: 500 })
  }
  
  // Filter out any potential null student records to prevent runtime errors
  const students = data
    .filter(link => link.student)
    .map((link: any) => ({
      student_id: link.student.student_id,
      full_name: `${link.student.first_name || ''} ${link.student.last_name || ''}`.trim(),
    }));

  console.log(`[API_GET_STUDENTS] Found ${students.length} students.`);
  return NextResponse.json({ students })
}