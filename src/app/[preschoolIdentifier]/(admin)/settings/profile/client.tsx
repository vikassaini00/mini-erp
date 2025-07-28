"use client";

import { useState, useTransition } from "react";
import {
  updatePreschoolPhoneNumber,
  type PreschoolProfileData,
} from "@/lib/actions/profileActions";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

interface ProfileClientPageProps {
  preschool: PreschoolProfileData;
}

export default function ProfileClientPage({ preschool }: ProfileClientPageProps) {
  const [phone, setPhone] = useState(preschool.phone || "");
  const [isPending, startTransition] = useTransition();

  const handleSave = () => {
    startTransition(async () => {
      const result = await updatePreschoolPhoneNumber(preschool.preschool_id, phone);
      if (!result.success) {
        toast.error("Failed to update phone number.", {
          description: result.message,
        });
      } else {
        toast.success("Phone number updated successfully.");
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Preschool Profile</h1>
        <p className="text-muted-foreground">
          You can update your preschool’s phone number. All other details are
          read-only.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile Details</CardTitle>
          <CardDescription>Basic information about your preschool.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Name</Label>
            <Input value={preschool.name} disabled />
          </div>

          <div>
            <Label>Email</Label>
            <Input value={preschool.email ?? "N/A"} disabled />
          </div>

          <div>
            <Label>Phone</Label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter phone number"
            />
          </div>

          <div>
            <Label>Established Date</Label>
            <Input value={preschool.established_date ?? "N/A"} disabled />
          </div>

          <div>
            <Label>License Number</Label>
            <Input value={preschool.license_number ?? "N/A"} disabled />
          </div>

          <div>
            <Label>Status</Label>
            <Input value={preschool.status} disabled />
          </div>

          <div>
            <Label>Created At</Label>
            <Input value={preschool.created_at} disabled />
          </div>

          <div>
            <Label>Updated At</Label>
            <Input value={preschool.updated_at} disabled />
          </div>

          <div>
            <Label>Slug</Label>
            <Input value={preschool.slug ?? "N/A"} disabled />
          </div>

          <Button onClick={handleSave} disabled={isPending}>
            {isPending ? "Saving..." : "Save Phone Number"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
