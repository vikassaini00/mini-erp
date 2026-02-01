"use client";

import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Edit,
  User,
  Briefcase,
  Phone,
} from "lucide-react";
import { ParentEditForm } from "./ParentEditForm";
import type { AdminParentProfileData } from "@/lib/types/parentTypes";


type InfoItemProps = {
  icon: React.ElementType;
  label: string;
  value?: string | null;
};

const InfoItem: React.FC<InfoItemProps> = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3">
    <Icon className="h-5 w-5 text-muted-foreground mt-0.5" />
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium text-sm">{value || "N/A"}</p>
    </div>
  </div>
);

type ParentProfileClientPageProps = {
  initialProfileData: AdminParentProfileData;
};

export default function ParentProfileClientPage({
  initialProfileData,
}: ParentProfileClientPageProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState(initialProfileData);

  const handleEditSuccess = (updatedData?: AdminParentProfileData) => {
    if (updatedData) setProfile(updatedData);
    setIsEditing(false);
  };

  if (!profile) return <div>Loading profile...</div>;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20 border">
                <AvatarImage src={profile.profile_image_url || ""} />
                <AvatarFallback className="text-2xl">
                  {profile.first_name?.[0]}
                  {profile.last_name?.[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-2xl font-bold">
                  {profile.first_name} {profile.last_name}
                </h2>
                <p className="text-muted-foreground">{profile.email || "N/A"}</p>
                <Badge
                  variant={profile.is_active ? "default" : "destructive"}
                  className="mt-2"
                >
                  {profile.is_active ? "Active" : "Inactive"}
                </Badge>
              </div>
            </div>
            {!isEditing && (
              <Button
                variant="outline"
                onClick={() => setIsEditing(true)}
              >
                <Edit className="mr-2 h-4 w-4" /> Edit Profile
              </Button>
            )}
          </div>
        </CardHeader>
        {isEditing ? (
          <CardContent>
            <ParentEditForm
              initialData={{ ...profile, email: profile.email ?? null }}
              onCancel={() => setIsEditing(false)}
              onSuccess={handleEditSuccess}
            />
          </CardContent>
        ) : (
          <CardContent className="mt-4 border-t pt-6 grid md:grid-cols-2 gap-6">
            <InfoItem
              icon={Phone}
              label="Phone Number"
              value={profile.phone_number}
            />
            <InfoItem
              icon={Briefcase}
              label="Occupation"
              value={profile.occupation}
            />
            <div className="md:col-span-2">
              <InfoItem
                icon={User}
                label="Linked Children"
                value={
                  profile.children.length
                    ? profile.children
                        .map((c) => `${c.name} (${c.class_name})`)
                        .join(", ")
                    : "No linked children"
                }
              />
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
