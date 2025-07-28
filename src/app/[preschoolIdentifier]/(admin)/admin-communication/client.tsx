"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Send, Loader2, Paperclip } from "lucide-react";

// UI Components
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormMessage, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

// Server Actions & Types
import { sendNotificationAction } from "@/lib/actions/notificationActions";
import type { RecipientData } from "@/lib/types/communication";

// Zod schema for the form validation
const broadcastSchema = z.object({
  title: z.string().min(3, "Subject is required..."),
  content: z.string().min(10, "Message content is required..."),
  recipientRoles: z.array(z.string()).optional(),
}).refine(data => data.recipientRoles && data.recipientRoles.length > 0, {
  message: "You must select at least one recipient group.",
  path: ["recipientRoles"],
});

type BroadcastFormValues = z.infer<typeof broadcastSchema>;

interface CommunicationClientProps {
  preschoolId: string;
  adminStaffId: string;
  recipients?: RecipientData;
}

export default function CommunicationClient({ preschoolId, adminStaffId, recipients }: CommunicationClientProps) {
  const [isSending, setIsSending] = useState(false);

  // --- Console Logs for Debugging ---
  useEffect(() => {
    console.log("[CLIENT.TSX] Props received:", { recipients });
  }, [recipients]);

  const safeRecipients: RecipientData = recipients || { staff: [], parents: [] };

  const form = useForm<BroadcastFormValues>({
    resolver: zodResolver(broadcastSchema),
    defaultValues: { title: "", content: "", recipientRoles: [] },
  });

  async function onSubmit(values: BroadcastFormValues) {
    setIsSending(true);
    console.log("[CLIENT.TSX] Submitting form with values:", values);
    
    const formData = new FormData();
    formData.append('title', values.title);
    formData.append('message', values.content);
    formData.append('recipientRoles', JSON.stringify(values.recipientRoles || []));
    formData.append('recipientUserIds', JSON.stringify([]));

    const result = await sendNotificationAction(preschoolId, adminStaffId, formData);
    console.log("[CLIENT.TSX] Server action result:", result);

    if (result.success) {
      toast.success("Broadcast sent successfully!");
      form.reset();
    } else {
      toast.error("Failed to send broadcast", { description: result.message });
    }
    setIsSending(false);
  }

  // Define the recipient options for the form
  const recipientOptions = [
      { id: 'staff', label: `All Staff (${safeRecipients.staff.length})` },
      { id: 'parent', label: `All Parents (${safeRecipients.parents.length})` }
  ];

  return (
    // ✅ The component ONLY renders the form. The header and layout are handled by the parent page.
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card className="max-w-4xl">
          <CardHeader><CardTitle>Compose Message</CardTitle></CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4 p-4 border rounded-lg">
              <h3 className="font-semibold">To:</h3>
              <FormField
                control={form.control}
                name="recipientRoles"
                render={() => (
                  <FormItem className="space-y-2">
                    {recipientOptions.map((item) => (
                      <FormField
                        key={item.id}
                        control={form.control}
                        name="recipientRoles"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-2">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(item.id)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value || [], item.id])
                                    : field.onChange(
                                        field.value?.filter(
                                          (value) => value !== item.id
                                        )
                                      );
                                }}
                              />
                            </FormControl>
                            <Label htmlFor={item.id} className="cursor-pointer">{item.label}</Label>
                          </FormItem>
                        )}
                      />
                    ))}
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="space-y-2">
              <FormField control={form.control} name="title" render={({ field }) => ( <FormItem><FormLabel>Subject</FormLabel><FormControl><Input placeholder="e.g., Holiday Reminder" {...field} /></FormControl><FormMessage /></FormItem> )} />
            </div>
            <div className="space-y-2">
              <FormField control={form.control} name="content" render={({ field }) => ( <FormItem><FormLabel>Message</FormLabel><FormControl><Textarea placeholder="Dear parents and staff..." rows={10} {...field} /></FormControl><FormMessage /></FormItem> )} />
            </div>
            <div className="flex justify-between items-center pt-4">
              <Button type="button" variant="outline" disabled><Paperclip className="mr-2 h-4 w-4" /> Attach File (Coming Soon)</Button>
              <Button type="submit" disabled={isSending}>{isSending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}<Send className="mr-2 h-4 w-4" /> Send Message</Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}