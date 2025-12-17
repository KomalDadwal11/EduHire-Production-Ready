'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency, formatDate, getInitials } from '@/lib/constants';
import {
    Search,
    Building,
    Eye,
    Ban,
    CheckCircle,
    MapPin,
} from 'lucide-react';

// Mock recruiters data
const mockRecruiters = [
    {
        id: 'rec-001',
        name: 'John Smith',
        email: 'john@techschool.com',
        companyName: 'Tech School Academy',
        companyType: 'school',
        location: 'Mumbai',
        hiredEducators: 12,
        totalSpent: 850000,
        isVerified: true,
        createdAt: '2024-08-15T10:00:00Z',
    },
    {
        id: 'rec-002',
        name: 'Maria Garcia',
        email: 'maria@brightlearning.com',
        companyName: 'Bright Learning Institute',
        companyType: 'coaching',
        location: 'Delhi',
        hiredEducators: 8,
        totalSpent: 520000,
        isVerified: true,
        createdAt: '2024-09-01T14:30:00Z',
    },
    {
        id: 'rec-003',
        name: 'Rahul Mehta',
        email: 'rahul@statecollege.edu',
        companyName: 'State Engineering College',
        companyType: 'college',
        location: 'Bangalore',
        hiredEducators: 25,
        totalSpent: 2100000,
        isVerified: true,
        createdAt: '2024-07-20T09:00:00Z',
    },
    {
        id: 'rec-004',
        name: 'Priya Sharma',
        email: 'priya@tutorplus.in',
        companyName: 'TutorPlus Private',
        companyType: 'individual',
        location: 'Hyderabad',
        hiredEducators: 3,
        totalSpent: 150000,
        isVerified: false,
        createdAt: '2024-11-10T11:45:00Z',
    },
];

export default function AdminRecruitersPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState<string>('all');

    const filteredRecruiters = mockRecruiters.filter((recruiter) => {
        const matchesSearch =
            recruiter.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            recruiter.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            recruiter.companyName.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesType =
            typeFilter === 'all' || recruiter.companyType === typeFilter;
        return matchesSearch && matchesType;
    });

    const totalSpent = mockRecruiters.reduce((sum, r) => sum + r.totalSpent, 0);

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Manage Recruiters</h1>
                    <p className="text-muted-foreground mt-1">
                        View and manage all registered recruiters
                    </p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="pt-6 text-center">
                        <p className="text-3xl font-bold text-primary">{mockRecruiters.length}</p>
                        <p className="text-sm text-muted-foreground">Total Recruiters</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6 text-center">
                        <p className="text-3xl font-bold text-green-500">
                            {mockRecruiters.filter((r) => r.isVerified).length}
                        </p>
                        <p className="text-sm text-muted-foreground">Verified</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6 text-center">
                        <p className="text-3xl font-bold text-blue-500">
                            {mockRecruiters.reduce((sum, r) => sum + r.hiredEducators, 0)}
                        </p>
                        <p className="text-sm text-muted-foreground">Total Hires</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6 text-center">
                        <p className="text-3xl font-bold text-purple-500">
                            {formatCurrency(totalSpent)}
                        </p>
                        <p className="text-sm text-muted-foreground">Total Spent</p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name, email, or company..."
                                className="pl-9"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <Select value={typeFilter} onValueChange={setTypeFilter}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="school">School</SelectItem>
                                <SelectItem value="college">College</SelectItem>
                                <SelectItem value="coaching">Coaching</SelectItem>
                                <SelectItem value="individual">Individual</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Recruiters Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Recruiters ({filteredRecruiters.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Recruiter</TableHead>
                                <TableHead>Company</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Location</TableHead>
                                <TableHead>Hires</TableHead>
                                <TableHead>Total Spent</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredRecruiters.map((recruiter) => (
                                <TableRow key={recruiter.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-10 w-10">
                                                <AvatarFallback className="gradient-primary text-white">
                                                    {getInitials(recruiter.name)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-medium">{recruiter.name}</p>
                                                <p className="text-sm text-muted-foreground">{recruiter.email}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Building className="h-4 w-4 text-muted-foreground" />
                                            <span>{recruiter.companyName}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="secondary" className="capitalize">
                                            {recruiter.companyType}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1 text-muted-foreground">
                                            <MapPin className="h-3 w-3" />
                                            <span>{recruiter.location}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{recruiter.hiredEducators}</TableCell>
                                    <TableCell>{formatCurrency(recruiter.totalSpent)}</TableCell>
                                    <TableCell>
                                        {recruiter.isVerified ? (
                                            <Badge className="status-verified">Verified</Badge>
                                        ) : (
                                            <Badge className="status-pending">Pending</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex gap-1">
                                            <Button variant="ghost" size="icon">
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            {!recruiter.isVerified && (
                                                <Button variant="ghost" size="icon" className="text-green-500">
                                                    <CheckCircle className="h-4 w-4" />
                                                </Button>
                                            )}
                                            <Button variant="ghost" size="icon" className="text-destructive">
                                                <Ban className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
