"use client";

import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

// Define the shape of the form data
export interface AdmissionApplicationFormData {
  student_name: string;
  parent_name: string;
  phone: string;
  email: string;
  address: string;
  profession: string;
  languages_spoken: string[]; // After splitting by comma
  target_class_id: string;
}

export function AdmissionApplicationForm({
  classOptions,
  onSubmit,
}: {
  classOptions: { id: string; name: string }[];
  onSubmit: (formData: AdmissionApplicationFormData) => Promise<void>;
}) {
  const [formData, setFormData] = useState({
    student_name: "",
    parent_name: "",
    phone: "",
    email: "",
    address: "",
    profession: "",
    languages_spoken: "",
    target_class_id: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleClassChange = (value: string) => {
    setFormData({ ...formData, target_class_id: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      ...formData,
      languages_spoken: formData.languages_spoken
        .split(",")
        .map((l) => l.trim())
        .filter((l) => l.length > 0), // filter out empty strings
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>Student Name</Label>
        <Input name="student_name" value={formData.student_name} onChange={handleChange} required />
      </div>
      <div>
        <Label>Parent Name</Label>
        <Input name="parent_name" value={formData.parent_name} onChange={handleChange} required />
      </div>
      <div>
        <Label>Phone</Label>
        <Input name="phone" value={formData.phone} onChange={handleChange} />
      </div>
      <div>
        <Label>Email</Label>
        <Input name="email" value={formData.email} onChange={handleChange} />
      </div>
      <div>
        <Label>Address</Label>
        <Textarea name="address" value={formData.address} onChange={handleChange} />
      </div>
      <div>
        <Label>Profession</Label>
        <Input name="profession" value={formData.profession} onChange={handleChange} />
      </div>
      <div>
        <Label>Languages Spoken (comma-separated)</Label>
        <Input name="languages_spoken" value={formData.languages_spoken} onChange={handleChange} />
      </div>
      <div>
        <Label>Target Class</Label>
        <Select value={formData.target_class_id} onValueChange={handleClassChange}>
          <SelectTrigger>
            <SelectValue placeholder="Select class" />
          </SelectTrigger>
          <SelectContent>
            {classOptions.map((cls) => (
              <SelectItem key={cls.id} value={cls.id}>
                {cls.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button type="submit">Submit Application</Button>
    </form>
  );
}
