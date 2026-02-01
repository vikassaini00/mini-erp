import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
// ✅ Import BOTH new server actions
import { fetchUserNotificationsByIdAndRole } from "@/lib/actions/notifications/fetch-by-user";
import { fetchBroadcastNotificationsAction } from "@/lib/actions/notifications/fetch-broadcasts";
import { type TeacherCommunicationData } from "@/lib/types/communication";
import { TeacherCommunicationClient } from "./client";
import PageHeader from "@/components/admin/layout/PageHeader";

export default async function TeacherCommunicationPage({ params }: { params:Promise< { preschoolIdentifier: string }>}) {
    const { preschoolIdentifier } = await params;

    // 1. Fetch layout and authorization data
    const layoutData = await getSharedLayoutData(preschoolIdentifier);
    // Ensure the user is a teacher or has appropriate permissions
    if (!layoutData || !['admin', 'teacher'].includes(layoutData.role)) {
        notFound();
    }

    const preschoolId = layoutData.preschool.id;
    const userId = layoutData.user.id; // The auth user ID
    const userRole = layoutData.role;

    // 2. Fetch all required communication data in parallel for performance
    const [directNotifications, broadcastNotifications] = await Promise.all([
        fetchUserNotificationsByIdAndRole(userId, userRole),
        fetchBroadcastNotificationsAction(preschoolId),
    ]);

    const communicationData: TeacherCommunicationData = {
        directNotifications,
        broadcastNotifications,
    };

    // 3. Pass the consolidated data object to the client component
    return (
        <div className="space-y-6">
            <PageHeader
                title="Communication Center"
                description="View all your messages, announcements, and alerts in one place."
            />
            <TeacherCommunicationClient data={communicationData} />
        </div>
    );
}