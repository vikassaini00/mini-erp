"use client";

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

// Define the shape of a single entry for the timetable
interface TimetableEntry {
  entry_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  subject_name: string;
  teacher_name: string | null;
}

// Configuration constants
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const TIME_SLOTS = [
  { start: '09:00:00', end: '09:45:00' },
  { start: '09:45:00', end: '10:30:00' },
  { start: '10:30:00', end: '11:15:00' },
  { start: '11:15:00', end: '12:00:00' },
  // Add more time slots as needed
];

const formatTime = (timeStr: string | null): string => {
    if (!timeStr) return '';
    const date = new Date(`1970-01-01T${timeStr}Z`);
    return date.toLocaleTimeString('en-US', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', hour12: true });
};

export function SingleTimetableGrid({ entries }: { entries: TimetableEntry[] }) {
  return (
    <Card>
      <CardContent className="p-0">
        <div className="border rounded-lg overflow-x-auto">
          <table className="min-w-full divide-y">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase w-32">Time</th>
                {DAYS.map(day => <th key={day} className="px-6 py-3 text-left text-xs font-medium uppercase">{day}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y">
              {TIME_SLOTS.map(slot => (
                <tr key={slot.start}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{formatTime(slot.start)} - {formatTime(slot.end)}</td>
                  {DAYS.map((day, dayIndex) => {
                    const entry = entries.find(e => e.day_of_week === (dayIndex + 1) && e.start_time === slot.start);
                    return (
                      <td key={day} className="px-2 py-2 align-top h-24">
                        {entry && (
                          <div className="w-full h-full text-left p-2 rounded-md bg-blue-100">
                            <p className="font-bold text-blue-800">{entry.subject_name}</p>
                            <p className="text-xs text-blue-700">{entry.teacher_name || 'N/A'}</p>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}