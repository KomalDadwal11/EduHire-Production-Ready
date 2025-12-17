"use server";

import { connectToDatabase } from "@/lib/db";
import {
    Job,
    Application,
    User,
    JobStatus,
    JobType,
    ApplicationStatus,
    UserRole,
    type IJob,
    type JobTypeType,
} from "@/models";
import { auth } from "@/auth";
import { z } from "zod";
import { Types } from "mongoose";

// Interface for populated recruiter document from Mongoose
interface PopulatedRecruiter {
    _id: Types.ObjectId;
    name: string;
    email: string;
    avatar?: string;
}

// ============================================================================
// TYPES
// ============================================================================

export interface JobWithRecruiter {
    _id: string;
    title: string;
    description: string;
    salaryRange: { min: number; max: number };
    location: string;
    type: string;
    status: string;
    tags: string[];
    slug: string;
    applicantCount: number;
    createdAt: string;
    updatedAt: string;
    recruiter: {
        _id: string;
        name: string;
        email: string;
        avatar?: string;
    } | null;
}

export interface GetJobsParams {
    query?: string;
    page?: number;
    limit?: number;
    type?: JobTypeType;
    location?: string;
    minSalary?: number;
    maxSalary?: number;
    status?: string;
}

export interface GetJobsResult {
    jobs: JobWithRecruiter[];
    totalCount: number;
    totalPages: number;
    currentPage: number;
}

export interface ActionResult<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
}

// ============================================================================
// SCHEMAS
// ============================================================================

const createJobSchema = z.object({
    title: z
        .string()
        .min(5, "Title must be at least 5 characters")
        .max(100, "Title cannot exceed 100 characters"),
    description: z
        .string()
        .min(20, "Description must be at least 20 characters"),
    salaryRange: z.object({
        min: z.number().min(0, "Minimum salary must be positive"),
        max: z.number().min(0, "Maximum salary must be positive"),
    }),
    location: z.string().min(2, "Location is required"),
    type: z.enum([
        JobType.FULL_TIME,
        JobType.PART_TIME,
        JobType.CONTRACT,
        JobType.FREELANCE,
    ]),
    tags: z.array(z.string()).default([]),
    status: z
        .enum([JobStatus.DRAFT, JobStatus.ACTIVE, JobStatus.CLOSED])
        .default(JobStatus.DRAFT),
});

export type CreateJobInput = z.infer<typeof createJobSchema>;

// ============================================================================
// JOB ACTIONS
// ============================================================================

/**
 * Get jobs with search, filters, and pagination
 */
export async function getJobs(
    params: GetJobsParams = {}
): Promise<ActionResult<GetJobsResult>> {
    try {
        const {
            query = "",
            page = 1,
            limit = 10,
            type,
            location,
            minSalary,
            maxSalary,
            status = JobStatus.ACTIVE,
        } = params;

        await connectToDatabase();

        // Build filter query
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const filter: any = {};

        // Status filter (default to active for public)
        if (status) {
            filter.status = status;
        }

        // Text search
        if (query && query.trim()) {
            filter.$text = { $search: query };
        }

        // Type filter
        if (type) {
            filter.type = type;
        }

        // Location filter (case-insensitive partial match)
        if (location && location.trim()) {
            filter.location = { $regex: location, $options: "i" };
        }

        // Salary range filter
        if (minSalary !== undefined) {
            filter["salaryRange.min"] = { $gte: minSalary };
        }
        if (maxSalary !== undefined) {
            filter["salaryRange.max"] = { $lte: maxSalary };
        }

        // Calculate pagination
        const skip = (page - 1) * limit;

        // Execute queries
        const [jobs, totalCount] = await Promise.all([
            Job.find(filter)
                .populate("recruiterId", "name email avatar")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Job.countDocuments(filter),
        ]);

        // Transform jobs to include recruiter info
        const transformedJobs: JobWithRecruiter[] = jobs.map((job) => ({
            _id: job._id.toString(),
            title: job.title,
            description: job.description,
            salaryRange: job.salaryRange,
            location: job.location,
            type: job.type,
            status: job.status,
            tags: job.tags,
            slug: job.slug,
            applicantCount: job.applicantCount,
            createdAt: job.createdAt.toISOString(),
            updatedAt: job.updatedAt.toISOString(),
            recruiter: job.recruiterId
                ? {
                    _id: ((job.recruiterId as unknown) as PopulatedRecruiter)._id.toString(),
                    name: ((job.recruiterId as unknown) as PopulatedRecruiter).name,
                    email: ((job.recruiterId as unknown) as PopulatedRecruiter).email,
                    avatar: ((job.recruiterId as unknown) as PopulatedRecruiter).avatar,
                }
                : null,
        }));

        return {
            success: true,
            data: {
                jobs: transformedJobs,
                totalCount,
                totalPages: Math.ceil(totalCount / limit),
                currentPage: page,
            },
        };
    } catch (error) {
        console.error("GetJobs error:", error);
        return {
            success: false,
            error: "Failed to fetch jobs",
        };
    }
}

/**
 * Get a single job by slug (for SEO-friendly URLs)
 */
