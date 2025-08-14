// src/components/pdf/PdfIcons.tsx
// This file contains server-safe SVG icons for PDF generation.

import React from 'react';

// Common props for all our SVG icons to reduce repetition
const commonProps = {
  xmlns: "http://www.w3.org/2000/svg",
  width: "24",
  height: "24",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round" as "round",
  strokeLinejoin: "round" as "round",
};

// Paste the raw SVG code from lucide.dev for each icon
export const SchoolIcon = ({ className }: { className?: string }) => (
  <svg {...commonProps} className={className}><path d="M14 22v-4a2 2 0 1 0-4 0v4"/><path d="m18 10 4 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8l4-2"/><path d="M18 5v17"/><path d="M6 5v17"/><path d="M2 10h20"/><path d="m10 5 2-3 2 3"/><path d="M6 10s-2 2-2 5"/></svg>
);
export const UserIcon = ({ className }: { className?: string }) => (
  <svg {...commonProps} className={className}><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
);
export const BookOpenIcon = ({ className }: { className?: string }) => (
  <svg {...commonProps} className={className}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
);
export const CalendarIcon = ({ className }: { className?: string }) => (
  <svg {...commonProps} className={className}><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>
);
export const ZapIcon = ({ className }: { className?: string }) => (
    <svg {...commonProps} className={className}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
);
export const SmileIcon = ({ className }: { className?: string }) => (
    <svg {...commonProps} className={className}><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/></svg>
);
export const BookCopyIcon = ({ className }: { className?: string }) => (
    <svg {...commonProps} className={className}><path d="M2 12h4"/><path d="M2 18h4"/><path d="M14 4h4"/><path d="M14 10h4"/><path d="M14 18h4"/><rect width="8" height="18" x="6" y="3" rx="1"/><path d="M20 12h-2"/><path d="M20 6h-2"/></svg>
);
export const FileTextIcon = ({ className }: { className?: string }) => (
    <svg {...commonProps} className={className}><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>
);
export const PaletteIcon = ({ className }: { className?: string }) => (
    <svg {...commonProps} className={className}><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.668 0-.437-.18-.835-.47-1.125-.29-.289-.69-.467-1.128-.467-.926 0-1.668.746-1.668 1.668 0 .437.18.835.47 1.125.29.289.69.467 1.128.467.926 0 1.668-.746 1.668-1.668V12c0-5.5-4.5-10-10-10z"/></svg>
);
export const CheckSquareIcon = ({ className }: { className?: string }) => (
    <svg {...commonProps} className={className}><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
);
export const InfoIcon = ({ className }: { className?: string }) => (
    <svg {...commonProps} className={className}><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
);