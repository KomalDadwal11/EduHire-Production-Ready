import { Suspense } from "react";
import { Metadata } from "next";
import Link from "next/link";
import { getJobs, type GetJobsParams, type JobWithRecruiter } from "@/app/actions/job.actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    Briefcase,
    MapPin,
    IndianRupee,
    Clock,
    Users,
    Search,
    Filter,
    ChevronLeft,
    ChevronRight,
    Loader2,
} from "lucide-react";

// ============================================================================
// METADATA
// ============================================================================

export const metadata: Metadata = {
    title: "Browse Jobs | EduHirePro - Find Your Perfect Teaching Position",
    description:
        "Explore hundreds of teaching and education jobs. Filter by location, salary, job type. Apply now and start your teaching career with top schools and institutions.",
    keywords:
        "teaching jobs, education careers, teacher positions, educator jobs, school jobs, tutor positions",
    openGraph: {
        title: "Browse Jobs | EduHirePro",
        description:
            "Find your perfect teaching position. Hundreds of opportunities from top schools and institutions.",
        type: "website",
        url: "/jobs",
    },
};

// ============================================================================
// TYPES
// ============================================================================

interface JobsPageProps {
    searchParams: Promise<{
        query?: string;
        page?: string;
        type?: string;
        location?: string;
        minSalary?: string;
        maxSalary?: string;
    }>;
}

// ============================================================================
// COMPONENTS
// ============================================================================

function JobCardSkeleton() {
    return (
        <Card className="animate-pulse">
            <CardHeader>
                <div className="h-6 bg-muted rounded w-3/4 mb-2" />
                <div className="h-4 bg-muted rounded w-1/2" />
            </CardHeader>
            <CardContent>
                <div className="h-4 bg-muted rounded w-full mb-2" />
                <div className="h-4 bg-muted rounded w-2/3" />
            </CardContent>
        </Card>
    );
}

