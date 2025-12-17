'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getEducatorEarnings } from '@/app/actions/educator.actions';
import { formatCurrency } from '@/lib/constants';
import {
    DollarSign,
    Loader2,
    TrendingUp,
    Clock,
    CheckCircle,
    ArrowUpRight,
} from 'lucide-react';

interface EarningData {
    id: string;
    recruiterName: string;
    recruiterId: string;
    grossAmount: number;
    platformFee: number;
    netAmount: number;
    description?: string;
    status: string;
    paidAt?: Date;
    createdAt: Date;
}

export default function EducatorEarningsPage() {
    const { data: session, status: sessionStatus } = useSession();
    const [isLoading, setIsLoading] = useState(true);
    const [payments, setPayments] = useState<EarningData[]>([]);
    const [summary, setSummary] = useState({
        totalEarnings: 0,
        pendingEarnings: 0,
        thisMonth: 0,
    });

    useEffect(() => {
        async function fetchEarnings() {
            if (sessionStatus !== 'authenticated') return;

            setIsLoading(true);
            const result = await getEducatorEarnings();

            if (result.success) {
                setPayments(result.data.payments);
                setSummary(result.data.summary);
            }

            setIsLoading(false);
        }

        fetchEarnings();
    }, [sessionStatus]);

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
                <p>Please log in to view your earnings.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold">My Earnings</h1>
                <p className="text-muted-foreground mt-1">
                    Track your income and payment history
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Earnings</p>
                                <p className="text-3xl font-bold text-green-600">{formatCurrency(summary.totalEarnings)}</p>
                                <p className="text-xs text-muted-foreground mt-1">After platform fees</p>
                            </div>
                            <div className="p-3 rounded-full bg-green-500/10">
                                <DollarSign className="h-8 w-8 text-green-500" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Pending</p>
                                <p className="text-2xl font-bold">{formatCurrency(summary.pendingEarnings)}</p>
                                <p className="text-xs text-muted-foreground mt-1">Awaiting payment</p>
                            </div>
                            <div className="p-3 rounded-full bg-yellow-500/10">
                                <Clock className="h-6 w-6 text-yellow-500" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">This Month</p>
                                <p className="text-2xl font-bold">{formatCurrency(summary.thisMonth)}</p>
                                <p className="text-xs text-green-500 flex items-center mt-1">
                                    <TrendingUp className="h-3 w-3 mr-1" />
                                    Current month
                                </p>
                            </div>
                            <div className="p-3 rounded-full bg-blue-500/10">
                                <ArrowUpRight className="h-6 w-6 text-blue-500" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Payment History */}
            <Card>
                <CardHeader>
                    <CardTitle>Payment History</CardTitle>
                    <CardDescription>All your earnings and payments</CardDescription>
                </CardHeader>
                <CardContent>
                    {payments.length > 0 ? (
                        <div className="space-y-4">
                            {payments.map((payment) => (
                                <div
                                    key={payment.id}
                                    className="flex items-center justify-between p-4 rounded-lg bg-muted/50"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`p-2 rounded-full ${payment.status === 'completed'
                                                ? 'bg-green-500/10'
                                                : 'bg-yellow-500/10'
                                            }`}>
                                            {payment.status === 'completed' ? (
                                                <CheckCircle className="h-5 w-5 text-green-500" />
                                            ) : (
                                                <Clock className="h-5 w-5 text-yellow-500" />
                                            )}
                                        </div>
                                        <div>
                                            <p className="font-medium">{payment.recruiterName}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {payment.description || 'Payment'}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                {new Date(payment.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-green-600">
                                            +{formatCurrency(payment.netAmount)}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Fee: {formatCurrency(payment.platformFee)}
                                        </p>
                                        <Badge
                                            variant={payment.status === 'completed' ? 'default' : 'secondary'}
                                            className="mt-1"
                                        >
                                            {payment.status}
                                        </Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-muted-foreground">
                            <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">No earnings yet</p>
                            <p className="text-sm mt-1">Complete jobs to start earning</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Platform Fee Info */}
            <Card className="bg-muted/50">
                <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                        <div className="p-2 rounded-full bg-primary/10">
                            <DollarSign className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <h4 className="font-medium">About Platform Fees</h4>
                            <p className="text-sm text-muted-foreground mt-1">
                                EduHire charges a 10% platform fee on all payments. This helps us maintain
                                the platform, provide support, and ensure secure transactions.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
