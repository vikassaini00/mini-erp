"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useCallback, useState, useEffect } from "react";

interface LeadsTableToolbarProps {
  assignableUsers?: { id: string; name: string }[];
  statuses?: string[];
}

export function LeadsTableToolbar({
  assignableUsers = [],
  statuses = [],
}: LeadsTableToolbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Helper to safely access searchParams
  const getSafeSearchParams = () => searchParams ?? new URLSearchParams();

  const [searchValue, setSearchValue] = useState(getSafeSearchParams().get("query") || "");

  useEffect(() => {
    const timer = setTimeout(() => {
      const current = new URLSearchParams(Array.from(getSafeSearchParams().entries()));
      const currentQuery = current.get("query") || "";
      if (searchValue !== currentQuery) {
        if (searchValue) {
          current.set("query", searchValue);
        } else {
          current.delete("query");
        }
        current.set("page", "1");
        router.push(`${pathname}?${current.toString()}`);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchValue, pathname, router, searchParams]);

  const updateURL = useCallback(
    (key: string, value: string) => {
      const current = new URLSearchParams(Array.from(getSafeSearchParams().entries()));
      if (!value || value === "all") {
        current.delete(key);
      } else {
        current.set(key, value);
      }
      current.set("page", "1");
      router.push(`${pathname}?${current.toString()}`);
    },
    [searchParams, pathname, router]
  );

  const params = getSafeSearchParams();
  const hasActiveFilters =
    params.has("query") || params.has("status") || params.has("assignee");

  return (
    <div className="flex items-center justify-between p-4 border-b">
      <div className="flex items-center gap-4">
        <Input
          placeholder="Search name, email, school..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          className="h-9 w-[250px]"
        />
        <Select
          onValueChange={(value) => updateURL("status", value)}
          defaultValue={params.get("status") || "all"}
        >
          <SelectTrigger className="w-[180px] h-9">
            <SelectValue placeholder="Filter by status..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {statuses.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          onValueChange={(value) => updateURL("assignee", value)}
          defaultValue={params.get("assignee") || "all"}
        >
          <SelectTrigger className="w-[180px] h-9">
            <SelectValue placeholder="Filter by assignee..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Assignees</SelectItem>
            {assignableUsers.map((u) => (
              <SelectItem key={u.id} value={u.id}>
                {u.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {hasActiveFilters && (
        <Button onClick={() => router.push(pathname ?? "/")} variant="ghost" size="sm">
          <X className="mr-2 h-4 w-4" /> Clear Filters
        </Button>
      )}
    </div>
  );
}