"use client";

import React, { useState, useTransition, useCallback } from 'react';
import { toast } from 'sonner';

// UI Imports
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Eye } from 'lucide-react';
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { format } from 'date-fns';

// Component and Action Imports
import { ApplicantDetailSheet } from './ApplicantDetailSheet';
import { VacancyHeader } from './VacancyHeader';
import { hireApplicantAction } from '@/lib/actions/recruitment/hireApplicant';
import type { VacancyDetails, ApplicantForPipeline } from '@/lib/actions/recruitmentActions';
import { updateApplicantStageAction } from '@/lib/actions/recruitmentActions';
import type {  ApplicantForPipelineWithDetails } from '@/lib/types/recruitmentTypes';
import { getApplicantsForStage } from '@/lib/actions/recruitment/getApplicant';

const PIPELINE_STAGES: ApplicantForPipeline['pipeline_stage'][] = ['Applied', 'Shortlisted', 'Interview', 'Offer Sent', 'Hired', 'Rejected'];

interface ATS_ClientProps {
  preschoolIdentifier: string;
  vacancy: VacancyDetails;
  initialApplicants: ApplicantForPipelineWithDetails[];
  initialTotalCount: number;
}


export function ATS_ApplicantDashboardClient({ preschoolIdentifier, vacancy, initialApplicants, initialTotalCount }: ATS_ClientProps) {
  const [activeStage, setActiveStage] = useState<ApplicantForPipeline['pipeline_stage']>('Applied');
  const [applicants, setApplicants] = useState<ApplicantForPipelineWithDetails[]>(initialApplicants);
  const [totalCount, setTotalCount] = useState(initialTotalCount);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoadingList, startListTransition] = useTransition();
  const [isUpdatingStage, startStageUpdateTransition] = useTransition();

  const [selectedApplicantId, setSelectedApplicantId] = useState<string | null>(null);
  const [isSheetOpen, setSheetOpen] = useState(false);

  const ITEMS_PER_PAGE = 10;
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  const fetchApplicants = useCallback((stage: ApplicantForPipeline['pipeline_stage'], page: number) => {
    startListTransition(async () => {
      setSelectedApplicantId(null);
      const { data, error } = await getApplicantsForStage({ vacancyId: vacancy.vacancy_id, stage, page, limit: ITEMS_PER_PAGE });
      if (error) { toast.error("Failed to load applicants", { description: error }); setApplicants([]); setTotalCount(0); } 
      else { setApplicants(data?.applicants || []); setTotalCount(data?.totalCount || 0); }
    });
  }, [vacancy.vacancy_id]);

  const handleTabChange = (stage: string) => {
    const newStage = stage as ApplicantForPipeline['pipeline_stage'];
    setActiveStage(newStage);
    setCurrentPage(1);
    fetchApplicants(newStage, 1);
  };

  const handlePageChange = (direction: 'next' | 'prev') => {
    const newPage = direction === 'next' ? currentPage + 1 : currentPage - 1;
    setCurrentPage(newPage);
    fetchApplicants(activeStage, newPage);
  };
  
  const handleViewProfileClick = (applicantId: string) => {
      setSelectedApplicantId(applicantId);
      setSheetOpen(true);
  }

  const handleStageChange = (applicantId: string, newStage: ApplicantForPipeline['pipeline_stage']) => {
    const applicantName = applicants.find(a => a.applicant_id === applicantId)?.full_name || 'the applicant';
    const actionToTake = async () => {
      if (newStage === 'Hired') return hireApplicantAction(applicantId);
      return updateApplicantStageAction({ applicantId, vacancyId: vacancy.vacancy_id, newStage });
    };
    if (newStage === 'Hired' && !confirm(`Are you sure you want to hire ${applicantName}? This will create a new staff profile.`)) return;
    
    startStageUpdateTransition(async () => {
      toast.info(`Moving ${applicantName} to ${newStage}...`);
      const result = await actionToTake();
      if (result.error) { toast.error(`Failed to move applicant: ${result.error}`); } 
      else {
        setSheetOpen(false);
        toast.success(`Moved ${applicantName} to ${newStage}. Refreshing list...`);
        fetchApplicants(activeStage, currentPage);
      }
    });
  };

  return (
    <div className="space-y-6">
      <VacancyHeader vacancy={vacancy} preschoolIdentifier={preschoolIdentifier} />

      <Tabs value={activeStage} onValueChange={handleTabChange}>
        <TabsList className="grid w-full grid-cols-6">
          {PIPELINE_STAGES.map(stage => (
            <TabsTrigger key={stage} value={stage} disabled={isLoadingList}>{stage}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="bg-white border rounded-lg">
        <div className="p-4 border-b">
          <div className="relative max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search applicants by name..." className="pl-8" />
          </div>
        </div>
        
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[250px]">Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Applied On</TableHead>
              <TableHead>Experience?</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoadingList ? (
              [...Array(5)].map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={5}><Skeleton className="h-8 w-full" /></TableCell>
                </TableRow>
              ))
            ) : applicants.length > 0 ? (
              applicants.map(app => (
                <TableRow key={app.applicant_id}>
                  <TableCell className="font-medium flex items-center gap-2">
                     <Avatar className="h-8 w-8">
                        <AvatarFallback>{app.full_name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    {app.full_name}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{app.email}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{format(new Date(app.applied_at), 'dd MMM, yyyy')}</TableCell>
                  <TableCell className="text-sm">{app.has_experience ? 'Yes' : 'No'}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => handleViewProfileClick(app.applicant_id)}>
                        <Eye className="mr-2 h-4 w-4" /> View
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">No applicants found in this stage.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <div className="p-2 border-t">
          <Pagination>
            <PaginationContent>
              <PaginationItem><PaginationPrevious onClick={() => { if (currentPage > 1 && !isLoadingList) handlePageChange('prev'); }} aria-disabled={currentPage === 1 || isLoadingList} className={ currentPage === 1 || isLoadingList ? "pointer-events-none opacity-50" : "cursor-pointer" } /></PaginationItem>
              <PaginationItem><span className="px-4 text-sm font-medium">Page {currentPage} of {totalPages > 0 ? totalPages : 1}</span></PaginationItem>
              <PaginationItem><PaginationNext onClick={() => { if (currentPage < totalPages && !isLoadingList) handlePageChange('next'); }} aria-disabled={currentPage === totalPages || isLoadingList} className={ currentPage === totalPages || isLoadingList ? "pointer-events-none opacity-50" : "cursor-pointer" } /></PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>
      
      <ApplicantDetailSheet
        vacancy={vacancy}
        selectedApplicantId={selectedApplicantId}
        isOpen={isSheetOpen}
        onStageChangeAction={handleStageChange}
        isUpdatingStage={isUpdatingStage}
        onOpenChangeAction={setSheetOpen}
      />
    </div>
  );
}