'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { cn } from '@/lib/utils';
import {
    LayoutDashboard,
    User,
    Briefcase,
    DollarSign,
    Calendar,
    Users,
    Bell,
    MessageSquare,
    Search,
    FileText,
    CreditCard,
    History,
    Building,
    PieChart,
} from 'lucide-react';

const educatorLinks = [
    { href: '/educator/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/educator/profile', label: 'My Profile', icon: User },
    { href: '/educator/jobs', label: 'My Jobs', icon: Briefcase },
    { href: '/educator/earnings', label: 'Earnings', icon: DollarSign },
    { href: '/educator/availability', label: 'Availability', icon: Calendar },
    { href: '/educator/bulk-offers', label: 'Bulk Offers', icon: Users },
    { href: '/educator/notifications', label: 'Notifications', icon: Bell },
    { href: '/educator/messages', label: 'Messages', icon: MessageSquare },
];

const recruiterLinks = [
    { href: '/recruiter/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/recruiter/search', label: 'Find Educators', icon: Search },
    { href: '/recruiter/hire', label: 'Post Job', icon: FileText },
    { href: '/recruiter/bulk-request', label: 'Bulk Request', icon: Users },
    { href: '/recruiter/hired', label: 'Hired Educators', icon: Briefcase },
    { href: '/recruiter/payment', label: 'Make Payment', icon: CreditCard },
    { href: '/recruiter/payment-history', label: 'Payment History', icon: History },
    { href: '/recruiter/messages', label: 'Messages', icon: MessageSquare },
];

const adminLinks = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/educators', label: 'Educators', icon: User },
    { href: '/admin/recruiters', label: 'Recruiters', icon: Building },
    { href: '/admin/payments', label: 'Payments', icon: CreditCard },
    { href: '/admin/analytics', label: 'Analytics', icon: PieChart },
];

export function Sidebar() {
    const pathname = usePathname();
    const { data: session, status } = useSession();

    // Don't show sidebar when loading or not authenticated
    if (status === 'loading' || status !== 'authenticated' || !session?.user) {
        return null;
    }

    const user = session.user;

    // Map uppercase role to lowercase for display
    const roleDisplay = user.role?.toLowerCase() || 'user';

    const links = user.role === 'EDUCATOR'
        ? educatorLinks
        : user.role === 'RECRUITER'
            ? recruiterLinks
            : adminLinks;

    return (
        <aside className="fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-64 border-r bg-card hidden lg:block">
            <div className="flex flex-col h-full py-4">
                <nav className="flex-1 px-3 space-y-1">
                    {links.map((link) => {
                        const Icon = link.icon;
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={cn(
                                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                                    isActive
                                        ? 'bg-primary text-primary-foreground shadow-md'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                )}
                            >
                                <Icon className="h-5 w-5" />
                                {link.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* User Profile Card */}
                <div className="px-3 mt-auto">
                    <div className="p-4 rounded-lg bg-muted/50">
                        <p className="text-xs text-muted-foreground">Logged in as</p>
                        <p className="text-sm font-medium truncate">{user.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">{roleDisplay}</p>
                    </div>
                </div>
            </div>
        </aside>
    );
}
