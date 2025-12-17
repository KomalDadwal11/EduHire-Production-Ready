'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { searchEducators } from '@/app/actions/recruiter.actions';
import { formatCurrency, getInitials, SUBJECTS, LOCATIONS } from '@/lib/constants';
import Link from 'next/link';
import {
    Search,
    Loader2,
    MapPin,
    Star,
    Filter,
    Users,
    CheckCircle,
} from 'lucide-react';

interface Educator {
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

export default function RecruiterSearchPage() {
    const { data: session, status: sessionStatus } = useSession();
    const [isLoading, setIsLoading] = useState(true);
    const [educators, setEducators] = useState<Educator[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSubject, setSelectedSubject] = useState<string>('');
    const [selectedLocation, setSelectedLocation] = useState<string>('');
    const [showAvailableOnly, setShowAvailableOnly] = useState(true);

    useEffect(() => {
        async function fetchEducators() {
            if (sessionStatus !== 'authenticated') return;

            setIsLoading(true);
            const result = await searchEducators({
                query: searchQuery || undefined,
                subjects: selectedSubject ? [selectedSubject] : undefined,
                location: selectedLocation || undefined,
                isAvailable: showAvailableOnly ? true : undefined,
            });

            if (result.success) {
                setEducators(result.data.educators);
                setTotalCount(result.data.totalCount);
            }

            setIsLoading(false);
        }

        const debounce = setTimeout(fetchEducators, 300);
        return () => clearTimeout(debounce);
    }, [sessionStatus, searchQuery, selectedSubject, selectedLocation, showAvailableOnly]);

    if (sessionStatus === 'loading') {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!session?.user) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <p>Please log in to search educators.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold">Find Educators</h1>
                <p className="text-muted-foreground mt-1">
                    Search and connect with qualified educators
                </p>
            </div>

            {/* Search & Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name, skills, or subjects..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                        <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                            <SelectTrigger className="w-full md:w-48">
                                <SelectValue placeholder="Subject" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Subjects</SelectItem>
                                {SUBJECTS.map((subject) => (
                                    <SelectItem key={subject} value={subject}>
                                        {subject}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                            <SelectTrigger className="w-full md:w-48">
                                <SelectValue placeholder="Location" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Locations</SelectItem>
                                {LOCATIONS.map((location) => (
                                    <SelectItem key={location} value={location}>
                                        {location}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Button
                            variant={showAvailableOnly ? 'default' : 'outline'}
                            onClick={() => setShowAvailableOnly(!showAvailableOnly)}
                        >
                            <Filter className="h-4 w-4 mr-2" />
                            Available Only
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Results Count */}
            <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>{totalCount} educator{totalCount !== 1 ? 's' : ''} found</span>
            </div>

            {/* Results Grid */}
            {isLoading ? (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : educators.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {educators.map((educator) => (
                        <Card key={educator.id} className="card-hover overflow-hidden">
                            <CardContent className="pt-6">
                                <div className="flex items-start gap-4">
                                    <Avatar className="h-16 w-16">
                                        <AvatarImage src={educator.avatar} />
                                        <AvatarFallback className="gradient-primary text-white text-lg">
                                            {getInitials(educator.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-semibold truncate">{educator.name}</h3>
                                            {educator.isAvailable && (
                                                <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                            <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                                            <span>{educator.rating.toFixed(1)}</span>
                                            <span>•</span>
                                            <span>{educator.experience} yrs exp</span>
                                        </div>
                                        {educator.location && (
                                            <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                                                <MapPin className="h-3 w-3" />
                                                {educator.location}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {educator.bio && (
                                    <p className="text-sm text-muted-foreground mt-4 line-clamp-2">
                                        {educator.bio}
                                    </p>
                                )}

                                {/* Subjects */}
                                <div className="flex flex-wrap gap-1 mt-4">
                                    {educator.subjects.slice(0, 3).map((subject) => (
                                        <Badge key={subject} variant="secondary" className="text-xs">
                                            {subject}
                                        </Badge>
                                    ))}
                                    {educator.subjects.length > 3 && (
                                        <Badge variant="outline" className="text-xs">
                                            +{educator.subjects.length - 3}
                                        </Badge>
                                    )}
                                </div>

                                {/* Rate */}
                                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                                    <div>
                                        {educator.hourlyRate && (
                                            <p className="text-sm">
                                                <span className="font-semibold">{formatCurrency(educator.hourlyRate)}</span>
                                                <span className="text-muted-foreground">/hour</span>
                                            </p>
                                        )}
                                    </div>
                                    <Link href={`/recruiter/educator/${educator.userId}`}>
                                        <Button size="sm" className="gradient-primary">
                                            View Profile
                                        </Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-center py-12 text-muted-foreground">
                            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">No educators found</p>
                            <p className="text-sm mt-1">Try adjusting your search filters</p>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
