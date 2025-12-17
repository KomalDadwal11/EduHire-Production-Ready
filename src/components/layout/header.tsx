'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { getInitials } from '@/lib/constants';
import {
    GraduationCap,
    Menu,
    LogOut,
    User,
    Bell,
    MessageSquare,
    LayoutDashboard,
} from 'lucide-react';
import { useState } from 'react';

export function Header() {
    const pathname = usePathname();
    const { data: session, status } = useSession();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const isAuthenticated = status === 'authenticated' && !!session?.user;
    const user = session?.user;

    const isAuthPage = pathname?.startsWith('/login') || pathname?.startsWith('/signup') || pathname?.startsWith('/forgot-password');
    const isLandingPage = pathname === '/';

    if (isAuthPage) return null;

    // Map NextAuth role (uppercase) to URL path (lowercase)
    const getRolePath = () => {
        if (!user?.role) return 'educator';
        return user.role.toLowerCase();
    };

    const getDashboardLink = () => {
        if (!user) return '/login';
        switch (user.role) {
            case 'EDUCATOR':
                return '/educator/dashboard';
            case 'RECRUITER':
                return '/recruiter/dashboard';
            case 'ADMIN':
                return '/admin/dashboard';
            default:
                return '/login';
        }
    };

    const navLinks = isAuthenticated
        ? user?.role === 'EDUCATOR'
            ? [
                { href: '/educator/dashboard', label: 'Dashboard' },
                { href: '/educator/jobs', label: 'My Jobs' },
                { href: '/educator/earnings', label: 'Earnings' },
                { href: '/educator/bulk-offers', label: 'Bulk Offers' },
            ]
            : user?.role === 'RECRUITER'
                ? [
                    { href: '/recruiter/dashboard', label: 'Dashboard' },
                    { href: '/recruiter/search', label: 'Find Educators' },
                    { href: '/recruiter/hired', label: 'Hired' },
                    { href: '/recruiter/bulk-request', label: 'Bulk Hiring' },
                ]
                : [
                    { href: '/admin/dashboard', label: 'Dashboard' },
                    { href: '/admin/educators', label: 'Educators' },
                    { href: '/admin/recruiters', label: 'Recruiters' },
                    { href: '/admin/payments', label: 'Payments' },
                ]
        : [];

    const handleLogout = async () => {
        await signOut({ callbackUrl: '/' });
    };

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-lg supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-primary">
                        <GraduationCap className="h-5 w-5 text-white" />
                    </div>
                    <span className="text-xl font-bold text-gradient">EduHirePro</span>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden md:flex items-center gap-6">
                    {isLandingPage && !isAuthenticated && (
                        <>
                            <Link href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                                Features
                            </Link>
                            <Link href="#how-it-works" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                                How it Works
                            </Link>
                            <Link href="#categories" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                                Categories
                            </Link>
                        </>
                    )}
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`text-sm font-medium transition-colors ${pathname === link.href
                                ? 'text-primary'
                                : 'text-muted-foreground hover:text-foreground'
                                }`}
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>

                {/* Auth / User Menu */}
                <div className="flex items-center gap-3">
                    {isAuthenticated && user ? (
                        <>
                            {/* Notifications */}
                            <Button variant="ghost" size="icon" className="hidden md:flex relative">
                                <Bell className="h-5 w-5" />
                                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-[10px] font-bold text-white flex items-center justify-center">
                                    3
                                </span>
                            </Button>

                            {/* Messages */}
                            <Link href={`/${getRolePath()}/messages`}>
                                <Button variant="ghost" size="icon" className="hidden md:flex relative">
                                    <MessageSquare className="h-5 w-5" />
                                    <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-[10px] font-bold text-white flex items-center justify-center">
                                        2
                                    </span>
                                </Button>
                            </Link>

                            {/* User Menu */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                                        <Avatar className="h-9 w-9">
                                            <AvatarImage src={user.image || undefined} alt={user.name || ''} />
                                            <AvatarFallback className="gradient-primary text-white">
                                                {getInitials(user.name || 'User')}
                                            </AvatarFallback>
                                        </Avatar>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-56" align="end" forceMount>
                                    <DropdownMenuLabel className="font-normal">
                                        <div className="flex flex-col space-y-1">
                                            <p className="text-sm font-medium">{user.name}</p>
                                            <p className="text-xs text-muted-foreground">{user.email}</p>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <Link href={getDashboardLink()} className="cursor-pointer">
                                            <LayoutDashboard className="mr-2 h-4 w-4" />
                                            Dashboard
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href={`/${getRolePath()}/profile`} className="cursor-pointer">
                                            <User className="mr-2 h-4 w-4" />
                                            Profile
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href={`/${getRolePath()}/notifications`} className="cursor-pointer">
                                            <Bell className="mr-2 h-4 w-4" />
                                            Notifications
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onClick={handleLogout}
                                        className="cursor-pointer text-destructive focus:text-destructive"
                                    >
                                        <LogOut className="mr-2 h-4 w-4" />
                                        Log out
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </>
                    ) : (
                        <>
                            <Link href="/login" className="hidden md:block">
                                <Button variant="ghost">Log in</Button>
                            </Link>
                            <Link href="/signup">
                                <Button className="gradient-primary btn-glow">Get Started</Button>
                            </Link>
                        </>
                    )}

                    {/* Mobile Menu */}
                    <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                        <SheetTrigger asChild className="md:hidden">
                            <Button variant="ghost" size="icon">
                                <Menu className="h-5 w-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-[300px]">
                            <div className="flex flex-col gap-4 mt-8">
                                {navLinks.map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`text-lg font-medium transition-colors ${pathname === link.href
                                            ? 'text-primary'
                                            : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                                {!isAuthenticated && (
                                    <>
                                        <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                                            <Button variant="outline" className="w-full">Log in</Button>
                                        </Link>
                                        <Link href="/signup" onClick={() => setMobileMenuOpen(false)}>
                                            <Button className="w-full gradient-primary">Get Started</Button>
                                        </Link>
                                    </>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
