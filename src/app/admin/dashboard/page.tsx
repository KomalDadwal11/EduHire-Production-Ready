'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useEducatorStore } from '@/stores/educator-store';
import { formatCurrency } from '@/lib/constants';
import Link from 'next/link';
import {
    Users,
    GraduationCap,
    Building,
    DollarSign,
    TrendingUp,
    ArrowUpRight,
    UserCheck,
    FileText,
    AlertTriangle,
} from 'lucide-react';

export default function AdminDashboard() {
    const { educators, payments, getBulkRequests } = useEducatorStore();
    const bulkRequests = getBulkRequests();

    // Mock additional admin data
    const totalRecruiters = 156;
    const verifiedEducators = educators.length;
    const pendingVerifications = 12;
    const totalRevenue = payments.reduce((sum, p) => sum + p.platformFee, 0);
    const monthlyRevenue = 1250000; // Mock
    const activeJobs = 89;
    const completedJobs = 1234;

    const stats = [
        {
            title: 'Total Users',
            value: (educators.length + totalRecruiters).toString(),
            change: '+24',
            subtext: `${educators.length} Educators, ${totalRecruiters} Recruiters`,
            icon: Users,
            color: 'text-blue-500',
            bgColor: 'bg-blue-500/10',
        },
        {
            title: 'Platform Revenue',
            value: formatCurrency(monthlyRevenue),
            change: '+18.5%',
            subtext: 'This month (10% fee)',
            icon: DollarSign,
            color: 'text-green-500',
            bgColor: 'bg-green-500/10',
        },
        {
            title: 'Active Jobs',
            value: activeJobs.toString(),
            change: '+15',
            subtext: `${completedJobs} completed total`,
            icon: FileText,
            color: 'text-purple-500',
            bgColor: 'bg-purple-500/10',
        },
        {
            title: 'Bulk Requests',
            value: bulkRequests.length.toString(),
            change: '+3',
            subtext: 'Active institutional requests',
            icon: Building,
            color: 'text-orange-500',
            bgColor: 'bg-orange-500/10',
        },
    ];

    const recentEducators = educators.slice(0, 5);

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                    <p className="text-muted-foreground mt-1">
                        Platform overview and management
                    </p>
                </div>
                <div className="flex gap-3">
                    <Link href="/admin/verifications">
                        <Button variant="outline" className="relative">
                            <UserCheck className="h-4 w-4 mr-2" />
                            Verifications
                            {pendingVerifications > 0 && (
                                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-white text-xs flex items-center justify-center">
                                    {pendingVerifications}
                                </span>
                            )}
                        </Button>
                    </Link>
                    <Link href="/admin/analytics">
                        <Button className="gradient-primary">
                            <TrendingUp className="h-4 w-4 mr-2" />
                            Analytics
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Alert Card */}
            {pendingVerifications > 0 && (
                <Card className="border-yellow-500/50 bg-yellow-500/10">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <AlertTriangle className="h-6 w-6 text-yellow-500" />
                            <div className="flex-1">
                                <h3 className="font-semibold text-yellow-700">Pending Verifications</h3>
                                <p className="text-sm text-muted-foreground">
                                    There are {pendingVerifications} educator profiles awaiting verification.
                                </p>
                            </div>
                            <Link href="/admin/verifications">
                                <Button variant="outline" size="sm">Review Now</Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            )}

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
                                        <p className="text-xs text-green-500 mt-1 flex items-center">
                                            <TrendingUp className="h-3 w-3 mr-1" />
                                            {stat.change} this month
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-1">{stat.subtext}</p>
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
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Recent Educators */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Recent Educators</CardTitle>
                            <CardDescription>Latest verified educators</CardDescription>
                        </div>
                        <Link href="/admin/educators">
                            <Button variant="ghost" size="sm">
                                View All <ArrowUpRight className="ml-1 h-4 w-4" />
                            </Button>
                        </Link>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {recentEducators.map((educator) => (
                                <div
                                    key={educator.id}
                                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                                            <GraduationCap className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="font-medium">{educator.name}</p>
                                            <p className="text-sm text-muted-foreground">{educator.subjects[0]}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <Badge className="status-verified">Verified</Badge>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            ★ {educator.rating}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Revenue Overview */}
                <Card>
                    <CardHeader>
                        <CardTitle>Revenue Overview</CardTitle>
                        <CardDescription>Platform fee earnings (10%)</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-lg bg-muted/50">
                                    <p className="text-sm text-muted-foreground">Today</p>
                                    <p className="text-xl font-bold">{formatCurrency(42500)}</p>
                                </div>
                                <div className="p-4 rounded-lg bg-muted/50">
                                    <p className="text-sm text-muted-foreground">This Week</p>
                                    <p className="text-xl font-bold">{formatCurrency(315000)}</p>
                                </div>
                                <div className="p-4 rounded-lg bg-muted/50">
                                    <p className="text-sm text-muted-foreground">This Month</p>
                                    <p className="text-xl font-bold">{formatCurrency(monthlyRevenue)}</p>
                                </div>
                                <div className="p-4 rounded-lg bg-muted/50">
                                    <p className="text-sm text-muted-foreground">Total</p>
                                    <p className="text-xl font-bold">{formatCurrency(12500000)}</p>
                                </div>
                            </div>

                            <div className="p-4 rounded-lg bg-primary/10">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium">Transaction Volume</span>
                                    <span className="text-sm text-muted-foreground">This Month</span>
                                </div>
                                <p className="text-2xl font-bold text-gradient">{formatCurrency(12500000)}</p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Platform received: {formatCurrency(monthlyRevenue)} (10%)
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Links */}
            <Card>
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-4 gap-4">
                        <Link href="/admin/educators">
                            <div className="p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer">
                                <GraduationCap className="h-8 w-8 text-primary mb-2" />
                                <h4 className="font-medium">Manage Educators</h4>
                                <p className="text-sm text-muted-foreground">{educators.length} registered</p>
                            </div>
                        </Link>
                        <Link href="/admin/recruiters">
                            <div className="p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer">
                                <Building className="h-8 w-8 text-primary mb-2" />
                                <h4 className="font-medium">Manage Recruiters</h4>
                                <p className="text-sm text-muted-foreground">{totalRecruiters} registered</p>
                            </div>
                        </Link>
                        <Link href="/admin/payments">
                            <div className="p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer">
                                <DollarSign className="h-8 w-8 text-primary mb-2" />
                                <h4 className="font-medium">All Payments</h4>
                                <p className="text-sm text-muted-foreground">{payments.length} transactions</p>
                            </div>
                        </Link>
                        <Link href="/admin/bulk-requests">
                            <div className="p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer">
                                <Users className="h-8 w-8 text-primary mb-2" />
                                <h4 className="font-medium">Bulk Requests</h4>
                                <p className="text-sm text-muted-foreground">{bulkRequests.length} active</p>
                            </div>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
