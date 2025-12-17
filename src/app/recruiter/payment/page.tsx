'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { getRecruiterPayments, createPayment, getHiredEducators } from '@/app/actions/recruiter.actions';
import { formatCurrency } from '@/lib/constants';
import { toast } from 'sonner';
import {
    DollarSign,
    Loader2,
    TrendingUp,
    Clock,
    CheckCircle,
    ArrowUpRight,
    Plus,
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

interface HiredEducator {
    contractId: string;
    educatorId: string;
    educatorName: string;
}

export default function RecruiterPaymentPage() {
    const { data: session, status: sessionStatus } = useSession();
    const [isLoading, setIsLoading] = useState(true);
    const [payments, setPayments] = useState<PaymentData[]>([]);
    const [hiredEducators, setHiredEducators] = useState<HiredEducator[]>([]);
    const [summary, setSummary] = useState({
        totalSpent: 0,
        pendingPayments: 0,
        thisMonth: 0,
    });
    const [payDialogOpen, setPayDialogOpen] = useState(false);
    const [isPaying, setIsPaying] = useState(false);
    const [payForm, setPayForm] = useState({
        educatorId: '',
        amount: 0,
        description: '',
    });

    useEffect(() => {
        async function fetchData() {
            if (sessionStatus !== 'authenticated') return;

            setIsLoading(true);

            const [paymentsResult, hiredResult] = await Promise.all([
                getRecruiterPayments(),
                getHiredEducators(),
            ]);

            if (paymentsResult.success) {
                setPayments(paymentsResult.data.payments);
                setSummary(paymentsResult.data.summary);
            }

            if (hiredResult.success) {
                setHiredEducators(hiredResult.data.map(h => ({
                    contractId: h.contractId,
                    educatorId: h.educatorId,
                    educatorName: h.educatorName,
                })));
            }

            setIsLoading(false);
        }

        fetchData();
    }, [sessionStatus]);

    const handlePay = async () => {
        if (!payForm.educatorId || !payForm.amount) {
            toast.error('Please select an educator and enter an amount');
            return;
        }

        setIsPaying(true);

        const result = await createPayment({
            educatorId: payForm.educatorId,
            amount: payForm.amount,
            description: payForm.description,
        });

        if (result.success) {
            toast.success('Payment initiated successfully!');
            setPayDialogOpen(false);
            setPayForm({ educatorId: '', amount: 0, description: '' });

            // Refresh payments
            const paymentsResult = await getRecruiterPayments();
            if (paymentsResult.success) {
                setPayments(paymentsResult.data.payments);
                setSummary(paymentsResult.data.summary);
            }
        } else {
            toast.error(result.error || 'Failed to create payment');
        }

        setIsPaying(false);
    };

    // Calculate platform fee preview
    const platformFeePreview = (payForm.amount * 0.1);
    const netAmountPreview = payForm.amount - platformFeePreview;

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
                <p>Please log in to manage payments.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Payments</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage payments to your hired educators
                    </p>
                </div>
                <Dialog open={payDialogOpen} onOpenChange={setPayDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="gradient-primary">
                            <Plus className="h-4 w-4 mr-2" />
                            Make Payment
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Make Payment</DialogTitle>
                            <DialogDescription>
                                Send payment to a hired educator
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <Label>Select Educator *</Label>
                                <Select
                                    value={payForm.educatorId}
                                    onValueChange={(value) => setPayForm(prev => ({ ...prev, educatorId: value }))}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Choose educator" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {hiredEducators.map((educator) => (
                                            <SelectItem key={educator.educatorId} value={educator.educatorId}>
                                                {educator.educatorName}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="amount">Amount (₹) *</Label>
                                <Input
                                    id="amount"
                                    type="number"
                                    min={100}
                                    value={payForm.amount || ''}
                                    onChange={(e) => setPayForm(prev => ({ ...prev, amount: Number(e.target.value) }))}
                                />
                            </div>

                            {payForm.amount > 0 && (
                                <div className="p-4 rounded-lg bg-muted/50 space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span>Gross Amount</span>
                                        <span className="font-medium">{formatCurrency(payForm.amount)}</span>
                                    </div>
                                    <div className="flex justify-between text-muted-foreground">
                                        <span>Platform Fee (10%)</span>
                                        <span>-{formatCurrency(platformFeePreview)}</span>
                                    </div>
                                    <div className="flex justify-between font-bold pt-2 border-t">
                                        <span>Educator Receives</span>
                                        <span className="text-green-600">{formatCurrency(netAmountPreview)}</span>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    placeholder="Payment for..."
                                    value={payForm.description}
                                    onChange={(e) => setPayForm(prev => ({ ...prev, description: e.target.value }))}
                                />
                            </div>
                            <Button
                                className="w-full gradient-primary"
                                onClick={handlePay}
                                disabled={isPaying}
                            >
                                {isPaying ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <DollarSign className="h-4 w-4 mr-2" />
                                        Send Payment
                                    </>
                                )}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Spent</p>
                                <p className="text-3xl font-bold text-blue-600">{formatCurrency(summary.totalSpent)}</p>
                                <p className="text-xs text-muted-foreground mt-1">All time</p>
                            </div>
                            <div className="p-3 rounded-full bg-blue-500/10">
                                <DollarSign className="h-8 w-8 text-blue-500" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Pending</p>
                                <p className="text-2xl font-bold">{formatCurrency(summary.pendingPayments)}</p>
                                <p className="text-xs text-muted-foreground mt-1">Awaiting processing</p>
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
                            <div className="p-3 rounded-full bg-green-500/10">
                                <ArrowUpRight className="h-6 w-6 text-green-500" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Payment History */}
            <Card>
                <CardHeader>
                    <CardTitle>Payment History</CardTitle>
                    <CardDescription>All your payments to educators</CardDescription>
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
                                            <p className="font-medium">{payment.educatorName}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {payment.description || 'Payment'}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                {new Date(payment.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold">
                                            {formatCurrency(payment.grossAmount)}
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
                            <p className="text-lg font-medium">No payments yet</p>
                            <p className="text-sm mt-1">Make your first payment to an educator</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
