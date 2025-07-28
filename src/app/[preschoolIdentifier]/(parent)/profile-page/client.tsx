"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pencil, Phone, User, Home } from "lucide-react";

interface ParentProfile {
  first_name: string;
  last_name: string;
  email: string;
  phone_number?: string;
  address?: string;
  profile_image_url?: string;
}

export default function ParentProfileClientPage({
  profile,
}: {
  profile: ParentProfile;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    first_name: profile.first_name,
    last_name: profile.last_name,
    phone_number: profile.phone_number ?? "",
    address: profile.address ?? "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/parent/update-profile", {
      method: "POST",
      body: JSON.stringify(formData),
      headers: { "Content-Type": "application/json" },
    });

    setLoading(false);
    if (res.ok) {
      location.reload();
    } else {
      alert("Failed to update profile.");
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8">
      <Card className="shadow-md border dark:border-neutral-800 bg-gradient-to-b from-blue-50/60 to-white dark:from-neutral-900 dark:to-neutral-950">
        <CardHeader className="flex items-center justify-between border-b pb-4">
          <CardTitle className="text-2xl">Parent Profile</CardTitle>
          {!isEditing && (
            <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)}>
              <Pencil className="h-5 w-5 text-muted-foreground" />
            </Button>
          )}
        </CardHeader>

        <CardContent className="grid md:grid-cols-3 gap-6 py-6">
          {/* Left Column: Avatar + Email */}
          <div className="flex flex-col items-center text-center gap-4 col-span-1">
            <Avatar className="h-24 w-24 shadow-md">
              <AvatarImage src={profile.profile_image_url || ""} />
              <AvatarFallback>{profile.first_name?.[0]}</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-lg font-semibold">
                {profile.first_name} {profile.last_name}
              </h3>
              <p className="text-muted-foreground text-sm">{profile.email}</p>
            </div>
          </div>

          {/* Right Column: Info Fields */}
          <div className="md:col-span-2">
            {!isEditing ? (
              <div className="space-y-5">
                <ProfileField
                  icon={<User className="w-4 h-4 text-primary" />}
                  label="First Name"
                  value={profile.first_name}
                />
                <ProfileField
                  icon={<User className="w-4 h-4 text-primary" />}
                  label="Last Name"
                  value={profile.last_name}
                />
                <ProfileField
                  icon={<Phone className="w-4 h-4 text-primary" />}
                  label="Phone Number"
                  value={profile.phone_number || "Not provided"}
                />
                <ProfileField
                  icon={<Home className="w-4 h-4 text-primary" />}
                  label="Address"
                  value={profile.address || "Not provided"}
                />
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <Input
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  placeholder="First Name"
                />
                <Input
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  placeholder="Last Name"
                />
                <Input
                  name="phone_number"
                  value={formData.phone_number}
                  onChange={handleChange}
                  placeholder="Phone Number"
                />
                <Input
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Address"
                />
                <div className="flex justify-end gap-2">
                  <Button variant="outline" type="button" onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ProfileField({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-4 p-3 rounded-md bg-muted/50 dark:bg-neutral-800 shadow-sm">
      <div className="p-2 bg-primary/10 rounded-md">{icon}</div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="text-base font-semibold text-foreground">{value}</p>
      </div>
    </div>
  );
}
