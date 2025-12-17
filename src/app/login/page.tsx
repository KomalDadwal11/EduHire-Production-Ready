'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signIn } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { loginSchema, LoginFormData } from '@/lib/validations';
import { GraduationCap, Loader2, Eye, EyeOff } from 'lucide-react';
import { useState, Suspense } from 'react';
import { toast } from 'sonner';

function LoginContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get('callbackUrl');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: '',
            password: '',
            role: 'educator',
        },
    });

    const selectedRole = watch('role');

    const onSubmit = async (data: LoginFormData) => {
        try {
            setIsLoading(true);

            const result = await signIn('credentials', {
                email: data.email,
                password: data.password,
                redirect: false,
            });

            if (result?.error) {
                toast.error(result.error === 'CredentialsSignin'
                    ? 'Invalid email or password'
                    : result.error);
                return;
            }

            toast.success('Login successful!');

            // Use window.location for full page reload to ensure session is read
            // This fixes the race condition where router.push happens before session cookie is set
            let redirectUrl = '/';

            if (callbackUrl) {
                redirectUrl = callbackUrl;
            } else {
                switch (data.role) {
                    case 'educator':
                        redirectUrl = '/educator/dashboard';
                        break;
                    case 'recruiter':
                        redirectUrl = '/recruiter/dashboard';
                        break;
                    case 'admin':
                        redirectUrl = '/admin/dashboard';
                        break;
                }
            }

            window.location.href = redirectUrl;
        } catch (error) {
            toast.error('Login failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4">
            <div className="absolute inset-0 gradient-hero -z-10" />

            <Card className="w-full max-w-md shadow-2xl border-0 bg-card/95 backdrop-blur">
                <CardHeader className="text-center pb-0">
                    <Link href="/" className="flex items-center justify-center gap-2 mb-6">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg gradient-primary">
                            <GraduationCap className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-2xl font-bold text-gradient">EduHirePro</span>
                    </Link>
                    <CardTitle className="text-2xl">Welcome back</CardTitle>
                    <CardDescription>Sign in to your account to continue</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        {/* Role Selection */}
                        <div className="space-y-3">
                            <Label>I am a</Label>
                            <RadioGroup
                                value={selectedRole}
                                onValueChange={(value) => setValue('role', value as 'educator' | 'recruiter' | 'admin')}
                                className="grid grid-cols-3 gap-4"
                            >
                                <div>
                                    <RadioGroupItem value="educator" id="educator" className="peer sr-only" />
                                    <Label
                                        htmlFor="educator"
                                        className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all"
                                    >
                                        <GraduationCap className="mb-2 h-6 w-6" />
                                        <span className="text-sm font-medium">Educator</span>
                                    </Label>
                                </div>
                                <div>
                                    <RadioGroupItem value="recruiter" id="recruiter" className="peer sr-only" />
                                    <Label
                                        htmlFor="recruiter"
                                        className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all"
                                    >
                                        <svg className="mb-2 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                        </svg>
                                        <span className="text-sm font-medium">Recruiter</span>
                                    </Label>
                                </div>
                                <div>
                                    <RadioGroupItem value="admin" id="admin" className="peer sr-only" />
                                    <Label
                                        htmlFor="admin"
                                        className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all"
                                    >
                                        <svg className="mb-2 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                        </svg>
                                        <span className="text-sm font-medium">Admin</span>
                                    </Label>
                                </div>
                            </RadioGroup>
                        </div>

                        {/* Email */}
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="Enter your email"
                                {...register('email')}
                                className={errors.email ? 'border-destructive' : ''}
                            />
                            {errors.email && (
                                <p className="text-sm text-destructive">{errors.email.message}</p>
                            )}
                        </div>

                        {/* Password */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password">Password</Label>
                                <Link href="/forgot-password" className="text-sm text-primary hover:underline">
                                    Forgot password?
                                </Link>
                            </div>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Enter your password"
                                    {...register('password')}
                                    className={errors.password ? 'border-destructive pr-10' : 'pr-10'}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="text-sm text-destructive">{errors.password.message}</p>
                            )}
                        </div>

                        {/* Submit */}
                        <Button type="submit" className="w-full gradient-primary btn-glow" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                'Sign in'
                            )}
                        </Button>
                    </form>

                    <div className="mt-6 text-center text-sm">
                        <span className="text-muted-foreground">Don&apos;t have an account? </span>
                        <Link href="/signup" className="text-primary font-medium hover:underline">
                            Sign up
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

function LoadingFallback() {
    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4">
            <div className="absolute inset-0 gradient-hero -z-10" />
            <Card className="w-full max-w-md shadow-2xl border-0 bg-card/95 backdrop-blur">
                <CardContent className="pt-6">
                    <div className="flex flex-col items-center text-center py-8">
                        <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
                        <h2 className="text-xl font-semibold">Loading...</h2>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<LoadingFallback />}>
            <LoginContent />
        </Suspense>
    );
}
