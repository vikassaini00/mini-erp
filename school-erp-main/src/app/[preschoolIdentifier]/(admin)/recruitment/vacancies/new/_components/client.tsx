"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { createVacancyAction } from "@/lib/actions/recruitmentActions";

const formSchema = z.object({
  positionTitle: z.string().min(3, { message: "Position title is required." }),
  employmentType: z.enum(["Full-time", "Part-time", "Temporary", "Contract"]),
  jobDescription: z.string().optional(),
  applicationDeadline: z.date().optional(),
  askForExperience: z.boolean(),
  askForPhilosophy: z.boolean(),
  askForFirstAid: z.boolean(),
  customQuestionText: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function CreateVacancyClient({
  preschoolId,
  preschoolIdentifier,
}: {
  preschoolId: string;
  preschoolIdentifier: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      positionTitle: "",
      employmentType: "Full-time",
      jobDescription: "",
      applicationDeadline: undefined,
      askForExperience: false,
      askForPhilosophy: false,
      askForFirstAid: false,
      customQuestionText: "",
    },
  });

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      const result = await createVacancyAction({
        ...values,
        applicationDeadline: values.applicationDeadline ?? undefined, // ✅ Fix null → undefined
        preschoolId,
      });

      if (result.error) {
        toast.error("Failed to create vacancy", {
          description: result.error,
        });
      } else {
        toast.success("Vacancy posted successfully!");
        router.push(
          `/${preschoolIdentifier}/recruitment/vacancies/${result.vacancyId}`
        );
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Vacancy Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="positionTitle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Position Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Lead Teacher" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="employmentType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Employment Type</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Full-time">Full-time</SelectItem>
                      <SelectItem value="Part-time">Part-time</SelectItem>
                      <SelectItem value="Temporary">Temporary</SelectItem>
                      <SelectItem value="Contract">Contract</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="jobDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Job Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the role, responsibilities, and qualifications..."
                      rows={6}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="applicationDeadline"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Application Deadline (Optional)</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-[240px] pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value
                            ? format(field.value, "PPP")
                            : "Pick a date"}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Customize Application Form</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="askForExperience"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between border p-4 rounded-lg">
                  <div>
                    <FormLabel>Ask for Experience?</FormLabel>
                    <FormDescription>
                      Include a &quot;Yes/No&quot; question about prior experience.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="askForPhilosophy"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between border p-4 rounded-lg">
                  <div>
                    <FormLabel>Ask for Teaching Philosophy?</FormLabel>
                    <FormDescription>
                      Include a text area for their teaching approach.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="askForFirstAid"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between border p-4 rounded-lg">
                  <div>
                    <FormLabel>Ask about First Aid/CPR?</FormLabel>
                    <FormDescription>
                      Include a &quot;Yes/No&quot; question about certification.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="customQuestionText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Custom Question (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., What is your expected salary?"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    This will be added as a text input on the application form.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Save and Publish
          </Button>
        </div>
      </form>
    </Form>
  );
}
