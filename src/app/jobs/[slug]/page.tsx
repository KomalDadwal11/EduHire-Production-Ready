import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getJobBySlug, applyToJob } from "@/app/actions/job.actions";
import { auth } from "@/auth";
import { UserRole } from "@/models";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Briefcase,
    MapPin,
    IndianRupee,
    Clock,
    Users,
    Building2,
    ArrowLeft,
    Send,
    CheckCircle2,
    Tag,
} from "lucide-react";

// ============================================================================
// TYPES
// ============================================================================

interface JobPageProps {
    params: Promise<{ slug: string }>;
}

// ============================================================================
// DYNAMIC SEO METADATA
// ============================================================================

export async function generateMetadata({
    params,
}: JobPageProps): Promise<Metadata> {
    const { slug } = await params;
    const result = await getJobBySlug(slug);

    if (!result.success || !result.data) {
        return {
            title: "Job Not Found | EduHirePro",
            description: "The job you're looking for doesn't exist or has been removed.",
        };
    }

    const job = result.data;
    const description = job.description.slice(0, 160) + (job.description.length > 160 ? "..." : "");
    const salaryText = `₹${(job.salaryRange.min / 1000).toFixed(0)}K - ₹${(job.salaryRange.max / 1000).toFixed(0)}K`;

    return {
        title: `${job.title} at ${job.recruiter?.name || "Company"} | EduHirePro`,
        description: `${job.title} - ${job.location}. ${salaryText}. ${description}`,
        keywords: [
            job.title,
            job.location,
            job.type,
            ...job.tags,
            "teaching job",
            "educator position",
        ],
        openGraph: {
            title: job.title,
            description: description,
            type: "website",
            url: `/jobs/${job.slug}`,
            siteName: "EduHirePro",
        },
        twitter: {
            card: "summary_large_image",
            title: job.title,
            description: description,
        },
        alternates: {
            canonical: `/jobs/${job.slug}`,
        },
    };
}

// ============================================================================
// APPLY BUTTON COMPONENT
// ============================================================================

function ApplyButton({
    jobId,
    isEducator,
    isLoggedIn,
}: {
    jobId: string;
    isEducator: boolean;
    isLoggedIn: boolean;
}) {
    if (!isLoggedIn) {
        return (
            <Button size="lg" className="w-full gradient-primary btn-glow" asChild>
                <Link href={`/login?callbackUrl=/jobs/${jobId}`}>
                    <Send className="h-5 w-5 mr-2" />
                    Login to Apply
                </Link>
            </Button>
        );
    }

    if (!isEducator) {
        return (
            <Button size="lg" className="w-full" disabled>
                <Briefcase className="h-5 w-5 mr-2" />
                Only Educators Can Apply
            </Button>
        );
    }

    async function handleApply(): Promise<void> {
        "use server";
        await applyToJob(jobId);
    }

    return (
        <form action={handleApply}>
            <Button type="submit" size="lg" className="w-full gradient-primary btn-glow">
                <Send className="h-5 w-5 mr-2" />
                Apply Now
            </Button>
        </form>
    );
}

// ============================================================================
// MAIN PAGE
// ============================================================================

export default async function JobDetailsPage({ params }: JobPageProps) {
    const { slug } = await params;
    const result = await getJobBySlug(slug);

    if (!result.success || !result.data) {
        notFound();
    }

    const job = result.data;
    const session = await auth();

    const isLoggedIn = !!session?.user;
    const isEducator = session?.user?.role === UserRole.EDUCATOR;

    const formatSalary = (amount: number) => {
        if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)} LPA`;
        if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
        return `₹${amount}`;
    };

    const jobTypeLabels: Record<string, string> = {
        "full-time": "Full Time",
        "part-time": "Part Time",
        contract: "Contract",
        freelance: "Freelance",
    };

    const formatDate = (dateString: string) => {
        return new Intl.DateTimeFormat("en-IN", {
            year: "numeric",
            month: "long",
            day: "numeric",
        }).format(new Date(dateString));
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] py-8">
            <div className="container mx-auto px-4 max-w-5xl">
                {/* Back Button */}
                <Button variant="ghost" className="mb-6" asChild>
                    <Link href="/jobs">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Jobs
                    </Link>
                </Button>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <main className="lg:col-span-2 space-y-6">
                        {/* Header Card */}
                        <Card>
                            <CardHeader className="pb-4">
                                <div className="flex items-start justify-between gap-4 flex-wrap">
                                    <div>
                                        <Badge variant="secondary" className="mb-2">
                                            {jobTypeLabels[job.type] || job.type}
                                        </Badge>
                                        <CardTitle className="text-2xl md:text-3xl">{job.title}</CardTitle>
                                    </div>
                                    <Badge
                                        variant={job.status === "active" ? "default" : "secondary"}
                                        className="shrink-0"
                                    >
                                        {job.status === "active" ? (
                                            <>
                                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                                Actively Hiring
                                            </>
                                        ) : (
                                            job.status
                                        )}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <MapPin className="h-4 w-4 text-primary" />
                                        <span>{job.location}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <IndianRupee className="h-4 w-4 text-primary" />
                                        <span>
                                            {formatSalary(job.salaryRange.min)} - {formatSalary(job.salaryRange.max)}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Users className="h-4 w-4 text-primary" />
                                        <span>{job.applicantCount} applicants</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Clock className="h-4 w-4 text-primary" />
                                        <span>{formatDate(job.createdAt)}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Job Description */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Job Description</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="prose prose-sm dark:prose-invert max-w-none">
                                    {job.description.split("\n").map((paragraph, index) => (
                                        <p key={index} className="mb-4 last:mb-0">
                                            {paragraph}
                                        </p>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Tags */}
                        {job.tags.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <Tag className="h-5 w-5" />
                                        Skills & Requirements
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex flex-wrap gap-2">
                                        {job.tags.map((tag) => (
                                            <Badge key={tag} variant="outline" className="text-sm">
                                                {tag}
                                            </Badge>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </main>

                    {/* Sidebar */}
                    <aside className="space-y-6">
                        {/* Apply Card */}
                        <Card className="sticky top-24">
                            <CardHeader>
                                <CardTitle className="text-lg">Apply for this position</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="text-center py-4">
                                    <p className="text-2xl font-bold text-primary">
                                        {formatSalary(job.salaryRange.min)} - {formatSalary(job.salaryRange.max)}
                                    </p>
                                    <p className="text-sm text-muted-foreground">per annum</p>
                                </div>
                                <Separator />
                                <ApplyButton
                                    jobId={job._id}
                                    isEducator={isEducator}
                                    isLoggedIn={isLoggedIn}
                                />
                                <p className="text-xs text-muted-foreground text-center">
                                    By applying, you agree to our Terms of Service
                                </p>
                            </CardContent>
                        </Card>

                        {/* Recruiter Card */}
                        {job.recruiter && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <Building2 className="h-5 w-5" />
                                        About the Employer
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center gap-4 mb-4">
                                        <Avatar className="h-12 w-12">
                                            <AvatarImage src={job.recruiter.avatar} alt={job.recruiter.name} />
                                            <AvatarFallback>
                                                {job.recruiter.name
                                                    .split(" ")
                                                    .map((n) => n[0])
                                                    .join("")
                                                    .toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <h3 className="font-semibold">{job.recruiter.name}</h3>
                                            <p className="text-sm text-muted-foreground">{job.recruiter.email}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </aside>
                </div>
            </div>
        </div>
    );
}
