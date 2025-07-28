"use server";

import { createClient } from "@/lib/supabase/server";
import type { FeeDetailsForParent, ParentFeeDueItem, ParentFeeSummary } from "@/lib/types/parentTypes";

export async function getParentFeeDetails(studentId: string): Promise<FeeDetailsForParent | null> {
    // ✅ LOG: Announce the start of the function call.
    console.log(`[Server Action] Starting to fetch fee details for student: ${studentId}`);
    
    const supabase = await createClient();

    const { data: dues, error } = await supabase.rpc('calculate_student_fees_v2', {
        p_student_id: studentId
    });

    if (error) {
        // ✅ LOG: Provide the full, detailed error from Supabase.
        console.error(
            `[Server Action ERROR] RPC call failed for student ${studentId}.`,
            error // Just log the raw error object itself
        );
        return null;
    }

    // ✅ LOG: Announce success and show what the raw data looks like.
    console.log(`[Server Action] RPC call for student ${studentId} successful. Received ${dues?.length ?? 0} due items.`);
    if (dues && dues.length > 0) {
        // Log just the first item to avoid spamming the console, pretty-printed.
        console.log("[Server Action] Raw data from first due item:", JSON.stringify(dues[0], null, 2));
    }


    if (!dues || dues.length === 0) {
        // ✅ LOG: Confirm that we're taking the "no dues found" path.
        console.log(`[Server Action] No dues found for student ${studentId}. Building empty response.`);
        
        const { data: student } = await supabase.from('student').select('first_name, last_name').eq('student_id', studentId).single();
        const studentName = student ? `${student.first_name || ''} ${student.last_name || ''}`.trim() : 'Unknown Student';
        
        return {
            student_id: studentId,
            student_name: studentName,
            summary: {
                total_billed_paisa: 0,
                total_paid_paisa: 0,
                total_outstanding_paisa: 0,
                total_late_fees_paisa: 0,
            },
            dues: [],
        };
    }

    // ✅ LOG: Announce that the summary calculation is about to happen.
    console.log(`[Server Action] Calculating summary for ${dues.length} due items...`);

    const summary: ParentFeeSummary = dues.reduce(
        (acc: ParentFeeSummary, due: ParentFeeDueItem) => {
            acc.total_billed_paisa += due.original_paisa;
            acc.total_paid_paisa += due.paid_paisa;
            acc.total_outstanding_paisa += due.balance_paisa;
            acc.total_late_fees_paisa += due.late_fee_paisa;
            return acc;
        },
        {
            total_billed_paisa: 0,
            total_paid_paisa: 0,
            total_outstanding_paisa: 0,
            total_late_fees_paisa: 0,
        }
    );
    
    // ✅ LOG: Show the final calculated summary object.
    console.log("[Server Action] Calculated summary:", JSON.stringify(summary, null, 2));

    return {
        student_id: studentId,
        student_name: dues[0].student_name,
        summary: summary,
        dues: dues as ParentFeeDueItem[],
    };
}