function JobCard({ job }: { job: JobWithRecruiter }) {
    const formatSalary = (min: number, max: number) => {
        const formatNum = (n: number) => {
            if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
            if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`;
            return `₹${n}`;
        };
        return `${formatNum(min)} - ${formatNum(max)}`;
    };

    const jobTypeLabels: Record<string, string> = {
        "full-time": "Full Time",
        "part-time": "Part Time",
        contract: "Contract",
        freelance: "Freelance",
    };

    return (
        <Link href={`/jobs/${job.slug}`}>
            <Card className="group hover:shadow-lg hover:border-primary/50 transition-all duration-300 cursor-pointer h-full">
                <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                            <CardTitle className="text-lg group-hover:text-primary transition-colors line-clamp-1">
                                {job.title}
                            </CardTitle>
                            <CardDescription className="flex items-center gap-1 mt-1">
                                <Briefcase className="h-3.5 w-3.5" />
                                {job.recruiter?.name || "Unknown Company"}
                            </CardDescription>
                        </div>
                        <Badge variant="secondary" className="shrink-0">
                            {jobTypeLabels[job.type] || job.type}
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent className="pt-0">
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                        {job.description}
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
                        {job.tags.slice(0, 3).map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                                {tag}
                            </Badge>
                        ))}
                        {job.tags.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                                +{job.tags.length - 3}
                            </Badge>
                        )}
                    </div>
                    <Separator className="mb-4" />
                    <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            <span className="truncate">{job.location}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                            <IndianRupee className="h-4 w-4" />
                            <span>{formatSalary(job.salaryRange.min, job.salaryRange.max)}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                            <Users className="h-4 w-4" />
                            <span>{job.applicantCount} applicants</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            <span>{new Date(job.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}

function Pagination({
    currentPage,
    totalPages,
    searchParams,
}: {
    currentPage: number;
    totalPages: number;
    searchParams: Record<string, string | undefined>;
}) {
    const createPageUrl = (page: number) => {
        const params = new URLSearchParams();
        Object.entries(searchParams).forEach(([key, value]) => {
            if (value && key !== "page") params.set(key, value);
        });
        params.set("page", page.toString());
        return `/jobs?${params.toString()}`;
    };

    if (totalPages <= 1) return null;

    return (
        <div className="flex items-center justify-center gap-2 mt-8">
            <Button
                variant="outline"
                size="sm"
                disabled={currentPage <= 1}
                asChild={currentPage > 1}
            >
                {currentPage > 1 ? (
                    <Link href={createPageUrl(currentPage - 1)}>
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Previous
                    </Link>
                ) : (
                    <>
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Previous
                    </>
                )}
            </Button>

            <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum: number;
                    if (totalPages <= 5) {
                        pageNum = i + 1;
                    } else if (currentPage <= 3) {
                        pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                    } else {
                        pageNum = currentPage - 2 + i;
                    }

                    return (
                        <Button
                            key={pageNum}
                            variant={pageNum === currentPage ? "default" : "outline"}
                            size="sm"
                            className="w-9"
                            asChild={pageNum !== currentPage}
                        >
                            {pageNum !== currentPage ? (
                                <Link href={createPageUrl(pageNum)}>{pageNum}</Link>
                            ) : (
                                <span>{pageNum}</span>
                            )}
                        </Button>
                    );
                })}
            </div>

            <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages}
                asChild={currentPage < totalPages}
            >
                {currentPage < totalPages ? (
                    <Link href={createPageUrl(currentPage + 1)}>
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                    </Link>
                ) : (
                    <>
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                    </>
                )}
            </Button>
        </div>
    );
}

async function JobsList({ params }: { params: GetJobsParams }) {
    const result = await getJobs(params);

    if (!result.success || !result.data) {
        return (
            <div className="text-center py-12">
                <p className="text-muted-foreground">Failed to load jobs. Please try again.</p>
            </div>
        );
    }

    const { jobs, totalCount, totalPages, currentPage } = result.data;

    if (jobs.length === 0) {
        return (
            <div className="text-center py-12">
                <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No jobs found</h3>
                <p className="text-muted-foreground">
                    Try adjusting your search filters or check back later.
                </p>
            </div>
        );
    }

    return (
        <>
            <p className="text-sm text-muted-foreground mb-6">
                Showing {jobs.length} of {totalCount} jobs
            </p>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {jobs.map((job) => (
                    <JobCard key={job._id} job={job} />
                ))}
            </div>
            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                searchParams={params as Record<string, string | undefined>}
            />
        </>
    );
}

function SearchForm({
    initialValues,
}: {
    initialValues: Record<string, string | undefined>;
}) {
    return (
        <form action="/jobs" method="GET" className="space-y-4">
            {/* Search Input */}
            <div className="space-y-2">
                <Label htmlFor="query">Search</Label>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        id="query"
                        name="query"
                        placeholder="Search jobs, skills, keywords..."
                        className="pl-10"
                        defaultValue={initialValues.query}
                    />
                </div>
            </div>

            {/* Location */}
            <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        id="location"
                        name="location"
                        placeholder="City, State, or Remote"
                        className="pl-10"
                        defaultValue={initialValues.location}
                    />
                </div>
            </div>

            {/* Job Type */}
            <div className="space-y-2">
                <Label htmlFor="type">Job Type</Label>
                <Select name="type" defaultValue={initialValues.type || "all"}>
                    <SelectTrigger id="type">
                        <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="full-time">Full Time</SelectItem>
                        <SelectItem value="part-time">Part Time</SelectItem>
                        <SelectItem value="contract">Contract</SelectItem>
                        <SelectItem value="freelance">Freelance</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Salary Range */}
            <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                    <Label htmlFor="minSalary">Min Salary</Label>
                    <Input
                        id="minSalary"
                        name="minSalary"
                        type="number"
                        placeholder="₹0"
                        defaultValue={initialValues.minSalary}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="maxSalary">Max Salary</Label>
                    <Input
                        id="maxSalary"
                        name="maxSalary"
                        type="number"
                        placeholder="₹∞"
                        defaultValue={initialValues.maxSalary}
                    />
                </div>
            </div>

            <Button type="submit" className="w-full gradient-primary">
                <Filter className="h-4 w-4 mr-2" />
                Apply Filters
            </Button>

            {Object.values(initialValues).some((v) => v) && (
                <Button variant="ghost" className="w-full" asChild>
                    <Link href="/jobs">Clear Filters</Link>
                </Button>
            )}
        </form>
    );
}

// ============================================================================
// MAIN PAGE
// ============================================================================

export default async function JobsPage({ searchParams }: JobsPageProps) {
    const params = await searchParams;

    const jobParams: GetJobsParams = {
        query: params.query,
        page: params.page ? parseInt(params.page) : 1,
        type: params.type as GetJobsParams["type"],
        location: params.location,
        minSalary: params.minSalary ? parseInt(params.minSalary) : undefined,
        maxSalary: params.maxSalary ? parseInt(params.maxSalary) : undefined,
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] py-8">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold mb-2">
                        Find Your Perfect <span className="text-gradient">Teaching Position</span>
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        Explore opportunities from top schools, colleges, and institutions
                    </p>
                </div>

                <div className="grid lg:grid-cols-4 gap-8">
                    {/* Sidebar Filters */}
                    <aside className="lg:col-span-1">
                        <Card className="sticky top-24">
                            <CardHeader className="pb-4">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Filter className="h-5 w-5" />
                                    Filters
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <SearchForm initialValues={params} />
                            </CardContent>
                        </Card>
                    </aside>

                    {/* Job Listings */}
                    <main className="lg:col-span-3">
                        <Suspense
                            fallback={
                                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
                                    {Array.from({ length: 6 }).map((_, i) => (
                                        <JobCardSkeleton key={i} />
                                    ))}
                                </div>
                            }
                        >
                            <JobsList params={jobParams} />
                        </Suspense>
                    </main>
                </div>
            </div>
        </div>
    );
}
