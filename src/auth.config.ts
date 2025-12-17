import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { NextAuthConfig } from "next-auth";

/**
 * Extend NextAuth types to include role
 */
declare module "next-auth" {
    interface User {
        role: string;
    }
    interface Session {
        user: {
            id: string;
            name: string;
            email: string;
            role: string;
            image?: string;
        };
    }
}

declare module "@auth/core/jwt" {
    interface JWT {
        id: string;
        role: string;
    }
}

/**
 * Edge-compatible auth config (no database imports)
 * This is used by middleware on the edge runtime
 * 
 * NOTE: RBAC is handled in individual route handlers, not middleware
 * This avoids redirect loops and edge runtime issues
 */
const authConfig: NextAuthConfig = {
    providers: [
        Credentials({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            // This authorize function is a placeholder - 
            // the real one is in auth.ts which runs on Node.js runtime
            async authorize() {
                return null;
            },
        }),
    ],
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60,
    },
    pages: {
        signIn: "/login",
        error: "/login",
    },
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id as string;
                token.role = user.role;
            }
            return token;
        },
        async session({ session, token }) {
            if (token) {
                session.user.id = token.id;
                session.user.role = token.role;
            }
            return session;
        },
        // Allow all requests through middleware - RBAC happens in route handlers
        async authorized() {
            return true;
        },
    },
    trustHost: true,
};

export const { auth, handlers } = NextAuth(authConfig);
export { authConfig };
