'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GraduationCap, Loader2, ArrowLeft, Mail, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { requestPasswordReset } from '@/app/actions/password.actions';

export default function ForgotPasswordPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<{ email: string }>();

    const onSubmit = async (data: { email: string }) => {
        setIsLoading(true);

        const result = await requestPasswordReset(data.email);

        setIsLoading(false);

        if (result.success) {
            setIsSubmitted(true);
            toast.success('Password reset link sent!');
        } else {
            toast.error(result.error || 'Failed to send reset link');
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

                    {isSubmitted ? (
                        <>
                            <div className="w-16 h-16 rounded-full gradient-accent flex items-center justify-center mx-auto mb-4">
                                <CheckCircle className="h-8 w-8 text-white" />
                            </div>
                            <CardTitle className="text-2xl">Check your email</CardTitle>
                            <CardDescription>
                                We&apos;ve sent a password reset link to your email address.
                            </CardDescription>
                        </>
                    ) : (
                        <>
                            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                                <Mail className="h-8 w-8 text-primary" />
                            </div>
                            <CardTitle className="text-2xl">Forgot password?</CardTitle>
                            <CardDescription>
                                No worries, we&apos;ll send you reset instructions.
                            </CardDescription>
                        </>
                    )}
                </CardHeader>
                <CardContent className="pt-6">
                    {isSubmitted ? (
                        <div className="space-y-6">
                            <p className="text-center text-sm text-muted-foreground">
                                Didn&apos;t receive the email? Check your spam folder or try again.
                            </p>

                            <Button
                                onClick={() => setIsSubmitted(false)}
                                variant="outline"
                                className="w-full"
                            >
                                Try another email
                            </Button>

                            <Link href="/login" className="block">
                                <Button className="w-full gradient-primary">
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Back to login
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="Enter your email"
                                    {...register('email', {
                                        required: 'Email is required',
                                        pattern: {
                                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                            message: 'Invalid email address',
                                        },
                                    })}
                                    className={errors.email ? 'border-destructive' : ''}
                                />
                                {errors.email && (
                                    <p className="text-sm text-destructive">{errors.email.message}</p>
                                )}
                            </div>

                            <Button type="submit" className="w-full gradient-primary btn-glow" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    'Send reset link'
                                )}
                            </Button>

                            <Link href="/login" className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                                <ArrowLeft className="h-4 w-4" />
                                Back to login
                            </Link>
                        </form>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
