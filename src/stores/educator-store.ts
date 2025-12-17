import { create } from 'zustand';
import { Educator, SearchFilters, Job, BulkRequest, Payment, Notification } from '@/types';

// Extended mock educators data
const mockEducators: Educator[] = [
    {
        id: 'edu-001',
        email: 'sarah.johnson@example.com',
        name: 'Dr. Sarah Johnson',
        role: 'educator',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
        bio: 'Experienced Mathematics professor with 15+ years of teaching experience at top universities. Specializing in Calculus, Statistics, and Applied Mathematics.',
        qualifications: ['Ph.D. Mathematics - MIT', 'M.Sc. Applied Math - Stanford'],
        subjects: ['Mathematics', 'Statistics', 'Calculus'],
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
    },
    {
        id: 'edu-002',
        email: 'rajesh.kumar@example.com',
        name: 'Prof. Rajesh Kumar',
        role: 'educator',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rajesh',
        bio: 'Physics educator with expertise in Quantum Mechanics and Thermodynamics. Published researcher with 50+ papers.',
        qualifications: ['Ph.D. Physics - IISc', 'M.Sc. Physics - IIT Delhi'],
        subjects: ['Physics', 'Quantum Mechanics', 'Thermodynamics'],
        department: 'Science',
        hourlyRate: 3000,
        monthlyRate: 100000,
        location: 'Bangalore, India',
        experience: 20,
        availability: 'individual',
        availableForBulk: false,
        isAvailable: true,
        isVerified: true,
        rating: 4.9,
        totalJobs: 78,
        totalEarnings: 2500000,
        profileCompletion: 100,
        createdAt: '2022-06-10T10:00:00Z',
    },
    {
        id: 'edu-003',
        email: 'priya.sharma@example.com',
        name: 'Ms. Priya Sharma',
        role: 'educator',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya',
        bio: 'English Literature specialist with experience in CBSE and ICSE curriculum. Expert in creative writing and grammar.',
        qualifications: ['M.A. English Literature - JNU', 'B.Ed. - Delhi University'],
        subjects: ['English', 'Literature', 'Creative Writing'],
        department: 'Humanities',
        hourlyRate: 1500,
        monthlyRate: 50000,
        location: 'Delhi, India',
        experience: 8,
        availability: 'both',
        availableForBulk: true,
        isAvailable: true,
        isVerified: true,
        rating: 4.6,
        totalJobs: 32,
        totalEarnings: 650000,
        profileCompletion: 90,
        createdAt: '2023-03-22T10:00:00Z',
    },
    {
        id: 'edu-004',
        email: 'amit.patel@example.com',
        name: 'Dr. Amit Patel',
        role: 'educator',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Amit',
        bio: 'Chemistry professor specializing in Organic Chemistry. Former ISRO scientist with industry experience.',
        qualifications: ['Ph.D. Chemistry - IIT Bombay', 'M.Sc. Chemistry - BHU'],
        subjects: ['Chemistry', 'Organic Chemistry', 'Biochemistry'],
        department: 'Science',
        hourlyRate: 2800,
        monthlyRate: 90000,
        location: 'Ahmedabad, India',
        experience: 12,
        availability: 'bulk',
        availableForBulk: true,
        isAvailable: true,
        isVerified: true,
        rating: 4.7,
        totalJobs: 56,
        totalEarnings: 1800000,
        profileCompletion: 88,
        createdAt: '2022-11-05T10:00:00Z',
    },
    {
        id: 'edu-005',
        email: 'sneha.reddy@example.com',
        name: 'Ms. Sneha Reddy',
        role: 'educator',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sneha',
        bio: 'Computer Science educator with expertise in Programming and Data Structures. 10+ years of industry experience at Google.',
        qualifications: ['M.Tech CS - IIT Hyderabad', 'B.Tech CS - NIT Warangal'],
        subjects: ['Computer Science', 'Programming', 'Data Structures', 'Python'],
        department: 'Technology',
        hourlyRate: 3500,
        monthlyRate: 120000,
        location: 'Hyderabad, India',
        experience: 10,
        availability: 'individual',
        availableForBulk: false,
        isAvailable: true,
        isVerified: true,
        rating: 4.9,
        totalJobs: 89,
        totalEarnings: 3200000,
        profileCompletion: 100,
        createdAt: '2022-09-18T10:00:00Z',
    },
    {
        id: 'edu-006',
        email: 'vikram.singh@example.com',
        name: 'Mr. Vikram Singh',
        role: 'educator',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Vikram',
        bio: 'History and Political Science teacher with passion for making history engaging. Expert in Indian Independence Movement.',
        qualifications: ['M.A. History - AMU', 'B.Ed. - IGNOU'],
        subjects: ['History', 'Political Science', 'Civics'],
        department: 'Humanities',
        hourlyRate: 1200,
        monthlyRate: 40000,
        location: 'Lucknow, India',
        experience: 6,
        availability: 'both',
        availableForBulk: true,
        isAvailable: false,
        isVerified: false,
        rating: 4.4,
        totalJobs: 28,
        totalEarnings: 420000,
        profileCompletion: 75,
        createdAt: '2023-05-12T10:00:00Z',
    },
    {
        id: 'edu-007',
        email: 'meera.nair@example.com',
        name: 'Dr. Meera Nair',
        role: 'educator',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Meera',
        bio: 'Biology professor with specialization in Molecular Biology and Genetics. Published author of 3 textbooks.',
        qualifications: ['Ph.D. Biology - TIFR', 'M.Sc. Biotechnology - JNU'],
        subjects: ['Biology', 'Genetics', 'Molecular Biology'],
        department: 'Science',
        hourlyRate: 2600,
        monthlyRate: 85000,
        location: 'Chennai, India',
        experience: 14,
        availability: 'both',
        availableForBulk: true,
        isAvailable: true,
        isVerified: true,
        rating: 4.8,
        totalJobs: 62,
        totalEarnings: 1950000,
        profileCompletion: 92,
        createdAt: '2022-12-01T10:00:00Z',
    },
    {
        id: 'edu-008',
        email: 'arjun.menon@example.com',
        name: 'Mr. Arjun Menon',
        role: 'educator',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun',
        bio: 'Economics teacher with MBA background. Specialized in teaching JEE and competitive exam preparation.',
        qualifications: ['MBA Finance - IIM Kozhikode', 'B.A. Economics - St. Stephens'],
        subjects: ['Economics', 'Business Studies', 'Accountancy'],
        department: 'Commerce',
        hourlyRate: 2000,
        monthlyRate: 65000,
        location: 'Kochi, India',
        experience: 9,
        availability: 'individual',
        availableForBulk: false,
        isAvailable: true,
        isVerified: true,
        rating: 4.5,
        totalJobs: 41,
        totalEarnings: 890000,
        profileCompletion: 85,
        createdAt: '2023-02-28T10:00:00Z',
    },
];

