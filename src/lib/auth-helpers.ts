import { redirect } from "next/navigation";
import { auth } from "@/auth";

export type UserRole = "EDUCATOR" | "RECRUITER" | "ADMIN";

/**
 * Require authentication for a page
 * Redirects to login if not authenticated
 * Returns the session if authenticated
 */
export async function requireAuth() {
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

    return session;
}

/**
 * Require a specific role for a page
 * Redirects to login if not authenticated
 * Redirects to home if authenticated but wrong role
 * Returns the session if authenticated with correct role
 */
export async function requireRole(requiredRole: UserRole) {
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

    if (session.user.role !== requiredRole) {
        // Wrong role - redirect to home or appropriate dashboard
        if (session.user.role === "EDUCATOR") {
            redirect("/educator/dashboard");
        } else if (session.user.role === "RECRUITER") {
            redirect("/recruiter/dashboard");
        } else {
            redirect("/");
        }
    }

    return session;
}

/**
 * Require EDUCATOR role
 */
export async function requireEducator() {
    return requireRole("EDUCATOR");
}

/**
 * Require RECRUITER role  
 */
export async function requireRecruiter() {
    return requireRole("RECRUITER");
}

/**
 * Require ADMIN role
 */
export async function requireAdmin() {
    return requireRole("ADMIN");
}

/**
 * Get optional session (doesn't redirect)
 * Useful for pages that show different content based on auth status
 */
export async function getOptionalSession() {
    return auth();
}
