"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, ShieldCheck, Pill, Utensils } from "lucide-react";

import { ImmunizationTable } from "./ImmunizationTable";
import { ConditionsTable } from "./ConditionsTable";
import { GrowthLogTable } from "./GrowthLogTable";
import { IncidentLogTable } from "./IncidentLogTable";

import type {
  HealthRecordsClientProps,
  ImmunizationRecord,
  ConditionRecord,
  GrowthLogRecord,
  IncidentReport,
} from "@/lib/types/healthTypes";

export default function HealthRecordsClientPage({
  preschoolId,
  summaryData,
  initialImmunizationData,
  initialConditionsData,
  initialGrowthLogs,
  initialIncidents,
}: HealthRecordsClientProps) {
  // Cards to display summary counts with icons and highlight if important
  const summaryCards: {
    label: string;
    count: number;
    icon: React.ReactNode;
    important?: boolean;
  }[] = [
    {
      label: "Active Health Alerts",
      count: summaryData.alertsCount,
      icon: <AlertTriangle className="h-5 w-5 text-orange-500" />,
      important: summaryData.alertsCount > 0,
    },
    {
      label: "Due Vaccinations",
      count: summaryData.dueVaccinations,
      icon: <ShieldCheck className="h-5 w-5 text-blue-500" />,
      important: summaryData.dueVaccinations > 0,
    },
    {
      label: "Medications Today",
      count: summaryData.medicationsToday,
      icon: <Pill className="h-5 w-5 text-green-500" />,
    },
    {
      label: "Dietary Needs",
      count: summaryData.dietaryNeedsCount,
      icon: <Utensils className="h-5 w-5 text-purple-500" />,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Health & Wellness Hub</h1>
        <p className="text-muted-foreground">
          A centralized dashboard for all student health information.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <Card key={card.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.label}</CardTitle>
              {card.icon}
            </CardHeader>
            <CardContent>
              <div
                className={`text-2xl font-bold ${
                  card.important ? "text-orange-600" : ""
                }`}
              >
                {card.count}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="immunization" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="immunization">Immunization Tracker</TabsTrigger>
          <TabsTrigger value="conditions">Allergies & Conditions</TabsTrigger>
          <TabsTrigger value="growth">Growth Logs</TabsTrigger>
          <TabsTrigger value="incidents">Incident Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="immunization">
          <Card>
            <CardHeader>
              <CardTitle>Immunization Status</CardTitle>
              <CardDescription>
                All upcoming and overdue vaccinations for enrolled students.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ImmunizationTable
                data={initialImmunizationData as ImmunizationRecord[]}
                preschoolIdentifier={preschoolId}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="conditions">
          <Card>
            <CardHeader>
              <CardTitle>Allergies & Medical Conditions</CardTitle>
              <CardDescription>
                A list of all students with recorded health conditions or
                allergies.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ConditionsTable
                data={initialConditionsData as ConditionRecord[]}
                preschoolIdentifier={preschoolId}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="growth">
          <Card>
            <CardHeader>
              <CardTitle>Recent Growth & Development Logs</CardTitle>
              <CardDescription>
                The 20 most recently recorded height and weight measurements.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <GrowthLogTable
                data={initialGrowthLogs as GrowthLogRecord[]}
                preschoolIdentifier={preschoolId}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="incidents">
          <Card>
            <CardHeader>
              <CardTitle>Recent Incident & First Aid Reports</CardTitle>
              <CardDescription>
                The 20 most recently logged health incidents.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <IncidentLogTable
                data={initialIncidents as IncidentReport[]}
                preschoolIdentifier={preschoolId}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
