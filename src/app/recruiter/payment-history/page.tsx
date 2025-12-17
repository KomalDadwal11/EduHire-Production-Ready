'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getRecruiterPayments } from '@/app/actions/recruiter.actions';
import { formatCurrency } from '@/lib/constants';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
    DollarSign,
    Loader2,
    Clock,
    CheckCircle,
    History,
    ExternalLink,
} from 'lucide-react';

interface PaymentData {
    id: string;
    educatorId: string;
    educatorName: string;
    grossAmount: number;
    platformFee: number;
    netAmount: number;
    description?: string;
    status: string;
    paidAt?: Date;
    createdAt: Date;
}

export default function RecruiterPaymentHistoryPage() {
    const { data: session, status: sessionStatus } = useSession();
    const [isLoading, setIsLoading] = useState(true);
    const [payments, setPayments] = useState<PaymentData[]>([]);
    const [filter, setFilter] = useState<'all' | 'completed' | 'pending'>('all');

    useEffect(() => {
        async function fetchPayments() {
            if (sessionStatus !== 'authenticated') return;

            setIsLoading(true);
            const result = await getRecruiterPayments();

            if (result.success) {
                setPayments(result.data.payments);
            }

            setIsLoading(false);
        }

        fetchPayments();
    }, [sessionStatus]);

    const filteredPayments = filter === 'all'
        ? payments
        : payments.filter(p => p.status === filter);

    // Group payments by month
    const groupedPayments = filteredPayments.reduce((groups, payment) => {
        const date = new Date(payment.createdAt);
        const monthYear = date.toLocaleString('default', { month: 'long', year: 'numeric' });

        if (!groups[monthYear]) {
            groups[monthYear] = [];
        }
        groups[monthYear].push(payment);
        return groups;
    }, {} as Record<string, PaymentData[]>);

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
                <p>Please log in to view payment history.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Payment History</h1>
                    <p className="text-muted-foreground mt-1">
                        View your complete payment transaction history
                    </p>
                </div>
                <Link href="/recruiter/payment">
                    <Button className="gradient-primary">
                        <DollarSign className="h-4 w-4 mr-2" />
                        Make Payment
                    </Button>
                </Link>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2">
                {(['all', 'completed', 'pending'] as const).map((f) => (
                    <Button
                        key={f}
                        variant={filter === f ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilter(f)}
                    >
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                    </Button>
                ))}
            </div>

            {/* Payments by Month */}
            {Object.keys(groupedPayments).length > 0 ? (
                <div className="space-y-6">
                    {Object.entries(groupedPayments).map(([monthYear, monthPayments]) => (
                        <Card key={monthYear}>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <History className="h-5 w-5" />
                                    {monthYear}
                                </CardTitle>
                                <CardDescription>
                                    {monthPayments.length} transaction{monthPayments.length !== 1 ? 's' : ''} •
                                    Total: {formatCurrency(monthPayments.reduce((sum, p) => sum + p.grossAmount, 0))}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {monthPayments.map((payment) => (
                                        <div
                                            key={payment.id}
                                            className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`p-1.5 rounded-full ${payment.status === 'completed'
                                                        ? 'bg-green-500/10'
                                                        : 'bg-yellow-500/10'
                                                    }`}>
                                                    {payment.status === 'completed' ? (
                                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                                    ) : (
                                                        <Clock className="h-4 w-4 text-yellow-500" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-sm">{payment.educatorName}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {new Date(payment.createdAt).toLocaleDateString()} • {payment.description || 'Payment'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold text-sm">
                                                    {formatCurrency(payment.grossAmount)}
                                                </p>
                                                <Badge
                                                    variant={payment.status === 'completed' ? 'default' : 'secondary'}
                                                    className="text-xs"
                                                >
                                                    {payment.status}
                                                </Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-center py-12 text-muted-foreground">
                            <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">No payment history</p>
                            <p className="text-sm mt-1">Your payment transactions will appear here</p>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
