"use client";

import React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare, Megaphone, ArrowRight } from 'lucide-react';
import { type TeacherCommunicationData, type NotificationItem, type BroadcastNotificationItem } from '@/lib/types/communication';

// A sub-component to render a single notification item
const NotificationCard = ({ item }: { item: NotificationItem }) => (
    <div className="flex items-start gap-4 p-4 border-b last:border-b-0">
        <Avatar>
            {/* You could add a sender image here later */}
            <AvatarFallback>{item.title.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
            <div className="flex justify-between items-start">
                <h4 className="font-semibold">{item.title}</h4>
                <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                </span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">{item.message}</p>
            {item.link_to && (
                <Button asChild variant="link" size="sm" className="p-0 h-auto mt-2">
                    <Link href={item.link_to}>View Details <ArrowRight className="ml-1 h-3 w-3" /></Link>
                </Button>
            )}
        </div>
        {!item.is_read && <div className="h-2 w-2 rounded-full bg-primary mt-1" aria-label="Unread"></div>}
    </div>
);

// A sub-component to render a single broadcast item
const BroadcastCard = ({ item }: { item: BroadcastNotificationItem }) => (
     <div className="flex items-start gap-4 p-4 border-b last:border-b-0">
        <Avatar className="bg-primary/10 text-primary">
            <AvatarFallback><Megaphone className="h-5 w-5"/></AvatarFallback>
        </Avatar>
        <div className="flex-1">
             <div className="flex justify-between items-start">
                <h4 className="font-semibold">{item.title}</h4>
                <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                </span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">{item.message}</p>
        </div>
    </div>
);


export function TeacherCommunicationClient({ data }: { data: TeacherCommunicationData }) {
    const { directNotifications, broadcastNotifications } = data;
    const unreadCount = directNotifications.filter(n => !n.is_read).length;

    return (
        <Tabs defaultValue="direct" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="direct">
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Direct Messages
                    {unreadCount > 0 && <Badge className="ml-2">{unreadCount}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="broadcasts">
                    <Megaphone className="mr-2 h-4 w-4" />
                    Announcements
                </TabsTrigger>
            </TabsList>
            
            <TabsContent value="direct" className="mt-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Your Notifications</CardTitle>
                        <CardDescription>Direct messages, replies, and alerts sent to you.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {directNotifications.length > 0 ? (
                            directNotifications.map(item => <NotificationCard key={item.id} item={item} />)
                        ) : (
                            <p className="text-center text-muted-foreground p-8">Your inbox is empty.</p>
                        )}
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="broadcasts" className="mt-4">
                <Card>
                    <CardHeader>
                        <CardTitle>School Announcements</CardTitle>
                        <CardDescription>Broadcasts and updates sent to the entire school or your classes.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {broadcastNotifications.length > 0 ? (
                            broadcastNotifications.map(item => <BroadcastCard key={item.id} item={item} />)
                        ) : (
                            <p className="text-center text-muted-foreground p-8">No announcements have been posted recently.</p>
                        )}
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
    );
}