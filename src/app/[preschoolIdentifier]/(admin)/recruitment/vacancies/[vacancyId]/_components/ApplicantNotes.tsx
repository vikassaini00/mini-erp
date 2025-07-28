"use client";

import React, {  useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form,FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Loader2 } from 'lucide-react';

import type { ApplicantNote } from '@/lib/actions/recruitmentActions';
import { createApplicantNoteAction } from '@/lib/actions/recruitmentActions';

interface ApplicantNotesProps {
  applicantId: string;
  initialNotes: ApplicantNote[];
  onNoteAdded: (newNote: ApplicantNote) => void;
}

const noteSchema = z.object({
  noteContent: z.string().min(3, { message: "Note must be at least 3 characters." }),
});

type NoteFormValues = z.infer<typeof noteSchema>;

export function ApplicantNotes({ applicantId, initialNotes, onNoteAdded }: ApplicantNotesProps) {
  const [isPending, startTransition] = useTransition();

  const form = useForm<NoteFormValues>({
    resolver: zodResolver(noteSchema),
    defaultValues: { noteContent: "" },
  });

  const onSubmit = (values: NoteFormValues) => {
    startTransition(async () => {
      const result = await createApplicantNoteAction({ applicantId, ...values });
      if (result.error) {
        toast.error("Failed to add note", { description: result.error });
      } else if (result.newNote) {
        toast.success("Note added successfully!");
        onNoteAdded(result.newNote); // Pass the new note up to the parent
        form.reset(); // Clear the form
      }
    });
  };

  return (
    <div className="space-y-4">
      {/* Form to add a new note */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2">
          <FormField
            control={form.control}
            name="noteContent"
            render={({ field }) => (
              <FormItem>
                <Textarea placeholder="Add interview feedback or a note..." {...field} />
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Note
          </Button>
        </form>
      </Form>

      {/* List of existing notes */}
      <div className="space-y-4 pt-4">
        {initialNotes.length > 0 ? (
          initialNotes.map((note) => (
            <div key={note.note_id} className="text-sm p-3 bg-muted/50 rounded-md">
              <p>{note.note_content}</p>
              <p className="text-xs text-muted-foreground mt-2">
                {formatDistanceToNow(new Date(note.created_at), { addSuffix: true })}
                {/* You could add author name here later */}
              </p>
            </div>
          ))
        ) : (
          <p className="text-sm text-center text-muted-foreground py-4">No notes added yet.</p>
        )}
      </div>
    </div>
  );
}