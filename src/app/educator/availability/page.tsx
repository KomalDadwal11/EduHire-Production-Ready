'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { getEducatorAvailability, updateAvailability } from '@/app/actions/educator.actions';
import { toast } from 'sonner';
import {
    Calendar,
    Loader2,
    Clock,
    CheckCircle,
    AlertCircle,
} from 'lucide-react';

export default function EducatorAvailabilityPage() {
    const { data: session, status: sessionStatus } = useSession();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isAvailable, setIsAvailable] = useState(true);
    const [activeContracts, setActiveContracts] = useState(0);

    useEffect(() => {
        async function fetchAvailability() {
            if (sessionStatus !== 'authenticated') return;

            setIsLoading(true);
            const result = await getEducatorAvailability();

            if (result.success) {
                setIsAvailable(result.data.isAvailable);
                setActiveContracts(result.data.activeContracts);
            }

            setIsLoading(false);
        }

        fetchAvailability();
    }, [sessionStatus]);

    const handleToggleAvailability = async (checked: boolean) => {
        setIsSaving(true);
        setIsAvailable(checked);

        const result = await updateAvailability(checked);

        if (result.success) {
            toast.success(checked ? 'You are now available for hiring' : 'You are now unavailable');
        } else {
            setIsAvailable(!checked);
            toast.error('Failed to update availability');
        }

        setIsSaving(false);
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
                <p>Please log in to manage your availability.</p>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold">Availability</h1>
                <p className="text-muted-foreground mt-1">
                    Manage when you&apos;re available for new opportunities
                </p>
            </div>

            {/* Current Status */}
            <Card className={isAvailable ? 'border-green-500/20 bg-green-500/5' : 'border-yellow-500/20 bg-yellow-500/5'}>
                <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-full ${isAvailable ? 'bg-green-500/10' : 'bg-yellow-500/10'}`}>
                                {isAvailable ? (
                                    <CheckCircle className="h-8 w-8 text-green-500" />
                                ) : (
                                    <AlertCircle className="h-8 w-8 text-yellow-500" />
                                )}
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold">
                                    {isAvailable ? 'Available for Hiring' : 'Not Available'}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    {isAvailable
                                        ? 'Recruiters can see and contact you for opportunities'
                                        : 'Your profile is hidden from recruiters'}
                                </p>
                            </div>
                        </div>
                        <Switch
                            checked={isAvailable}
                            onCheckedChange={handleToggleAvailability}
                            disabled={isSaving}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Active Contracts */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        Active Contracts
                    </CardTitle>
                    <CardDescription>
                        Your current ongoing work
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                        <div>
                            <p className="font-medium">Active Contracts</p>
                            <p className="text-sm text-muted-foreground">
                                Currently engaged with recruiters
                            </p>
                        </div>
                        <Badge variant="secondary" className="text-lg px-4 py-1">
                            {activeContracts}
                        </Badge>
                    </div>
                </CardContent>
            </Card>

            {/* Tips */}
            <Card className="bg-muted/50">
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        Tips for Managing Availability
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-3 text-sm text-muted-foreground">
                        <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                            <span>Turn off availability when you&apos;re too busy with current contracts</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                            <span>Keep your profile updated to attract the right opportunities</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                            <span>Respond promptly to inquiries when available to build reputation</span>
                        </li>
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
}
