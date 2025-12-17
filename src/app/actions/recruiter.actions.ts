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
    PaymentStatus,
    ContractStatus,
    BulkRequestStatus,
} from "@/models";
import { Types } from "mongoose";

// ============================================================================
// TYPES
// ============================================================================

export type ActionResult<T = void> =
    | { success: true; data: T }
    | { success: false; error: string };

export interface EducatorSearchResult {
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
    experience: number; // total years
    isAvailable: boolean;
    rating: number;
}

export interface HiredEducatorData {
    contractId: string;
    educatorId: string;
    educatorName: string;
    educatorEmail: string;
    educatorAvatar?: string;
    title: string;
    rate: number;
    rateType: string;
    status: string;
    startDate: Date;
    endDate?: Date;
}

export interface RecruiterPaymentData {
    id: string;
    educatorId: string;
    educatorName: string;
    grossAmount: number;
    platformFee: number;
    netAmount: number;
    description?: string;
    status: string;
    paidAt?: Date;
    createdAt: Date;
}

export interface RecruiterBulkRequestData {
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

// ============================================================================
// EDUCATOR SEARCH ACTIONS
// ============================================================================

export async function searchEducators(filters?: {
    query?: string;
    subjects?: string[];
    skills?: string[];
    minRate?: number;
    maxRate?: number;
    location?: string;
    isAvailable?: boolean;
    page?: number;
    limit?: number;
}): Promise<ActionResult<{
    educators: EducatorSearchResult[];
    totalCount: number;
    totalPages: number;
}>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        if (session.user.role !== UserRole.RECRUITER) {
            return { success: false, error: "Not a recruiter" };
        }

        await connectToDatabase();

        const page = filters?.page || 1;
        const limit = filters?.limit || 12;
        const skip = (page - 1) * limit;

        // Build query for profiles
        const profileQuery: Record<string, unknown> = {};

        if (filters?.isAvailable !== undefined) {
            profileQuery.isAvailable = filters.isAvailable;
        }

        if (filters?.subjects?.length) {
            profileQuery.subjects = { $in: filters.subjects };
        }

        if (filters?.skills?.length) {
            profileQuery.skills = { $in: filters.skills };
        }

        if (filters?.location) {
            profileQuery.location = { $regex: filters.location, $options: "i" };
        }

        if (filters?.minRate || filters?.maxRate) {
            profileQuery.hourlyRate = {};
            if (filters.minRate) (profileQuery.hourlyRate as Record<string, number>).$gte = filters.minRate;
            if (filters.maxRate) (profileQuery.hourlyRate as Record<string, number>).$lte = filters.maxRate;
        }

        // Get educator user IDs
        const educatorUsers = await User.find({ role: UserRole.EDUCATOR }).select("_id").lean();
        const educatorUserIds = educatorUsers.map(u => u._id);

        profileQuery.userId = { $in: educatorUserIds };

        // Get profiles with filters
        const [profiles, totalCount] = await Promise.all([
            Profile.find(profileQuery)
                .populate("userId", "name email avatar")
                .skip(skip)
                .limit(limit)
                .lean(),
            Profile.countDocuments(profileQuery),
        ]);

        const educators: EducatorSearchResult[] = profiles.map((p: any) => ({
            id: p._id.toString(),
            userId: p.userId?._id?.toString() || "",
            name: p.userId?.name || "Unknown",
            email: p.userId?.email || "",
            avatar: p.userId?.avatar,
            bio: p.bio,
            location: p.location,
            hourlyRate: p.hourlyRate,
            monthlyRate: p.monthlyRate,
            skills: p.skills || [],
            subjects: p.subjects || [],
            qualifications: p.qualifications || [],
            experience: p.experience?.reduce((sum: number, exp: any) => sum + (exp.years || 0), 0) || 0,
            isAvailable: p.isAvailable ?? true,
            rating: 5.0, // TODO: Implement rating system
        }));

        return {
            success: true,
            data: {
                educators,
                totalCount,
                totalPages: Math.ceil(totalCount / limit),
            }
        };
    } catch (error) {
        console.error("searchEducators error:", error);
        return { success: false, error: "Failed to search educators" };
    }
}

