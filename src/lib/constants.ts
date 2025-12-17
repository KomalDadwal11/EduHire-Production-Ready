// Constants and configuration for EduHirePro

export const SUBJECTS = [
    'Mathematics',
    'Physics',
    'Chemistry',
    'Biology',
    'English',
    'Hindi',
    'History',
    'Geography',
    'Political Science',
    'Economics',
    'Computer Science',
    'Accountancy',
    'Business Studies',
    'Psychology',
    'Sociology',
    'Philosophy',
    'Sanskrit',
    'French',
    'German',
    'Spanish',
    'Music',
    'Art',
    'Physical Education',
];

export const DEPARTMENTS = [
    'Science',
    'Commerce',
    'Humanities',
    'Technology',
    'Arts',
    'Languages',
];

export const LOCATIONS = [
    'Mumbai, India',
    'Delhi, India',
    'Bangalore, India',
    'Hyderabad, India',
    'Chennai, India',
    'Kolkata, India',
    'Pune, India',
    'Ahmedabad, India',
    'Jaipur, India',
    'Lucknow, India',
    'Kochi, India',
    'Chandigarh, India',
    'Remote',
];

export const EXPERIENCE_LEVELS = [
    { label: '0-2 years', min: 0, max: 2 },
    { label: '3-5 years', min: 3, max: 5 },
    { label: '6-10 years', min: 6, max: 10 },
    { label: '11-15 years', min: 11, max: 15 },
    { label: '15+ years', min: 15, max: 50 },
];

export const RATE_RANGES = [
    { label: 'Under ₹1,000/hr', min: 0, max: 1000 },
    { label: '₹1,000 - ₹2,000/hr', min: 1000, max: 2000 },
    { label: '₹2,000 - ₹3,000/hr', min: 2000, max: 3000 },
    { label: '₹3,000 - ₹5,000/hr', min: 3000, max: 5000 },
    { label: 'Above ₹5,000/hr', min: 5000, max: 100000 },
];

export const PLATFORM_FEE_PERCENT = 10;

export const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);
};

export const formatDate = (date: string): string => {
    return new Date(date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
};

export const formatDateTime = (date: string): string => {
    return new Date(date).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export const calculatePlatformFee = (amount: number) => {
    const platformFee = Math.round(amount * (PLATFORM_FEE_PERCENT / 100));
    const educatorReceives = amount - platformFee;
    return { platformFee, educatorReceives, total: amount };
};

export const getInitials = (name: string): string => {
    return name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
};

export const generateTransactionId = (): string => {
    return `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
};
