'use client';

import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getInitials } from '@/lib/constants';
import Link from 'next/link';
import {
    DollarSign,
    Briefcase,
    TrendingUp,
    Bell,
    Star,
    CheckCircle,
    Loader2,
} from 'lucide-react';

export default function EducatorDashboard() {
    const { data: session, status } = useSession();

    // Show loading state
    if (status === 'loading') {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    // Require authentication (backup check - layout should handle this)
    if (!session?.user) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <p>Please log in to view your dashboard.</p>
            </div>
        );
    }

    const user = session.user;

    const stats = [
        {
            title: 'Total Earnings',
            value: '₹0',
            change: 'No data yet',
            icon: DollarSign,
            color: 'text-green-500',
            bgColor: 'bg-green-500/10',
        },
        {
            title: 'Active Jobs',
            value: '0',
            change: 'No jobs yet',
            icon: Briefcase,
            color: 'text-blue-500',
            bgColor: 'bg-blue-500/10',
        },
        {
            title: 'Rating',
            value: '5.0',
            change: 'New educator',
            icon: Star,
            color: 'text-yellow-500',
            bgColor: 'bg-yellow-500/10',
        },
        {
            title: 'Completed Jobs',
            value: '0',
            change: 'No completed jobs',
            icon: CheckCircle,
            color: 'text-purple-500',
            bgColor: 'bg-purple-500/10',
        },
    ];

    return (
        <div className="space-y-8">
            {/* Welcome Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Welcome back, {user.name?.split(' ')[0]}! 👋</h1>
                    <p className="text-muted-foreground mt-1">
                        Here&apos;s what&apos;s happening with your teaching profile
                    </p>
                </div>
                <div className="flex gap-3">
                    <Link href="/educator/notifications">
                        <Button variant="outline" className="relative">
                            <Bell className="h-4 w-4 mr-2" />
                            Notifications
                        </Button>
                    </Link>
                    <Link href="/educator/profile">
                        <Button className="gradient-primary">Edit Profile</Button>
                    </Link>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <Card key={stat.title} className="card-hover">
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">{stat.title}</p>
                                        <p className="text-2xl font-bold mt-1">{stat.value}</p>
                                        <p className="text-xs text-muted-foreground mt-1 flex items-center">
                                            <TrendingUp className="h-3 w-3 mr-1" />
                                            {stat.change}
                                        </p>
                                    </div>
                                    <div className={`p-3 rounded-full ${stat.bgColor}`}>
                                        <Icon className={`h-6 w-6 ${stat.color}`} />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Main Content Grid */}
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Jobs Card */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Upcoming Jobs</CardTitle>
                        <CardDescription>Your scheduled teaching sessions</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="text-center py-8 text-muted-foreground">
                            <Briefcase className="h-12 w-12 mx-auto mb-3 opacity-50" />
                            <p>No upcoming jobs</p>
                            <p className="text-sm">Browse the job board to find opportunities</p>
                            <Link href="/jobs" className="inline-block mt-4">
                                <Button>Browse Jobs</Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>

                {/* Profile Card */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex flex-col items-center text-center">
                            <Avatar className="h-20 w-20 mb-4">
                                <AvatarImage src={user.image || undefined} />
                                <AvatarFallback className="gradient-primary text-white text-xl">
                                    {getInitials(user.name || 'User')}
                                </AvatarFallback>
                            </Avatar>
                            <h3 className="font-semibold">{user.name}</h3>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                            <Badge className="mt-2" variant="secondary">
                                {user.role}
                            </Badge>
                            <div className="flex items-center gap-1 mt-3">
                                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                <span className="font-medium">5.0</span>
                                <span className="text-muted-foreground">(New)</span>
                            </div>
                            <div className="w-full mt-4 pt-4 border-t">
                                <Link href="/educator/profile">
                                    <Button variant="outline" className="w-full">
                                        Complete Your Profile
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Activity */}
            <Card>
                <CardHeader>
                    <CardTitle>Recent Earnings</CardTitle>
                    <CardDescription>Your payment history</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-8 text-muted-foreground">
                        <DollarSign className="h-12 w-12 mx-auto mb-3 opacity-50" />
                        <p>No earnings yet</p>
                        <p className="text-sm">Complete jobs to start earning</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
