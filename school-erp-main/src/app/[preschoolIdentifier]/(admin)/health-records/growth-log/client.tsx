"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectItem, SelectTrigger, SelectContent, SelectValue
} from "@/components/ui/select";
import {
  Card, CardHeader, CardTitle, CardContent
} from "@/components/ui/card";
import {
  Table, TableHeader, TableRow, TableHead,
  TableBody, TableCell
} from "@/components/ui/table";
import { createGrowthEntry } from "@/lib/actions/health";
import { toast } from "sonner";
import { format } from "date-fns";

type StudentBasic = {
  student_id: string;
  first_name: string;
  last_name: string;
};

type GrowthLogEntry = {
  growth_log_id: string;
  record_date: string;
  student_name: string;
  height_cm: number | null;
  weight_kg: number | null;
};


export default function GrowthEntryForm({
  preschoolId,
  students,
  recentLogs
}: {
  preschoolId: string;
  students: StudentBasic[];
  recentLogs: GrowthLogEntry[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    student_id: "",
    record_date: new Date().toISOString().split("T")[0],
    height_cm: "",
    weight_kg: ""
  });

  const handleSubmit = async () => {
    const success = await createGrowthEntry(preschoolId, form);
    if (success) {
      toast.success("Growth record added");
      router.refresh(); // Optional: refresh data
    } else {
      toast.error("Failed to add growth record");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <Button variant="outline" onClick={() => router.back()}>
          ← Back
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Growth Entry</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select onValueChange={(v) => setForm({ ...form, student_id: v })}>
            <SelectTrigger>
              <SelectValue placeholder="Select Student" />
            </SelectTrigger>
            <SelectContent>
              {students.map((s) => (
                <SelectItem key={s.student_id} value={s.student_id}>
                  {s.first_name} {s.last_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            type="date"
            value={form.record_date}
            onChange={(e) => setForm({ ...form, record_date: e.target.value })}
          />
          <Input
            type="number"
            placeholder="Height (cm)"
            value={form.height_cm}
            onChange={(e) => setForm({ ...form, height_cm: e.target.value })}
          />
          <Input
            type="number"
            placeholder="Weight (kg)"
            value={form.weight_kg}
            onChange={(e) => setForm({ ...form, weight_kg: e.target.value })}
          />
          <Button onClick={handleSubmit}>Submit</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Entries</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Height</TableHead>
                <TableHead>Weight</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentLogs.map((log) => (
                <TableRow key={log.growth_log_id}>
                  <TableCell>{format(new Date(log.record_date), "dd/MM/yyyy")}</TableCell>
                  <TableCell>{log.student_name}</TableCell>
                  <TableCell>{log.height_cm ?? "-"} cm</TableCell>
                  <TableCell>{log.weight_kg ?? "-"} kg</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
