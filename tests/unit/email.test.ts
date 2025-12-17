import { describe, it, expect } from 'vitest';
import { generateToken } from '@/lib/email';

describe('Email Utilities', () => {
    describe('generateToken function', () => {
        it('should generate a non-empty token', () => {
            const token = generateToken();
            expect(token).toBeTruthy();
            expect(token.length).toBeGreaterThan(10);
        });

        it('should generate unique tokens', () => {
            const tokens = new Set<string>();

            for (let i = 0; i < 100; i++) {
                tokens.add(generateToken());
            }

            // All 100 tokens should be unique
            expect(tokens.size).toBe(100);
        });

        it('should generate alphanumeric tokens', () => {
            const token = generateToken();
            // Token should contain only alphanumeric characters
            expect(token).toMatch(/^[a-z0-9]+$/i);
        });
    });
});
