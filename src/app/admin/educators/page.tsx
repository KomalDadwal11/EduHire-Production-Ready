'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useEducatorStore } from '@/stores/educator-store';
import { formatCurrency, formatDate, getInitials } from '@/lib/constants';
import {
    Search,
    GraduationCap,
    MoreHorizontal,
    Eye,
    Ban,
    CheckCircle,
    Star,
} from 'lucide-react';

export default function AdminEducatorsPage() {
    const { educators } = useEducatorStore();
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    const filteredEducators = educators.filter((educator) => {
        const matchesSearch =
            educator.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            educator.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            educator.subjects.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesStatus =
            statusFilter === 'all' ||
            (statusFilter === 'verified' && educator.isVerified) ||
            (statusFilter === 'unverified' && !educator.isVerified);
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Manage Educators</h1>
                    <p className="text-muted-foreground mt-1">
                        View and manage all registered educators
                    </p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="pt-6 text-center">
                        <p className="text-3xl font-bold text-primary">{educators.length}</p>
                        <p className="text-sm text-muted-foreground">Total Educators</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6 text-center">
                        <p className="text-3xl font-bold text-green-500">
                            {educators.filter((e) => e.isVerified).length}
                        </p>
                        <p className="text-sm text-muted-foreground">Verified</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6 text-center">
                        <p className="text-3xl font-bold text-yellow-500">
                            {educators.filter((e) => !e.isVerified).length}
                        </p>
                        <p className="text-sm text-muted-foreground">Pending</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6 text-center">
                        <p className="text-3xl font-bold text-blue-500">
                            {educators.filter((e) => e.isAvailable).length}
                        </p>
                        <p className="text-sm text-muted-foreground">Available</p>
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
                                placeholder="Search by name, email, or subject..."
                                className="pl-9"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="verified">Verified</SelectItem>
                                <SelectItem value="unverified">Pending</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Educators Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Educators ({filteredEducators.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Educator</TableHead>
                                <TableHead>Subjects</TableHead>
                                <TableHead>Rating</TableHead>
                                <TableHead>Jobs</TableHead>
                                <TableHead>Earnings</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredEducators.map((educator) => (
                                <TableRow key={educator.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-10 w-10">
                                                <AvatarImage src={educator.avatar} />
                                                <AvatarFallback className="gradient-primary text-white">
                                                    {getInitials(educator.name)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-medium">{educator.name}</p>
                                                <p className="text-sm text-muted-foreground">{educator.email}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-wrap gap-1">
                                            {educator.subjects.slice(0, 2).map((subject) => (
                                                <Badge key={subject} variant="secondary" className="text-xs">
                                                    {subject}
                                                </Badge>
                                            ))}
                                            {educator.subjects.length > 2 && (
                                                <Badge variant="secondary" className="text-xs">
                                                    +{educator.subjects.length - 2}
                                                </Badge>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                            <span>{educator.rating}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{educator.totalJobs}</TableCell>
                                    <TableCell>{formatCurrency(educator.totalEarnings)}</TableCell>
                                    <TableCell>
                                        {educator.isVerified ? (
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
                                            {!educator.isVerified && (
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
