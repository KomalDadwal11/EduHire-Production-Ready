import { create } from 'zustand';
import { Recruiter, Job, BulkRequest, Payment, Conversation, Message } from '@/types';

// Mock Recruiters
const mockRecruiters: Recruiter[] = [
    {
        id: 'rec-001',
        email: 'hr@dps.edu.in',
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
    },
    {
        id: 'rec-002',
        email: 'contact@brilliance.edu',
        name: 'Brilliance Academy',
        role: 'recruiter',
        avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=BA',
        companyName: 'Brilliance Academy',
        companyType: 'institute',
        location: 'Pune, India',
        website: 'https://brilliance.edu',
        hiredEducators: 45,
        activeRequests: 5,
        totalSpent: 8200000,
        createdAt: '2021-05-15T10:00:00Z',
    },
    {
        id: 'rec-003',
        email: 'hr@stmary.edu',
        name: 'St. Mary School',
        role: 'recruiter',
        avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=SMS',
        companyName: 'St. Mary School',
        companyType: 'school',
        location: 'Mumbai, India',
        hiredEducators: 18,
        activeRequests: 2,
        totalSpent: 2800000,
        createdAt: '2023-01-10T10:00:00Z',
    },
];

// Mock Conversations
const mockConversations: Conversation[] = [
    {
        id: 'conv-001',
        participants: [
            { id: 'edu-001', name: 'Dr. Sarah Johnson', role: 'educator', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah' },
            { id: 'rec-001', name: 'Delhi Public School', role: 'recruiter', avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=DPS' },
        ],
        lastMessage: {
            id: 'msg-005',
            conversationId: 'conv-001',
            senderId: 'rec-001',
            senderName: 'Delhi Public School',
            senderRole: 'recruiter',
            content: 'Great! We would love to have you join us. Please confirm your availability for next week.',
            createdAt: '2024-01-15T14:30:00Z',
            read: false,
        },
        unreadCount: 1,
        updatedAt: '2024-01-15T14:30:00Z',
    },
    {
        id: 'conv-002',
        participants: [
            { id: 'edu-001', name: 'Dr. Sarah Johnson', role: 'educator', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah' },
            { id: 'rec-002', name: 'Brilliance Academy', role: 'recruiter', avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=BA' },
        ],
        lastMessage: {
            id: 'msg-010',
            conversationId: 'conv-002',
            senderId: 'edu-001',
            senderName: 'Dr. Sarah Johnson',
            senderRole: 'educator',
            content: 'Thank you for the opportunity. I will review the offer and get back to you.',
            createdAt: '2024-01-14T10:15:00Z',
            read: true,
        },
        unreadCount: 0,
        updatedAt: '2024-01-14T10:15:00Z',
    },
];

// Mock Messages
const mockMessages: Message[] = [
    {
        id: 'msg-001',
        conversationId: 'conv-001',
        senderId: 'rec-001',
        senderName: 'Delhi Public School',
        senderRole: 'recruiter',
        content: 'Hello Dr. Johnson, we are impressed with your profile and would like to discuss a teaching opportunity.',
        createdAt: '2024-01-15T10:00:00Z',
        read: true,
    },
    {
        id: 'msg-002',
        conversationId: 'conv-001',
        senderId: 'edu-001',
        senderName: 'Dr. Sarah Johnson',
        senderRole: 'educator',
        content: 'Thank you for reaching out! I would be happy to discuss. What subjects are you looking to fill?',
        createdAt: '2024-01-15T10:30:00Z',
        read: true,
    },
    {
        id: 'msg-003',
        conversationId: 'conv-001',
        senderId: 'rec-001',
        senderName: 'Delhi Public School',
        senderRole: 'recruiter',
        content: 'We need a Mathematics teacher for Class 12 CBSE. The position is full-time with a monthly salary of ₹80,000.',
        createdAt: '2024-01-15T11:00:00Z',
        read: true,
    },
    {
        id: 'msg-004',
        conversationId: 'conv-001',
        senderId: 'edu-001',
        senderName: 'Dr. Sarah Johnson',
        senderRole: 'educator',
        content: 'That sounds interesting! The rate aligns with my expectations. I am available to start from February.',
        createdAt: '2024-01-15T12:00:00Z',
        read: true,
    },
    {
        id: 'msg-005',
        conversationId: 'conv-001',
        senderId: 'rec-001',
        senderName: 'Delhi Public School',
        senderRole: 'recruiter',
        content: 'Great! We would love to have you join us. Please confirm your availability for next week.',
        createdAt: '2024-01-15T14:30:00Z',
        read: false,
    },
];

interface RecruiterState {
    recruiters: Recruiter[];
    conversations: Conversation[];
    messages: Message[];
    hiredEducators: { educatorId: string; jobId: string; startDate: string; status: string }[];
    isLoading: boolean;

    // Actions
    getRecruiterById: (id: string) => Recruiter | undefined;
    getConversationsByUserId: (id: string) => Conversation[];
    getMessagesByConversationId: (id: string) => Message[];
    sendMessage: (conversationId: string, senderId: string, senderName: string, senderRole: 'educator' | 'recruiter', content: string) => void;
    createConversation: (educatorId: string, recruiterId: string) => string;
    hireEducator: (educatorId: string, recruiterId: string, jobDetails: Partial<Job>) => void;
}

export const useRecruiterStore = create<RecruiterState>((set, get) => ({
    recruiters: mockRecruiters,
    conversations: mockConversations,
    messages: mockMessages,
    hiredEducators: [
        { educatorId: 'edu-001', jobId: 'job-001', startDate: '2024-01-15', status: 'active' },
        { educatorId: 'edu-002', jobId: 'job-002', startDate: '2023-06-01', status: 'completed' },
    ],
    isLoading: false,

    getRecruiterById: (id) => {
        return get().recruiters.find((r) => r.id === id);
    },

    getConversationsByUserId: (id) => {
        return get().conversations.filter((c) =>
            c.participants.some((p) => p.id === id)
        );
    },

    getMessagesByConversationId: (id) => {
        return get().messages.filter((m) => m.conversationId === id);
    },

    sendMessage: (conversationId, senderId, senderName, senderRole, content) => {
        const newMessage: Message = {
            id: `msg-${Date.now()}`,
            conversationId,
            senderId,
            senderName,
            senderRole,
            content,
            createdAt: new Date().toISOString(),
            read: false,
        };

        set((state) => ({
            messages: [...state.messages, newMessage],
            conversations: state.conversations.map((c) =>
                c.id === conversationId
                    ? { ...c, lastMessage: newMessage, updatedAt: newMessage.createdAt }
                    : c
            ),
        }));
    },

    createConversation: (educatorId, recruiterId) => {
        const existingConv = get().conversations.find((c) =>
            c.participants.some((p) => p.id === educatorId) &&
            c.participants.some((p) => p.id === recruiterId)
        );

        if (existingConv) return existingConv.id;

        const newConvId = `conv-${Date.now()}`;
        const newConversation: Conversation = {
            id: newConvId,
            participants: [
                { id: educatorId, name: 'Educator', role: 'educator' },
                { id: recruiterId, name: 'Recruiter', role: 'recruiter' },
            ],
            unreadCount: 0,
            updatedAt: new Date().toISOString(),
        };

        set((state) => ({
            conversations: [...state.conversations, newConversation],
        }));

        return newConvId;
    },

    hireEducator: (educatorId, recruiterId, jobDetails) => {
        set((state) => ({
            hiredEducators: [
                ...state.hiredEducators,
                {
                    educatorId,
                    jobId: `job-${Date.now()}`,
                    startDate: new Date().toISOString().split('T')[0],
                    status: 'active',
                },
            ],
        }));
    },
}));
