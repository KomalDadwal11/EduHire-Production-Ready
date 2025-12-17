'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { educatorProfileSchema, EducatorProfileFormData } from '@/lib/validations';
import { SUBJECTS, DEPARTMENTS, LOCATIONS, getInitials } from '@/lib/constants';
import { getEducatorProfile, updateEducatorProfile } from '@/app/actions/educator.actions';
import { toast } from 'sonner';
import {
    Camera,
    Loader2,
    Plus,
    X,
    Save,
    CheckCircle,
} from 'lucide-react';

export default function EducatorProfilePage() {
    const { data: session, status } = useSession();
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [qualifications, setQualifications] = useState<string[]>([]);
    const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
    const [newQualification, setNewQualification] = useState('');
    const [profileData, setProfileData] = useState<{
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
        education?: string;
        isAvailable: boolean;
    } | null>(null);

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        reset,
        formState: { errors },
    } = useForm<EducatorProfileFormData>({
        resolver: zodResolver(educatorProfileSchema),
        defaultValues: {
            name: '',
            bio: '',
            qualifications: [],
            subjects: [],
            department: '',
            hourlyRate: 1000,
            monthlyRate: 30000,
            location: '',
            experience: 0,
            availability: 'individual',
            availableForBulk: false,
        },
    });

    const availability = watch('availability');
    const availableForBulk = watch('availableForBulk');

    // Fetch profile data on mount
    useEffect(() => {
        async function fetchProfile() {
            if (status !== 'authenticated') return;

            setIsFetching(true);
            const result = await getEducatorProfile();

            if (result.success) {
                const data = result.data;
                setProfileData({
                    name: data.name,
                    email: data.email,
                    avatar: data.avatar,
                    bio: data.bio,
                    location: data.location,
                    hourlyRate: data.hourlyRate,
                    monthlyRate: data.monthlyRate,
                    skills: data.skills,
                    subjects: data.subjects,
                    qualifications: data.qualifications,
                    education: data.education,
                    isAvailable: data.isAvailable,
                });

                // Set form values
                reset({
                    name: data.name,
                    bio: data.bio || '',
                    qualifications: data.qualifications,
                    subjects: data.subjects,
                    department: '',
                    hourlyRate: data.hourlyRate || 1000,
                    monthlyRate: data.monthlyRate || 30000,
                    location: data.location || '',
                    experience: 0,
                    availability: 'individual',
                    availableForBulk: data.isAvailable,
                });

                setQualifications(data.qualifications);
                setSelectedSubjects(data.subjects);
            }

            setIsFetching(false);
        }

        fetchProfile();
    }, [status, reset]);

    const calculateProfileCompletion = () => {
        let completion = 0;
        if (profileData?.name) completion += 10;
        if (profileData?.bio && profileData.bio.length > 50) completion += 15;
        if (qualifications.length > 0) completion += 15;
        if (selectedSubjects.length > 0) completion += 15;
        if (profileData?.hourlyRate) completion += 15;
        if (profileData?.location) completion += 15;
        if (profileData?.avatar) completion += 15;
        return Math.min(completion, 100);
    };

    const addQualification = () => {
        if (newQualification.trim()) {
            const updated = [...qualifications, newQualification.trim()];
            setQualifications(updated);
            setValue('qualifications', updated);
            setNewQualification('');
        }
    };

    const removeQualification = (index: number) => {
        const updated = qualifications.filter((_, i) => i !== index);
        setQualifications(updated);
        setValue('qualifications', updated);
    };

    const toggleSubject = (subject: string) => {
        const updated = selectedSubjects.includes(subject)
            ? selectedSubjects.filter((s) => s !== subject)
            : [...selectedSubjects, subject];
        setSelectedSubjects(updated);
        setValue('subjects', updated);
    };

    const onSubmit = async (data: EducatorProfileFormData) => {
        setIsLoading(true);

        const result = await updateEducatorProfile({
            bio: data.bio,
            location: data.location,
            hourlyRate: data.hourlyRate,
            monthlyRate: data.monthlyRate,
            skills: [], // Could add skills input
            subjects: selectedSubjects,
            qualifications: qualifications,
            education: '',
            isAvailable: data.availableForBulk,
        });

        setIsLoading(false);

        if (result.success) {
            toast.success('Profile updated successfully!');
        } else {
            toast.error(result.error || 'Failed to update profile');
        }
    };

    if (status === 'loading' || isFetching) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!session?.user) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <p>Please log in to view your profile.</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold">My Profile</h1>
                <p className="text-muted-foreground mt-1">
                    Manage your educator profile and preferences
                </p>
            </div>

            {/* Profile Completion */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex items-center gap-4 mb-4">
                        <CheckCircle className="h-5 w-5 text-primary" />
                        <div className="flex-1">
                            <div className="flex justify-between mb-1">
                                <span className="text-sm font-medium">Profile Completion</span>
                                <span className="text-sm text-muted-foreground">{calculateProfileCompletion()}%</span>
                            </div>
                            <Progress value={calculateProfileCompletion()} className="h-2" />
                        </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        Complete your profile to increase visibility and attract more opportunities.
                    </p>
                </CardContent>
            </Card>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Avatar & Basic Info */}
                <Card>
                    <CardHeader>
                        <CardTitle>Basic Information</CardTitle>
                        <CardDescription>Your public profile information</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Avatar */}
                        <div className="flex items-center gap-6">
                            <div className="relative">
                                <Avatar className="h-24 w-24">
                                    <AvatarImage src={profileData?.avatar || session.user.image || undefined} />
                                    <AvatarFallback className="gradient-primary text-white text-2xl">
                                        {getInitials(profileData?.name || session.user.name || 'User')}
                                    </AvatarFallback>
                                </Avatar>
                                <button
                                    type="button"
                                    className="absolute bottom-0 right-0 p-2 rounded-full bg-primary text-white shadow-lg hover:bg-primary/90 transition-colors"
                                >
                                    <Camera className="h-4 w-4" />
                                </button>
                            </div>
                            <div>
                                <h3 className="font-medium">Profile Photo</h3>
                                <p className="text-sm text-muted-foreground">
                                    JPG, PNG or GIF. Max size 2MB.
                                </p>
                            </div>
                        </div>

                        {/* Name (read-only from session) */}
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                                id="name"
                                value={profileData?.name || session.user.name || ''}
                                disabled
                                className="bg-muted"
                            />
                            <p className="text-xs text-muted-foreground">Name cannot be changed here.</p>
                        </div>

                        {/* Bio */}
                        <div className="space-y-2">
                            <Label htmlFor="bio">Bio</Label>
                            <Textarea
                                id="bio"
                                rows={4}
                                placeholder="Tell us about yourself, your teaching experience, and expertise..."
                                {...register('bio')}
                                className={errors.bio ? 'border-destructive' : ''}
                            />
                            {errors.bio && (
                                <p className="text-sm text-destructive">{errors.bio.message}</p>
                            )}
                        </div>

                        {/* Location */}
                        <div className="space-y-2">
                            <Label htmlFor="location">Location</Label>
                            <Select
                                value={watch('location')}
                                onValueChange={(value) => setValue('location', value)}
                            >
                                <SelectTrigger className={errors.location ? 'border-destructive' : ''}>
                                    <SelectValue placeholder="Select your location" />
                                </SelectTrigger>
                                <SelectContent>
                                    {LOCATIONS.map((location) => (
                                        <SelectItem key={location} value={location}>
                                            {location}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Experience */}
                        <div className="space-y-2">
                            <Label htmlFor="experience">Years of Experience</Label>
                            <Input
                                id="experience"
                                type="number"
                                min={0}
                                {...register('experience', { valueAsNumber: true })}
                                className={errors.experience ? 'border-destructive' : ''}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Qualifications */}
                <Card>
                    <CardHeader>
                        <CardTitle>Qualifications</CardTitle>
                        <CardDescription>Add your educational qualifications</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex gap-2">
                            <Input
                                placeholder="e.g., Ph.D. Mathematics - MIT"
                                value={newQualification}
                                onChange={(e) => setNewQualification(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addQualification())}
                            />
                            <Button type="button" onClick={addQualification}>
                                <Plus className="h-4 w-4" />
                            </Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {qualifications.map((qual, index) => (
                                <Badge key={index} variant="secondary" className="py-1.5 px-3">
                                    {qual}
                                    <button
                                        type="button"
                                        onClick={() => removeQualification(index)}
                                        className="ml-2 hover:text-destructive"
                                    >
                                        <X className="h-3 w-3" />
                                    </button>
                                </Badge>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Subjects & Department */}
                <Card>
                    <CardHeader>
                        <CardTitle>Teaching Subjects</CardTitle>
                        <CardDescription>Select subjects you can teach</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Department */}
                        <div className="space-y-2">
                            <Label>Department</Label>
                            <Select
                                value={watch('department')}
                                onValueChange={(value) => setValue('department', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select department" />
                                </SelectTrigger>
                                <SelectContent>
                                    {DEPARTMENTS.map((dept) => (
                                        <SelectItem key={dept} value={dept}>
                                            {dept}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Subjects */}
                        <div className="space-y-2">
                            <Label>Subjects</Label>
                            <div className="flex flex-wrap gap-2">
                                {SUBJECTS.map((subject) => (
                                    <Badge
                                        key={subject}
                                        variant={selectedSubjects.includes(subject) ? 'default' : 'outline'}
                                        className={`cursor-pointer transition-all ${selectedSubjects.includes(subject) ? 'gradient-primary border-0' : ''
                                            }`}
                                        onClick={() => toggleSubject(subject)}
                                    >
                                        {subject}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Rates */}
                <Card>
                    <CardHeader>
                        <CardTitle>Pricing</CardTitle>
                        <CardDescription>Set your teaching rates</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="hourlyRate">Hourly Rate (₹)</Label>
                                <Input
                                    id="hourlyRate"
                                    type="number"
                                    min={100}
                                    {...register('hourlyRate', { valueAsNumber: true })}
                                    className={errors.hourlyRate ? 'border-destructive' : ''}
                                />
                                {errors.hourlyRate && (
                                    <p className="text-sm text-destructive">{errors.hourlyRate.message}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="monthlyRate">Monthly Rate (₹)</Label>
                                <Input
                                    id="monthlyRate"
                                    type="number"
                                    min={5000}
                                    {...register('monthlyRate', { valueAsNumber: true })}
                                    className={errors.monthlyRate ? 'border-destructive' : ''}
                                />
                                {errors.monthlyRate && (
                                    <p className="text-sm text-destructive">{errors.monthlyRate.message}</p>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Availability */}
                <Card>
                    <CardHeader>
                        <CardTitle>Availability</CardTitle>
                        <CardDescription>Configure your availability preferences</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label>Availability Type</Label>
                            <Select
                                value={availability}
                                onValueChange={(value) => setValue('availability', value as 'individual' | 'bulk' | 'both')}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select availability" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="individual">Individual Hire Only</SelectItem>
                                    <SelectItem value="bulk">Bulk Hire Only</SelectItem>
                                    <SelectItem value="both">Both Individual & Bulk</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                            <div>
                                <Label htmlFor="bulk-toggle" className="cursor-pointer">Available for Bulk Hiring</Label>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Allow schools and institutions to include you in bulk hiring requests
                                </p>
                            </div>
                            <Switch
                                id="bulk-toggle"
                                checked={availableForBulk}
                                onCheckedChange={(checked) => setValue('availableForBulk', checked)}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Submit */}
                <div className="flex justify-end gap-4">
                    <Button type="button" variant="outline">
                        Cancel
                    </Button>
                    <Button type="submit" className="gradient-primary" disabled={isLoading}>
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className="mr-2 h-4 w-4" />
                                Save Changes
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}
