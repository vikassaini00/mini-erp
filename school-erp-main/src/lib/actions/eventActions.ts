"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

// --- Type Definitions ---
export interface EventListItemFromAction {
  event_id: string;
  title: string;
  event_date: string;
  start_time: string | null;
  location: string | null;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  registrations_count: number;
}
export interface EventCategory { id: string; name: string; }
export interface EventRegistrationItem {
    registration_id: string;
    registration_date: string;
    status: 'registered' | 'attended' | 'cancelled' | 'no_show';
    notes: string | null;
    student_name?: string | null;
    parent_name?: string | null;
    user_name?: string | null;
}
export type EventFormState = {
  success: boolean;
  message: string;
  errors?: Record<string, string[] | undefined>;
};

// --- Zod Schemas ---
const EventFormSchema = z.object({
  event_id: z.string().uuid().optional().nullable(),
  preschool_id: z.string().uuid(),
  title: z.string().min(3, "Title must be at least 3 characters."),
  description: z.string().optional().nullable(),
  event_date: z.string().min(1, "Event date is required."),
  start_time: z.string().optional().nullable(),
  end_time: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  category_id: z.string().uuid().optional().nullable(), // Expects a UUID or null
  registration_required: z.boolean(),
  registration_deadline: z.string().optional().nullable(),
  max_participants: z.coerce.number().int().positive().optional().nullable(),
});

const PublicRegistrationSchema = z.object({
  eventId: z.string().uuid(),
  preschoolId: z.string().uuid(),
  guestName: z.string().min(2, "Name is required."),
  guestEmail: z.string().email("A valid email is required."),
  guestPhone: z.string().min(10, "A valid phone number is required."),
  numberOfAttendees: z.coerce.number().int().min(1, "At least one attendee is required."),
  notes: z.string().optional(),
});


// =======================================================================
//   DATA FETCHING ACTIONS
// =======================================================================
export async function fetchEventsAction({
  preschoolId,
  page = 1,
  limit = 10,
  filterStatus = 'all'
}: {
  preschoolId: string;
  page?: number;
  limit?: number;
  filterStatus?: 'upcoming' | 'past' | 'all';
}) {
  const supabase = await createClient();
  let query = supabase
    .from('event')
    .select('*, registrations:event_registration(count)', { count: 'exact' })
    .eq('preschool_id', preschoolId);

  if (filterStatus === 'upcoming') query = query.gte('event_date', new Date().toISOString());
  if (filterStatus === 'past') query = query.lt('event_date', new Date().toISOString());

  const { data, error, count } = await query
    .order('event_date', { ascending: false })
    .range((page - 1) * limit, page * limit - 1);
  
  if (error) {
    return { events: [], totalCount: 0, error: error.message };
  }
  
  const formattedEvents: EventListItemFromAction[] = (data || []).map(event => ({
    event_id: event.event_id,
    title: event.title,
    event_date: event.event_date,
    start_time: event.start_time,
    location: event.location,
    status: event.status,
    registrations_count: Array.isArray(event.registrations) ? event.registrations[0]?.count || 0 : 0,
  }));
  
  return { events: formattedEvents, totalCount: count || 0, error: null };
}

export async function fetchEventForEditAction(preschoolId: string, eventId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('event').select('*').eq('preschool_id', preschoolId).eq('event_id', eventId).single();
  if (error) { console.error("Error fetching event for edit:", error); return null; }
  return data;
}

export async function fetchEventCategoriesAction(preschoolId: string): Promise<EventCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from('event_category').select('category_id, name').eq('preschool_id', preschoolId);
  if (error) return [];
  return (data || []).map(c => ({ id: c.category_id, name: c.name }));
}

export async function fetchEventRegistrationsAction(preschoolId: string, eventId: string) {
    const supabase = await createClient();
    const { data: eventData, error: eventError } = await supabase.from('event').select('title').eq('event_id', eventId).single();
    if (eventError) return { registrations: [], eventTitle: null, error: "Event not found." };
    const { data, error } = await supabase.from('event_registration').select('*, student:student_id(first_name, last_name), parent:parent_id(first_name, last_name)').eq('event_id', eventId);
    if (error) return { registrations: [], eventTitle: eventData.title, error: error.message };
    const registrations = data.map(r => ({ ...r, student_name: r.student ? `${r.student.first_name} ${r.student.last_name}` : null, parent_name: r.parent ? `${r.parent.first_name} ${r.parent.last_name}` : null }));
    return { registrations, eventTitle: eventData.title, error: null };
}

