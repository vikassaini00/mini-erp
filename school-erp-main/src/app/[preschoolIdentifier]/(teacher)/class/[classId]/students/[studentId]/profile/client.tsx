// src/app/[preschoolIdentifier]/(teacher)/student/[studentId]/profile/client.tsx
"use client";

import React, { useState } from "react";
// FIX 1: Correct the import path to get types from the type definition file.
import type { StudentProfileData } from "@/lib/types/studentTypes"; 
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Phone, Mail, User, ShieldAlert, HeartPulse,  BookOpen, StickyNote } from "lucide-react";

interface StudentProfileClientProps {
  profileData: StudentProfileData;
}

export default function StudentProfileClientPage({ profileData }: StudentProfileClientProps) {
  const { student, className, guardians, latestLog, teacherNote } = profileData;
  const [privateNote, setPrivateNote] = useState(teacherNote || "");

  const calculateAge = (dob: string | null): string => {
    if (!dob) return "N/A";
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    const months = (today.getMonth() + 12 - birthDate.getMonth()) % 12;
    return `${age} yrs, ${months} mos`;
  };

  return (
    <div className="space-y-6">
      {/* --- Profile Header --- */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <Avatar className="h-24 w-24 border-2 border-primary">
          <AvatarImage src={student.profile_image_url || undefined} alt={`${student.first_name}`} />
          <AvatarFallback className="text-3xl">
            {student.first_name?.[0]}{student.last_name?.[0]}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-3xl font-bold">{student.first_name} {student.last_name}</h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground mt-1">
            <span>Age: {calculateAge(student.date_of_birth)}</span>
            <span>Class: {className || 'N/A'}</span>
            {student.status && <Badge>{student.status}</Badge>}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          {/* --- Guardian & Emergency Contacts --- */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><User className="h-5 w-5"/>Guardian Contacts</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {guardians.map((g, i) => (
                <div key={i} className="p-3 border rounded-md">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{g.first_name} {g.last_name}</p>
                      <p className="text-sm text-muted-foreground">{g.relationship_type}</p>
                    </div>
                    {g.is_primary_contact && <Badge variant="outline">Primary</Badge>}
                  </div>
                  <div className="flex items-center gap-4 mt-2">
                    {g.phone_number && <a href={`tel:${g.phone_number}`}><Button variant="outline" size="sm"><Phone className="mr-2 h-4 w-4"/>Call</Button></a>}
                    {g.email && <a href={`mailto:${g.email}`}><Button variant="outline" size="sm"><Mail className="mr-2 h-4 w-4"/>Email</Button></a>}
                  </div>
                </div>
              ))}
              {student.emergency_contact_name && (
                <div className="p-3 border-2 border-destructive/50 rounded-md bg-destructive/5">
                  <p className="font-semibold text-destructive flex items-center gap-2"><ShieldAlert className="h-4 w-4"/>Emergency Contact</p>
                  <p className="font-medium mt-1">{student.emergency_contact_name}: {student.emergency_contact_phone}</p>
                </div>
              )}
            </CardContent>
          </Card>

           {/* --- Medical & Health Information --- */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><HeartPulse className="h-5 w-5"/>Health Information</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between"><strong>Allergies:</strong> <span className="text-right">{student.allergies || 'None reported'}</span></div>
              <div className="flex justify-between"><strong>Medical Conditions:</strong> <span className="text-right">{student.medical_conditions || 'None reported'}</span></div>
              <div className="flex justify-between"><strong>Blood Group:</strong> <span className="text-right">{student.blood_group || 'N/A'}</span></div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {/* --- Most Recent Daily Log --- */}
          {latestLog && (
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5"/>Most Recent Log ({new Date(latestLog.log_date).toLocaleDateString()})</CardTitle></CardHeader>
              <CardContent>
                <h4 className="font-semibold">{latestLog.activity_type}</h4>
                <p className="text-sm text-muted-foreground mt-1">{latestLog.description}</p>
              </CardContent>
            </Card>
          )}

          {/* --- Private Teacher Notes --- */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><StickyNote className="h-5 w-5"/>My Private Notes</CardTitle></CardHeader>
            <CardContent>
              <Textarea
                value={privateNote}
                onChange={(e) => setPrivateNote(e.target.value)}
                placeholder="Notes only you can see... e.g., 'Responds well to puzzles'"
                rows={5}
              />
              <Button size="sm" className="mt-2" disabled>Save Notes</Button>
              <p className="text-xs text-muted-foreground mt-1">This note is only visible to you.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}