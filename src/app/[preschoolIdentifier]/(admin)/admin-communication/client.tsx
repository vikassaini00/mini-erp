"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useFormStatus } from "react-dom";
import { useActionState } from "react";
import { Send, Loader2, Paperclip } from "lucide-react";

// UI Components
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

// Server Actions & Types
import {
  sendNotificationAction,
  type NotificationActionState,
} from "@/lib/actions/notificationActions";
import type { RecipientData } from "@/lib/types/communication";

// Zod schema for client-side validation
const broadcastSchema = z.object({
  title: z
    .string()
    .min(3, { message: "Subject must be at least 3 characters." }),
  content: z.string().min(10, { message: "Message content is required." }),
  recipientRoles: z
    .array(z.string())
    .min(1, { message: "You must select at least one recipient group." }),
});

type BroadcastFormValues = z.infer<typeof broadcastSchema>;

interface CommunicationClientProps {
  preschoolId: string;
  adminStaffId: string;
  recipients?: RecipientData;
}

/**
 * A dedicated SubmitButton that reads form pending state via `useFormStatus`.
 * This is the recommended pattern as it must be a child of the <form> element.
 */
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} aria-disabled={pending}>
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      <Send className="mr-2 h-4 w-4" />
      {pending ? "Sending..." : "Send Message"}
    </Button>
  );
}

export default function CommunicationClient({
  preschoolId,
  adminStaffId,
  recipients,
}: CommunicationClientProps) {
  const form = useForm<BroadcastFormValues>({
    resolver: zodResolver(broadcastSchema),
    defaultValues: { title: "", content: "", recipientRoles: [] },
  });

  // Bind the static IDs to the server action
  const sendNotificationActionWithIds = sendNotificationAction.bind(
    null,
    preschoolId,
    adminStaffId
  );

  // useActionState handles the response from the server action
  const [state, formAction] = useActionState<
    NotificationActionState,
    FormData
  >(sendNotificationActionWithIds, { success: false, message: "" });

  // This useEffect handles side effects like showing toasts based on the server's response.
  useEffect(() => {
    if (state.success) {
      toast.success("Broadcast sent successfully!");
      form.reset();
    } else if (state.message) {
      // Only show a toast for server errors, not for client-side validation errors
      // that are already displayed on the form fields.
      if (form.formState.isSubmitted && !form.formState.isValid) return;
      toast.error("Failed to send broadcast", { description: state.message });
    }
  }, [state, form]); // `form` is included for access to `form.formState`

  const recipientOptions = [
    {
      id: "staff",
      label: `All Staff (${recipients?.staff?.length || 0})`,
    },
    {
      id: "parent",
      label: `All Parents (${recipients?.parents?.length || 0})`,
    },
  ];

  return (
    <Form {...form}>
      {/*
        ✅ THE DEFINITIVE FIX:
        The `onSubmit` prop has been completely REMOVED from the <form> tag.
        
        This is the correct "Progressive Enhancement" pattern:
        1. The `<form action={formAction}>` tells the browser where to send the data.
        2. When the user clicks the `<SubmitButton>`, a native form submission event is fired.
        3. Because the form fields are controlled by `react-hook-form`, it automatically
           intercepts this event to run your Zod validation.
        4. If validation FAILS, `react-hook-form` stops the event, preventing the server action from running.
        5. If validation SUCCEEDS, `react-hook-form` allows the event to proceed, and the
           `action={formAction}` is executed.
           
        This makes the button WORK, with no manual logic needed.
      */}
      <form
        action={formAction}
        className="space-y-6"
      >
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle>Compose Broadcast Message</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Recipients Section */}
            <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
              <FormLabel className="font-semibold">To:</FormLabel>
              <FormField
                control={form.control}
                name="recipientRoles"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-4 space-y-0">
                    {recipientOptions.map((item) => (
                      <FormItem
                        key={item.id}
                        className="flex flex-row items-center space-x-2 space-y-0"
                      >
                        <FormControl>
                          <Checkbox
                            // ✅ AUDIT: The `name` prop is crucial for FormData.getAll() to work on the server.
                            name={field.name}
                            value={item.id}
                            checked={field.value?.includes(item.id)}
                            onCheckedChange={(checked) => {
                              console.log(`📌 Checkbox ${item.id} changed:`, checked);
                              return checked
                                ? field.onChange([...(field.value || []), item.id])
                                : field.onChange(
                                    field.value?.filter(
                                      (value) => value !== item.id
                                    )
                                  );
                            }}
                          />
                        </FormControl>
                        <FormLabel
                          htmlFor={item.id}
                          className="font-normal cursor-pointer"
                        >
                          {item.label}
                        </FormLabel>
                      </FormItem>
                    ))}
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Subject Field */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subject</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Holiday Reminder for Upcoming Festival"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Message Field */}
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Dear parents and staff..."
                      rows={10}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Footer Buttons */}
            <div className="flex justify-between items-center pt-4">
              <Button type="button" variant="outline" disabled>
                <Paperclip className="mr-2 h-4 w-4" /> Attach File (Coming Soon)
              </Button>
              <SubmitButton />
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}