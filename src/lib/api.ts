import { PaymentCalculation } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Helper function for API calls
async function fetchAPI<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options?.headers,
        },
    });

    if (!response.ok) {
        throw new Error(`API Error: ${response.statusText}`);
    }

    return response.json();
}

// Payment API
export const paymentAPI = {
    calculateFee: async (amount: number): Promise<PaymentCalculation> => {
        // Mock implementation since backend might not be running
        const platformFeePercent = 10;
        const platformFee = Math.round(amount * (platformFeePercent / 100));
        const educatorReceives = amount - platformFee;

        return {
            amount,
            educatorReceives,
            platformFee,
            total: amount,
        };
    },

    processPayment: async (data: {
        amount: number;
        educatorId: string;
        recruiterId: string;
        jobId: string;
    }) => {
        // Simulate payment processing
        await new Promise((resolve) => setTimeout(resolve, 2000));

        const calculation = await paymentAPI.calculateFee(data.amount);

        return {
            success: true,
            transactionId: `TXN-${Date.now()}`,
            ...calculation,
            status: 'success' as const,
        };
    },
};

// Educators API
export const educatorsAPI = {
    getAll: async () => {
        // Return mock data for now
        return [];
    },

    getById: async (id: string) => {
        return null;
    },

    search: async (filters: Record<string, unknown>) => {
        return [];
    },
};

// Recruiters API
export const recruitersAPI = {
    getAll: async () => {
        return [];
    },

    getById: async (id: string) => {
        return null;
    },
};

// Bulk Requests API
export const bulkRequestsAPI = {
    create: async (data: Record<string, unknown>) => {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        return {
            id: `bulk-${Date.now()}`,
            ...data,
            status: 'pending',
            createdAt: new Date().toISOString(),
            responses: [],
        };
    },

    respond: async (requestId: string, response: Record<string, unknown>) => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        return { success: true };
    },
};

export { fetchAPI };
