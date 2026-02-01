// src/app/(superadmin)/audit-logs/client.tsx
"use client";

import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface AuditLogItem {
  log_id: string;
  timestamp: string; // ISO String
  super_admin_user_email?: string | null; // Or user_id
  action: string;
  target_entity?: string | null;
  target_entity_id?: string | null;
  details_json?: object | null;
  ip_address?: string | null;
}

interface PlatformAuditLogsClientPageProps {
  logs: AuditLogItem[];
}

export default function PlatformAuditLogsClientPage({ logs }: PlatformAuditLogsClientPageProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Platform Audit Logs</h1>
        <p className="text-muted-foreground">
          Track significant actions performed by super administrators.
        </p>
      </div>

      {/* TODO: Add Filters for user, action, date range */}
      {/* <Card> ... filters ... </Card> */}

      <Card>
        <CardHeader>
          <CardTitle>Log Entries</CardTitle>
          <CardDescription>Most recent activities are shown first.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[200px]">Timestamp</TableHead>
                  <TableHead>Admin User</TableHead>
                  <TableHead className="min-w-[250px]">Action</TableHead>
                  <TableHead>Target Entity</TableHead>
                  <TableHead>Target ID</TableHead>
                  <TableHead>IP Address</TableHead>
                  {/* <TableHead>Details</TableHead> */}
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.length > 0 ? (
                  logs.map((log) => (
                    <TableRow key={log.log_id}>
                      <TableCell>{formatDate(log.timestamp)}</TableCell>
                      <TableCell>{log.super_admin_user_email || "System"}</TableCell>
                      <TableCell className="font-medium">{log.action}</TableCell>
                      <TableCell>{log.target_entity || "N/A"}</TableCell>
                      <TableCell className="text-xs">{log.target_entity_id || "N/A"}</TableCell>
                      <TableCell>{log.ip_address || "N/A"}</TableCell>
                      {/* <TableCell>
                        {log.details_json && (
                          <pre className="text-xs bg-muted p-2 rounded-md overflow-x-auto max-w-xs">
                            {JSON.stringify(log.details_json, null, 2)}
                          </pre>
                        )}
                      </TableCell> */}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      No audit logs found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      {/* TODO: Pagination */}
    </div>
  );
}