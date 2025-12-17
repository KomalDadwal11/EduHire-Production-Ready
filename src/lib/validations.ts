import { z } from 'zod';

export const loginSchema = z.object({
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    role: z.enum(['educator', 'recruiter', 'admin']),
});

export const signupSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
    role: z.enum(['educator', 'recruiter']),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
});

export const educatorProfileSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    bio: z.string().min(50, 'Bio must be at least 50 characters'),
    qualifications: z.array(z.string()).min(1, 'Add at least one qualification'),
    subjects: z.array(z.string()).min(1, 'Select at least one subject'),
    department: z.string().min(1, 'Select a department'),
    hourlyRate: z.number().min(100, 'Hourly rate must be at least ₹100'),
    monthlyRate: z.number().min(5000, 'Monthly rate must be at least ₹5,000'),
    location: z.string().min(2, 'Enter your location'),
    experience: z.number().min(0, 'Experience cannot be negative'),
    availability: z.enum(['individual', 'bulk', 'both']),
    availableForBulk: z.boolean(),
});

export const recruiterProfileSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    companyName: z.string().min(2, 'Company name must be at least 2 characters'),
    companyType: z.enum(['school', 'college', 'institute', 'company', 'individual']),
    location: z.string().min(2, 'Enter your location'),
    website: z.string().url('Enter a valid URL').optional().or(z.literal('')),
});

export const jobPostSchema = z.object({
    title: z.string().min(5, 'Title must be at least 5 characters'),
    description: z.string().min(20, 'Description must be at least 20 characters'),
    subjects: z.array(z.string()).min(1, 'Select at least one subject'),
    rate: z.number().min(1000, 'Rate must be at least ₹1,000'),
    rateType: z.enum(['hourly', 'monthly', 'fixed']),
    duration: z.string().optional(),
    startDate: z.string(),
});

export const bulkRequestSchema = z.object({
    title: z.string().min(5, 'Title must be at least 5 characters'),
    description: z.string().min(20, 'Description must be at least 20 characters'),
    requirements: z.array(z.object({
        subject: z.string(),
        count: z.number().min(1),
        experience: z.number().min(0),
        rateRange: z.object({
            min: z.number(),
            max: z.number(),
        }),
    })).min(1, 'Add at least one requirement'),
    location: z.string().min(2, 'Enter location'),
    budget: z.number().min(10000, 'Budget must be at least ₹10,000'),
    deadline: z.string(),
});

export const paymentSchema = z.object({
    amount: z.number().min(1000, 'Amount must be at least ₹1,000'),
    cardNumber: z.string().regex(/^\d{16}$/, 'Enter a valid 16-digit card number'),
    expiryDate: z.string().regex(/^\d{2}\/\d{2}$/, 'Enter date in MM/YY format'),
    cvv: z.string().regex(/^\d{3,4}$/, 'Enter a valid CVV'),
    cardholderName: z.string().min(2, 'Enter cardholder name'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type SignupFormData = z.infer<typeof signupSchema>;
export type EducatorProfileFormData = z.infer<typeof educatorProfileSchema>;
export type RecruiterProfileFormData = z.infer<typeof recruiterProfileSchema>;
export type JobPostFormData = z.infer<typeof jobPostSchema>;
export type BulkRequestFormData = z.infer<typeof bulkRequestSchema>;
export type PaymentFormData = z.infer<typeof paymentSchema>;
