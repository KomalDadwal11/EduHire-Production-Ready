'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getBulkOffersForEducator, applyToBulkRequest } from '@/app/actions/educator.actions';
import { formatCurrency } from '@/lib/constants';
import { toast } from 'sonner';
import {
    Users,
    Loader2,
    Calendar,
    MapPin,
    CheckCircle,
    Clock,
    Briefcase,
} from 'lucide-react';

interface BulkOffer {
    id: string;
    title: string;
    recruiterName: string;
    recruiterId: string;
    description?: string;
    requirements: Array<{
        subject: string;
        count: number;
        minExperience?: number;
    }>;
    budget?: number;
    deadline: Date;
    location?: string;
    totalPositions: number;
    status: string;
    hasApplied: boolean;
}

export default function EducatorBulkOffersPage() {
    const { data: session, status: sessionStatus } = useSession();
    const [isLoading, setIsLoading] = useState(true);
    const [offers, setOffers] = useState<BulkOffer[]>([]);
    const [applyingTo, setApplyingTo] = useState<string | null>(null);

    useEffect(() => {
        async function fetchOffers() {
            if (sessionStatus !== 'authenticated') return;

            setIsLoading(true);
            const result = await getBulkOffersForEducator();

            if (result.success) {
                setOffers(result.data);
            }

            setIsLoading(false);
        }

        fetchOffers();
    }, [sessionStatus]);

    const handleApply = async (offerId: string) => {
        setApplyingTo(offerId);

        const result = await applyToBulkRequest(offerId);

        if (result.success) {
            setOffers(prev =>
                prev.map(o => o.id === offerId ? { ...o, hasApplied: true } : o)
            );
            toast.success('Application submitted successfully!');
        } else {
            toast.error(result.error || 'Failed to apply');
        }

        setApplyingTo(null);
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
                <p>Please log in to view bulk offers.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold">Bulk Hiring Offers</h1>
                <p className="text-muted-foreground mt-1">
                    Schools and institutions looking to hire multiple educators
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-full bg-primary/10">
                                <Users className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Open Offers</p>
                                <p className="text-2xl font-bold">{offers.length}</p>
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
                                <p className="text-sm text-muted-foreground">Applied</p>
                                <p className="text-2xl font-bold">{offers.filter(o => o.hasApplied).length}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Offers List */}
            <div className="space-y-4">
                {offers.length > 0 ? (
                    offers.map((offer) => (
                        <Card key={offer.id} className="overflow-hidden">
                            <CardHeader className="pb-3">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <CardTitle className="text-xl">{offer.title}</CardTitle>
                                        <CardDescription className="mt-1">
                                            {offer.recruiterName}
                                        </CardDescription>
                                    </div>
                                    {offer.hasApplied ? (
                                        <Badge className="bg-green-500">
                                            <CheckCircle className="h-3 w-3 mr-1" />
                                            Applied
                                        </Badge>
                                    ) : (
                                        <Badge variant="secondary">
                                            <Clock className="h-3 w-3 mr-1" />
                                            Open
                                        </Badge>
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {offer.description && (
                                    <p className="text-sm text-muted-foreground">
                                        {offer.description}
                                    </p>
                                )}

                                {/* Requirements */}
                                <div>
                                    <p className="text-sm font-medium mb-2">Requirements:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {offer.requirements.map((req, index) => (
                                            <Badge key={index} variant="outline" className="py-1">
                                                <Briefcase className="h-3 w-3 mr-1" />
                                                {req.count}x {req.subject}
                                                {req.minExperience && ` (${req.minExperience}+ yrs)`}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>

                                {/* Details */}
                                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                        <Users className="h-4 w-4" />
                                        {offer.totalPositions} positions
                                    </span>
                                    {offer.location && (
                                        <span className="flex items-center gap-1">
                                            <MapPin className="h-4 w-4" />
                                            {offer.location}
                                        </span>
                                    )}
                                    <span className="flex items-center gap-1">
                                        <Calendar className="h-4 w-4" />
                                        Deadline: {new Date(offer.deadline).toLocaleDateString()}
                                    </span>
                                    {offer.budget && (
                                        <span className="font-medium text-foreground">
                                            Budget: {formatCurrency(offer.budget)}
                                        </span>
                                    )}
                                </div>

                                {/* Actions */}
                                <div className="pt-2">
                                    {!offer.hasApplied ? (
                                        <Button
                                            onClick={() => handleApply(offer.id)}
                                            disabled={applyingTo === offer.id}
                                            className="gradient-primary"
                                        >
                                            {applyingTo === offer.id ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                    Applying...
                                                </>
                                            ) : (
                                                'Apply Now'
                                            )}
                                        </Button>
                                    ) : (
                                        <Button variant="outline" disabled>
                                            <CheckCircle className="h-4 w-4 mr-2" />
                                            Application Submitted
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center py-12 text-muted-foreground">
                                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p className="text-lg font-medium">No bulk offers available</p>
                                <p className="text-sm mt-1">
                                    Check back later for bulk hiring opportunities
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
