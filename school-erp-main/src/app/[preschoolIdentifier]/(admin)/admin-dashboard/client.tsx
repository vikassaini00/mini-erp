"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Users, UsersRound, DollarSign, CalendarDays, Megaphone, ListChecks } from "lucide-react"; // Added missing icons
import { MonthlyCollectionsChart } from "./_components/MonthlyCollectionsChart";
import { AdmissionsFunnel } from "./_components/AdmissionsFunnel";
import { StatCard } from "./_components/StatCard";

// Your FullDashboardData type definition
export interface FullDashboardData { // <-- Make sure this type is exported if page.tsx is importing it
  preschoolId: string;
  preschoolName: string; // Add this
  stats: any; // Ideally, type this properly
  admissionsFunnelData: { stage: string; value: number }[];
  monthlyCollectionsData: { month_start: string; total_collected: number }[];
  recentActivities: any[]; // Ideally, type this properly
  upcomingEventsPreview: any[]; // Add this and type it properly
}

export default function PreschoolAdminDashboardClient({ data }: { data: FullDashboardData }) {
  const { preschoolId, stats, admissionsFunnelData, monthlyCollectionsData, recentActivities } = data;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl bg-gradient-to-r from-blue-600 via-purple-500 to-pink-500 text-transparent bg-clip-text">
            Welcome, Admin!
          </h1>
          <p className="text-muted-foreground">Here's a high-level overview of your school.</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/${preschoolId}/admissions/new`}>
            <Button className="transition-transform duration-200 hover:-translate-y-px">
              <Users className="mr-2 h-4 w-4" /> New Student
            </Button>
          </Link>
          <Link href={`/${preschoolId}/fees/payments/new`}>
            <Button variant="secondary" className="transition-transform duration-200 hover:-translate-y-px">
              <DollarSign className="mr-2 h-4 w-4" /> Accept Payment
            </Button>
          </Link>
        </div>
      </div>

      {/* Stat Cards Section - Now it will correctly find and "read" the component */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard 
          title="Active Students" 
          value={stats.activeStudents.toString()} 
          icon={<Users className="h-4 w-4" />} 
          href={`/${preschoolId}/students`} 
          variant="students" 
        />
        <StatCard 
          title="Active Staff" 
          value={stats.activeStaff.toString()} 
          icon={<UsersRound className="h-4 w-4" />} 
          href={`/${preschoolId}/staff`} 
          variant="staff" 
        />
        <StatCard 
          title="Upcoming Events" 
          value={stats.upcomingEvents.toString()} 
          icon={<CalendarDays className="h-4 w-4" />} 
          href={`/${preschoolId}/manage-events`} 
          variant="events" 
        />
        {stats.pendingTasks !== undefined && (
          <StatCard 
            title="Pending Tasks" 
            value={stats.pendingTasks.toString()} 
            icon={<ListChecks className="h-4 w-4" />} 
            href={`/${preschoolId}/tasks`} 
            variant="tasks" 
          />
        )}
        {stats.unreadMessages !== undefined && (
          <StatCard 
            title="Unread Messages" 
            value={stats.unreadMessages.toString()} 
            icon={<Megaphone className="h-4 w-4" />} 
            href={`/${preschoolId}/communication`} 
            variant="messages" 
          />
        )}
      </div>


      {/* Charts and Activity Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MonthlyCollectionsChart data={monthlyCollectionsData} />
        </div>
        <div>
          <AdmissionsFunnel data={admissionsFunnelData} />
        </div>
        
      </div>
    </div>
  );
}

// ⛔️ MAKE SURE YOU HAVE DELETED THE `const StatCard = (...) => (...)` DEFINITION FROM THIS FILE