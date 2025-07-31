"use client";

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

type Inquiry = Awaited<ReturnType<typeof import('@/lib/actions/admission/applications/inquiryActions').getInquiriesList>>[number];

interface RecentInquiriesTableProps {
  inquiries: Inquiry[];
  preschoolIdentifier: string;
}

export function RecentInquiriesTable({ inquiries, preschoolIdentifier }: RecentInquiriesTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Inquiries</CardTitle>
        <CardDescription>The latest leads that need your attention.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Parent</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inquiries.length > 0 ? (
                inquiries.map((inquiry) => (
                  <TableRow key={inquiry.inquiry_id}>
                    <TableCell>
                      <div className="font-medium">{inquiry.parent_name}</div>
                      <div className="text-sm text-muted-foreground">{inquiry.parent_phone}</div>
                    </TableCell>
                    <TableCell>{inquiry.source || 'N/A'}</TableCell>
                    <TableCell><Badge>{inquiry.status}</Badge></TableCell>
                    <TableCell className="text-right">
                      {/* This link should go to your full inquiries list/management page */}
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/${preschoolIdentifier}/admissions/admission-inquiries`}>
                          Manage
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No recent inquiries found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
