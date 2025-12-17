import mongoose, { Schema, Document, Model, Types } from "mongoose";
import slugify from "slugify";

// ============================================================================
// ENUMS
// ============================================================================

export const UserRole = {
    ADMIN: "ADMIN",
    RECRUITER: "RECRUITER",
    EDUCATOR: "EDUCATOR",
} as const;

export type UserRoleType = (typeof UserRole)[keyof typeof UserRole];

export const JobType = {
    FULL_TIME: "full-time",
    PART_TIME: "part-time",
    CONTRACT: "contract",
    FREELANCE: "freelance",
} as const;

export type JobTypeType = (typeof JobType)[keyof typeof JobType];

export const JobStatus = {
    DRAFT: "draft",
    ACTIVE: "active",
    CLOSED: "closed",
} as const;

export type JobStatusType = (typeof JobStatus)[keyof typeof JobStatus];

export const ApplicationStatus = {
    PENDING: "pending",
    REVIEWED: "reviewed",
    SHORTLISTED: "shortlisted",
    REJECTED: "rejected",
    ACCEPTED: "accepted",
} as const;

export type ApplicationStatusType =
    (typeof ApplicationStatus)[keyof typeof ApplicationStatus];

// ============================================================================
// USER MODEL
// ============================================================================

export interface IUser extends Document {
    _id: Types.ObjectId;
    name: string;
    email: string;
    password_hash: string;
    role: UserRoleType;
    isVerified: boolean;
    avatar?: string;
    // Email verification
    verificationToken?: string;
    verificationExpires?: Date;
    // Password reset
    resetToken?: string;
    resetExpires?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            minlength: [2, "Name must be at least 2 characters"],
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, "Please use a valid email address"],
        },
        password_hash: {
            type: String,
            required: [true, "Password is required"],
            minlength: [6, "Password must be at least 6 characters"],
        },
        role: {
            type: String,
            enum: Object.values(UserRole),
            required: [true, "Role is required"],
        },
        isVerified: {
            type: Boolean,
            default: false,
        },
        avatar: {
            type: String,
            default: "",
        },
        // Email verification
        verificationToken: {
            type: String,
        },
        verificationExpires: {
            type: Date,
        },
        // Password reset
        resetToken: {
            type: String,
        },
        resetExpires: {
            type: Date,
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

// Index for faster email lookups
userSchema.index({ email: 1 });

// ============================================================================
// PROFILE MODEL
// ============================================================================

export interface IExperience {
    title: string;
    company: string;
    years: number;
    description?: string;
}

export interface IProfile extends Document {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    bio?: string;
    resumeUrl?: string;
    skills: string[];
    experience: IExperience[];
    education?: string;
    location?: string;
    hourlyRate?: number;
    monthlyRate?: number;
    subjects?: string[];
    department?: string;
    qualifications?: string[];
    isAvailable: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const experienceSchema = new Schema<IExperience>(
    {
        title: { type: String, required: true },
        company: { type: String, required: true },
        years: { type: Number, required: true, min: 0 },
        description: { type: String },
    },
    { _id: false }
);

const profileSchema = new Schema<IProfile>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },
        bio: {
            type: String,
            maxlength: [1000, "Bio cannot exceed 1000 characters"],
        },
        resumeUrl: {
            type: String,
        },
        skills: {
            type: [String],
            default: [],
        },
        experience: {
            type: [experienceSchema],
            default: [],
        },
        education: {
            type: String,
        },
        location: {
            type: String,
        },
        hourlyRate: {
            type: Number,
            min: [0, "Rate cannot be negative"],
        },
        monthlyRate: {
            type: Number,
            min: [0, "Rate cannot be negative"],
        },
        subjects: {
            type: [String],
            default: [],
        },
        department: {
            type: String,
        },
        qualifications: {
            type: [String],
            default: [],
        },
        isAvailable: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

profileSchema.index({ userId: 1 });
profileSchema.index({ skills: 1 });
profileSchema.index({ subjects: 1 });

// ============================================================================
// JOB MODEL
// ============================================================================

export interface ISalaryRange {
    min: number;
    max: number;
}

export interface IJob extends Document {
    _id: Types.ObjectId;
    recruiterId: Types.ObjectId;
    title: string;
    description: string;
    salaryRange: ISalaryRange;
    location: string;
    type: JobTypeType;
    status: JobStatusType;
    tags: string[];
    slug: string;
    applicantCount: number;
    createdAt: Date;
    updatedAt: Date;
}

const salaryRangeSchema = new Schema<ISalaryRange>(
    {
        min: { type: Number, required: true, min: 0 },
        max: { type: Number, required: true, min: 0 },
    },
    { _id: false }
);

const jobSchema = new Schema<IJob>(
    {
        recruiterId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Recruiter ID is required"],
        },
        title: {
            type: String,
            required: [true, "Job title is required"],
            trim: true,
            minlength: [5, "Title must be at least 5 characters"],
            maxlength: [100, "Title cannot exceed 100 characters"],
        },
        description: {
            type: String,
            required: [true, "Job description is required"],
            minlength: [20, "Description must be at least 20 characters"],
        },
        salaryRange: {
            type: salaryRangeSchema,
            required: [true, "Salary range is required"],
        },
        location: {
            type: String,
            required: [true, "Location is required"],
            trim: true,
        },
        type: {
            type: String,
            enum: Object.values(JobType),
            required: [true, "Job type is required"],
        },
        status: {
            type: String,
            enum: Object.values(JobStatus),
            default: JobStatus.DRAFT,
        },
        tags: {
            type: [String],
            default: [],
        },
        slug: {
            type: String,
            unique: true,
        },
        applicantCount: {
            type: Number,
            default: 0,
            min: 0,
        },
    },
    {
        timestamps: true,
    }
);

