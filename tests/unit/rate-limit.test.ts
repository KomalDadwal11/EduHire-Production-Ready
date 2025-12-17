import { describe, it, expect, beforeEach } from 'vitest';
import { rateLimit, rateLimiters } from '@/lib/rate-limit';

describe('Rate Limiter', () => {
    describe('rateLimit function', () => {
        it('should allow requests within limit', () => {
            const identifier = `test-${Date.now()}`;
            const result = rateLimit(identifier, { limit: 5, windowSeconds: 60 });

            expect(result.success).toBe(true);
            expect(result.remaining).toBe(4);
        });

        it('should track multiple requests', () => {
            const identifier = `test-multi-${Date.now()}`;

            // Make 5 requests
            for (let i = 0; i < 4; i++) {
                rateLimit(identifier, { limit: 5, windowSeconds: 60 });
            }

            const result = rateLimit(identifier, { limit: 5, windowSeconds: 60 });
            expect(result.success).toBe(true);
            expect(result.remaining).toBe(0);
        });

        it('should block requests over limit', () => {
            const identifier = `test-block-${Date.now()}`;

            // Make 6 requests (limit is 5)
            for (let i = 0; i < 5; i++) {
                rateLimit(identifier, { limit: 5, windowSeconds: 60 });
            }

            const result = rateLimit(identifier, { limit: 5, windowSeconds: 60 });
            expect(result.success).toBe(false);
            expect(result.remaining).toBe(0);
        });

        it('should reset after window expires', async () => {
            const identifier = `test-reset-${Date.now()}`;

            // Make request with very short window
            const result1 = rateLimit(identifier, { limit: 1, windowSeconds: 1 });
            expect(result1.success).toBe(true);

            // This should be blocked
            const result2 = rateLimit(identifier, { limit: 1, windowSeconds: 1 });
            expect(result2.success).toBe(false);

            // Wait for window to expire
            await new Promise(resolve => setTimeout(resolve, 1100));

            // Should be allowed again
            const result3 = rateLimit(identifier, { limit: 1, windowSeconds: 1 });
            expect(result3.success).toBe(true);
        });
    });

    describe('Pre-configured rate limiters', () => {
        it('auth limiter allows 5 requests per minute', () => {
            const identifier = `auth-test-${Date.now()}`;

            for (let i = 0; i < 5; i++) {
                const result = rateLimiters.auth(identifier);
                expect(result.success).toBe(true);
            }

            const blockedResult = rateLimiters.auth(identifier);
            expect(blockedResult.success).toBe(false);
        });

        it('message limiter allows 30 requests per minute', () => {
            const identifier = `msg-test-${Date.now()}`;

            for (let i = 0; i < 30; i++) {
                const result = rateLimiters.message(identifier);
                expect(result.success).toBe(true);
            }

            const blockedResult = rateLimiters.message(identifier);
            expect(blockedResult.success).toBe(false);
        });
    });
});
