'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { getEducatorById, createContract } from '@/app/actions/recruiter.actions';
import { getOrCreateConversation } from '@/app/actions/message.actions';
import { formatCurrency, getInitials } from '@/lib/constants';
import { toast } from 'sonner';
import {
    Loader2,
    MapPin,
    Star,
    Mail,
    Phone,
    Calendar,
    DollarSign,
    CheckCircle,
    MessageSquare,
    Briefcase,
    GraduationCap,
    Award,
} from 'lucide-react';

interface EducatorProfile {
    id: string;
    userId: string;
    name: string;
    email: string;
    avatar?: string;
    bio?: string;
    location?: string;
    hourlyRate?: number;
    monthlyRate?: number;
    skills: string[];
    subjects: string[];
    qualifications: string[];
    experience: number;
    isAvailable: boolean;
    rating: number;
}

export default function EducatorProfilePage() {
    const { id } = useParams();
    const router = useRouter();
    const { data: session, status: sessionStatus } = useSession();
    const [isLoading, setIsLoading] = useState(true);
    const [educator, setEducator] = useState<EducatorProfile | null>(null);
    const [isHiring, setIsHiring] = useState(false);
    const [hireDialogOpen, setHireDialogOpen] = useState(false);
    const [hireForm, setHireForm] = useState({
        title: '',
        description: '',
        rate: 0,
        rateType: 'hourly' as 'hourly' | 'monthly' | 'fixed',
        startDate: '',
    });

    useEffect(() => {
        async function fetchEducator() {
            if (sessionStatus !== 'authenticated' || !id) return;

            setIsLoading(true);
            const result = await getEducatorById(id as string);

            if (result.success) {
                setEducator(result.data);
                setHireForm(prev => ({
                    ...prev,
                    rate: result.data.hourlyRate || 0,
                }));
            }

            setIsLoading(false);
        }

        fetchEducator();
    }, [sessionStatus, id]);

    const handleHire = async () => {
        if (!educator || !hireForm.title || !hireForm.startDate) {
            toast.error('Please fill in all required fields');
            return;
        }

        setIsHiring(true);

        const result = await createContract({
            educatorId: educator.userId,
            title: hireForm.title,
            description: hireForm.description,
            rate: hireForm.rate,
            rateType: hireForm.rateType,
            startDate: new Date(hireForm.startDate),
        });

        if (result.success) {
            toast.success('Contract created successfully!');
            setHireDialogOpen(false);
            router.push('/recruiter/hired');
        } else {
            toast.error(result.error || 'Failed to create contract');
        }

        setIsHiring(false);
    };

    const handleMessage = async () => {
        if (!educator) return;

        const result = await getOrCreateConversation(educator.userId);
        if (result.success) {
            router.push(`/recruiter/messages?conversation=${result.data.conversationId}`);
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
                <p>Please log in to view educator profiles.</p>
            </div>
        );
    }

    if (!educator) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <p>Educator not found.</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {/* Header */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-6">
                        <Avatar className="h-32 w-32 mx-auto md:mx-0">
                            <AvatarImage src={educator.avatar} />
                            <AvatarFallback className="gradient-primary text-white text-3xl">
                                {getInitials(educator.name)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 text-center md:text-left">
                            <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                                <h1 className="text-3xl font-bold">{educator.name}</h1>
                                {educator.isAvailable && (
                                    <Badge className="bg-green-500">
                                        <CheckCircle className="h-3 w-3 mr-1" />
                                        Available
                                    </Badge>
                                )}
                            </div>
                            <div className="flex items-center justify-center md:justify-start gap-4 text-muted-foreground mb-4">
                                <span className="flex items-center gap-1">
                                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                                    {educator.rating.toFixed(1)} rating
                                </span>
                                <span className="flex items-center gap-1">
                                    <Briefcase className="h-4 w-4" />
                                    {educator.experience} years experience
                                </span>
                                {educator.location && (
                                    <span className="flex items-center gap-1">
                                        <MapPin className="h-4 w-4" />
                                        {educator.location}
                                    </span>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                                <Button onClick={handleMessage} variant="outline">
                                    <MessageSquare className="h-4 w-4 mr-2" />
                                    Message
                                </Button>
                                <Dialog open={hireDialogOpen} onOpenChange={setHireDialogOpen}>
                                    <DialogTrigger asChild>
                                        <Button className="gradient-primary">
                                            <Briefcase className="h-4 w-4 mr-2" />
                                            Hire Now
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Create Contract</DialogTitle>
                                            <DialogDescription>
                                                Set up a contract with {educator.name}
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4 pt-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="title">Contract Title *</Label>
                                                <Input
                                                    id="title"
                                                    placeholder="e.g., Math Tutoring for Class 10"
                                                    value={hireForm.title}
                                                    onChange={(e) => setHireForm(prev => ({ ...prev, title: e.target.value }))}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="description">Description</Label>
                                                <Textarea
                                                    id="description"
                                                    placeholder="Contract details..."
                                                    value={hireForm.description}
                                                    onChange={(e) => setHireForm(prev => ({ ...prev, description: e.target.value }))}
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="rate">Rate (₹) *</Label>
                                                    <Input
                                                        id="rate"
                                                        type="number"
                                                        value={hireForm.rate}
                                                        onChange={(e) => setHireForm(prev => ({ ...prev, rate: Number(e.target.value) }))}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Rate Type</Label>
                                                    <Select
                                                        value={hireForm.rateType}
                                                        onValueChange={(value: 'hourly' | 'monthly' | 'fixed') =>
                                                            setHireForm(prev => ({ ...prev, rateType: value }))
                                                        }
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="hourly">Hourly</SelectItem>
                                                            <SelectItem value="monthly">Monthly</SelectItem>
                                                            <SelectItem value="fixed">Fixed</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="startDate">Start Date *</Label>
                                                <Input
                                                    id="startDate"
                                                    type="date"
                                                    value={hireForm.startDate}
                                                    onChange={(e) => setHireForm(prev => ({ ...prev, startDate: e.target.value }))}
                                                />
                                            </div>
                                            <Button
                                                className="w-full gradient-primary"
                                                onClick={handleHire}
                                                disabled={isHiring}
                                            >
                                                {isHiring ? (
                                                    <>
                                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                        Creating...
                                                    </>
                                                ) : (
                                                    'Create Contract'
                                                )}
                                            </Button>
                                        </div>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Bio */}
            {educator.bio && (
                <Card>
                    <CardHeader>
                        <CardTitle>About</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">{educator.bio}</p>
                    </CardContent>
                </Card>
            )}

            {/* Rates */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5" />
                        Rates
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                        {educator.hourlyRate && (
                            <div className="p-4 rounded-lg bg-muted/50">
                                <p className="text-sm text-muted-foreground">Hourly Rate</p>
                                <p className="text-2xl font-bold">{formatCurrency(educator.hourlyRate)}</p>
                            </div>
                        )}
                        {educator.monthlyRate && (
                            <div className="p-4 rounded-lg bg-muted/50">
                                <p className="text-sm text-muted-foreground">Monthly Rate</p>
                                <p className="text-2xl font-bold">{formatCurrency(educator.monthlyRate)}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Subjects & Skills */}
            <div className="grid md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <GraduationCap className="h-5 w-5" />
                            Subjects
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {educator.subjects.length > 0 ? (
                                educator.subjects.map((subject) => (
                                    <Badge key={subject} className="gradient-primary">
                                        {subject}
                                    </Badge>
                                ))
                            ) : (
                                <p className="text-muted-foreground">No subjects listed</p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Award className="h-5 w-5" />
                            Qualifications
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {educator.qualifications.length > 0 ? (
                                educator.qualifications.map((qual, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                        <span>{qual}</span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-muted-foreground">No qualifications listed</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Skills */}
            {educator.skills.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Skills</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {educator.skills.map((skill) => (
                                <Badge key={skill} variant="secondary">
                                    {skill}
                                </Badge>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
