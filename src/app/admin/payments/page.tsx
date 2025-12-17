'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useEducatorStore } from '@/stores/educator-store';
import { formatCurrency, formatDate, PLATFORM_FEE_PERCENT } from '@/lib/constants';
import {
    DollarSign,
    Download,
    TrendingUp,
    ArrowUpRight,
    Calendar,
} from 'lucide-react';

export default function AdminPaymentsPage() {
    const { payments } = useEducatorStore();

    // Mock additional payment data
    const allPayments = [
        ...payments,
        {
            id: 'pay-001',
            transactionId: 'TXN-2024-001',
            recruiterId: 'rec-001',
            educatorId: 'edu-001',
            recruiterName: 'Tech School Academy',
            educatorName: 'Dr. Sarah Johnson',
            amount: 75000,
            platformFee: 7500,
            educatorReceives: 67500,
            status: 'success' as const,
            createdAt: '2024-11-20T10:30:00Z',
        },
        {
            id: 'pay-002',
            transactionId: 'TXN-2024-002',
            recruiterId: 'rec-002',
            educatorId: 'edu-002',
            recruiterName: 'Bright Learning',
            educatorName: 'Prof. Rajesh Kumar',
            amount: 100000,
            platformFee: 10000,
            educatorReceives: 90000,
            status: 'success' as const,
            createdAt: '2024-11-18T14:22:00Z',
        },
        {
            id: 'pay-003',
            transactionId: 'TXN-2024-003',
            recruiterId: 'rec-003',
            educatorId: 'edu-003',
            recruiterName: 'State College',
            educatorName: 'Ms. Sneha Reddy',
            amount: 85000,
            platformFee: 8500,
            educatorReceives: 76500,
            status: 'success' as const,
            createdAt: '2024-11-15T09:15:00Z',
        },
        {
            id: 'pay-004',
            transactionId: 'TXN-2024-004',
            recruiterId: 'rec-001',
            educatorId: 'edu-004',
            recruiterName: 'Tech School Academy',
            educatorName: 'Dr. Amit Sharma',
            amount: 50000,
            platformFee: 5000,
            educatorReceives: 45000,
            status: 'pending' as const,
            createdAt: '2024-11-22T16:45:00Z',
        },
        {
            id: 'pay-005',
            transactionId: 'TXN-2024-005',
            recruiterId: 'rec-002',
            educatorId: 'edu-001',
            recruiterName: 'Bright Learning',
            educatorName: 'Dr. Sarah Johnson',
            amount: 120000,
            platformFee: 12000,
            educatorReceives: 108000,
            status: 'success' as const,
            createdAt: '2024-11-12T11:30:00Z',
        },
    ];

    const totalVolume = allPayments.reduce((sum, p) => sum + p.amount, 0);
    const totalPlatformFees = allPayments.reduce((sum, p) => sum + p.platformFee, 0);
    const totalEducatorPayouts = allPayments.reduce((sum, p) => sum + p.educatorReceives, 0);
    const pendingPayments = allPayments.filter((p) => p.status === 'pending');

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">All Payments</h1>
                    <p className="text-muted-foreground mt-1">
                        View all platform transactions
                    </p>
                </div>
                <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export Report
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="card-hover">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Volume</p>
                                <p className="text-2xl font-bold mt-1">{formatCurrency(totalVolume)}</p>
                            </div>
                            <div className="p-3 rounded-full bg-blue-500/10">
                                <DollarSign className="h-6 w-6 text-blue-500" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="card-hover">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Platform Revenue</p>
                                <p className="text-2xl font-bold mt-1 text-green-500">{formatCurrency(totalPlatformFees)}</p>
                                <p className="text-xs text-muted-foreground">{PLATFORM_FEE_PERCENT}% fee</p>
                            </div>
                            <div className="p-3 rounded-full bg-green-500/10">
                                <TrendingUp className="h-6 w-6 text-green-500" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="card-hover">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Educator Payouts</p>
                                <p className="text-2xl font-bold mt-1 text-purple-500">{formatCurrency(totalEducatorPayouts)}</p>
                            </div>
                            <div className="p-3 rounded-full bg-purple-500/10">
                                <ArrowUpRight className="h-6 w-6 text-purple-500" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="card-hover">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Transactions</p>
                                <p className="text-2xl font-bold mt-1">{allPayments.length}</p>
                                <p className="text-xs text-muted-foreground">{pendingPayments.length} pending</p>
                            </div>
                            <div className="p-3 rounded-full bg-orange-500/10">
                                <Calendar className="h-6 w-6 text-orange-500" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Payments Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Transaction History</CardTitle>
                    <CardDescription>All platform payments</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Transaction ID</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Recruiter</TableHead>
                                <TableHead>Educator</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                                <TableHead className="text-right">Platform Fee</TableHead>
                                <TableHead className="text-right">Educator Gets</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {allPayments.map((payment) => (
                                <TableRow key={payment.id}>
                                    <TableCell className="font-mono text-sm">{payment.transactionId}</TableCell>
                                    <TableCell>{formatDate(payment.createdAt)}</TableCell>
                                    <TableCell>{payment.recruiterName}</TableCell>
                                    <TableCell>{payment.educatorName}</TableCell>
                                    <TableCell className="text-right font-medium">
                                        {formatCurrency(payment.amount)}
                                    </TableCell>
                                    <TableCell className="text-right text-green-500 font-semibold">
                                        +{formatCurrency(payment.platformFee)}
                                    </TableCell>
                                    <TableCell className="text-right text-muted-foreground">
                                        {formatCurrency(payment.educatorReceives)}
                                    </TableCell>
                                    <TableCell>
                                        <Badge className={
                                            payment.status === 'success' ? 'status-active' :
                                                payment.status === 'pending' ? 'status-pending' : 'status-cancelled'
                                        }>
                                            {payment.status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