// Auto-generate slug before saving
jobSchema.pre("save", async function () {
    if (this.isModified("title") || !this.slug) {
        const baseSlug = slugify(this.title, { lower: true, strict: true });
        const timestamp = Date.now().toString(36);
        this.slug = `${baseSlug}-${timestamp}`;
    }
});

// Indexes for search and filtering
jobSchema.index({ slug: 1 });
jobSchema.index({ status: 1 });
jobSchema.index({ recruiterId: 1 });
jobSchema.index({ tags: 1 });
jobSchema.index({ title: "text", description: "text", tags: "text" });

// ============================================================================
// APPLICATION MODEL
// ============================================================================

export interface IApplication extends Document {
    _id: Types.ObjectId;
    jobId: Types.ObjectId;
    applicantId: Types.ObjectId;
    resumeSnapshotUrl?: string;
    status: ApplicationStatusType;
    coverLetter?: string;
    appliedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

const applicationSchema = new Schema<IApplication>(
    {
        jobId: {
            type: Schema.Types.ObjectId,
            ref: "Job",
            required: [true, "Job ID is required"],
        },
        applicantId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Applicant ID is required"],
        },
        resumeSnapshotUrl: {
            type: String,
        },
        status: {
            type: String,
            enum: Object.values(ApplicationStatus),
            default: ApplicationStatus.PENDING,
        },
        coverLetter: {
            type: String,
            maxlength: [2000, "Cover letter cannot exceed 2000 characters"],
        },
        appliedAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

// Prevent duplicate applications
applicationSchema.index({ jobId: 1, applicantId: 1 }, { unique: true });
applicationSchema.index({ applicantId: 1 });
applicationSchema.index({ jobId: 1 });

// ============================================================================
// NOTIFICATION MODEL
// ============================================================================

export const NotificationType = {
    JOB_APPLICATION: "job_application",
    APPLICATION_STATUS: "application_status",
    NEW_MESSAGE: "new_message",
    PAYMENT_RECEIVED: "payment_received",
    CONTRACT_OFFER: "contract_offer",
    BULK_REQUEST: "bulk_request",
    SYSTEM: "system",
} as const;

export type NotificationTypeType = (typeof NotificationType)[keyof typeof NotificationType];

export interface INotification extends Document {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    type: NotificationTypeType;
    title: string;
    message: string;
    read: boolean;
    link?: string;
    metadata?: Record<string, unknown>;
    createdAt: Date;
    updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        type: {
            type: String,
            enum: Object.values(NotificationType),
            required: true,
        },
        title: {
            type: String,
            required: true,
            maxlength: 200,
        },
        message: {
            type: String,
            required: true,
            maxlength: 1000,
        },
        read: {
            type: Boolean,
            default: false,
        },
        link: {
            type: String,
        },
        metadata: {
            type: Schema.Types.Mixed,
        },
    },
    { timestamps: true }
);

notificationSchema.index({ userId: 1, read: 1 });
notificationSchema.index({ userId: 1, createdAt: -1 });

// ============================================================================
// CONVERSATION MODEL
// ============================================================================

export interface IConversation extends Document {
    _id: Types.ObjectId;
    participants: Types.ObjectId[];
    lastMessage?: string;
    lastMessageAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const conversationSchema = new Schema<IConversation>(
    {
        participants: [{
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        }],
        lastMessage: {
            type: String,
        },
        lastMessageAt: {
            type: Date,
        },
    },
    { timestamps: true }
);

conversationSchema.index({ participants: 1 });
conversationSchema.index({ lastMessageAt: -1 });

// ============================================================================
// MESSAGE MODEL
// ============================================================================

export interface IMessage extends Document {
    _id: Types.ObjectId;
    conversationId: Types.ObjectId;
    senderId: Types.ObjectId;
    content: string;
    read: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
    {
        conversationId: {
            type: Schema.Types.ObjectId,
            ref: "Conversation",
            required: true,
        },
        senderId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        content: {
            type: String,
            required: true,
            maxlength: 5000,
        },
        read: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

messageSchema.index({ conversationId: 1, createdAt: -1 });
messageSchema.index({ senderId: 1 });

// ============================================================================
// PAYMENT MODEL (with Platform Fees)
// ============================================================================

export const PaymentStatus = {
    PENDING: "pending",
    PROCESSING: "processing",
    COMPLETED: "completed",
    FAILED: "failed",
    REFUNDED: "refunded",
} as const;

export type PaymentStatusType = (typeof PaymentStatus)[keyof typeof PaymentStatus];

export interface IPayment extends Document {
    _id: Types.ObjectId;
    recruiterId: Types.ObjectId;
    educatorId: Types.ObjectId;
    contractId?: Types.ObjectId;
    jobId?: Types.ObjectId;
    grossAmount: number;        // Total paid by recruiter
    platformFee: number;        // Platform's cut
    netAmount: number;          // Amount educator receives
    platformFeePercent: number; // e.g., 10 for 10%
    status: PaymentStatusType;
    description?: string;
    transactionId?: string;
    paidAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
    {
        recruiterId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        educatorId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        contractId: {
            type: Schema.Types.ObjectId,
            ref: "Contract",
        },
        jobId: {
            type: Schema.Types.ObjectId,
            ref: "Job",
        },
        grossAmount: {
            type: Number,
            required: true,
            min: 0,
        },
        platformFee: {
            type: Number,
            required: true,
            min: 0,
        },
        netAmount: {
            type: Number,
            required: true,
            min: 0,
        },
        platformFeePercent: {
            type: Number,
            required: true,
            default: 10, // 10% platform fee
            min: 0,
            max: 100,
        },
        status: {
            type: String,
            enum: Object.values(PaymentStatus),
            default: PaymentStatus.PENDING,
        },
        description: {
            type: String,
            maxlength: 500,
        },
        transactionId: {
            type: String,
        },
        paidAt: {
            type: Date,
        },
    },
    { timestamps: true }
);

paymentSchema.index({ recruiterId: 1 });
paymentSchema.index({ educatorId: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ createdAt: -1 });

// ============================================================================
// CONTRACT MODEL (Hire Agreements)
// ============================================================================

export const ContractStatus = {
    PENDING: "pending",
    ACTIVE: "active",
    COMPLETED: "completed",
    CANCELLED: "cancelled",
} as const;

export type ContractStatusType = (typeof ContractStatus)[keyof typeof ContractStatus];

export const RateType = {
    HOURLY: "hourly",
    MONTHLY: "monthly",
    FIXED: "fixed",
} as const;

export type RateTypeType = (typeof RateType)[keyof typeof RateType];

export interface IContract extends Document {
    _id: Types.ObjectId;
    recruiterId: Types.ObjectId;
    educatorId: Types.ObjectId;
    jobId?: Types.ObjectId;
    title: string;
    description?: string;
    rate: number;
    rateType: RateTypeType;
    status: ContractStatusType;
    startDate: Date;
    endDate?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const contractSchema = new Schema<IContract>(
    {
        recruiterId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        educatorId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        jobId: {
            type: Schema.Types.ObjectId,
            ref: "Job",
        },
        title: {
            type: String,
            required: true,
            maxlength: 200,
        },
        description: {
            type: String,
            maxlength: 2000,
        },
        rate: {
            type: Number,
            required: true,
            min: 0,
        },
        rateType: {
            type: String,
            enum: Object.values(RateType),
            required: true,
        },
        status: {
            type: String,
            enum: Object.values(ContractStatus),
            default: ContractStatus.PENDING,
        },
        startDate: {
            type: Date,
            required: true,
        },
        endDate: {
            type: Date,
        },
    },
    { timestamps: true }
);

contractSchema.index({ recruiterId: 1 });
contractSchema.index({ educatorId: 1 });
contractSchema.index({ status: 1 });

// ============================================================================
// BULK REQUEST MODEL (Hybrid: Educator Apply + Recruiter Match)
// ============================================================================

export const BulkRequestStatus = {
    DRAFT: "draft",
    OPEN: "open",
    IN_PROGRESS: "in_progress",
    COMPLETED: "completed",
    CANCELLED: "cancelled",
} as const;

export type BulkRequestStatusType = (typeof BulkRequestStatus)[keyof typeof BulkRequestStatus];

export interface IBulkRequestRequirement {
    subject: string;
    count: number;
    minExperience?: number;
    qualifications?: string[];
}

export interface IBulkRequestResponse {
    educatorId: Types.ObjectId;
    appliedAt: Date;
    status: "pending" | "accepted" | "rejected";
    matchedBy: "educator_applied" | "recruiter_matched";
}

export interface IBulkRequest extends Document {
    _id: Types.ObjectId;
    recruiterId: Types.ObjectId;
    title: string;
    description?: string;
    requirements: IBulkRequestRequirement[];
    responses: IBulkRequestResponse[];
    status: BulkRequestStatusType;
    budget?: number;
    deadline: Date;
    location?: string;
    createdAt: Date;
    updatedAt: Date;
}

const bulkRequestRequirementSchema = new Schema<IBulkRequestRequirement>(
    {
        subject: { type: String, required: true },
        count: { type: Number, required: true, min: 1 },
        minExperience: { type: Number, min: 0 },
        qualifications: [{ type: String }],
    },
    { _id: false }
);

const bulkRequestResponseSchema = new Schema<IBulkRequestResponse>(
    {
        educatorId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        appliedAt: {
            type: Date,
            default: Date.now,
        },
        status: {
            type: String,
            enum: ["pending", "accepted", "rejected"],
            default: "pending",
        },
        matchedBy: {
            type: String,
            enum: ["educator_applied", "recruiter_matched"],
            required: true,
        },
    },
    { _id: false }
);

const bulkRequestSchema = new Schema<IBulkRequest>(
    {
        recruiterId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title: {
            type: String,
            required: true,
            maxlength: 200,
        },
        description: {
            type: String,
            maxlength: 2000,
        },
        requirements: {
            type: [bulkRequestRequirementSchema],
            required: true,
            validate: [(val: IBulkRequestRequirement[]) => val.length > 0, "At least one requirement is needed"],
        },
        responses: {
            type: [bulkRequestResponseSchema],
            default: [],
        },
        status: {
            type: String,
            enum: Object.values(BulkRequestStatus),
            default: BulkRequestStatus.DRAFT,
        },
        budget: {
            type: Number,
            min: 0,
        },
        deadline: {
            type: Date,
            required: true,
        },
        location: {
            type: String,
        },
    },
    { timestamps: true }
);

bulkRequestSchema.index({ recruiterId: 1 });
bulkRequestSchema.index({ status: 1 });
bulkRequestSchema.index({ deadline: 1 });
bulkRequestSchema.index({ "responses.educatorId": 1 });

// ============================================================================
// MODEL EXPORTS (with hot reload protection)
// ============================================================================

export const User: Model<IUser> =
    mongoose.models.User || mongoose.model<IUser>("User", userSchema);

export const Profile: Model<IProfile> =
    mongoose.models.Profile || mongoose.model<IProfile>("Profile", profileSchema);

export const Job: Model<IJob> =
    mongoose.models.Job || mongoose.model<IJob>("Job", jobSchema);

export const Application: Model<IApplication> =
    mongoose.models.Application ||
    mongoose.model<IApplication>("Application", applicationSchema);

export const Notification: Model<INotification> =
    mongoose.models.Notification ||
    mongoose.model<INotification>("Notification", notificationSchema);

export const Conversation: Model<IConversation> =
    mongoose.models.Conversation ||
    mongoose.model<IConversation>("Conversation", conversationSchema);

export const Message: Model<IMessage> =
    mongoose.models.Message ||
    mongoose.model<IMessage>("Message", messageSchema);

export const Payment: Model<IPayment> =
    mongoose.models.Payment ||
    mongoose.model<IPayment>("Payment", paymentSchema);

export const Contract: Model<IContract> =
    mongoose.models.Contract ||
    mongoose.model<IContract>("Contract", contractSchema);

export const BulkRequest: Model<IBulkRequest> =
    mongoose.models.BulkRequest ||
    mongoose.model<IBulkRequest>("BulkRequest", bulkRequestSchema);

export default {
    User,
    Profile,
    Job,
    Application,
    Notification,
    Conversation,
    Message,
    Payment,
    Contract,
    BulkRequest
};

