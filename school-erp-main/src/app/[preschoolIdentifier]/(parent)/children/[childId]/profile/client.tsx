// src/app/[preschoolIdentifier]/(parent)/children/[childId]/profile/client.tsx

"use client";
import Image from "next/image";
import React from "react";

type ChildProfile = {
  student_id: string;
  first_name: string;
  last_name: string;
  gender?: string;
  dob?: string;
  blood_group?: string;
  profile_image_url?: string | null; 
};

export default function ChildProfileClientPage({
  child,
}: {
  child: ChildProfile;
}) {
  return (
    <div className="bg-white shadow-sm rounded-lg p-6 space-y-4">
      <div className="flex items-center space-x-4">
        {child.profile_image_url ? (
          <Image
            src={child.profile_image_url}
            alt="Child Profile"
            width={128}
            height={128}
            style={{ width: "6rem", height: "6rem" }} // Ensures consistent layout
            loading="lazy"
            className="rounded-md object-cover"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xl font-bold">
            {child.first_name?.[0]}
          </div>
        )}
        <div>
          <h2 className="text-2xl font-semibold">
            {child.first_name} {child.last_name}
          </h2>
          <p className="text-sm text-muted-foreground">{child.student_id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 text-sm">
        <div>
          <p className="text-muted-foreground">Gender</p>
          <p>{child.gender || "N/A"}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Date of Birth</p>
          <p>{child.dob ? new Date(child.dob).toLocaleDateString() : "N/A"}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Blood Group</p>
          <p>{child.blood_group || "N/A"}</p>
        </div>
      </div>
    </div>
  );
}
