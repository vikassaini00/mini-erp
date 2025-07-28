export interface PreschoolDashboardData {
  preschoolId: string;
  preschoolName: string;
  stats: {
    activeStudents: number;
    activeStaff: number;
    upcomingEvents: number;
    pendingTasks?: number;
    unreadMessages?: number;
  };
  recentActivities: Array<{
    id: string;
    type: string;
    description: string;
    timestamp: string;
    actor?: { name: string; avatar?: string };
  }>;
  upcomingEventsPreview: Array<{
    id: string;
    title: string;
    date: string;
  }>;
}
