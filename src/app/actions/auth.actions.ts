"use server";

import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db";
import { User, Profile, UserRole, type UserRoleType } from "@/models";
import { z } from "zod";
import { rateLimiters } from "@/lib/rate-limit";

/**
 * Schema for signup validation
 */
const signUpSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    role: z.enum([UserRole.EDUCATOR, UserRole.RECRUITER]),
});

export type SignUpInput = z.infer<typeof signUpSchema>;

export interface ActionResult<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
}

/**
 * Register a new user with hashed password
 */
export async function signUpUser(
    input: SignUpInput
): Promise<ActionResult<{ userId: string }>> {
    try {
        // Rate limit signup by email to prevent abuse
        const rateLimitResult = rateLimiters.signup(input.email.toLowerCase());
        if (!rateLimitResult.success) {
            return {
                success: false,
                error: `Too many signup attempts. Please try again in ${rateLimitResult.resetIn} seconds.`,
            };
        }

        // Validate input
        const validatedInput = signUpSchema.safeParse(input);
        if (!validatedInput.success) {
            return {
                success: false,
                error: validatedInput.error.issues[0]?.message || "Invalid input",
            };
        }

        const { name, email, password, role } = validatedInput.data;

        await connectToDatabase();

        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return {
                success: false,
                error: "An account with this email already exists",
            };
        }

        // Hash password
        const password_hash = await bcrypt.hash(password, 12);

        // Create user
        const user = await User.create({
            name,
            email: email.toLowerCase(),
            password_hash,
            role,
            isVerified: false,
        });

        // Create empty profile for the user
        await Profile.create({
            userId: user._id,
            bio: "",
            skills: [],
            experience: [],
            isAvailable: true,
        });

        // Send verification email (non-blocking)
        try {
            const { sendVerificationEmail } = await import("@/app/actions/password.actions");
            await sendVerificationEmail(user._id.toString());
        } catch (emailError) {
            console.error("Failed to send verification email:", emailError);
            // Don't fail signup if email fails
        }

        return {
            success: true,
            data: { userId: user._id.toString() },
        };
    } catch (error) {
        console.error("SignUp error:", error);
        return {
            success: false,
            error: "Failed to create account. Please try again.",
        };
    }
}

/**
 * Get user profile with populated data
 */
export async function getUserProfile(
    userId: string
): Promise<ActionResult<{ user: object; profile: object | null }>> {
    try {
        await connectToDatabase();

        const user = await User.findById(userId).select("-password_hash").lean();
        if (!user) {
            return {
                success: false,
                error: "User not found",
            };
        }

        const profile = await Profile.findOne({ userId }).lean();

        return {
            success: true,
            data: {
                user: { ...user, _id: user._id.toString() },
                profile: profile
                    ? { ...profile, _id: profile._id.toString(), userId: profile.userId.toString() }
                    : null,
            },
        };
    } catch (error) {
        console.error("GetUserProfile error:", error);
        return {
            success: false,
            error: "Failed to fetch user profile",
        };
    }
}

/**
 * Update user profile
 */
export async function updateUserProfile(
    userId: string,
    data: Partial<{
        bio: string;
        skills: string[];
        location: string;
        hourlyRate: number;
        monthlyRate: number;
        subjects: string[];
        department: string;
        qualifications: string[];
        isAvailable: boolean;
        resumeUrl: string;
    }>
): Promise<ActionResult> {
    try {
        await connectToDatabase();

        const profile = await Profile.findOneAndUpdate(
            { userId },
            { $set: data },
            { new: true, upsert: true }
        );

        if (!profile) {
            return {
                success: false,
                error: "Failed to update profile",
            };
        }

        return { success: true };
    } catch (error) {
        console.error("UpdateUserProfile error:", error);
        return {
            success: false,
            error: "Failed to update profile",
        };
    }
}