// Mock Jobs
const mockJobs: Job[] = [
    {
        id: 'job-001',
        title: 'Mathematics Teacher for Class 12',
        description: 'Looking for an experienced mathematics teacher for CBSE Class 12 students.',
        recruiterId: 'rec-001',
        recruiterName: 'Delhi Public School',
        educatorId: 'edu-001',
        educatorName: 'Dr. Sarah Johnson',
        subjects: ['Mathematics', 'Calculus'],
        rate: 80000,
        rateType: 'monthly',
        status: 'active',
        startDate: '2024-01-15',
        createdAt: '2024-01-10T10:00:00Z',
    },
    {
        id: 'job-002',
        title: 'Physics Tutor - JEE Preparation',
        description: 'Need a physics tutor for JEE Main and Advanced preparation.',
        recruiterId: 'rec-002',
        recruiterName: 'Brilliance Academy',
        educatorId: 'edu-002',
        educatorName: 'Prof. Rajesh Kumar',
        subjects: ['Physics', 'Quantum Mechanics'],
        rate: 3000,
        rateType: 'hourly',
        status: 'completed',
        startDate: '2023-06-01',
        endDate: '2023-12-31',
        createdAt: '2023-05-20T10:00:00Z',
    },
    {
        id: 'job-003',
        title: 'English Literature Teacher',
        description: 'Seeking an English Literature teacher for ICSE curriculum.',
        recruiterId: 'rec-003',
        recruiterName: 'St. Mary School',
        subjects: ['English', 'Literature'],
        rate: 50000,
        rateType: 'monthly',
        status: 'pending',
        startDate: '2024-02-01',
        createdAt: '2024-01-05T10:00:00Z',
    },
];