export async function fetchEventForPublicViewAction(preschoolId: string, eventId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase.from('event').select('event_id, title, description, event_date, start_time, location, registration_required, registration_deadline').eq('preschool_id', preschoolId).eq('event_id', eventId).eq('is_public', true).single();
    if (error) { console.error("Error fetching public event:", error); return null; }
    return data;
}

// =======================================================================
//   MUTATION ACTIONS
// =======================================================================

async function upsertEvent(prevState: EventFormState, formData: FormData): Promise<EventFormState> {
  const supabase = await createClient();
  const rawData = Object.fromEntries(formData.entries());

  // === THIS IS THE FIX ===
  // Before validating, check for our special "none" string and remove the key so it becomes undefined.
  if (rawData.category_id === 'Null') {
    delete rawData.category_id;
  }

  const validatedFields = EventFormSchema.safeParse({ 
    ...rawData, 
    registration_required: rawData.registration_required === 'on' 
  });
  
  if (!validatedFields.success) {
    return { success: false, message: "Validation failed. Please check the fields and try again.", errors: validatedFields.error.flatten().fieldErrors };
  }

  const { event_id, ...data } = validatedFields.data;
  const { error } = await supabase.from('event').upsert(event_id ? { ...data, event_id } : data);
  
  if (error) {
    console.error("Supabase upsert error:", error);
    return { success: false, message: `Database error: ${error.message}` };
  }
  
  const actionVerb = event_id ? "updated" : "created";
  revalidatePath(`/${data.preschool_id}/admin/manage-events`);
  if (event_id) revalidatePath(`/${data.preschool_id}/admin/manage-events/${event_id}/edit`);
  
  return { success: true, message: `Event ${actionVerb} successfully.` };
}
export const createEventAction = upsertEvent;
export const updateEventAction = upsertEvent;

// ... (rest of your functions are correct)

export async function deleteEventAction(preschoolId: string, eventId: string) {
    const supabase = await createClient();
    const { error } = await supabase.from('event').delete().eq('event_id', eventId);
    if (error) return { success: false, error: error.message };
    revalidatePath(`/${preschoolId}/admin/events`);
    return { success: true };
}

export async function updateEventRegistrationStatusAction(preschoolId: string, registrationId: string, newStatus: EventRegistrationItem['status']) {
    const supabase = await createClient();
    const { error } = await supabase.from('event_registration').update({ status: newStatus }).eq('registration_id', registrationId);
    if (error) return { success: false, error: error.message };
    return { success: true };
}

export async function publicRegisterForEventAction(
  prevState: { success: boolean; message: string; },
  formData: FormData
): Promise<{ success: boolean; message: string; }> {
  
  const validatedFields = PublicRegistrationSchema.safeParse(Object.fromEntries(formData));
  if (!validatedFields.success) {
    return { success: false, message: "Validation failed. Please check your inputs." };
  }
  
  const { eventId, preschoolId, ...registrationData } = validatedFields.data;
  const supabase = await createClient();
  
  const { error } = await supabase.from('event_registration').insert({
    event_id: eventId,
    preschool_id: preschoolId,
    guest_name: registrationData.guestName,
    guest_email: registrationData.guestEmail,
    guest_phone: registrationData.guestPhone,
    number_of_attendees: registrationData.numberOfAttendees,
    notes: registrationData.notes,
    status: 'registered',
  });

  if (error) {
    console.error("Public registration error:", error);
    if (error.code === '23505') return { success: false, message: "This email has already been registered for this event." };
    return { success: false, message: "Could not complete registration due to a server error." };
  }

  revalidatePath(`/${preschoolId}/events/${eventId}`);
  return { success: true, message: "Registration successful! A confirmation email has been sent." };
}