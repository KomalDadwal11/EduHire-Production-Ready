"use server";

import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/db";
import {
    User,
    Profile,
    Job,
    Application,
    Notification,
    Payment,
    Contract,
    BulkRequest,
    UserRole,
} from "@/models";
import { Types } from "mongoose";

// ============================================================================
// TYPES
// ============================================================================

export type ActionResult<T = void> =
    | { success: true; data: T }
    | { success: false; error: string };

export interface EducatorProfileData {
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
    experience: Array<{
        title: string;
        company: string;
        years: number;
        description?: string;
    }>;
    education?: string;
    isAvailable: boolean;
    // Stats
    totalEarnings: number;
    totalJobs: number;
    activeContracts: number;
    rating: number;
}

export interface EducatorJobData {
    id: string;
    jobId: string;
    jobTitle: string;
    recruiterName: string;
    recruiterId: string;
    status: string;
    appliedAt: Date;
    salaryRange: { min: number; max: number };
    location: string;
    type: string;
}

export interface EducatorEarningsData {
    id: string;
    recruiterName: string;
    recruiterId: string;
    grossAmount: number;
    platformFee: number;
    netAmount: number;
    description?: string;
    status: string;
    paidAt?: Date;
    createdAt: Date;
}

export interface NotificationData {
    id: string;
    type: string;
    title: string;
    message: string;
    read: boolean;
    link?: string;
    createdAt: Date;
}

export interface BulkOfferData {
    id: string;
    title: string;
    recruiterName: string;
    recruiterId: string;
    description?: string;
    requirements: Array<{
        subject: string;
        count: number;
        minExperience?: number;
    }>;
    budget?: number;
    deadline: Date;
    location?: string;
    totalPositions: number;
    status: string;
    hasApplied: boolean;
}

// ============================================================================
// EDUCATOR PROFILE ACTIONS
// ============================================================================

export async function getEducatorProfile(): Promise<ActionResult<EducatorProfileData>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        if (session.user.role !== UserRole.EDUCATOR) {
            return { success: false, error: "Not an educator" };
        }

        await connectToDatabase();

        const user = await User.findById(session.user.id).lean();
        if (!user) {
            return { success: false, error: "User not found" };
        }

        const profile = await Profile.findOne({ userId: user._id }).lean();

        // Calculate stats
        const [totalEarnings, totalJobs, activeContracts] = await Promise.all([
            Payment.aggregate([
                { $match: { educatorId: user._id, status: "completed" } },
                { $group: { _id: null, total: { $sum: "$netAmount" } } }
            ]).then(res => res[0]?.total || 0),
            Application.countDocuments({ applicantId: user._id }),
            Contract.countDocuments({ educatorId: user._id, status: "active" }),
        ]);

        return {
            success: true,
            data: {
                id: profile?._id?.toString() || "",
                userId: user._id.toString(),
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                bio: profile?.bio || "",
                location: profile?.location || "",
                hourlyRate: profile?.hourlyRate,
                monthlyRate: profile?.monthlyRate,
                skills: profile?.skills || [],
                subjects: profile?.subjects || [],
                qualifications: profile?.qualifications || [],
                experience: profile?.experience || [],
                education: profile?.education,
                isAvailable: profile?.isAvailable ?? true,
                totalEarnings,
                totalJobs,
                activeContracts,
                rating: 5.0, // TODO: Implement rating system
            }
        };
    } catch (error) {
        console.error("getEducatorProfile error:", error);
        return { success: false, error: "Failed to fetch profile" };
    }
}

export async function updateEducatorProfile(data: Partial<{
    bio: string;
    location: string;
    hourlyRate: number;
    monthlyRate: number;
    skills: string[];
    subjects: string[];
    qualifications: string[];
    education: string;
    isAvailable: boolean;
}>): Promise<ActionResult<{ updated: boolean }>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        if (session.user.role !== UserRole.EDUCATOR) {
            return { success: false, error: "Not an educator" };
        }

        await connectToDatabase();

        await Profile.findOneAndUpdate(
            { userId: new Types.ObjectId(session.user.id) },
            { $set: data },
            { upsert: true }
        );

        return { success: true, data: { updated: true } };
    } catch (error) {
        console.error("updateEducatorProfile error:", error);
        return { success: false, error: "Failed to update profile" };
    }
}

// ============================================================================
// EDUCATOR JOBS ACTIONS
// ============================================================================

