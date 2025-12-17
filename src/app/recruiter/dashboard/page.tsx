'use client';

import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getInitials } from '@/lib/constants';
import Link from 'next/link';
import {
    Users,
    DollarSign,
    Briefcase,
    TrendingUp,
    Search,
    FileText,
    Loader2,
} from 'lucide-react';

export default function RecruiterDashboard() {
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
            title: 'Total Spent',
            value: '₹0',
            change: 'No spending yet',
            icon: DollarSign,
            color: 'text-green-500',
            bgColor: 'bg-green-500/10',
        },
        {
            title: 'Hired Educators',
            value: '0',
            change: 'No hires yet',
            icon: Users,
            color: 'text-blue-500',
            bgColor: 'bg-blue-500/10',
        },
        {
            title: 'Active Contracts',
            value: '0',
            change: 'No contracts',
            icon: Briefcase,
            color: 'text-purple-500',
            bgColor: 'bg-purple-500/10',
        },
        {
            title: 'Bulk Requests',
            value: '0',
            change: 'No requests',
            icon: FileText,
            color: 'text-orange-500',
            bgColor: 'bg-orange-500/10',
        },
    ];

    return (
        <div className="space-y-8">
            {/* Welcome Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Welcome back, {user.name?.split(' ')[0]}! 👋</h1>
                    <p className="text-muted-foreground mt-1">
                        Here&apos;s an overview of your hiring activities
                    </p>
                </div>
                <div className="flex gap-3">
                    <Link href="/recruiter/search">
                        <Button variant="outline">
                            <Search className="h-4 w-4 mr-2" />
                            Find Educators
                        </Button>
                    </Link>
                    <Link href="/recruiter/bulk-request">
                        <Button className="gradient-primary">
                            <Users className="h-4 w-4 mr-2" />
                            Bulk Request
                        </Button>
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
                {/* Recent Hired */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Recently Hired Educators</CardTitle>
                        <CardDescription>Your active teaching contracts</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="text-center py-8 text-muted-foreground">
                            <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                            <p>No educators hired yet</p>
                            <p className="text-sm">Search the educator pool to find qualified candidates</p>
                            <Link href="/recruiter/search" className="inline-block mt-4">
                                <Button>Find Educators</Button>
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
                            <div className="w-full mt-4 pt-4 border-t">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Total Hired</span>
                                    <span className="font-medium">0</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Bulk Request Status */}
            <Card>
                <CardHeader>
                    <CardTitle>Bulk Request Status</CardTitle>
                    <CardDescription>Track your bulk hiring requests</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-8 text-muted-foreground">
                        <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                        <p>No bulk requests yet</p>
                        <p className="text-sm">Create a bulk request to hire multiple educators at once</p>
                        <Link href="/recruiter/bulk-request" className="inline-block mt-4">
                            <Button>Create Bulk Request</Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
