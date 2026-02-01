// src/app/[preschoolIdentifier]/(parent)/health/client.tsx
"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ChildHealthData } from "@/lib/types/parentDashboardTypes";
import { ShieldCheck, Ban, Edit } from "lucide-react";
import { UpdateVaccinationDialog } from "./UpdateVaccinationDialog";

const getVaccineStatusVariant = (
  status: string | null
): "default" | "secondary" | "destructive" | "outline" => {
  switch (status?.toLowerCase()) {
    case "completed":
      return "default";
    case "overdue":
      return "destructive";
    case "upcoming":
      return "secondary";
    default:
      return "outline";
  }
};

function HealthInfoDisplay({
  data,
  preschoolId,
  parentAuthUserId,
}: {
  data: ChildHealthData;
  preschoolId: string;
  parentAuthUserId: string;
}) {
  const allergies =
    Array.isArray(data.allergies) && data.allergies.length > 0
      ? data.allergies.join(", ")
      : "None reported";

  const dietaryRestrictions =
    Array.isArray(data.dietary_restrictions) && data.dietary_restrictions.length > 0
      ? data.dietary_restrictions.join(", ")
      : "None reported";

  const vaccinations = Array.isArray(data.vaccinations) ? data.vaccinations : [];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Allergies Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Ban className="h-5 w-5 text-orange-500" /> Allergies & Dietary Needs
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div>
            <h4 className="font-semibold">Allergies</h4>
            <p className="text-muted-foreground">{allergies}</p>
          </div>
          <div>
            <h4 className="font-semibold">Dietary Restrictions</h4>
            <p className="text-muted-foreground">{dietaryRestrictions}</p>
          </div>
        </CardContent>
      </Card>

      {/* Vaccination Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ShieldCheck className="h-5 w-5 text-blue-500" /> Vaccination History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vaccine</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date Administered</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vaccinations.length > 0 ? (
                vaccinations.map((v, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{v.vaccine_name}</TableCell>
                    <TableCell>
                      <Badge variant={getVaccineStatusVariant(v.status)}>
                        {v.status || "Unknown"}
                      </Badge>
                    </TableCell>
                    <TableCell>{v.vaccination_date || "N/A"}</TableCell>
                    <TableCell className="text-right">
                      {["upcoming", "overdue"].includes(v.status?.toLowerCase() || "") && (
                        <UpdateVaccinationDialog
                          vaccination={v}
                          studentId={data.student_id}
                          preschoolId={preschoolId}
                          parentAuthUserId={parentAuthUserId}
                        >
                          <Button variant="outline" size="sm">
                            <Edit className="mr-2 h-3 w-3" />
                            Update
                          </Button>
                        </UpdateVaccinationDialog>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No vaccination records found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default function HealthClientPage({
  healthData,
  preschoolId,
  parentAuthUserId,
}: {
  healthData: ChildHealthData[];
  preschoolId: string;
  parentAuthUserId: string;
}) {
  const defaultTab = healthData[0]?.student_id;
  const hasMultipleChildren = healthData.length > 1;

  if (!Array.isArray(healthData) || healthData.length === 0)
    return <p>No student health data found.</p>;

  return (
    <>
      {hasMultipleChildren ? (
        <Tabs defaultValue={defaultTab} className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            {healthData.map((child) => (
              <TabsTrigger key={child.student_id} value={child.student_id} className="gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={child.profile_image_url || ""} />
                  <AvatarFallback>{child.first_name?.[0] || "?"}</AvatarFallback>
                </Avatar>
                {child.first_name}
              </TabsTrigger>
            ))}
          </TabsList>
          {healthData.map((child) => (
            <TabsContent key={child.student_id} value={child.student_id} className="mt-4">
              <HealthInfoDisplay
                data={child}
                preschoolId={preschoolId}
                parentAuthUserId={parentAuthUserId}
              />
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <HealthInfoDisplay
          data={healthData[0]}
          preschoolId={preschoolId}
          parentAuthUserId={parentAuthUserId}
        />
      )}
    </>
  );
}
