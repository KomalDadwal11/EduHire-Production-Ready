/**
 * Simple in-memory rate limiter for development
 * For production, consider using @upstash/ratelimit with Redis
 */

interface RateLimitEntry {
    count: number;
    resetAt: number;
}

const cache = new Map<string, RateLimitEntry>();

// Clean up old entries periodically
setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of cache.entries()) {
        if (entry.resetAt < now) {
            cache.delete(key);
        }
    }
}, 60000); // Clean every minute

export interface RateLimitResult {
    success: boolean;
    remaining: number;
    resetIn: number; // seconds
}

export interface RateLimitConfig {
    /** Maximum number of requests allowed in the window */
    limit: number;
    /** Time window in seconds */
    windowSeconds: number;
}

/**
 * Simple in-memory rate limiter
 * @param identifier - Unique identifier for the rate limit (e.g., IP address, user ID)
 * @param config - Rate limit configuration
 * @returns Rate limit result with success status and remaining requests
 */
export function rateLimit(
    identifier: string,
    config: RateLimitConfig = { limit: 10, windowSeconds: 60 }
): RateLimitResult {
    const now = Date.now();
    const windowMs = config.windowSeconds * 1000;
    const key = identifier;

    let entry = cache.get(key);

    // If no entry or expired, create new one
    if (!entry || entry.resetAt < now) {
        entry = {
            count: 1,
            resetAt: now + windowMs,
        };
        cache.set(key, entry);
        return {
            success: true,
            remaining: config.limit - 1,
            resetIn: config.windowSeconds,
        };
    }

    // Increment count
    entry.count++;
    cache.set(key, entry);

    const remaining = Math.max(0, config.limit - entry.count);
    const resetIn = Math.ceil((entry.resetAt - now) / 1000);

    if (entry.count > config.limit) {
        return {
            success: false,
            remaining: 0,
            resetIn,
        };
    }

    return {
        success: true,
        remaining,
        resetIn,
    };
}

/**
 * Get client IP from request headers
 * Works with common proxy setups
 */
export function getClientIp(headers: Headers): string {
    const forwardedFor = headers.get("x-forwarded-for");
    if (forwardedFor) {
        return forwardedFor.split(",")[0].trim();
    }

    const realIp = headers.get("x-real-ip");
    if (realIp) {
        return realIp;
    }

    return "unknown";
}

// Pre-configured rate limiters for common use cases
export const rateLimiters = {
    /** For authentication endpoints: 5 requests per minute */
    auth: (identifier: string) =>
        rateLimit(identifier, { limit: 5, windowSeconds: 60 }),

    /** For password reset: 3 requests per 15 minutes */
    passwordReset: (identifier: string) =>
        rateLimit(`pwd-${identifier}`, { limit: 3, windowSeconds: 900 }),

    /** For signup: 3 signups per hour per IP */
    signup: (identifier: string) =>
        rateLimit(`signup-${identifier}`, { limit: 3, windowSeconds: 3600 }),

    /** For messaging: 30 messages per minute */
    message: (identifier: string) =>
        rateLimit(`msg-${identifier}`, { limit: 30, windowSeconds: 60 }),

    /** For API requests: 100 requests per minute */
    api: (identifier: string) =>
        rateLimit(`api-${identifier}`, { limit: 100, windowSeconds: 60 }),
};
