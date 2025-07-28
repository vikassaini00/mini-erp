"use client";

import React from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ChevronLeft, Share2, Settings, Copy } from 'lucide-react';
import type { VacancyDetails } from '@/lib/actions/recruitmentActions';

interface VacancyHeaderProps {
  vacancy: VacancyDetails;
  preschoolIdentifier: string;
}

export function VacancyHeader({ vacancy, preschoolIdentifier }: VacancyHeaderProps) {
  // ✅ THE FIX: Added the `preschoolIdentifier` to the URL string.
  const publicUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/careers/${preschoolIdentifier}/${vacancy.vacancy_id}` 
    : '';

  const handleCopy = () => {
    navigator.clipboard.writeText(publicUrl);
    toast.success("Link copied to clipboard!");
  };

  return (
    <div>
      <Link href={`/${preschoolIdentifier}/recruitment`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4">
        <ChevronLeft className="mr-1 h-4 w-4" />
        Back to All Vacancies
      </Link>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{vacancy.position_title}</h1>
          <p className="text-muted-foreground mt-1">
            Status: <span className="font-semibold text-primary">{vacancy.status}</span>
            {vacancy.published_at && ` • Published ${formatDistanceToNow(new Date(vacancy.published_at))} ago`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline"><Share2 className="mr-2 h-4 w-4" /> Share</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Share Vacancy</DialogTitle>
                <DialogDescription>Anyone with this link can view and apply for this job.</DialogDescription>
              </DialogHeader>
              <div className="flex items-center space-x-2">
                <Input id="link" defaultValue={publicUrl} readOnly />
                <Button type="button" size="sm" className="px-3" onClick={handleCopy}>
                  <span className="sr-only">Copy</span>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          <Button asChild variant="ghost" size="icon">
            <Link href={`/${preschoolIdentifier}/recruitment/vacancies/${vacancy.vacancy_id}/edit`}>
              <Settings className="h-5 w-5" />
              <span className="sr-only">Edit Vacancy</span>
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}