export async function getEducatorById(educatorUserId: string): Promise<ActionResult<EducatorSearchResult>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        await connectToDatabase();

        const user = await User.findById(educatorUserId).lean();
        if (!user || user.role !== UserRole.EDUCATOR) {
            return { success: false, error: "Educator not found" };
        }

        const profile = await Profile.findOne({ userId: user._id }).lean();

        return {
            success: true,
            data: {
                id: profile?._id?.toString() || "",
                userId: user._id.toString(),
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                bio: profile?.bio,
                location: profile?.location,
                hourlyRate: profile?.hourlyRate,
                monthlyRate: profile?.monthlyRate,
                skills: profile?.skills || [],
                subjects: profile?.subjects || [],
                qualifications: profile?.qualifications || [],
                experience: profile?.experience?.reduce((sum: number, exp: any) => sum + (exp.years || 0), 0) || 0,
                isAvailable: profile?.isAvailable ?? true,
                rating: 5.0,
            }
        };
    } catch (error) {
        console.error("getEducatorById error:", error);
        return { success: false, error: "Failed to fetch educator" };
    }
}

// ============================================================================
// CONTRACT (HIRE) ACTIONS
// ============================================================================

export async function getHiredEducators(): Promise<ActionResult<HiredEducatorData[]>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        if (session.user.role !== UserRole.RECRUITER) {
            return { success: false, error: "Not a recruiter" };
        }

        await connectToDatabase();

        const contracts = await Contract.find({
            recruiterId: new Types.ObjectId(session.user.id)
        })
            .populate("educatorId", "name email avatar")
            .sort({ createdAt: -1 })
            .lean();

        const hiredEducators: HiredEducatorData[] = contracts.map((c: any) => ({
            contractId: c._id.toString(),
            educatorId: c.educatorId?._id?.toString() || "",
            educatorName: c.educatorId?.name || "Unknown",
            educatorEmail: c.educatorId?.email || "",
            educatorAvatar: c.educatorId?.avatar,
            title: c.title,
            rate: c.rate,
            rateType: c.rateType,
            status: c.status,
            startDate: c.startDate,
            endDate: c.endDate,
        }));

        return { success: true, data: hiredEducators };
    } catch (error) {
        console.error("getHiredEducators error:", error);
        return { success: false, error: "Failed to fetch hired educators" };
    }
}

export async function createContract(data: {
    educatorId: string;
    title: string;
    description?: string;
    rate: number;
    rateType: "hourly" | "monthly" | "fixed";
    startDate: Date;
    endDate?: Date;
}): Promise<ActionResult<{ contractId: string }>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        if (session.user.role !== UserRole.RECRUITER) {
            return { success: false, error: "Not a recruiter" };
        }

        await connectToDatabase();

        // Verify educator exists
        const educator = await User.findById(data.educatorId);
        if (!educator || educator.role !== UserRole.EDUCATOR) {
            return { success: false, error: "Educator not found" };
        }

        const contract = await Contract.create({
            recruiterId: new Types.ObjectId(session.user.id),
            educatorId: new Types.ObjectId(data.educatorId),
            title: data.title,
            description: data.description,
            rate: data.rate,
            rateType: data.rateType,
            status: ContractStatus.PENDING,
            startDate: data.startDate,
            endDate: data.endDate,
        });

        // Notify educator
        await Notification.create({
            userId: new Types.ObjectId(data.educatorId),
            type: "contract_offer",
            title: "New Contract Offer",
            message: `You have received a new contract offer: ${data.title}`,
            link: `/educator/jobs`,
        });

        return { success: true, data: { contractId: contract._id.toString() } };
    } catch (error) {
        console.error("createContract error:", error);
        return { success: false, error: "Failed to create contract" };
    }
}

export async function updateContractStatus(
    contractId: string,
    status: "active" | "completed" | "cancelled"
): Promise<ActionResult<{ updated: boolean }>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        await connectToDatabase();

        const contract = await Contract.findById(contractId);
        if (!contract) {
            return { success: false, error: "Contract not found" };
        }

        // Check if user is part of the contract
        if (
            contract.recruiterId.toString() !== session.user.id &&
            contract.educatorId.toString() !== session.user.id
        ) {
            return { success: false, error: "Not authorized" };
        }

        contract.status = status;
        await contract.save();

        return { success: true, data: { updated: true } };
    } catch (error) {
        console.error("updateContractStatus error:", error);
        return { success: false, error: "Failed to update contract" };
    }
}

