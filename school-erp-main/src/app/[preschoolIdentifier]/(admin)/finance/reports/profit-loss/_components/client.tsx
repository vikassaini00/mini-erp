"use client";

import React, { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// ✅ 1. Import the correct table components: TableFooter
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TrendingDown, TrendingUp, HandCoins } from 'lucide-react';
import { type ProfitLossData } from '@/lib/types/financeTypes';

const formatCurrency = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);

const StatCard = ({ title, value, icon, variant }: { title: string; value: string; icon: React.ReactNode; variant: 'income' | 'expense' | 'profit' | 'loss' }) => {
    const colors = {
        income: 'text-green-600',
        expense: 'text-orange-600',
        profit: 'text-emerald-600',
        loss: 'text-red-600',
    };
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <div className={`h-5 w-5 ${colors[variant]}`}>{icon}</div>
            </CardHeader>
            <CardContent>
                <div className={`text-2xl font-bold ${colors[variant]}`}>{value}</div>
            </CardContent>
        </Card>
    );
};

interface ProfitLossClientProps {
    initialData: ProfitLossData | null;
    initialFromDate: string;
    initialToDate: string;
}

export function ProfitLossClient({ initialData, initialFromDate, initialToDate }: ProfitLossClientProps) {
    const router = useRouter();
    const pathname = usePathname();
    const [fromDate, setFromDate] = useState(initialFromDate);
    const [toDate, setToDate] = useState(initialToDate);

    const handleFilter = () => {
        router.push(`${pathname}?from=${fromDate}&to=${toDate}`);
    };
    
    if (!initialData) {
        return <div className="p-8 text-center text-destructive border rounded-lg">Could not load Profit & Loss data for the selected period.</div>;
    }

    const { summary, income_breakdown, expense_breakdown } = initialData;

    return (
        <div className="space-y-6">
            <Card>
                <CardContent className="pt-6 flex flex-wrap items-end gap-4">
                    <div className="flex-grow min-w-[200px]"><Label htmlFor="from-date">From</Label><Input type="date" id="from-date" value={fromDate} onChange={e => setFromDate(e.target.value)} /></div>
                    <div className="flex-grow min-w-[200px]"><Label htmlFor="to-date">To</Label><Input type="date" id="to-date" value={toDate} onChange={e => setToDate(e.target.value)} /></div>
                    <Button onClick={handleFilter}>Apply Filter</Button>
                </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-3">
                <StatCard title="Total Income" value={formatCurrency(summary.total_income)} icon={<TrendingUp />} variant="income" />
                <StatCard title="Total Expenses" value={formatCurrency(summary.total_expenses)} icon={<TrendingDown />} variant="expense" />
                <StatCard title={summary.net_profit_loss >= 0 ? "Net Profit" : "Net Loss"} value={formatCurrency(summary.net_profit_loss)} icon={<HandCoins />} variant={summary.net_profit_loss >= 0 ? 'profit' : 'loss'} />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader><CardTitle>Income Breakdown</CardTitle></CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader><TableRow><TableHead>Category</TableHead><TableHead className="text-right">Amount</TableHead></TableRow></TableHeader>
                            <TableBody>
                                {income_breakdown.map(item => (<TableRow key={item.category}><TableCell className="font-medium">{item.category}</TableCell><TableCell className="text-right font-mono">{formatCurrency(item.amount)}</TableCell></TableRow>))}
                            </TableBody>
                            {/* ✅ THE FIX IS HERE: Use <TableFooter> instead of <CardFooter> */}
                            <TableFooter>
                                <TableRow className="bg-muted font-semibold hover:bg-muted">
                                    <TableCell>Total Income</TableCell>
                                    <TableCell className="text-right font-mono">{formatCurrency(summary.total_income)}</TableCell>
                                </TableRow>
                            </TableFooter>
                        </Table>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader><CardTitle>Expense Breakdown</CardTitle></CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader><TableRow><TableHead>Category</TableHead><TableHead className="text-right">Amount</TableHead></TableRow></TableHeader>
                            <TableBody>
                                {expense_breakdown.map(item => (<TableRow key={item.category}><TableCell className="font-medium">{item.category}</TableCell><TableCell className="text-right font-mono">{formatCurrency(item.amount)}</TableCell></TableRow>))}
                            </TableBody>
                            {/* ✅ AND HERE */}
                            <TableFooter>
                                <TableRow className="bg-muted font-semibold hover:bg-muted">
                                    <TableCell>Total Expenses</TableCell>
                                    <TableCell className="text-right font-mono">{formatCurrency(summary.total_expenses)}</TableCell>
                                </TableRow>
                            </TableFooter>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}