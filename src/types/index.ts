// Type definitions for EduHirePro Platform

export type UserRole = 'educator' | 'recruiter' | 'admin';

export type AvailabilityType = 'individual' | 'bulk' | 'both';

export type JobStatus = 'pending' | 'active' | 'completed' | 'cancelled';

export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'in_progress' | 'completed';

export type PaymentStatus = 'pending' | 'success' | 'failed';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
}

export interface Educator extends User {
  role: 'educator';
  bio: string;
  qualifications: string[];
  subjects: string[];
  department: string;
  hourlyRate: number;
  monthlyRate: number;
  location: string;
  experience: number;
  availability: AvailabilityType;
  availableForBulk: boolean;
  isAvailable: boolean;
  isVerified: boolean;
  rating: number;
  totalJobs: number;
  totalEarnings: number;
  profileCompletion: number;
}

export interface Recruiter extends User {
  role: 'recruiter';
  companyName: string;
  companyType: 'school' | 'college' | 'institute' | 'company' | 'individual';
  location: string;
  website?: string;
  hiredEducators: number;
  activeRequests: number;
  totalSpent: number;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  recruiterId: string;
  recruiterName: string;
  educatorId?: string;
  educatorName?: string;
  subjects: string[];
  rate: number;
  rateType: 'hourly' | 'monthly' | 'fixed';
  status: JobStatus;
  startDate: string;
  endDate?: string;
  createdAt: string;
}

export interface BulkRequest {
  id: string;
  recruiterId: string;
  recruiterName: string;
  title: string;
  description: string;
  requirements: BulkRequirement[];
  location: string;
  budget: number;
  deadline: string;
  status: RequestStatus;
  createdAt: string;
  responses: BulkResponse[];
}

export interface BulkRequirement {
  subject: string;
  count: number;
  experience: number;
  rateRange: { min: number; max: number };
}

export interface BulkResponse {
  educatorId: string;
  educatorName: string;
  subject: string;
  proposedRate: number;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface Payment {
  id: string;
  transactionId: string;
  recruiterId: string;
  recruiterName: string;
  educatorId: string;
  educatorName: string;
  jobId: string;
  amount: number;
  platformFee: number;
  educatorReceives: number;
  status: PaymentStatus;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  content: string;
  createdAt: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  participants: {
    id: string;
    name: string;
    role: UserRole;
    avatar?: string;
  }[];
  lastMessage?: Message;
  unreadCount: number;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'job' | 'payment' | 'message' | 'bulk_request' | 'system';
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface SearchFilters {
  query?: string;
  subjects?: string[];
  department?: string;
  location?: string;
  minExperience?: number;
  maxExperience?: number;
  minRate?: number;
  maxRate?: number;
  availability?: AvailabilityType;
  availableForBulk?: boolean;
}

export interface PaymentCalculation {
  amount: number;
  educatorReceives: number;
  platformFee: number;
  total: number;
}

export interface DashboardStats {
  totalEarnings?: number;
  pendingPayments?: number;
  activeJobs?: number;
  completedJobs?: number;
  totalHires?: number;
  activeRequests?: number;
  totalSpent?: number;
}
