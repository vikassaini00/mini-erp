"use client";

import React from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, ArrowRight, AlertCircle, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const iconMap = {
  BookOpen,
  ArrowRight,
  AlertCircle,
  Users,
};

export interface TeacherClassInfo {
  class_id: string;
  name: string;
  section?: string | null;
  student_count: number;
  room_number?: string | null;
  iconName?: keyof typeof iconMap; // optional iconName string
}

interface TeacherDashboardClientProps {
  preschoolIdentifier: string;
  teacherName: string;
  assignedClasses: TeacherClassInfo[];
}

export default function TeacherDashboardClientPage({
  preschoolIdentifier,
  teacherName,
  assignedClasses,
}: TeacherDashboardClientProps) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome, {teacherName}!</h1>
        <p className="text-muted-foreground mt-1">
          {assignedClasses.length > 0
            ? "Here are your assigned classes. Select a class to manage its details."
            : "It appears you are not currently assigned to any active classes."}
        </p>
      </div>

      {assignedClasses.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {assignedClasses.map((cls) => {
            const Icon = cls.iconName ? iconMap[cls.iconName] : BookOpen;
            return (
              <Card
                key={cls.class_id}
                className="flex flex-col hover:shadow-xl transition-shadow duration-200 ease-in-out dark:hover:border-primary/50"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-xl font-semibold flex items-center gap-2">
                      {Icon && <Icon className="h-5 w-5 text-primary shrink-0" />}
                      <span className="truncate" title={cls.name}>
                        {cls.name}
                      </span>
                    </CardTitle>
                    {cls.section && (
                      <Badge variant="secondary" className="text-xs shrink-0 whitespace-nowrap">
                        {cls.section}
                      </Badge>
                    )}
                  </div>
                  <CardDescription className="text-xs pt-1 flex items-center gap-1">
                    <Users className="h-3 w-3 text-muted-foreground" /> {cls.student_count} student
                    {cls.student_count !== 1 ? "s" : ""}
                    {cls.room_number && <span className="text-muted-foreground">· Room {cls.room_number}</span>}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow pt-0 pb-4">
                  <p className="text-sm text-muted-foreground">
                    Access attendance, daily logs, assessments, and more for this class.
                  </p>
                </CardContent>
                <CardFooter className="border-t dark:border-neutral-800 pt-4">
                  <Link href={`/${preschoolIdentifier}/class/${cls.class_id}/overview`} className="w-full">
                    <Button size="sm" variant="default" className="w-full">
                      Manage Class <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="mt-6">
          <CardContent className="p-10 text-center flex flex-col items-center">
            <AlertCircle className="h-16 w-16 text-muted-foreground mb-6" />
            <p className="font-semibold text-xl">No Active Classes Found</p>
            <p className="text-muted-foreground mt-2 max-w-md mx-auto">
              You are not currently assigned to any active classes. If you believe this is an error,
              please contact your school administrator to get assigned.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
