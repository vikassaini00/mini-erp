//src/app/[preschoolIdentifier]/(admin)/admin-dashboard/client.tsx

"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  UserCog,
  DollarSign,
  CalendarDays,
  Megaphone,
  ArrowRight,
  ListChecks,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { PreschoolDashboardData } from "@/lib/types/preschoolDashboard";
interface PreschoolAdminDashboardClientProps {  
  data: PreschoolDashboardData;
}

function formatDate(dateString: string) {
  const options: Intl.DateTimeFormatOptions = { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric' 
  };
  return new Date(dateString).toLocaleDateString('en-US', options);
}

export default function PreschoolAdminDashboardClient({ data }: PreschoolAdminDashboardClientProps) {
  const { preschoolId, /* preschoolName not used */ stats, recentActivities, upcomingEventsPreview } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl bg-gradient-to-r from-blue-600 via-purple-500 to-pink-500 text-transparent bg-clip-text">
            Welcome, Admin!
          </h1>
          <p className="text-muted-foreground">Here&apos;s what&apos;s happening at your preschool today.</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/${preschoolId}/admissions/new`}>
            <Button className="transition-transform hover:scale-[1.03]">
              <Users className="mr-2 h-4 w-4" /> New Student Admission
            </Button>
          </Link>
          <Link href={`/${preschoolId}/fees/payments/new`}>
            <Button variant="secondary" className="transition-transform hover:scale-[1.03]">
              <DollarSign className="mr-2 h-4 w-4" /> Accept Payment
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard title="Active Students" value={stats.activeStudents.toString()} icon={<Users className="h-4 w-4" />} href={`/${preschoolId}/students`} />
        <StatCard title="Active Staff" value={stats.activeStaff.toString()} icon={<UserCog className="h-4 w-4" />} href={`/${preschoolId}/staff`} />
        <StatCard title="Upcoming Events" value={stats.upcomingEvents.toString()} icon={<CalendarDays className="h-4 w-4" />} href={`/${preschoolId}/manage-events`} />
        {stats.pendingTasks !== undefined && (
          <StatCard title="Pending Tasks" value={stats.pendingTasks.toString()} icon={<ListChecks className="h-4 w-4" />} href={`/${preschoolId}/tasks`} variant="warning" />
        )}
        {stats.unreadMessages !== undefined && (
          <StatCard title="Unread Messages" value={stats.unreadMessages.toString()} icon={<Megaphone className="h-4 w-4" />} href={`/${preschoolId}/communication`} variant="info" />
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest updates and actions within your preschool.</CardDescription>
          </CardHeader>
          <CardContent>
            {recentActivities.length > 0 ? (
              <motion.ul
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
                }}
                className="space-y-4"
              >
                {recentActivities.slice(0, 2).map((activity) => (
                  <motion.li
                    key={activity.id}
                    variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
                    className="flex items-start space-x-3"
                  >
                    <Avatar className="h-9 w-9 border">
                      <AvatarImage src={activity.actor?.avatar} alt={activity.actor?.name} />
                      <AvatarFallback>
                        {activity.actor?.name?.charAt(0) || activity.type.charAt(0).toUpperCase() || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium text-foreground">{activity.description}</p>
                      <p className="text-xs text-muted-foreground">{new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(activity.timestamp))}</p>
                    </div>
                  </motion.li>
                ))}
              </motion.ul>
            ) : (
              <p className="text-sm text-muted-foreground text-center">🎉 All caught up! No recent activity.</p>
            )}
          </CardContent>
        </Card>
        
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Events</CardTitle>
              <CardDescription>Plan ahead for important dates.</CardDescription>
            </CardHeader>
            <CardContent>
              {upcomingEventsPreview.length > 0 ? (
                <ul className="space-y-3">
                  {upcomingEventsPreview.map((event) => (
                    <li key={event.id} className="text-sm flex justify-between">
                      <span>{event.title}</span>
                      <span className="text-muted-foreground">{formatDate(event.date)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No upcoming events.</p>
              )}
            </CardContent>
            {upcomingEventsPreview.length > 0 && (
              <CardFooter className="pt-0">
                <Button variant="ghost" size="sm" asChild className="w-full">
                  <Link href={`/${preschoolId}/manage-events`}>
                    View all events <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

const MotionCard = motion.create(Card);

const StatCard = ({ title, value, icon, href, variant }: {
  title: string,
  value: string,
  icon: React.ReactNode,
  href: string,
  variant?: 'warning' | 'info'
}) => (
  <MotionCard
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: "easeOut" }}
    className="shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-300"
  >
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <div className={`h-5 w-5 ${variant === 'warning' ? 'text-orange-500' : variant === 'info' ? 'text-blue-500' : 'text-muted-foreground'}`}>
        {icon}
      </div>
    </CardHeader>
    <CardContent>
      <div className="text-3xl font-bold">{value}</div>
    </CardContent>
    {href && (
      <CardFooter>
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="w-full text-xs text-muted-foreground justify-start p-1 hover:bg-transparent"
        >
          <Link href={href}>View Details <ArrowRight className="ml-1 h-3 w-3" /></Link>
        </Button>
      </CardFooter>
    )}
  </MotionCard>
);
