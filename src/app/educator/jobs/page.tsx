'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getEducatorJobs } from '@/app/actions/educator.actions';
import { formatCurrency } from '@/lib/constants';
import Link from 'next/link';
import {
    Briefcase,
    Loader2,
    Clock,
    CheckCircle,
    XCircle,
    ExternalLink,
    MapPin,
} from 'lucide-react';

interface JobApplication {
    id: string;
    jobId: string;
    jobTitle: string;
    recruiterName: string;
    recruiterId: string;
    status: string;
    appliedAt: Date;
    salaryRange: { min: number; max: number };
    location: string;
    type: string;
}

export default function EducatorJobsPage() {
    const { data: session, status: sessionStatus } = useSession();
    const [isLoading, setIsLoading] = useState(true);
    const [applications, setApplications] = useState<JobApplication[]>([]);
    const [stats, setStats] = useState({ pending: 0, accepted: 0, rejected: 0 });
    const [filter, setFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected'>('all');

    useEffect(() => {
        async function fetchJobs() {
            if (sessionStatus !== 'authenticated') return;

            setIsLoading(true);
            const result = await getEducatorJobs();

            if (result.success) {
                setApplications(result.data.applications);
                setStats(result.data.stats);
            }

            setIsLoading(false);
        }

        fetchJobs();
    }, [sessionStatus]);

    const filteredApplications = filter === 'all'
        ? applications
        : applications.filter(a => a.status === filter);

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending':
                return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
            case 'accepted':
                return <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Accepted</Badge>;
            case 'rejected':
                return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
            case 'shortlisted':
                return <Badge className="bg-blue-500">Shortlisted</Badge>;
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
                <p>Please log in to view your jobs.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">My Job Applications</h1>
                    <p className="text-muted-foreground mt-1">
                        Track your job applications and their status
                    </p>
                </div>
                <Link href="/jobs">
                    <Button className="gradient-primary">
                        <Briefcase className="h-4 w-4 mr-2" />
                        Browse Jobs
                    </Button>
                </Link>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-full bg-yellow-500/10">
                                <Clock className="h-6 w-6 text-yellow-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Pending</p>
                                <p className="text-2xl font-bold">{stats.pending}</p>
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
                                <p className="text-sm text-muted-foreground">Accepted</p>
                                <p className="text-2xl font-bold">{stats.accepted}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-full bg-red-500/10">
                                <XCircle className="h-6 w-6 text-red-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Rejected</p>
                                <p className="text-2xl font-bold">{stats.rejected}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2">
                {(['all', 'pending', 'accepted', 'rejected'] as const).map((f) => (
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

            {/* Applications List */}
            <Card>
                <CardHeader>
                    <CardTitle>Applications</CardTitle>
                    <CardDescription>
                        {filteredApplications.length} application{filteredApplications.length !== 1 ? 's' : ''}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {filteredApplications.length > 0 ? (
                        <div className="space-y-4">
                            {filteredApplications.map((app) => (
                                <div
                                    key={app.id}
                                    className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                                >
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4 className="font-medium truncate">{app.jobTitle}</h4>
                                            {getStatusBadge(app.status)}
                                        </div>
                                        <p className="text-sm text-muted-foreground">{app.recruiterName}</p>
                                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                            <span className="flex items-center gap-1">
                                                <MapPin className="h-3 w-3" />
                                                {app.location || 'Remote'}
                                            </span>
                                            <span>
                                                {formatCurrency(app.salaryRange.min)} - {formatCurrency(app.salaryRange.max)}
                                            </span>
                                            <Badge variant="outline" className="text-xs">
                                                {app.type}
                                            </Badge>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-muted-foreground">
                                            Applied {new Date(app.appliedAt).toLocaleDateString()}
                                        </span>
                                        <Link href={`/jobs/${app.jobId}`}>
                                            <Button variant="ghost" size="sm">
                                                <ExternalLink className="h-4 w-4" />
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-muted-foreground">
                            <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">No applications yet</p>
                            <p className="text-sm mt-1">Start applying to jobs to see them here</p>
                            <Link href="/jobs" className="inline-block mt-4">
                                <Button>Browse Jobs</Button>
                            </Link>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