export async function getEducatorJobs(): Promise<ActionResult<{
    applications: EducatorJobData[];
    stats: { pending: number; accepted: number; rejected: number };
}>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        await connectToDatabase();

        const applications = await Application.find({
            applicantId: new Types.ObjectId(session.user.id)
        })
            .populate({
                path: "jobId",
                populate: { path: "recruiterId", select: "name" }
            })
            .sort({ createdAt: -1 })
            .lean();

        const formattedApplications: EducatorJobData[] = applications.map((app: any) => ({
            id: app._id.toString(),
            jobId: app.jobId?._id?.toString() || "",
            jobTitle: app.jobId?.title || "Unknown Job",
            recruiterName: app.jobId?.recruiterId?.name || "Unknown",
            recruiterId: app.jobId?.recruiterId?._id?.toString() || "",
            status: app.status,
            appliedAt: app.appliedAt,
            salaryRange: app.jobId?.salaryRange || { min: 0, max: 0 },
            location: app.jobId?.location || "",
            type: app.jobId?.type || "",
        }));

        const stats = {
            pending: applications.filter((a: any) => a.status === "pending").length,
            accepted: applications.filter((a: any) => a.status === "accepted").length,
            rejected: applications.filter((a: any) => a.status === "rejected").length,
        };

        return { success: true, data: { applications: formattedApplications, stats } };
    } catch (error) {
        console.error("getEducatorJobs error:", error);
        return { success: false, error: "Failed to fetch jobs" };
    }
}

// ============================================================================
// EDUCATOR EARNINGS ACTIONS
// ============================================================================

export async function getEducatorEarnings(): Promise<ActionResult<{
    payments: EducatorEarningsData[];
    summary: { totalEarnings: number; pendingEarnings: number; thisMonth: number };
}>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        await connectToDatabase();

        const payments = await Payment.find({
            educatorId: new Types.ObjectId(session.user.id)
        })
            .populate("recruiterId", "name")
            .sort({ createdAt: -1 })
            .lean();

        const formattedPayments: EducatorEarningsData[] = payments.map((p: any) => ({
            id: p._id.toString(),
            recruiterName: p.recruiterId?.name || "Unknown",
            recruiterId: p.recruiterId?._id?.toString() || "",
            grossAmount: p.grossAmount,
            platformFee: p.platformFee,
            netAmount: p.netAmount,
            description: p.description,
            status: p.status,
            paidAt: p.paidAt,
            createdAt: p.createdAt,
        }));

        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const summary = {
            totalEarnings: payments
                .filter((p: any) => p.status === "completed")
                .reduce((sum: number, p: any) => sum + p.netAmount, 0),
            pendingEarnings: payments
                .filter((p: any) => p.status === "pending")
                .reduce((sum: number, p: any) => sum + p.netAmount, 0),
            thisMonth: payments
                .filter((p: any) => p.status === "completed" && new Date(p.createdAt) >= startOfMonth)
                .reduce((sum: number, p: any) => sum + p.netAmount, 0),
        };

        return { success: true, data: { payments: formattedPayments, summary } };
    } catch (error) {
        console.error("getEducatorEarnings error:", error);
        return { success: false, error: "Failed to fetch earnings" };
    }
}

// ============================================================================
// NOTIFICATIONS ACTIONS
// ============================================================================

export async function getNotifications(): Promise<ActionResult<{
    notifications: NotificationData[];
    unreadCount: number;
}>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        await connectToDatabase();

        const notifications = await Notification.find({
            userId: new Types.ObjectId(session.user.id)
        })
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();

        const formattedNotifications: NotificationData[] = notifications.map((n: any) => ({
            id: n._id.toString(),
            type: n.type,
            title: n.title,
            message: n.message,
            read: n.read,
            link: n.link,
            createdAt: n.createdAt,
        }));

        const unreadCount = notifications.filter((n: any) => !n.read).length;

        return { success: true, data: { notifications: formattedNotifications, unreadCount } };
    } catch (error) {
        console.error("getNotifications error:", error);
        return { success: false, error: "Failed to fetch notifications" };
    }
}

export async function markNotificationAsRead(notificationId: string): Promise<ActionResult<{ updated: boolean }>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        await connectToDatabase();

        await Notification.findOneAndUpdate(
            { _id: new Types.ObjectId(notificationId), userId: new Types.ObjectId(session.user.id) },
            { $set: { read: true } }
        );

        return { success: true, data: { updated: true } };
    } catch (error) {
        console.error("markNotificationAsRead error:", error);
        return { success: false, error: "Failed to update notification" };
    }
}

