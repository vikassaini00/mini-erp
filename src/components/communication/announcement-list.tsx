"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image"; // ✅ Optimized Image component

// Type Definitions
interface Announcement {
  id: string;
  title: string;
  content: string;
  created_at: string;
  author: {
    full_name: string;
    avatar_url: string;
  } | null;
  recipient_count: number;
}

interface AnnouncementListProps {
  announcements: Announcement[];
  preschoolId: string;
}

export const AnnouncementList: React.FC<AnnouncementListProps> = ({
  announcements,
  preschoolId,
}) => {
  if (!announcements || announcements.length === 0) {
    return <p className="text-center text-gray-500 mt-8">No announcements found.</p>;
  }

  return (
    <div className="space-y-4">
      {announcements.map((announcement) => (
        <Link
          href={`/${preschoolId}/admin-communication/announcements/${announcement.id}`}
          key={announcement.id}
          className="block p-4 bg-white rounded-lg border hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">{announcement.title}</h3>
              <p className="text-sm text-gray-500 mt-1 truncate">
                {announcement.content}
              </p>
            </div>
            <div className="text-right ml-4 flex-shrink-0">
              <p className="text-xs text-gray-400">
                {new Date(announcement.created_at).toLocaleDateString()}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {announcement.recipient_count} recipients
              </p>
            </div>
          </div>

          {announcement.author && (
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
              <Image
                src={announcement.author.avatar_url}
                alt={announcement.author.full_name}
                width={24}
                height={24}
                className="rounded-full"
              />
              <span className="text-xs text-gray-600">
                {announcement.author.full_name}
              </span>
            </div>
          )}
        </Link>
      ))}
    </div>
  );
};
