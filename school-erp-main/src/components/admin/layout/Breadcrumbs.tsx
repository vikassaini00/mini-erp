// src/components/admin/layout/Breadcrumbs.tsx
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import React from "react";

// A small utility function to format the segments into readable labels
const formatBreadcrumbSegment = (segment: string) => {
  // Check if it's a UUID (a common case for dynamic routes)
  const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(segment);
  if (isUUID) {
    return "Details"; // Or "View", "Profile", etc.
  }
  // Replace hyphens with spaces and capitalize
  return segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
};

export default function Breadcrumbs() {
  const pathname = usePathname();
  // Segments will be like: ['sunshine-school', 'admin', 'students', 'student-123', 'edit']
  const safePathname = pathname ?? "/";
  const segments = safePathname.split("/").filter(Boolean);

  // Don't show breadcrumbs on the dashboard itself or at the root of the admin section
  if (segments.length <= 2) {
    return null;
  }
  
  // We only want to map over the segments that come *after* '[preschoolIdentifier]/admin'
  const breadcrumbSegments = segments.slice(2);

  return (
    <nav aria-label="Breadcrumb" className="flex items-center text-sm text-muted-foreground mb-4">
      {/* Always link back to the main admin dashboard */}
      <Link href={`/${segments[0]}/admin-dashboard`} className="hover:text-primary">
        Dashboard
      </Link>
      
      {breadcrumbSegments.map((segment, index) => {
        // ✅ FIX 1: The full path to the current segment is the original segments
        // sliced up to the current index's position.
        // We add 3 because the original segments array includes '[preschoolIdentifier]' and 'admin'
        // plus the current segment.
        const href = `/${segments.slice(0, index + 3).join('/')}`;

        // ✅ FIX 2: A simpler and more robust way to check if it's the last item.
        const isLast = index === breadcrumbSegments.length - 1;

        return (
          <React.Fragment key={href}>
            <ChevronRight className="h-4 w-4 mx-1" />
            {isLast ? (
              // The last item is not a link, it's just text
              <span className="font-semibold text-foreground" aria-current="page">
                {formatBreadcrumbSegment(segment)}
              </span>
            ) : (
              // All other items are links
              <Link href={href} className="hover:text-primary">
                {formatBreadcrumbSegment(segment)}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}