export async function markAllNotificationsAsRead(): Promise<ActionResult<{ updated: boolean }>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        await connectToDatabase();

        await Notification.updateMany(
            { userId: new Types.ObjectId(session.user.id), read: false },
            { $set: { read: true } }
        );

        return { success: true, data: { updated: true } };
    } catch (error) {
        console.error("markAllNotificationsAsRead error:", error);
        return { success: false, error: "Failed to update notifications" };
    }
}

// ============================================================================
// AVAILABILITY ACTIONS
// ============================================================================

export async function getEducatorAvailability(): Promise<ActionResult<{
    isAvailable: boolean;
    activeContracts: number;
}>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        await connectToDatabase();

        const profile = await Profile.findOne({
            userId: new Types.ObjectId(session.user.id)
        }).lean();

        const activeContracts = await Contract.countDocuments({
            educatorId: new Types.ObjectId(session.user.id),
            status: "active"
        });

        return {
            success: true,
            data: {
                isAvailable: profile?.isAvailable ?? true,
                activeContracts
            }
        };
    } catch (error) {
        console.error("getEducatorAvailability error:", error);
        return { success: false, error: "Failed to fetch availability" };
    }
}

export async function updateAvailability(isAvailable: boolean): Promise<ActionResult<{ updated: boolean }>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        await connectToDatabase();

        await Profile.findOneAndUpdate(
            { userId: new Types.ObjectId(session.user.id) },
            { $set: { isAvailable } },
            { upsert: true }
        );

        return { success: true, data: { updated: true } };
    } catch (error) {
        console.error("updateAvailability error:", error);
        return { success: false, error: "Failed to update availability" };
    }
}

// ============================================================================
// BULK OFFERS ACTIONS (for educators)
// ============================================================================

export async function getBulkOffersForEducator(): Promise<ActionResult<BulkOfferData[]>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        await connectToDatabase();

        const bulkRequests = await BulkRequest.find({
            status: "open"
        })
            .populate("recruiterId", "name")
            .sort({ deadline: 1 })
            .lean();

        const formattedOffers: BulkOfferData[] = bulkRequests.map((br: any) => ({
            id: br._id.toString(),
            title: br.title,
            recruiterName: br.recruiterId?.name || "Unknown",
            recruiterId: br.recruiterId?._id?.toString() || "",
            description: br.description,
            requirements: br.requirements,
            budget: br.budget,
            deadline: br.deadline,
            location: br.location,
            totalPositions: br.requirements.reduce((sum: number, r: any) => sum + r.count, 0),
            status: br.status,
            hasApplied: br.responses.some((r: any) =>
                r.educatorId.toString() === session.user.id
            ),
        }));

        return { success: true, data: formattedOffers };
    } catch (error) {
        console.error("getBulkOffersForEducator error:", error);
        return { success: false, error: "Failed to fetch bulk offers" };
    }
}

export async function applyToBulkRequest(bulkRequestId: string): Promise<ActionResult<{ applied: boolean }>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        if (session.user.role !== UserRole.EDUCATOR) {
            return { success: false, error: "Only educators can apply" };
        }

        await connectToDatabase();

        const bulkRequest = await BulkRequest.findById(bulkRequestId);
        if (!bulkRequest) {
            return { success: false, error: "Bulk request not found" };
        }

        if (bulkRequest.status !== "open") {
            return { success: false, error: "Bulk request is not open" };
        }

        // Check if already applied
        const alreadyApplied = bulkRequest.responses.some(
            (r) => r.educatorId.toString() === session.user.id
        );

        if (alreadyApplied) {
            return { success: false, error: "Already applied to this request" };
        }

        // Add response
        bulkRequest.responses.push({
            educatorId: new Types.ObjectId(session.user.id),
            appliedAt: new Date(),
            status: "pending",
            matchedBy: "educator_applied",
        });

        await bulkRequest.save();

        // Create notification for recruiter
        await Notification.create({
            userId: bulkRequest.recruiterId,
            type: "bulk_request",
            title: "New Application",
            message: `An educator has applied to your bulk request: ${bulkRequest.title}`,
            link: `/recruiter/bulk-request/${bulkRequestId}`,
        });

        return { success: true, data: { applied: true } };
    } catch (error) {
        console.error("applyToBulkRequest error:", error);
        return { success: false, error: "Failed to apply to bulk request" };
    }
}
