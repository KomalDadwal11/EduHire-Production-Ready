import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Educator, Recruiter, UserRole } from '@/types';

interface AuthState {
    user: User | Educator | Recruiter | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string, role: UserRole) => Promise<void>;
    signup: (data: SignupData) => Promise<void>;
    logout: () => void;
    updateProfile: (data: Partial<Educator | Recruiter>) => void;
}

interface SignupData {
    email: string;
    password: string;
    name: string;
    role: UserRole;
}

// Mock users data
const mockEducator: Educator = {
    id: 'edu-001',
    email: 'educator@example.com',
    name: 'Dr. Sarah Johnson',
    role: 'educator',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    bio: 'Experienced Mathematics professor with 15+ years of teaching experience at top universities. Specializing in Calculus, Statistics, and Applied Mathematics.',
    qualifications: ['Ph.D. Mathematics - MIT', 'M.Sc. Applied Math - Stanford', 'B.Sc. Mathematics - UCLA'],
    subjects: ['Mathematics', 'Statistics', 'Calculus', 'Linear Algebra'],
    department: 'Science',
    hourlyRate: 2500,
    monthlyRate: 80000,
    location: 'Mumbai, India',
    experience: 15,
    availability: 'both',
    availableForBulk: true,
    isAvailable: true,
    isVerified: true,
    rating: 4.8,
    totalJobs: 45,
    totalEarnings: 1250000,
    profileCompletion: 95,
    createdAt: '2023-01-15T10:00:00Z',
};

const mockRecruiter: Recruiter = {
    id: 'rec-001',
    email: 'recruiter@example.com',
    name: 'Delhi Public School',
    role: 'recruiter',
    avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=DPS',
    companyName: 'Delhi Public School',
    companyType: 'school',
    location: 'New Delhi, India',
    website: 'https://dps.edu.in',
    hiredEducators: 24,
    activeRequests: 3,
    totalSpent: 4500000,
    createdAt: '2022-08-20T10:00:00Z',
};

const mockAdmin: User = {
    id: 'admin-001',
    email: 'admin@eduhirepro.com',
    name: 'Admin User',
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin',
    createdAt: '2022-01-01T10:00:00Z',
};

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            isAuthenticated: false,
            isLoading: false,

            login: async (email: string, password: string, role: UserRole) => {
                set({ isLoading: true });

                // Simulate API call
                await new Promise((resolve) => setTimeout(resolve, 1000));

                let user: User | Educator | Recruiter;

                if (role === 'educator') {
                    user = { ...mockEducator, email };
                } else if (role === 'recruiter') {
                    user = { ...mockRecruiter, email };
                } else {
                    user = { ...mockAdmin, email };
                }

                set({ user, isAuthenticated: true, isLoading: false });
            },

            signup: async (data: SignupData) => {
                set({ isLoading: true });

                // Simulate API call
                await new Promise((resolve) => setTimeout(resolve, 1000));

                let user: User | Educator | Recruiter;

                if (data.role === 'educator') {
                    user = {
                        ...mockEducator,
                        id: `edu-${Date.now()}`,
                        email: data.email,
                        name: data.name,
                        profileCompletion: 30,
                        totalJobs: 0,
                        totalEarnings: 0,
                    };
                } else if (data.role === 'recruiter') {
                    user = {
                        ...mockRecruiter,
                        id: `rec-${Date.now()}`,
                        email: data.email,
                        name: data.name,
                        companyName: data.name,
                        hiredEducators: 0,
                        activeRequests: 0,
                        totalSpent: 0,
                    };
                } else {
                    user = {
                        ...mockAdmin,
                        id: `admin-${Date.now()}`,
                        email: data.email,
                        name: data.name,
                    };
                }

                set({ user, isAuthenticated: true, isLoading: false });
            },

            logout: () => {
                set({ user: null, isAuthenticated: false });
            },

            updateProfile: (data) => {
                set((state) => ({
                    user: state.user ? { ...state.user, ...data } : null,
                }));
            },
        }),
        {
            name: 'auth-storage',
        }
    )
);
