'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signIn } from 'next-auth/react';
import { signUpUser } from '@/app/actions/auth.actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { signupSchema, SignupFormData } from '@/lib/validations';
import { GraduationCap, Loader2, Eye, EyeOff, Building, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

// Define UserRole locally to avoid importing mongoose from @/models
const UserRole = {
    EDUCATOR: "EDUCATOR",
    RECRUITER: "RECRUITER",
} as const;


export default function SignupPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<SignupFormData>({
        resolver: zodResolver(signupSchema),
        defaultValues: {
            name: '',
            email: '',
            password: '',
            confirmPassword: '',
            role: 'educator',
        },
    });

    const selectedRole = watch('role');

    const onSubmit = async (data: SignupFormData) => {
        try {
            setIsLoading(true);

            // Map frontend role to backend UserRole enum
            const backendRole = data.role === 'educator' ? UserRole.EDUCATOR : UserRole.RECRUITER;

            // Call server action to create user
            const result = await signUpUser({
                name: data.name,
                email: data.email,
                password: data.password,
                role: backendRole,
            });

            if (!result.success) {
                toast.error(result.error || 'Signup failed');
                return;
            }

            toast.success('Account created successfully!');

            // Auto-login after signup
            const signInResult = await signIn('credentials', {
                email: data.email,
                password: data.password,
                redirect: false,
            });

            if (signInResult?.error) {
                // Account created but login failed - redirect to login page
                toast.error('Please log in with your new account');
                router.push('/login');
                return;
            }

            // Use window.location for full page reload to ensure session is read
            // This fixes the race condition where router.push happens before session cookie is set
            const redirectUrl = data.role === 'educator'
                ? '/educator/dashboard'
                : '/recruiter/dashboard';

            window.location.href = redirectUrl;
        } catch (error) {
            toast.error('Signup failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4">
            <div className="absolute inset-0 gradient-hero -z-10" />

            <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-8 items-center">
                {/* Benefits Section */}
                <div className="hidden lg:block space-y-8">
                    <div>
                        <h1 className="text-4xl font-bold mb-4">
                            Join <span className="text-gradient">EduHirePro</span>
                        </h1>
                        <p className="text-lg text-muted-foreground">
                            {selectedRole === 'educator'
                                ? 'Share your knowledge with students worldwide and earn on your own terms.'
                                : 'Find verified, qualified educators for your institution.'}
                        </p>
                    </div>

                    <div className="space-y-4">
                        {(selectedRole === 'educator'
                            ? [
                                'Set your own rates and schedule',
                                'Get paid directly - 90% of every payment',
                                'Connect with students & institutions',
                                'Build your professional profile',
                            ]
                            : [
                                'Access to 10,000+ verified educators',
                                'Individual and bulk hiring options',
                                'Secure payment protection',
                                'Dedicated support team',
                            ]
                        ).map((benefit) => (
                            <div key={benefit} className="flex items-center gap-3">
                                <div className="w-6 h-6 rounded-full gradient-primary flex items-center justify-center">
                                    <CheckCircle className="h-4 w-4 text-white" />
                                </div>
                                <span>{benefit}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Signup Form */}
                <Card className="shadow-2xl border-0 bg-card/95 backdrop-blur">
                    <CardHeader className="text-center pb-0">
                        <Link href="/" className="flex items-center justify-center gap-2 mb-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg gradient-primary">
                                <GraduationCap className="h-6 w-6 text-white" />
                            </div>
                        </Link>
                        <CardTitle className="text-2xl">Create your account</CardTitle>
                        <CardDescription>Start your journey with EduHirePro</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                            {/* Role Selection */}
                            <div className="space-y-3">
                                <Label>I want to</Label>
                                <RadioGroup
                                    value={selectedRole}
                                    onValueChange={(value) => setValue('role', value as 'educator' | 'recruiter')}
                                    className="grid grid-cols-2 gap-4"
                                >
                                    <div>
                                        <RadioGroupItem value="educator" id="signup-educator" className="peer sr-only" />
                                        <Label
                                            htmlFor="signup-educator"
                                            className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all"
                                        >
                                            <GraduationCap className="mb-2 h-6 w-6" />
                                            <span className="text-sm font-medium">Teach & Earn</span>
                                            <span className="text-xs text-muted-foreground">As an Educator</span>
                                        </Label>
                                    </div>
                                    <div>
                                        <RadioGroupItem value="recruiter" id="signup-recruiter" className="peer sr-only" />
                                        <Label
                                            htmlFor="signup-recruiter"
                                            className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all"
                                        >
                                            <Building className="mb-2 h-6 w-6" />
                                            <span className="text-sm font-medium">Hire Educators</span>
                                            <span className="text-xs text-muted-foreground">As a Recruiter</span>
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </div>

                            {/* Name */}
                            <div className="space-y-2">
                                <Label htmlFor="name">
                                    {selectedRole === 'educator' ? 'Full Name' : 'Company/Institution Name'}
                                </Label>
                                <Input
                                    id="name"
                                    placeholder={selectedRole === 'educator' ? 'Dr. John Doe' : 'ABC School'}
                                    {...register('name')}
                                    className={errors.name ? 'border-destructive' : ''}
                                />
                                {errors.name && (
                                    <p className="text-sm text-destructive">{errors.name.message}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="your@email.com"
                                    {...register('email')}
                                    className={errors.email ? 'border-destructive' : ''}
                                />
                                {errors.email && (
                                    <p className="text-sm text-destructive">{errors.email.message}</p>
                                )}
                            </div>

                            {/* Password */}
                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Create a strong password"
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

                            {/* Confirm Password */}
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm Password</Label>
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    placeholder="Confirm your password"
                                    {...register('confirmPassword')}
                                    className={errors.confirmPassword ? 'border-destructive' : ''}
                                />
                                {errors.confirmPassword && (
                                    <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
                                )}
                            </div>

                            {/* Terms */}
                            <p className="text-xs text-muted-foreground">
                                By signing up, you agree to our{' '}
                                <Link href="#" className="text-primary hover:underline">Terms of Service</Link>
                                {' '}and{' '}
                                <Link href="#" className="text-primary hover:underline">Privacy Policy</Link>.
                            </p>

                            {/* Submit */}
                            <Button type="submit" className="w-full gradient-primary btn-glow" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Creating account...
                                    </>
                                ) : (
                                    'Create Account'
                                )}
                            </Button>
                        </form>

                        <div className="mt-6 text-center text-sm">
                            <span className="text-muted-foreground">Already have an account? </span>
                            <Link href="/login" className="text-primary font-medium hover:underline">
                                Sign in
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
