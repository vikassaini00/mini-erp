"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CalendarDays, Cake, PersonStanding, Droplet, UserCheck, Fingerprint } from "lucide-react";
import type { ChildDashboardInfo } from "@/lib/actions/dashboardActions";

const ProfileInfoItem = ({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
}) => (
  <div className="flex items-center gap-3">
    <Icon className="h-5 w-5 text-muted-foreground flex-shrink-0" />
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium text-sm">{value || <span className="text-muted-foreground/70">N/A</span>}</p>
    </div>
  </div>
);

const InfoCard = ({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) => (
  <Card>
    <CardHeader className="pb-2">
      <CardTitle className="text-base font-semibold flex items-center gap-2">
        <Icon className="h-5 w-5 text-primary" />
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

export function ChildDashboardTabContent({
  childData,
}: {
  childData: ChildDashboardInfo;
}) {
  const calculateAge = (dob: string | null): string => {
    if (!dob) return "N/A";
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return `${age} years old`;
  };

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div className="p-6 flex flex-col sm:flex-row items-start gap-6">
          <Avatar className="h-24 w-24 border-2 border-primary/20 flex-shrink-0">
            <AvatarImage src={childData.profile_image_url || undefined} />
            <AvatarFallback className="text-4xl">
              {childData.first_name?.[0]}
              {childData.last_name?.[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex-grow">
            <h2 className="text-2xl font-bold">
              {childData.first_name} {childData.last_name}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Class: {childData.className || "Unassigned"}
            </p>
            <div className="mt-4 border-t pt-4 grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6">
              <ProfileInfoItem icon={UserCheck} label="Class Teacher" value={childData.classTeacherName || 'N/A'} />
              <ProfileInfoItem icon={Cake} label="Age" value={calculateAge(childData.date_of_birth)} />
              <ProfileInfoItem icon={PersonStanding} label="Gender" value={childData.gender} />
              <ProfileInfoItem icon={Droplet} label="Blood Group" value={childData.blood_group || 'N/A'} />
              <ProfileInfoItem icon={Fingerprint} label="APAAR ID" value={childData.apaar_id} />
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <InfoCard title="Today's At-a-Glance" icon={CalendarDays}>
            <div className="text-muted-foreground text-sm">No data available for today.</div>
          </InfoCard>
        </div>
      </div>
    </div>
  );
}
