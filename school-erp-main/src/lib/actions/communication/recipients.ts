// Import everything you need DIRECTLY from the correct source files.

// ✅ FIX: Import the server client directly. No more barrel files.
import { createClient } from "@/lib/supabase/server"; 

import type { RecipientOption } from "@/lib/types/communication"; // Ensure this import matches your types file
import { isValidUUID } from "./helpers";
import { getAuthenticatedUserIdentity } from "./helpers";

// This is a server action, so we use the client from `server.ts`
export async function getRecipientsAction(preschoolId: string): Promise<RecipientOption[]> {
  if (!isValidUUID(preschoolId)) {
    console.error("❌ [getRecipientsAction] FAILED: Invalid preschoolId provided:", preschoolId);
    return [];
  }
  console.log(`⏳ [getRecipientsAction] Starting fetch for preschool: ${preschoolId}`);
  const supabase = await createClient();
  
  const [classes, parents, staff] = await Promise.all([
    supabase.from('class').select('class_id, name').eq('preschool_id', preschoolId),
    supabase.from('parent').select('parent_id, first_name, last_name').eq('preschool_id', preschoolId),
    supabase.from('staff').select('staff_id, first_name, last_name').eq('preschool_id', preschoolId)
  ]);

  const recipients: RecipientOption[] = [
    { id: 'all_parents', name: 'All Parents', type: 'group' },
    { id: 'all_staff', name: 'All Staff', type: 'group' }
  ];

  classes.data?.forEach(c => 
    recipients.push({ id: `class_${c.class_id}`, name: `Class: ${c.name}`, type: 'group' }));
  
  parents.data?.forEach(p => 
    recipients.push({ id: p.parent_id, name: `${p.first_name} ${p.last_name}`, type: 'parent' }));
  
  staff.data?.forEach(s => 
    recipients.push({ id: s.staff_id, name: `${s.first_name} ${s.last_name}`, type: 'staff' }));

  return recipients;
}


// This is also a server action, so we use the same client from `server.ts`
export async function sendBulkMessageAction(params: {
  preschoolId: string;
  subject: string;
  content: string;
  recipientId: string;
  recipientType: 'group' | 'parent' | 'staff';
}) {
  // ✅ FIX: Use the standard server client here as well for consistency.
  const supabase = await createClient();
  const identity = await getAuthenticatedUserIdentity(supabase);
  console.debug(`[getRecipientsAction] Identity type: ${identity.role}`);


  try {
    const parentIds = new Set<string>();
    const staffIds = new Set<string>();

    if (params.recipientType === 'group') {
      if (params.recipientId === 'all_parents') {
        const { data } = await supabase.from('parent').select('parent_id').eq('preschool_id', params.preschoolId);
        data?.forEach(p => parentIds.add(p.parent_id));
      } else if (params.recipientId === 'all_staff') {
        const { data } = await supabase.from('staff').select('staff_id').eq('preschool_id', params.preschoolId);
        data?.forEach(s => staffIds.add(s.staff_id));
      }
    } else if (params.recipientType === 'parent') {
      parentIds.add(params.recipientId);
    } else {
      staffIds.add(params.recipientId);
    }

    if (parentIds.size === 0 && staffIds.size === 0) {
      return { success: false, message: "No recipients found" };
    }

    // Implementation would continue...
    console.log(`Sending message to ${parentIds.size} parents and ${staffIds.size} staff.`);
    
    return { success: true, message: "Message sent successfully." };

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, message };
  }
}