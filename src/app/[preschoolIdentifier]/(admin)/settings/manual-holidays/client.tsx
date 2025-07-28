"use client";

import { useEffect, useState } from "react";
import {
  fetchManualHolidays,
  saveManualHolidays,
} from "@/lib/actions/manualHolidayActions";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";

interface ManualHolidayClientPageProps {
  preschoolId: string;
}

export default function ManualHolidayClientPage({ preschoolId }: ManualHolidayClientPageProps) {
  const [holidays, setHolidays] = useState<{ date: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      const data = await fetchManualHolidays(preschoolId);
      setHolidays(data);
    }
    load();
  }, [preschoolId]);

  const updateHoliday = (index: number, key: "date" | "name", value: string) => {
    const updated = [...holidays];
    updated[index][key] = value;
    setHolidays(updated);
  };

  const addHoliday = () => {
    setHolidays([...holidays, { date: "", name: "" }]);
  };

  const deleteHoliday = (index: number) => {
    const updated = [...holidays];
    updated.splice(index, 1);
    setHolidays(updated);
  };

  const handleSave = async () => {
    setLoading(true);
    const result = await saveManualHolidays(preschoolId, holidays);
    setLoading(false);

    if (result.error) {
      toast.error("Failed to save holidays.");
    } else {
      toast.success("Holidays saved successfully.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Manual Holidays</h1>
        <p className="text-muted-foreground">
          Manage holidays for your preschool ({preschoolId}).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Holiday List</CardTitle>
          <CardDescription>Add, remove or update manual holidays.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {holidays.map((holiday, index) => (
            <div key={index} className="grid grid-cols-12 gap-4 items-end">
              <div className="col-span-4">
                <Label>Date (MM-DD)</Label>
                <Input
                  type="text"
                  value={holiday.date}
                  onChange={(e) => updateHoliday(index, "date", e.target.value)}
                />
              </div>
              <div className="col-span-6">
                <Label>Holiday Name</Label>
                <Input
                  type="text"
                  value={holiday.name}
                  onChange={(e) => updateHoliday(index, "name", e.target.value)}
                />
              </div>
              <div className="col-span-2">
                <Button variant="destructive" onClick={() => deleteHoliday(index)}>
                  Delete
                </Button>
              </div>
            </div>
          ))}
          <div className="flex items-center gap-4">
            <Button onClick={addHoliday} variant="outline">
              Add Holiday
            </Button>
            <Button onClick={handleSave} disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
