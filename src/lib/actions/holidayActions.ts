// src/lib/actions/holidayActions.ts

"use server";

import { unstable_cache as cache } from "next/cache";

const MANUAL_HOLIDAYS: Record<string, string> = {
  "01-01": "New Year's Day (School Closed)",
  "01-14": "Makar Sankranti Celebration",
  "01-26": "Republic Day Celebration",
  "02-14": "Valentine's Day Celebration",
  "03-08": "Holi Festival Celebration",
  "03-20": "Spring Equinox Celebration",
  "05-15": "Summer Vacation Begins",
  "07-10": "Test Holiday — Server Integration Success",
  "08-15": "Independence Day",
  "09-05": "Teachers' Day Celebration",
  "10-02": "Gandhi Jayanti",
  "11-14": "Children's Day Fete",
  "12-24": "Winter Break Begins",
  "12-25": "Christmas Celebration",
  "12-31": "New Year's Eve Celebration",
};

const GOOGLE_CALENDAR_API_KEY = process.env.GOOGLE_CALENDAR_API_KEY;
const INDIAN_HOLIDAYS_CALENDAR_ID =
  "en.indian%23holiday%40group.v.calendar.google.com";

interface CalendarEvent {
  summary: string;
}

export const getTodaysHoliday = cache(
  async (): Promise<string | null> => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const todayMMDD = `${month}-${day}`;
    const todayStr = `${year}-${month}-${day}`;

    // 🟡 Manual override for known fixed holidays
    if (MANUAL_HOLIDAYS[todayMMDD]) {
      return `📌 Today's Event: ${MANUAL_HOLIDAYS[todayMMDD]}`;
    }

    // 🔒 Skip if API key is not set
    if (!GOOGLE_CALENDAR_API_KEY) return null;

    // 🕒 Prepare date range for Google Calendar query (1 day)
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    const tomorrowStr = `${tomorrow.getFullYear()}-${String(
      tomorrow.getMonth() + 1
    ).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;

    // 🌐 Build the Google Calendar API URL
    const url = new URL(
      `https://www.googleapis.com/calendar/v3/calendars/${INDIAN_HOLIDAYS_CALENDAR_ID}/events`
    );
    url.searchParams.append("key", GOOGLE_CALENDAR_API_KEY);
    url.searchParams.append("timeMin", `${todayStr}T00:00:00Z`);
    url.searchParams.append("timeMax", `${tomorrowStr}T00:00:00Z`);
    url.searchParams.append("singleEvents", "true");
    url.searchParams.append("maxResults", "5");
    url.searchParams.append("timeZone", "Asia/Kolkata");

    try {
      const response = await fetch(url.toString(), {
        next: { revalidate: 86400 }, // cache for 1 day
      });

      if (!response.ok) return null;

      const data = await response.json();

      if (Array.isArray(data.items) && data.items.length > 0) {
        const holidayNames = data.items
          .map((event: CalendarEvent) => event.summary)
          .join(" / ");
        return `🎉 Happy ${holidayNames}!`;
      }

      return null;
    } catch (err) {
      console.error("Failed to fetch Google holiday calendar:", err);
      return null;
    }
  },
  ["todays-holiday-v4"],
  {
    tags: [`holiday-${new Date().toISOString().split("T")[0]}`],
  }
);