export async function getJobBySlug(
    slug: string
): Promise<ActionResult<JobWithRecruiter>> {
    try {
        await connectToDatabase();

        const job = await Job.findOne({ slug })
            .populate("recruiterId", "name email avatar")
            .lean();

        if (!job) {
            return {
                success: false,
                error: "Job not found",
            };
        }

        const transformedJob: JobWithRecruiter = {
            _id: job._id.toString(),
            title: job.title,
            description: job.description,
            salaryRange: job.salaryRange,
            location: job.location,
            type: job.type,
            status: job.status,
            tags: job.tags,
            slug: job.slug,
            applicantCount: job.applicantCount,
            createdAt: job.createdAt.toISOString(),
            updatedAt: job.updatedAt.toISOString(),
            recruiter: job.recruiterId
                ? {
                    _id: ((job.recruiterId as unknown) as PopulatedRecruiter)._id.toString(),
                    name: ((job.recruiterId as unknown) as PopulatedRecruiter).name,
                    email: ((job.recruiterId as unknown) as PopulatedRecruiter).email,
                    avatar: ((job.recruiterId as unknown) as PopulatedRecruiter).avatar,
                }
                : null,
        };

        return {
            success: true,
            data: transformedJob,
        };
    } catch (error) {
        console.error("GetJobBySlug error:", error);
        return {
            success: false,
            error: "Failed to fetch job",
        };
    }
}

/**
 * Create a new job (RECRUITER only)
 */
export async function createJob(
    input: CreateJobInput
): Promise<ActionResult<{ jobId: string; slug: string }>> {
    try {
        // Check authentication
        const session = await auth();
        if (!session?.user) {
            return { success: false, error: "Unauthorized" };
        }

        // Check role
        if (session.user.role !== UserRole.RECRUITER) {
            return { success: false, error: "Only recruiters can create jobs" };
        }

        // Validate input
        const validatedInput = createJobSchema.safeParse(input);
        if (!validatedInput.success) {
            return {
                success: false,
                error: validatedInput.error.issues[0]?.message || "Invalid input",
            };
        }

        await connectToDatabase();

        // Create job
        const job = await Job.create({
            ...validatedInput.data,
            recruiterId: new Types.ObjectId(session.user.id),
        });

        return {
            success: true,
            data: { jobId: job._id.toString(), slug: job.slug },
        };
    } catch (error) {
        console.error("CreateJob error:", error);
        return {
            success: false,
            error: "Failed to create job",
        };
    }
}

/**
 * Apply to a job (EDUCATOR only)
 */
export async function applyToJob(
    jobId: string,
    coverLetter?: string
): Promise<ActionResult> {
    try {
        // Check authentication
        const session = await auth();
        if (!session?.user) {
            return { success: false, error: "Unauthorized" };
        }

        // Check role
        if (session.user.role !== UserRole.EDUCATOR) {
            return { success: false, error: "Only educators can apply to jobs" };
        }

        await connectToDatabase();

        // Verify job exists and is active
        const job = await Job.findById(jobId);
        if (!job) {
            return { success: false, error: "Job not found" };
        }

        if (job.status !== JobStatus.ACTIVE) {
            return { success: false, error: "This job is no longer accepting applications" };
        }

        // Check for existing application
        const existingApplication = await Application.findOne({
            jobId: new Types.ObjectId(jobId),
            applicantId: new Types.ObjectId(session.user.id),
        });

        if (existingApplication) {
            return { success: false, error: "You have already applied to this job" };
        }

        // Create application
        await Application.create({
            jobId: new Types.ObjectId(jobId),
            applicantId: new Types.ObjectId(session.user.id),
            coverLetter,
            status: ApplicationStatus.PENDING,
            appliedAt: new Date(),
        });

        // Increment applicant count
        await Job.findByIdAndUpdate(jobId, { $inc: { applicantCount: 1 } });

        return { success: true };
    } catch (error) {
        console.error("ApplyToJob error:", error);
        return {
            success: false,
            error: "Failed to submit application",
        };
    }
}

/**
 * Get all jobs for the authenticated recruiter
 */
export async function getRecruiterJobs(): Promise<ActionResult<JobWithRecruiter[]>> {
    try {
        const session = await auth();
        if (!session?.user) {
            return { success: false, error: "Unauthorized" };
        }

        if (session.user.role !== UserRole.RECRUITER) {
            return { success: false, error: "Access denied" };
        }

        await connectToDatabase();

        const jobs = await Job.find({ recruiterId: session.user.id })
            .sort({ createdAt: -1 })
            .lean();

        const transformedJobs: JobWithRecruiter[] = jobs.map((job) => ({
            _id: job._id.toString(),
            title: job.title,
            description: job.description,
            salaryRange: job.salaryRange,
            location: job.location,
            type: job.type,
            status: job.status,
            tags: job.tags,
            slug: job.slug,
            applicantCount: job.applicantCount,
            createdAt: job.createdAt.toISOString(),
            updatedAt: job.updatedAt.toISOString(),
            recruiter: null,
        }));

        return { success: true, data: transformedJobs };
    } catch (error) {
        console.error("GetRecruiterJobs error:", error);
        return { success: false, error: "Failed to fetch jobs" };
    }
}

/**
 * Get all active job slugs (for sitemap generation)
 */
export async function getAllJobSlugs(): Promise<string[]> {
    try {
        await connectToDatabase();

        const jobs = await Job.find({ status: JobStatus.ACTIVE })
            .select("slug")
            .lean();

        return jobs.map((job) => job.slug);
    } catch (error) {
        console.error("GetAllJobSlugs error:", error);
        return [];
    }
}
