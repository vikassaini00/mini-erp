// src/app/[preschoolIdentifier]/(admin)/admin-dashboard/_components/StatCard.tsx
"use client";

import React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils"; // Import the 'cn' utility for conditional classes

// ✅ Define a type for our variants to get autocompletion and type safety
type CardVariant = 'default' | 'students' | 'staff' | 'events' | 'tasks' | 'messages';

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  href: string;
  // ✅ Update the variant prop to use our new type
  variant?: CardVariant;
}

// ✅ Create a mapping for styles. This makes the component cleaner and easier to manage.
const variantStyles: Record<CardVariant, { bg: string; text: string }> = {
  default: {
    bg: "bg-background",
    text: "text-muted-foreground",
  },
  students: {
    bg: "bg-sky-50 dark:bg-sky-900/30",
    text: "text-sky-700 dark:text-sky-400",
  },
  staff: {
    bg: "bg-violet-50 dark:bg-violet-900/30",
    text: "text-violet-700 dark:text-violet-400",
  },
  events: {
    bg: "bg-amber-50 dark:bg-amber-900/30",
    text: "text-amber-700 dark:text-amber-500",
  },
  tasks: {
    bg: "bg-rose-50 dark:bg-rose-900/30",
    text: "text-rose-700 dark:text-rose-400",
  },
  messages: {
    bg: "bg-teal-50 dark:bg-teal-900/30",
    text: "text-teal-700 dark:text-teal-400",
  },
};

export function StatCard({ title, value, icon, href, variant = 'default' }: StatCardProps) {
  // ✅ Get the specific styles for the chosen variant
  const styles = variantStyles[variant] || variantStyles.default;

  return (
    // ✅ Apply the background color to the main Card component using `cn`
    <Card className={cn("shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-px", styles.bg)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        {/* We can keep the title default or apply color, let's keep it default for now */}
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {/* ✅ Apply the text/icon color */}
        <div className={cn("h-5 w-5", styles.text)}>
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        {/* ✅ Apply the text color to the main value for emphasis */}
        <div className={cn("text-3xl font-bold", styles.text)}>{value}</div>
      </CardContent>
      {href && (
        <CardFooter className="pt-0">
          <Button
            variant="ghost"
            size="sm"
            asChild
            // ✅ Apply the color to the link as well for consistency
            className={cn("w-full text-xs justify-start p-1 hover:bg-transparent -ml-1", styles.text, "opacity-80 hover:opacity-100")}
          >
            <Link href={href} aria-label={`View details for ${title}`}>
              View Details <ArrowRight className="ml-1 h-3 w-3" />
            </Link>
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}