// Mock Payments
const mockPayments: Payment[] = [
    {
        id: 'pay-001',
        transactionId: 'TXN-2024-001',
        recruiterId: 'rec-001',
        recruiterName: 'Delhi Public School',
        educatorId: 'edu-001',
        educatorName: 'Dr. Sarah Johnson',
        jobId: 'job-001',
        amount: 80000,
        platformFee: 8000,
        educatorReceives: 72000,
        status: 'success',
        createdAt: '2024-01-15T10:00:00Z',
    },
    {
        id: 'pay-002',
        transactionId: 'TXN-2024-002',
        recruiterId: 'rec-002',
        recruiterName: 'Brilliance Academy',
        educatorId: 'edu-002',
        educatorName: 'Prof. Rajesh Kumar',
        jobId: 'job-002',
        amount: 100000,
        platformFee: 10000,
        educatorReceives: 90000,
        status: 'success',
        createdAt: '2024-01-10T10:00:00Z',
    },
];

// Mock Notifications
const mockNotifications: Notification[] = [
    {
        id: 'notif-001',
        userId: 'edu-001',
        title: 'New Job Offer',
        message: 'Delhi Public School has sent you a job offer for Mathematics Teacher position.',
        type: 'job',
        read: false,
        createdAt: '2024-01-15T14:30:00Z',
        link: '/educator/jobs',
    },
    {
        id: 'notif-002',
        userId: 'edu-001',
        title: 'Payment Received',
        message: 'You have received ₹72,000 for your work at Delhi Public School.',
        type: 'payment',
        read: true,
        createdAt: '2024-01-14T10:00:00Z',
        link: '/educator/earnings',
    },
    {
        id: 'notif-003',
        userId: 'edu-001',
        title: 'Bulk Hiring Request',
        message: 'Brilliance Academy is looking for 5 Mathematics teachers. Apply now!',
        type: 'bulk_request',
        read: false,
        createdAt: '2024-01-13T16:45:00Z',
        link: '/educator/bulk-offers',
    },
];

// Mock Bulk Requests
const mockBulkRequests: BulkRequest[] = [
    {
        id: 'bulk-001',
        recruiterId: 'rec-002',
        recruiterName: 'Brilliance Academy',
        title: 'Mathematics Department Expansion',
        description: 'We are expanding our mathematics department and need qualified teachers for classes 9-12.',
        requirements: [
            { subject: 'Mathematics', count: 5, experience: 5, rateRange: { min: 60000, max: 90000 } },
            { subject: 'Statistics', count: 2, experience: 3, rateRange: { min: 50000, max: 70000 } },
        ],
        location: 'Pune, India',
        budget: 500000,
        deadline: '2024-02-28',
        status: 'pending',
        createdAt: '2024-01-10T10:00:00Z',
        responses: [],
    },
    {
        id: 'bulk-002',
        recruiterId: 'rec-003',
        recruiterName: 'National School Chain',
        title: 'Science Teachers for Multiple Branches',
        description: 'Hiring science teachers for our 10 branches across North India.',
        requirements: [
            { subject: 'Physics', count: 10, experience: 3, rateRange: { min: 50000, max: 80000 } },
            { subject: 'Chemistry', count: 10, experience: 3, rateRange: { min: 50000, max: 80000 } },
            { subject: 'Biology', count: 8, experience: 3, rateRange: { min: 45000, max: 70000 } },
        ],
        location: 'Multiple Cities',
        budget: 2000000,
        deadline: '2024-03-15',
        status: 'in_progress',
        createdAt: '2024-01-05T10:00:00Z',
        responses: [
            { educatorId: 'edu-002', educatorName: 'Prof. Rajesh Kumar', subject: 'Physics', proposedRate: 75000, status: 'accepted' },
            { educatorId: 'edu-004', educatorName: 'Dr. Amit Patel', subject: 'Chemistry', proposedRate: 70000, status: 'pending' },
        ],
    },
];

