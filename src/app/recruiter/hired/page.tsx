'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getHiredEducators, updateContractStatus } from '@/app/actions/recruiter.actions';
import { formatCurrency, getInitials } from '@/lib/constants';
import { toast } from 'sonner';
import Link from 'next/link';
import {
    Users,
    Loader2,
    Calendar,
    DollarSign,
    CheckCircle,
    XCircle,
    Clock,
    MessageSquare,
} from 'lucide-react';

interface HiredEducator {
    contractId: string;
    educatorId: string;
    educatorName: string;
    educatorEmail: string;
    educatorAvatar?: string;
    title: string;
    rate: number;
    rateType: string;
    status: string;
    startDate: Date;
    endDate?: Date;
}

export default function RecruiterHiredPage() {
    const { data: session, status: sessionStatus } = useSession();
    const [isLoading, setIsLoading] = useState(true);
    const [hiredEducators, setHiredEducators] = useState<HiredEducator[]>([]);
    const [filter, setFilter] = useState<'all' | 'active' | 'completed' | 'cancelled'>('all');

    useEffect(() => {
        async function fetchHired() {
            if (sessionStatus !== 'authenticated') return;

            setIsLoading(true);
            const result = await getHiredEducators();

            if (result.success) {
                setHiredEducators(result.data);
            }

            setIsLoading(false);
        }

        fetchHired();
    }, [sessionStatus]);

    const handleUpdateStatus = async (contractId: string, status: 'active' | 'completed' | 'cancelled') => {
        const result = await updateContractStatus(contractId, status);

        if (result.success) {
            setHiredEducators(prev =>
                prev.map(h => h.contractId === contractId ? { ...h, status } : h)
            );
            toast.success('Contract status updated');
        } else {
            toast.error(result.error || 'Failed to update status');
        }
    };

    const filteredEducators = filter === 'all'
        ? hiredEducators
        : hiredEducators.filter(h => h.status === filter);

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active':
                return <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Active</Badge>;
            case 'completed':
                return <Badge variant="secondary"><CheckCircle className="h-3 w-3 mr-1" />Completed</Badge>;
            case 'cancelled':
                return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Cancelled</Badge>;
            case 'pending':
                return <Badge variant="outline"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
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
                <p>Please log in to view hired educators.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Hired Educators</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage your active contracts and hired educators
                    </p>
                </div>
                <Link href="/recruiter/search">
                    <Button className="gradient-primary">
                        <Users className="h-4 w-4 mr-2" />
                        Find More Educators
                    </Button>
                </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-full bg-primary/10">
                                <Users className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Total Hired</p>
                                <p className="text-2xl font-bold">{hiredEducators.length}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-full bg-green-500/10">
                                <CheckCircle className="h-6 w-6 text-green-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Active</p>
                                <p className="text-2xl font-bold">
                                    {hiredEducators.filter(h => h.status === 'active').length}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-full bg-blue-500/10">
                                <Clock className="h-6 w-6 text-blue-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Pending</p>
                                <p className="text-2xl font-bold">
                                    {hiredEducators.filter(h => h.status === 'pending').length}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-full bg-gray-500/10">
                                <CheckCircle className="h-6 w-6 text-gray-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Completed</p>
                                <p className="text-2xl font-bold">
                                    {hiredEducators.filter(h => h.status === 'completed').length}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2">
                {(['all', 'active', 'pending', 'completed', 'cancelled'] as const).map((f) => (
                    <Button
                        key={f}
                        variant={filter === f ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilter(f as typeof filter)}
                    >
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                    </Button>
                ))}
            </div>

            {/* Hired List */}
            <Card>
                <CardHeader>
                    <CardTitle>Contracts</CardTitle>
                    <CardDescription>
                        {filteredEducators.length} contract{filteredEducators.length !== 1 ? 's' : ''}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {filteredEducators.length > 0 ? (
                        <div className="space-y-4">
                            {filteredEducators.map((hired) => (
                                <div
                                    key={hired.contractId}
                                    className="flex items-center justify-between p-4 rounded-lg bg-muted/50"
                                >
                                    <div className="flex items-center gap-4">
                                        <Avatar className="h-12 w-12">
                                            <AvatarImage src={hired.educatorAvatar} />
                                            <AvatarFallback>
                                                {getInitials(hired.educatorName)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h4 className="font-medium">{hired.educatorName}</h4>
                                                {getStatusBadge(hired.status)}
                                            </div>
                                            <p className="text-sm text-muted-foreground">{hired.title}</p>
                                            <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                                                <span className="flex items-center gap-1">
                                                    <DollarSign className="h-3 w-3" />
                                                    {formatCurrency(hired.rate)}/{hired.rateType}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    Started {new Date(hired.startDate).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Link href={`/recruiter/messages`}>
                                            <Button variant="outline" size="sm">
                                                <MessageSquare className="h-4 w-4" />
                                            </Button>
                                        </Link>
                                        {hired.status === 'pending' && (
                                            <Button
                                                size="sm"
                                                onClick={() => handleUpdateStatus(hired.contractId, 'active')}
                                            >
                                                Activate
                                            </Button>
                                        )}
                                        {hired.status === 'active' && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleUpdateStatus(hired.contractId, 'completed')}
                                            >
                                                Complete
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-muted-foreground">
                            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">No educators hired yet</p>
                            <p className="text-sm mt-1">Start by searching for educators</p>
                            <Link href="/recruiter/search" className="inline-block mt-4">
                                <Button>Find Educators</Button>
                            </Link>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
