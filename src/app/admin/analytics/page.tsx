'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, PLATFORM_FEE_PERCENT } from '@/lib/constants';
import {
    DollarSign,
    TrendingUp,
    Users,
    Briefcase,
    ArrowUpRight,
    ArrowDownRight,
} from 'lucide-react';

export default function AdminAnalyticsPage() {
    // Mock analytics data
    const monthlyData = [
        { month: 'Jun', revenue: 850000, transactions: 42 },
        { month: 'Jul', revenue: 920000, transactions: 48 },
        { month: 'Aug', revenue: 1050000, transactions: 55 },
        { month: 'Sep', revenue: 980000, transactions: 52 },
        { month: 'Oct', revenue: 1150000, transactions: 61 },
        { month: 'Nov', revenue: 1250000, transactions: 67 },
    ];

    const topEducators = [
        { name: 'Dr. Sarah Johnson', earnings: 850000, jobs: 15 },
        { name: 'Prof. Rajesh Kumar', earnings: 720000, jobs: 12 },
        { name: 'Ms. Sneha Reddy', earnings: 580000, jobs: 10 },
        { name: 'Dr. Amit Sharma', earnings: 520000, jobs: 9 },
        { name: 'Dr. Priya Singh', earnings: 480000, jobs: 8 },
    ];

    const topRecruiters = [
        { name: 'State Engineering College', spent: 2100000, hires: 25 },
        { name: 'Tech School Academy', spent: 1500000, hires: 18 },
        { name: 'Bright Learning Institute', spent: 980000, hires: 12 },
        { name: 'Global Education Hub', spent: 750000, hires: 9 },
        { name: 'City Public School', spent: 520000, hires: 7 },
    ];

    const currentMonthRevenue = monthlyData[monthlyData.length - 1].revenue;
    const previousMonthRevenue = monthlyData[monthlyData.length - 2].revenue;
    const revenueGrowth = ((currentMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100;

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold">Analytics</h1>
                <p className="text-muted-foreground mt-1">
                    Platform performance and insights
                </p>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="card-hover">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                                <p className="text-2xl font-bold mt-1">{formatCurrency(currentMonthRevenue)}</p>
                                <div className={`flex items-center gap-1 text-xs mt-1 ${revenueGrowth >= 0 ? 'text-green-500' : 'text-red-500'
                                    }`}>
                                    {revenueGrowth >= 0 ? (
                                        <ArrowUpRight className="h-3 w-3" />
                                    ) : (
                                        <ArrowDownRight className="h-3 w-3" />
                                    )}
                                    <span>{Math.abs(revenueGrowth).toFixed(1)}% vs last month</span>
                                </div>
                            </div>
                            <div className="p-3 rounded-full bg-green-500/10">
                                <DollarSign className="h-6 w-6 text-green-500" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="card-hover">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Transactions</p>
                                <p className="text-2xl font-bold mt-1">
                                    {monthlyData.reduce((sum, d) => sum + d.transactions, 0)}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">This month: 67</p>
                            </div>
                            <div className="p-3 rounded-full bg-blue-500/10">
                                <TrendingUp className="h-6 w-6 text-blue-500" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="card-hover">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Active Users</p>
                                <p className="text-2xl font-bold mt-1">2,456</p>
                                <p className="text-xs text-green-500 mt-1 flex items-center">
                                    <ArrowUpRight className="h-3 w-3" />
                                    +156 this week
                                </p>
                            </div>
                            <div className="p-3 rounded-full bg-purple-500/10">
                                <Users className="h-6 w-6 text-purple-500" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="card-hover">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Active Jobs</p>
                                <p className="text-2xl font-bold mt-1">89</p>
                                <p className="text-xs text-muted-foreground mt-1">1,234 completed total</p>
                            </div>
                            <div className="p-3 rounded-full bg-orange-500/10">
                                <Briefcase className="h-6 w-6 text-orange-500" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Revenue Chart Placeholder */}
            <Card>
                <CardHeader>
                    <CardTitle>Revenue Trend</CardTitle>
                    <CardDescription>Platform fee earnings over time</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-64 flex items-end justify-around gap-4 px-4">
                        {monthlyData.map((data, index) => {
                            const maxRevenue = Math.max(...monthlyData.map(d => d.revenue));
                            const height = (data.revenue / maxRevenue) * 100;
                            return (
                                <div key={data.month} className="flex flex-col items-center gap-2 flex-1">
                                    <div
                                        className="w-full gradient-primary rounded-t-lg transition-all hover:opacity-80"
                                        style={{ height: `${height * 2}px` }}
                                    />
                                    <span className="text-sm text-muted-foreground">{data.month}</span>
                                    <span className="text-xs font-medium">{formatCurrency(data.revenue / 100000)}L</span>
                                </div>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>

            {/* Top Performers */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Top Educators */}
                <Card>
                    <CardHeader>
                        <CardTitle>Top Earning Educators</CardTitle>
                        <CardDescription>Highest earners on the platform</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {topEducators.map((educator, index) => (
                                <div
                                    key={educator.name}
                                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                            {index + 1}
                                        </div>
                                        <div>
                                            <p className="font-medium">{educator.name}</p>
                                            <p className="text-sm text-muted-foreground">{educator.jobs} jobs</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-green-500">{formatCurrency(educator.earnings)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Top Recruiters */}
                <Card>
                    <CardHeader>
                        <CardTitle>Top Spending Recruiters</CardTitle>
                        <CardDescription>Highest spenders on the platform</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {topRecruiters.map((recruiter, index) => (
                                <div
                                    key={recruiter.name}
                                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                            {index + 1}
                                        </div>
                                        <div>
                                            <p className="font-medium">{recruiter.name}</p>
                                            <p className="text-sm text-muted-foreground">{recruiter.hires} hires</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-blue-500">{formatCurrency(recruiter.spent)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Platform Stats */}
            <Card>
                <CardHeader>
                    <CardTitle>Platform Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="p-6 rounded-lg bg-muted/50 text-center">
                            <p className="text-4xl font-bold text-gradient">₹12.5Cr</p>
                            <p className="text-muted-foreground mt-2">Total Transaction Volume</p>
                        </div>
                        <div className="p-6 rounded-lg bg-muted/50 text-center">
                            <p className="text-4xl font-bold text-gradient">₹1.25Cr</p>
                            <p className="text-muted-foreground mt-2">Total Platform Revenue ({PLATFORM_FEE_PERCENT}%)</p>
                        </div>
                        <div className="p-6 rounded-lg bg-muted/50 text-center">
                            <p className="text-4xl font-bold text-gradient">₹11.25Cr</p>
                            <p className="text-muted-foreground mt-2">Total Educator Payouts</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