// ============================================================================
// PAYMENT ACTIONS
// ============================================================================

export async function getRecruiterPayments(): Promise<ActionResult<{
    payments: RecruiterPaymentData[];
    summary: { totalSpent: number; pendingPayments: number; thisMonth: number };
}>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        if (session.user.role !== UserRole.RECRUITER) {
            return { success: false, error: "Not a recruiter" };
        }

        await connectToDatabase();

        const payments = await Payment.find({
            recruiterId: new Types.ObjectId(session.user.id)
        })
            .populate("educatorId", "name")
            .sort({ createdAt: -1 })
            .lean();

        const formattedPayments: RecruiterPaymentData[] = payments.map((p: any) => ({
            id: p._id.toString(),
            educatorId: p.educatorId?._id?.toString() || "",
            educatorName: p.educatorId?.name || "Unknown",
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
            totalSpent: payments
                .filter((p: any) => p.status === "completed")
                .reduce((sum: number, p: any) => sum + p.grossAmount, 0),
            pendingPayments: payments
                .filter((p: any) => p.status === "pending")
                .reduce((sum: number, p: any) => sum + p.grossAmount, 0),
            thisMonth: payments
                .filter((p: any) => p.status === "completed" && new Date(p.createdAt) >= startOfMonth)
                .reduce((sum: number, p: any) => sum + p.grossAmount, 0),
        };

        return { success: true, data: { payments: formattedPayments, summary } };
    } catch (error) {
        console.error("getRecruiterPayments error:", error);
        return { success: false, error: "Failed to fetch payments" };
    }
}

export async function createPayment(data: {
    educatorId: string;
    amount: number;
    description?: string;
    contractId?: string;
}): Promise<ActionResult<{ paymentId: string }>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        if (session.user.role !== UserRole.RECRUITER) {
            return { success: false, error: "Not a recruiter" };
        }

        await connectToDatabase();

        // Calculate platform fees (10%)
        const platformFeePercent = 10;
        const platformFee = (data.amount * platformFeePercent) / 100;
        const netAmount = data.amount - platformFee;

        const payment = await Payment.create({
            recruiterId: new Types.ObjectId(session.user.id),
            educatorId: new Types.ObjectId(data.educatorId),
            contractId: data.contractId ? new Types.ObjectId(data.contractId) : undefined,
            grossAmount: data.amount,
            platformFee,
            netAmount,
            platformFeePercent,
            status: PaymentStatus.PENDING,
            description: data.description,
        });

        // Notify educator
        await Notification.create({
            userId: new Types.ObjectId(data.educatorId),
            type: "payment_received",
            title: "Payment Pending",
            message: `A payment of ₹${netAmount} is pending for you`,
            link: `/educator/earnings`,
        });

        return { success: true, data: { paymentId: payment._id.toString() } };
    } catch (error) {
        console.error("createPayment error:", error);
        return { success: false, error: "Failed to create payment" };
    }
}

// ============================================================================
// BULK REQUEST ACTIONS
// ============================================================================

export async function getRecruiterBulkRequests(): Promise<ActionResult<RecruiterBulkRequestData[]>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        if (session.user.role !== UserRole.RECRUITER) {
            return { success: false, error: "Not a recruiter" };
        }

        await connectToDatabase();

        const bulkRequests = await BulkRequest.find({
            recruiterId: new Types.ObjectId(session.user.id)
        })
            .populate("responses.educatorId", "name")
            .sort({ createdAt: -1 })
            .lean();

        const formattedRequests: RecruiterBulkRequestData[] = bulkRequests.map((br: any) => ({
            id: br._id.toString(),
            title: br.title,
            description: br.description,
            requirements: br.requirements,
            responses: br.responses.map((r: any) => ({
                educatorId: r.educatorId?._id?.toString() || r.educatorId.toString(),
                educatorName: r.educatorId?.name || "Unknown",
                appliedAt: r.appliedAt,
                status: r.status,
                matchedBy: r.matchedBy,
            })),
            status: br.status,
            budget: br.budget,
            deadline: br.deadline,
            location: br.location,
            totalPositions: br.requirements.reduce((sum: number, r: any) => sum + r.count, 0),
            totalResponses: br.responses.length,
        }));

        return { success: true, data: formattedRequests };
    } catch (error) {
        console.error("getRecruiterBulkRequests error:", error);
        return { success: false, error: "Failed to fetch bulk requests" };
    }
}

