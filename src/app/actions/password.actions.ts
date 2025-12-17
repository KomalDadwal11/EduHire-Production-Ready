"use server";

import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models";
import {
    sendEmail,
    generateToken,
    getVerificationEmailHtml,
    getPasswordResetEmailHtml
} from "@/lib/email";
import { rateLimiters } from "@/lib/rate-limit";

export type ActionResult<T = void> =
    | { success: true; data: T }
    | { success: false; error: string };

// ============================================================================
// EMAIL VERIFICATION
// ============================================================================

export async function sendVerificationEmail(userId: string): Promise<ActionResult<{ sent: boolean }>> {
    try {
        await connectToDatabase();

        const user = await User.findById(userId);
        if (!user) {
            return { success: false, error: "User not found" };
        }

        if (user.isVerified) {
            return { success: false, error: "Email already verified" };
        }

        // Generate verification token
        const token = generateToken();
        const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

        // Save token to user
        user.verificationToken = token;
        user.verificationExpires = expires;
        await user.save();

        // Build verification URL
        const baseUrl = process.env.AUTH_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
        const verificationUrl = `${baseUrl}/verify-email?token=${token}`;

        // Send email
        const emailSent = await sendEmail({
            to: user.email,
            subject: "Verify your EduHire account",
            html: getVerificationEmailHtml(user.name, verificationUrl),
        });

        if (!emailSent) {
            return { success: false, error: "Failed to send verification email" };
        }

        return { success: true, data: { sent: true } };
    } catch (error) {
        console.error("sendVerificationEmail error:", error);
        return { success: false, error: "Failed to send verification email" };
    }
}

export async function verifyEmail(token: string): Promise<ActionResult<{ verified: boolean }>> {
    try {
        if (!token) {
            return { success: false, error: "Invalid verification token" };
        }

        await connectToDatabase();

        const user = await User.findOne({
            verificationToken: token,
            verificationExpires: { $gt: new Date() },
        });

        if (!user) {
            return { success: false, error: "Invalid or expired verification token" };
        }

        // Verify the user
        user.isVerified = true;
        user.verificationToken = undefined;
        user.verificationExpires = undefined;
        await user.save();

        return { success: true, data: { verified: true } };
    } catch (error) {
        console.error("verifyEmail error:", error);
        return { success: false, error: "Failed to verify email" };
    }
}

// ============================================================================
// PASSWORD RESET
// ============================================================================

export async function requestPasswordReset(email: string): Promise<ActionResult<{ sent: boolean }>> {
    try {
        if (!email) {
            return { success: false, error: "Email is required" };
        }

        // Rate limit password reset requests
        const rateLimitResult = rateLimiters.passwordReset(email.toLowerCase());
        if (!rateLimitResult.success) {
            return {
                success: false,
                error: `Too many reset attempts. Please try again in ${Math.ceil(rateLimitResult.resetIn / 60)} minutes.`,
            };
        }

        await connectToDatabase();

        const user = await User.findOne({ email: email.toLowerCase() });

        // Always return success to prevent email enumeration
        if (!user) {
            return { success: true, data: { sent: true } };
        }

        // Generate reset token
        const token = generateToken();
        const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        // Save token to user
        user.resetToken = token;
        user.resetExpires = expires;
        await user.save();

        // Build reset URL
        const baseUrl = process.env.AUTH_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
        const resetUrl = `${baseUrl}/reset-password?token=${token}`;

        // Send email
        await sendEmail({
            to: user.email,
            subject: "Reset your EduHire password",
            html: getPasswordResetEmailHtml(user.name, resetUrl),
        });

        return { success: true, data: { sent: true } };
    } catch (error) {
        console.error("requestPasswordReset error:", error);
        return { success: false, error: "Failed to send reset email" };
    }
}

export async function validateResetToken(token: string): Promise<ActionResult<{ valid: boolean; email?: string }>> {
    try {
        if (!token) {
            return { success: false, error: "Invalid reset token" };
        }

        await connectToDatabase();

        const user = await User.findOne({
            resetToken: token,
            resetExpires: { $gt: new Date() },
        });

        if (!user) {
            return { success: false, error: "Invalid or expired reset token" };
        }

        return {
            success: true,
            data: {
                valid: true,
                email: user.email.replace(/(.{2})(.*)(@.*)/, "$1***$3") // Mask email
            }
        };
    } catch (error) {
        console.error("validateResetToken error:", error);
        return { success: false, error: "Failed to validate token" };
    }
}

export async function resetPassword(token: string, newPassword: string): Promise<ActionResult<{ reset: boolean }>> {
    try {
        if (!token) {
            return { success: false, error: "Invalid reset token" };
        }

        if (!newPassword || newPassword.length < 6) {
            return { success: false, error: "Password must be at least 6 characters" };
        }

        await connectToDatabase();

        const user = await User.findOne({
            resetToken: token,
            resetExpires: { $gt: new Date() },
        });

        if (!user) {
            return { success: false, error: "Invalid or expired reset token" };
        }

        // Hash new password
        const password_hash = await bcrypt.hash(newPassword, 12);

        // Update password and clear reset token
        user.password_hash = password_hash;
        user.resetToken = undefined;
        user.resetExpires = undefined;
        await user.save();

        return { success: true, data: { reset: true } };
    } catch (error) {
        console.error("resetPassword error:", error);
        return { success: false, error: "Failed to reset password" };
    }
}

// ============================================================================
// RESEND VERIFICATION
// ============================================================================

export async function resendVerificationEmail(email: string): Promise<ActionResult<{ sent: boolean }>> {
    try {
        if (!email) {
            return { success: false, error: "Email is required" };
        }

        await connectToDatabase();

        const user = await User.findOne({ email: email.toLowerCase() });

        if (!user) {
            // Don't reveal if user exists
            return { success: true, data: { sent: true } };
        }

        if (user.isVerified) {
            return { success: false, error: "Email already verified" };
        }

        // Generate new verification token
        const token = generateToken();
        const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

        user.verificationToken = token;
        user.verificationExpires = expires;
        await user.save();

        // Build verification URL
        const baseUrl = process.env.AUTH_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
        const verificationUrl = `${baseUrl}/verify-email?token=${token}`;

        // Send email
        await sendEmail({
            to: user.email,
            subject: "Verify your EduHire account",
            html: getVerificationEmailHtml(user.name, verificationUrl),
        });

        return { success: true, data: { sent: true } };
    } catch (error) {
        console.error("resendVerificationEmail error:", error);
        return { success: false, error: "Failed to send verification email" };
    }
}
