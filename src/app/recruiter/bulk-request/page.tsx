'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    getRecruiterBulkRequests,
    createBulkRequest,
    updateBulkRequestResponseStatus
} from '@/app/actions/recruiter.actions';
import { formatCurrency, SUBJECTS, LOCATIONS } from '@/lib/constants';
import { toast } from 'sonner';
import {
    Users,
    Loader2,
    Plus,
    Calendar,
    MapPin,
    CheckCircle,
    XCircle,
    Clock,
    X,
} from 'lucide-react';

interface BulkRequest {
    id: string;
    title: string;
    description?: string;
    requirements: Array<{
        subject: string;
        count: number;
        minExperience?: number;
    }>;
    responses: Array<{
        educatorId: string;
        educatorName: string;
        appliedAt: Date;
        status: string;
        matchedBy: string;
    }>;
    status: string;
    budget?: number;
    deadline: Date;
    location?: string;
    totalPositions: number;
    totalResponses: number;
}

export default function RecruiterBulkRequestPage() {
    const router = useRouter();
    const { data: session, status: sessionStatus } = useSession();
    const [isLoading, setIsLoading] = useState(true);
    const [bulkRequests, setBulkRequests] = useState<BulkRequest[]>([]);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [form, setForm] = useState({
        title: '',
        description: '',
        requirements: [{ subject: '', count: 1, minExperience: 0 }],
        budget: 0,
        deadline: '',
        location: '',
    });

    useEffect(() => {
        async function fetchBulkRequests() {
            if (sessionStatus !== 'authenticated') return;

            setIsLoading(true);
            const result = await getRecruiterBulkRequests();

            if (result.success) {
                setBulkRequests(result.data);
            }

            setIsLoading(false);
        }

        fetchBulkRequests();
    }, [sessionStatus]);

    const addRequirement = () => {
        setForm(prev => ({
            ...prev,
            requirements: [...prev.requirements, { subject: '', count: 1, minExperience: 0 }],
        }));
    };

    const removeRequirement = (index: number) => {
        setForm(prev => ({
            ...prev,
            requirements: prev.requirements.filter((_, i) => i !== index),
        }));
    };

    const updateRequirement = (index: number, field: string, value: string | number) => {
        setForm(prev => ({
            ...prev,
            requirements: prev.requirements.map((req, i) =>
                i === index ? { ...req, [field]: value } : req
            ),
        }));
    };

    const handleCreate = async () => {
        if (!form.title || !form.deadline || form.requirements.some(r => !r.subject)) {
            toast.error('Please fill in all required fields');
            return;
        }

        setIsCreating(true);

        const result = await createBulkRequest({
            title: form.title,
            description: form.description,
            requirements: form.requirements.filter(r => r.subject),
            budget: form.budget > 0 ? form.budget : undefined,
            deadline: new Date(form.deadline),
            location: form.location || undefined,
        });

        if (result.success) {
            toast.success('Bulk request created successfully!');
            setShowCreateForm(false);
            setForm({
                title: '',
                description: '',
                requirements: [{ subject: '', count: 1, minExperience: 0 }],
                budget: 0,
                deadline: '',
                location: '',
            });

            // Refresh list
            const listResult = await getRecruiterBulkRequests();
            if (listResult.success) {
                setBulkRequests(listResult.data);
            }
        } else {
            toast.error(result.error || 'Failed to create bulk request');
        }

        setIsCreating(false);
    };

    const handleResponseStatus = async (bulkRequestId: string, educatorId: string, status: 'accepted' | 'rejected') => {
        const result = await updateBulkRequestResponseStatus(bulkRequestId, educatorId, status);

        if (result.success) {
            toast.success(`Application ${status}`);
            // Refresh the list
            const listResult = await getRecruiterBulkRequests();
            if (listResult.success) {
                setBulkRequests(listResult.data);
            }
        } else {
            toast.error(result.error || 'Failed to update status');
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'open':
                return <Badge className="bg-green-500">Open</Badge>;
            case 'in_progress':
                return <Badge className="bg-blue-500">In Progress</Badge>;
            case 'completed':
                return <Badge variant="secondary">Completed</Badge>;
            case 'cancelled':
                return <Badge variant="destructive">Cancelled</Badge>;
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
                <p>Please log in to manage bulk requests.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Bulk Hiring Requests</h1>
                    <p className="text-muted-foreground mt-1">
                        Create and manage bulk hiring requests for multiple educators
                    </p>
                </div>
                <Button
                    className="gradient-primary"
                    onClick={() => setShowCreateForm(true)}
                >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Request
                </Button>
            </div>

            {/* Create Form */}
            {showCreateForm && (
                <Card>
                    <CardHeader>
                        <CardTitle>Create Bulk Request</CardTitle>
                        <CardDescription>Define requirements for multiple educator positions</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="title">Title *</Label>
                                <Input
                                    id="title"
                                    placeholder="e.g., Math Teachers for School Year 2024"
                                    value={form.title}
                                    onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="deadline">Deadline *</Label>
                                <Input
                                    id="deadline"
                                    type="date"
                                    value={form.deadline}
                                    onChange={(e) => setForm(prev => ({ ...prev, deadline: e.target.value }))}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                placeholder="Describe the positions and requirements..."
                                value={form.description}
                                onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                            />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Location</Label>
                                <Select
                                    value={form.location}
                                    onValueChange={(value) => setForm(prev => ({ ...prev, location: value }))}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select location" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {LOCATIONS.map((loc) => (
                                            <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="budget">Total Budget (₹)</Label>
                                <Input
                                    id="budget"
                                    type="number"
                                    min={0}
                                    value={form.budget || ''}
                                    onChange={(e) => setForm(prev => ({ ...prev, budget: Number(e.target.value) }))}
                                />
                            </div>
                        </div>

                        {/* Requirements */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <Label>Requirements *</Label>
                                <Button type="button" variant="outline" size="sm" onClick={addRequirement}>
                                    <Plus className="h-4 w-4 mr-1" />
                                    Add Requirement
                                </Button>
                            </div>
                            {form.requirements.map((req, index) => (
                                <div key={index} className="flex gap-4 items-end p-4 rounded-lg bg-muted/50">
                                    <div className="flex-1 space-y-2">
                                        <Label>Subject</Label>
                                        <Select
                                            value={req.subject}
                                            onValueChange={(value) => updateRequirement(index, 'subject', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select subject" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {SUBJECTS.map((sub) => (
                                                    <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="w-24 space-y-2">
                                        <Label>Count</Label>
                                        <Input
                                            type="number"
                                            min={1}
                                            value={req.count}
                                            onChange={(e) => updateRequirement(index, 'count', Number(e.target.value))}
                                        />
                                    </div>
                                    <div className="w-32 space-y-2">
                                        <Label>Min Exp (yrs)</Label>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={req.minExperience || ''}
                                            onChange={(e) => updateRequirement(index, 'minExperience', Number(e.target.value))}
                                        />
                                    </div>
                                    {form.requirements.length > 1 && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => removeRequirement(index)}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="flex gap-2 justify-end">
                            <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                                Cancel
                            </Button>
                            <Button
                                className="gradient-primary"
                                onClick={handleCreate}
                                disabled={isCreating}
                            >
                                {isCreating ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Creating...
                                    </>
                                ) : (
                                    'Create Request'
                                )}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Bulk Requests List */}
            {bulkRequests.length > 0 ? (
                <div className="space-y-4">
                    {bulkRequests.map((request) => (
                        <Card key={request.id}>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div>
                                        <CardTitle className="text-xl">{request.title}</CardTitle>
                                        <CardDescription className="mt-1 flex items-center gap-4">
                                            <span className="flex items-center gap-1">
                                                <Users className="h-4 w-4" />
                                                {request.totalPositions} positions
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Calendar className="h-4 w-4" />
                                                Deadline: {new Date(request.deadline).toLocaleDateString()}
                                            </span>
                                            {request.location && (
                                                <span className="flex items-center gap-1">
                                                    <MapPin className="h-4 w-4" />
                                                    {request.location}
                                                </span>
                                            )}
                                        </CardDescription>
                                    </div>
                                    {getStatusBadge(request.status)}
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Requirements */}
                                <div className="flex flex-wrap gap-2">
                                    {request.requirements.map((req, index) => (
                                        <Badge key={index} variant="outline">
                                            {req.count}x {req.subject}
                                            {req.minExperience ? ` (${req.minExperience}+ yrs)` : ''}
                                        </Badge>
                                    ))}
                                </div>

                                {/* Responses */}
                                {request.responses.length > 0 && (
                                    <div className="pt-4 border-t">
                                        <p className="text-sm font-medium mb-3">
                                            Applications ({request.responses.length})
                                        </p>
                                        <div className="space-y-2">
                                            {request.responses.map((response, index) => (
                                                <div
                                                    key={index}
                                                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                                                >
                                                    <div>
                                                        <p className="font-medium">{response.educatorName}</p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {response.matchedBy === 'educator_applied' ? 'Applied' : 'Matched by you'} •
                                                            {new Date(response.appliedAt).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        {response.status === 'pending' ? (
                                                            <>
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() => handleResponseStatus(request.id, response.educatorId, 'rejected')}
                                                                >
                                                                    <XCircle className="h-4 w-4" />
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    onClick={() => handleResponseStatus(request.id, response.educatorId, 'accepted')}
                                                                >
                                                                    <CheckCircle className="h-4 w-4 mr-1" />
                                                                    Accept
                                                                </Button>
                                                            </>
                                                        ) : (
                                                            <Badge variant={response.status === 'accepted' ? 'default' : 'secondary'}>
                                                                {response.status}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : !showCreateForm && (
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-center py-12 text-muted-foreground">
                            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">No bulk requests yet</p>
                            <p className="text-sm mt-1">Create your first bulk hiring request</p>
                            <Button
                                className="mt-4"
                                onClick={() => setShowCreateForm(true)}
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Create Request
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
