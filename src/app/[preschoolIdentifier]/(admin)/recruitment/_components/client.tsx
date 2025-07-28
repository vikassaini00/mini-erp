"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClipboardPen, PlusCircle, Users, Briefcase } from "lucide-react";
import type { VacancyWithApplicantCount } from "@/lib/actions/recruitmentActions";
import { format } from 'date-fns';

interface RecruitmentDashboardClientProps {
  preschoolIdentifier: string;
  initialVacancies: VacancyWithApplicantCount[];
}

// Helper component for the status badge
const StatusBadge = ({ status }: { status: VacancyWithApplicantCount['status'] }) => {
  let variant: "default" | "secondary" | "destructive" | "outline";
  switch (status) {
    case "Published":
      variant = "default";
      break;
    case "Draft":
      variant = "secondary";
      break;
    case "Closed":
      variant = "outline";
      break;
    case "Archived":
      variant = "destructive";
      break;
    default:
      variant = "secondary";
  }

  return <Badge variant={variant}>{status}</Badge>;
};


// Helper component for each vacancy card
const VacancyCard = ({ vacancy, preschoolIdentifier }: { vacancy: VacancyWithApplicantCount, preschoolIdentifier: string }) => {
  return (
    <Link href={`/${preschoolIdentifier}/recruitment/vacancies/${vacancy.vacancy_id}`}>
      <Card className="hover:border-primary/80 hover:ring-1 hover:ring-primary/50 transition-all duration-200">
        <CardHeader>
          <div className="flex justify-between items-start">
            <CardTitle className="text-lg">{vacancy.position_title}</CardTitle>
            <StatusBadge status={vacancy.status} />
          </div>
          <CardDescription>
            Posted on: {format(new Date(vacancy.created_at), 'dd MMM, yyyy')}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-between items-center text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4" />
            <span>{vacancy.employment_type}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span>{vacancy.applicant_count} Applicants</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};


export function RecruitmentDashboardClient({
  preschoolIdentifier,
  initialVacancies,
}: RecruitmentDashboardClientProps) {

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl flex items-center gap-2">
            <ClipboardPen className="h-7 w-7" />
            Staff Recruitment
          </h1>
          <p className="text-muted-foreground">
            Manage job openings and candidate applications.
          </p>
        </div>
        <Link href={`/${preschoolIdentifier}/recruitment/vacancies/new`}>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Post New Vacancy
          </Button>
        </Link>
      </div>

      {/* Vacancy List */}
      {initialVacancies.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {initialVacancies.map((vacancy) => (
            <VacancyCard key={vacancy.vacancy_id} vacancy={vacancy} preschoolIdentifier={preschoolIdentifier} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <h3 className="text-lg font-semibold">No Vacancies Found</h3>
          <p className="text-muted-foreground mt-2">
            Get started by posting your first job opening.
          </p>
          <Button asChild className="mt-4">
             <Link href={`/${preschoolIdentifier}/recruitment/vacancies/new`}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Post New Vacancy
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}