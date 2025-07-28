"use client";

import React, { useState, useEffect, useTransition } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { LogIn, LogOut, Clock, Hourglass } from 'lucide-react';
import { format, differenceInMinutes, parse } from 'date-fns';
import { motion } from 'framer-motion';
import { markSelfAttendanceAction } from '@/lib/actions/staff/attendanceActions';
import Link from 'next/link';

interface MyAttendanceClientProps {
    preschoolId: string;
    initialAttendance: {
        check_in_time: string | null;
        check_out_time: string | null;
    } | null;
}

// Custom hook for a live updating clock
const useLiveClock = () => {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timerId = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timerId);
    }, []);

    return time;
};

export function MyAttendanceClient({ preschoolId, initialAttendance }: MyAttendanceClientProps) {
    const [attendance, setAttendance] = useState(initialAttendance);
    const [isPending, startTransition] = useTransition();
    const liveTime = useLiveClock();

    const handleAttendanceAction = (action: 'check-in' | 'check-out') => {
        startTransition(async () => {
            const result = await markSelfAttendanceAction(preschoolId, action);
            if (result.success) {
                toast.success(result.message);
                
                // ✅ THE FIX IS HERE:
                // This updates the component's local state with the new data from the server,
                // forcing a re-render with the correct check-in/check-out times.
                setAttendance({
                    check_in_time: result.checkInTime !== undefined ? result.checkInTime : attendance?.check_in_time || null,
                    check_out_time: result.checkOutTime !== undefined ? result.checkOutTime : attendance?.check_out_time || null,
                });
            } else {
                toast.error("Action Failed", { description: result.message });
            }
        });
    };

    const hasCheckedIn = !!attendance?.check_in_time;
    const hasCheckedOut = !!attendance?.check_out_time;

    let statusText = "Not Checked In";
    let statusColor = "text-gray-500";
    if (hasCheckedIn && !hasCheckedOut) {
        statusText = "Checked In";
        statusColor = "text-green-500";
    } else if (hasCheckedIn && hasCheckedOut) {
        statusText = "Checked Out for the Day";
        statusColor = "text-red-500";
    }

    const primaryAction = hasCheckedIn && !hasCheckedOut ? 'check-out' : 'check-in';
    const isActionDisabled = isPending || (hasCheckedIn && hasCheckedOut);
    
    const calculateHours = () => {
        if (!hasCheckedIn) return '0h 0m';
        try {
            const startTime = parse(attendance.check_in_time!, 'HH:mm', new Date());
            const endTime = hasCheckedOut 
                ? parse(attendance.check_out_time!, 'HH:mm', new Date()) 
                : liveTime;
            if (isNaN(startTime.valueOf()) || isNaN(endTime.valueOf())) return '...';
            const totalMinutes = differenceInMinutes(endTime, startTime);
            if (totalMinutes < 0) return '0h 0m';
            const hours = Math.floor(totalMinutes / 60);
            const minutes = totalMinutes % 60;
            return `${hours}h ${minutes}m`;
        } catch (e) {
            return '...';
        }
    };

    return (
        <div className="max-w-md mx-auto grid gap-6">
            <Card className="shadow-lg">
                <CardHeader className="text-center">
                    <CardTitle 
                        className="text-3xl font-bold tracking-wider"
                        suppressHydrationWarning 
                    >
                        {format(liveTime, "HH:mm:ss")}
                    </CardTitle>
                    <CardDescription suppressHydrationWarning>
                        {format(liveTime, "eeee, MMMM do, yyyy")}
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center space-y-6">
                    <motion.div 
                        key={statusText}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex items-center gap-2 text-lg font-semibold ${statusColor}`}
                    >
                        {statusText === 'Checked In' && <LogIn className="h-5 w-5" />}
                        {statusText === 'Checked Out for the Day' && <LogOut className="h-5 w-5" />}
                        {statusText === 'Not Checked In' && <Clock className="h-5 w-5" />}
                        <span>{statusText}</span>
                    </motion.div>
                    
                    <div className="w-full flex justify-around text-center">
                        <div>
                            <p className="text-sm text-muted-foreground">Check-in</p>
                            <p className="font-bold text-lg">{attendance?.check_in_time || '--:--'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Check-out</p>
                            <p className="font-bold text-lg">{attendance?.check_out_time || '--:--'}</p>
                        </div>
                    </div>
                    
                    <Button 
                        size="lg"
                        className={`w-full transition-all duration-300 ${primaryAction === 'check-out' ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
                        onClick={() => handleAttendanceAction(primaryAction)}
                        disabled={isActionDisabled}
                    >
                        {isPending ? <Hourglass className="mr-2 h-4 w-4 animate-spin" /> : primaryAction === 'check-in' ? <LogIn className="mr-2 h-4 w-4" /> : <LogOut className="mr-2 h-4 w-4" />}
                        {isPending ? 'Processing...' : primaryAction === 'check-in' ? 'Check In Now' : 'Check Out Now'}
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Work Hours Today</CardTitle>
                </CardHeader>
                <CardContent 
                    className="flex items-center justify-center text-4xl font-bold"
                    suppressHydrationWarning
                >
                    {calculateHours()}
                </CardContent>
            </Card>

            <div className="text-center">
                 <Button variant="link" asChild>
                    <Link href={`/${preschoolId}/staff/my-attendance-history`}>View Full Attendance History</Link>
                 </Button>
            </div>
        </div>
    );
}