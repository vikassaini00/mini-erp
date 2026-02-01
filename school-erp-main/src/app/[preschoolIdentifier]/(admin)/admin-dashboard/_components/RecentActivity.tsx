import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { ArrowRight, FileText, IndianRupee, UserPlus } from 'lucide-react';
import { Activity } from '@/lib/data/dashboard';

interface RecentActivityProps {
  activities: Activity[];
}

const iconMap = {
  inquiry: <UserPlus className="h-4 w-4" />,
  payment: <IndianRupee className="h-4 w-4" />,
  admission: <FileText className="h-4 w-4" />,
};

const formatDate = (dateString: string) => new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short'
}).format(new Date(dateString));

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest updates from across the school.</CardDescription>
      </CardHeader>
      <CardContent>
        {activities.length > 0 ? (
          <ul className="space-y-4">
            {activities.map((activity) => (
              <li key={activity.id} className="flex items-start space-x-4">
                <div className="bg-muted rounded-full p-2">
                  {iconMap[activity.type]}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{activity.description}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(activity.timestamp)}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground text-center">🎉 No recent activity to show.</p>
        )}
      </CardContent>
      {activities.length > 0 && (
         <CardFooter>
            <Button variant="ghost" size="sm" asChild className="w-full">
              <Link href={`/#`}> {/* Update with link to full activity log */}
                View all activity <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
        </CardFooter>
      )}
    </Card>
  );
}