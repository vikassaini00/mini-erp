import { createClient } from '@/lib/supabase/server';
import React from 'react';
import type { Json } from '@/lib/types/database.types';

// ====================================================================
// 1. TYPE DEFINITIONS (These are correct)
// ====================================================================

interface ParentCommunicationPageParams {
  preschoolIdentifier: string;
}

type NotificationRow = {
  created_at: string;
  id: string;
  is_read: boolean | null;
  link_to: string | null;
  message: string;
  preschool_id: string;
  recipient_roles: Json;
  recipient_user_ids: Json;
  sender_id: string | null;
  sender_staff_id: string | null;
  title: string;
  type: string;
};

// ====================================================================
// 2. THE PAGE COMPONENT
// ====================================================================

export default async function ParentCommunicationPage({
  params,
}: {
  params: Promise<ParentCommunicationPageParams>;
}) {
  try {
    const { preschoolIdentifier } = await params;
    const supabase = await createClient();

    // ✅✅✅ THE DEFINITIVE FIX IS HERE ✅✅✅
    // We revert to using the `.returns<NotificationRow[]>()` method.
    // Although deprecated, it is the correct and only tool for explicitly typing the RPC's return value.
    // This will remove all TypeScript errors related to 'any' and '.map'.
    const { data: parentNotifications, error } = await supabase
      .rpc('get_notifications_for_parent', {
        p_preschool_id: preschoolIdentifier
      })
      .returns<NotificationRow[]>();

    if (error) {
      throw new Error(error.message);
    }
    
    // The type guard is still a good runtime safety check.
    if (!Array.isArray(parentNotifications)) {
      console.error('❌ RPC returned a non-array success response:', parentNotifications);
      throw new Error('Invalid data format received from the server.');
    }

    return (
      <main className="p-4 sm:p-8">
        <h1 className="text-2xl font-bold mb-6">📣 Announcements</h1>

        {parentNotifications.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">
            No new announcements found.
          </p>
        ) : (
          <ul className="space-y-4">
            {parentNotifications.map((note) => (
              <li key={note.id} className="border rounded-md p-4 bg-white shadow-sm">
                <h2 className="font-semibold text-lg">{note.title}</h2>
                <p className="text-sm text-gray-700 mt-2">{note.message}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Sent:{' '}
                  {new Date(note.created_at).toLocaleString('en-IN', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </main>
    );
  } catch (err: any) {
    console.error('❌ Error rendering Parent Communication Page:', err.message);
    return (
      <main className="p-8 text-red-600">
        <h2>Error Loading Announcements</h2>
        <p className="text-sm mt-2">{err.message}</p>
      </main>
    );
  }
}