interface EducatorState {
    educators: Educator[];
    jobs: Job[];
    payments: Payment[];
    notifications: Notification[];
    bulkRequests: BulkRequest[];
    filters: SearchFilters;
    isLoading: boolean;

    // Actions
    setFilters: (filters: SearchFilters) => void;
    clearFilters: () => void;
    searchEducators: (filters: SearchFilters) => Educator[];
    getEducatorById: (id: string) => Educator | undefined;
    getJobsByEducatorId: (id: string) => Job[];
    getPaymentsByEducatorId: (id: string) => Payment[];
    getNotificationsByUserId: (id: string) => Notification[];
    getBulkRequests: () => BulkRequest[];
    markNotificationAsRead: (id: string) => void;
    respondToBulkRequest: (requestId: string, educatorId: string, subject: string, proposedRate: number) => void;
}

export const useEducatorStore = create<EducatorState>((set, get) => ({
    educators: mockEducators,
    jobs: mockJobs,
    payments: mockPayments,
    notifications: mockNotifications,
    bulkRequests: mockBulkRequests,
    filters: {},
    isLoading: false,

    setFilters: (filters) => set({ filters }),

    clearFilters: () => set({ filters: {} }),

    searchEducators: (filters) => {
        const { educators } = get();

        return educators.filter((educator) => {
            if (filters.query) {
                const query = filters.query.toLowerCase();
                const matchesQuery =
                    educator.name.toLowerCase().includes(query) ||
                    educator.bio.toLowerCase().includes(query) ||
                    educator.subjects.some((s) => s.toLowerCase().includes(query));
                if (!matchesQuery) return false;
            }

            if (filters.subjects && filters.subjects.length > 0) {
                const hasSubject = filters.subjects.some((s) =>
                    educator.subjects.map((es) => es.toLowerCase()).includes(s.toLowerCase())
                );
                if (!hasSubject) return false;
            }

            if (filters.department && educator.department !== filters.department) {
                return false;
            }

            if (filters.location && !educator.location.toLowerCase().includes(filters.location.toLowerCase())) {
                return false;
            }

            if (filters.minExperience && educator.experience < filters.minExperience) {
                return false;
            }

            if (filters.maxExperience && educator.experience > filters.maxExperience) {
                return false;
            }

            if (filters.minRate && educator.hourlyRate < filters.minRate) {
                return false;
            }

            if (filters.maxRate && educator.hourlyRate > filters.maxRate) {
                return false;
            }

            if (filters.availability && educator.availability !== filters.availability && educator.availability !== 'both') {
                return false;
            }

            if (filters.availableForBulk !== undefined && educator.availableForBulk !== filters.availableForBulk) {
                return false;
            }

            return true;
        });
    },

    getEducatorById: (id) => {
        return get().educators.find((e) => e.id === id);
    },

    getJobsByEducatorId: (id) => {
        return get().jobs.filter((j) => j.educatorId === id);
    },

    getPaymentsByEducatorId: (id) => {
        return get().payments.filter((p) => p.educatorId === id);
    },

    getNotificationsByUserId: (id) => {
        return get().notifications.filter((n) => n.userId === id);
    },

    getBulkRequests: () => {
        return get().bulkRequests;
    },

    markNotificationAsRead: (id) => {
        set((state) => ({
            notifications: state.notifications.map((n) =>
                n.id === id ? { ...n, read: true } : n
            ),
        }));
    },

    respondToBulkRequest: (requestId, educatorId, subject, proposedRate) => {
        const educator = get().educators.find((e) => e.id === educatorId);
        if (!educator) return;

        set((state) => ({
            bulkRequests: state.bulkRequests.map((req) =>
                req.id === requestId
                    ? {
                        ...req,
                        responses: [
                            ...req.responses,
                            {
                                educatorId,
                                educatorName: educator.name,
                                subject,
                                proposedRate,
                                status: 'pending' as const,
                            },
                        ],
                    }
                    : req
            ),
        }));
    },
}));