export async function createBulkRequest(data: {
    title: string;
    description?: string;
    requirements: Array<{
        subject: string;
        count: number;
        minExperience?: number;
        qualifications?: string[];
    }>;
    budget?: number;
    deadline: Date;
    location?: string;
}): Promise<ActionResult<{ bulkRequestId: string }>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        if (session.user.role !== UserRole.RECRUITER) {
            return { success: false, error: "Not a recruiter" };
        }

        await connectToDatabase();

        const bulkRequest = await BulkRequest.create({
            recruiterId: new Types.ObjectId(session.user.id),
            title: data.title,
            description: data.description,
            requirements: data.requirements,
            budget: data.budget,
            deadline: data.deadline,
            location: data.location,
            status: BulkRequestStatus.OPEN,
        });

        return { success: true, data: { bulkRequestId: bulkRequest._id.toString() } };
    } catch (error) {
        console.error("createBulkRequest error:", error);
        return { success: false, error: "Failed to create bulk request" };
    }
}

export async function matchEducatorToBulkRequest(
    bulkRequestId: string,
    educatorId: string
): Promise<ActionResult<{ matched: boolean }>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        if (session.user.role !== UserRole.RECRUITER) {
            return { success: false, error: "Not a recruiter" };
        }

        await connectToDatabase();

        const bulkRequest = await BulkRequest.findOne({
            _id: new Types.ObjectId(bulkRequestId),
            recruiterId: new Types.ObjectId(session.user.id),
        });

        if (!bulkRequest) {
            return { success: false, error: "Bulk request not found" };
        }

        // Check if educator already in responses
        const alreadyExists = bulkRequest.responses.some(
            (r) => r.educatorId.toString() === educatorId
        );

        if (alreadyExists) {
            return { success: false, error: "Educator already in responses" };
        }

        // Add as recruiter-matched
        bulkRequest.responses.push({
            educatorId: new Types.ObjectId(educatorId),
            appliedAt: new Date(),
            status: "pending",
            matchedBy: "recruiter_matched",
        });

        await bulkRequest.save();

        // Notify educator
        await Notification.create({
            userId: new Types.ObjectId(educatorId),
            type: "bulk_request",
            title: "Bulk Hiring Invitation",
            message: `You have been invited to a bulk hiring request: ${bulkRequest.title}`,
            link: `/educator/bulk-offers`,
        });

        return { success: true, data: { matched: true } };
    } catch (error) {
        console.error("matchEducatorToBulkRequest error:", error);
        return { success: false, error: "Failed to match educator" };
    }
}

export async function updateBulkRequestResponseStatus(
    bulkRequestId: string,
    educatorId: string,
    status: "accepted" | "rejected"
): Promise<ActionResult<{ updated: boolean }>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        if (session.user.role !== UserRole.RECRUITER) {
            return { success: false, error: "Not a recruiter" };
        }

        await connectToDatabase();

        const result = await BulkRequest.updateOne(
            {
                _id: new Types.ObjectId(bulkRequestId),
                recruiterId: new Types.ObjectId(session.user.id),
                "responses.educatorId": new Types.ObjectId(educatorId),
            },
            {
                $set: { "responses.$.status": status }
            }
        );

        if (result.modifiedCount === 0) {
            return { success: false, error: "Response not found" };
        }

        // Notify educator
        await Notification.create({
            userId: new Types.ObjectId(educatorId),
            type: "bulk_request",
            title: status === "accepted" ? "Application Accepted!" : "Application Status Update",
            message: status === "accepted"
                ? "Your application to a bulk request has been accepted!"
                : "Your application status has been updated",
            link: `/educator/bulk-offers`,
        });

        return { success: true, data: { updated: true } };
    } catch (error) {
        console.error("updateBulkRequestResponseStatus error:", error);
        return { success: false, error: "Failed to update response status" };
    }
}
