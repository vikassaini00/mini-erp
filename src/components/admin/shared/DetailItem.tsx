// src/components/admin/shared/DetailItem.tsx

import React from 'react';

interface DetailItemProps {
  label: string;
  value: React.ReactNode;
}

export default function DetailItem({ label, value }: DetailItemProps) {
  return (
    <div>
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-base">{value || <span className="text-gray-400/80">Not Provided</span>}</p>
    </div>
  );
}