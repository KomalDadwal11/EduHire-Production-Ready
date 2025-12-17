'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead
} from '@/app/actions/educator.actions';
import {
    Bell,
    Loader2,
    CheckCircle,
    Mail,
    DollarSign,
    Briefcase,
    Users,
    Settings,
    Check,
} from 'lucide-react';
import Link from 'next/link';

interface NotificationData {
    id: string;
    type: string;
    title: string;
    message: string;
    read: boolean;
    link?: string;
    createdAt: Date;
}

export default function EducatorNotificationsPage() {
    const { data: session, status: sessionStatus } = useSession();
    const [isLoading, setIsLoading] = useState(true);
    const [notifications, setNotifications] = useState<NotificationData[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        async function fetchNotifications() {
            if (sessionStatus !== 'authenticated') return;

            setIsLoading(true);
            const result = await getNotifications();

            if (result.success) {
                setNotifications(result.data.notifications);
                setUnreadCount(result.data.unreadCount);
            }

            setIsLoading(false);
        }

        fetchNotifications();
    }, [sessionStatus]);

    const handleMarkAsRead = async (notificationId: string) => {
        const result = await markNotificationAsRead(notificationId);
        if (result.success) {
            setNotifications(prev =>
                prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        }
    };

    const handleMarkAllAsRead = async () => {
        const result = await markAllNotificationsAsRead();
        if (result.success) {
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            setUnreadCount(0);
        }
    };

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case 'job_application':
            case 'application_status':
                return <Briefcase className="h-5 w-5 text-blue-500" />;
            case 'new_message':
                return <Mail className="h-5 w-5 text-purple-500" />;
            case 'payment_received':
                return <DollarSign className="h-5 w-5 text-green-500" />;
            case 'contract_offer':
                return <CheckCircle className="h-5 w-5 text-orange-500" />;
            case 'bulk_request':
                return <Users className="h-5 w-5 text-cyan-500" />;
            default:
                return <Bell className="h-5 w-5 text-gray-500" />;
        }
    };

    if (sessionStatus === 'loading' || isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!session?.user) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <p>Please log in to view your notifications.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Notifications</h1>
                    <p className="text-muted-foreground mt-1">
                        Stay updated with your activity
                    </p>
                </div>
                <div className="flex gap-2">
                    {unreadCount > 0 && (
                        <Button variant="outline" onClick={handleMarkAllAsRead}>
                            <Check className="h-4 w-4 mr-2" />
                            Mark All as Read
                        </Button>
                    )}
                    <Link href="/educator/settings">
                        <Button variant="ghost">
                            <Settings className="h-4 w-4 mr-2" />
                            Settings
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Unread Count */}
            {unreadCount > 0 && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/10 border border-primary/20">
                    <Bell className="h-5 w-5 text-primary" />
                    <span className="text-sm font-medium">
                        You have {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
                    </span>
                </div>
            )}

            {/* Notifications List */}
            <Card>
                <CardHeader>
                    <CardTitle>All Notifications</CardTitle>
                    <CardDescription>
                        {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {notifications.length > 0 ? (
                        <div className="space-y-2">
                            {notifications.map((notification) => (
                                <div
                                    key={notification.id}
                                    className={`flex items-start gap-4 p-4 rounded-lg transition-colors cursor-pointer ${notification.read
                                            ? 'bg-muted/30 hover:bg-muted/50'
                                            : 'bg-primary/5 hover:bg-primary/10 border-l-2 border-primary'
                                        }`}
                                    onClick={() => !notification.read && handleMarkAsRead(notification.id)}
                                >
                                    <div className="p-2 rounded-full bg-background shadow-sm">
                                        {getNotificationIcon(notification.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4 className={`font-medium ${!notification.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                                                {notification.title}
                                            </h4>
                                            {!notification.read && (
                                                <Badge variant="default" className="h-5 text-xs">New</Badge>
                                            )}
                                        </div>
                                        <p className="text-sm text-muted-foreground line-clamp-2">
                                            {notification.message}
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-2">
                                            {new Date(notification.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                    {notification.link && (
                                        <Link href={notification.link}>
                                            <Button variant="ghost" size="sm">
                                                View
                                            </Button>
                                        </Link>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-muted-foreground">
                            <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">No notifications</p>
                            <p className="text-sm mt-1">You&apos;re all caught up!</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
