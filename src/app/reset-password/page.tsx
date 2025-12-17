'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { validateResetToken, resetPassword } from '@/app/actions/password.actions';
import { toast } from 'sonner';
import {
    Lock,
    Loader2,
    CheckCircle,
    XCircle,
    ArrowRight,
    Eye,
    EyeOff,
} from 'lucide-react';

function ResetPasswordContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get('token');

    const [status, setStatus] = useState<'loading' | 'valid' | 'invalid' | 'success'>('loading');
    const [maskedEmail, setMaskedEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        async function validate() {
            if (!token) {
                setStatus('invalid');
                return;
            }

            const result = await validateResetToken(token);

            if (result.success && result.data.valid) {
                setStatus('valid');
                setMaskedEmail(result.data.email || '');
            } else {
                setStatus('invalid');
            }
        }

        validate();
    }, [token]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!password || password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (!token) {
            toast.error('Invalid reset token');
            return;
        }

        setIsSubmitting(true);

        const result = await resetPassword(token, password);

        if (result.success) {
            setStatus('success');
            toast.success('Password reset successfully!');
        } else {
            toast.error(result.error || 'Failed to reset password');
        }

        setIsSubmitting(false);
    };

    if (status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
                <Card className="w-full max-w-md">
                    <CardContent className="pt-6">
                        <div className="flex flex-col items-center text-center py-8">
                            <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
                            <h2 className="text-xl font-semibold">Validating reset link...</h2>
                            <p className="text-muted-foreground mt-2">Please wait a moment</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (status === 'invalid') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
                <Card className="w-full max-w-md">
                    <CardContent className="pt-6">
                        <div className="flex flex-col items-center text-center py-8">
                            <div className="h-20 w-20 rounded-full bg-red-100 flex items-center justify-center mb-4">
                                <XCircle className="h-12 w-12 text-red-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-red-600">Invalid Link</h2>
                            <p className="text-muted-foreground mt-2 mb-6">
                                This password reset link is invalid or has expired.
                            </p>
                            <Link href="/forgot-password">
                                <Button className="gradient-primary">
                                    Request New Reset Link
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (status === 'success') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
                <Card className="w-full max-w-md">
                    <CardContent className="pt-6">
                        <div className="flex flex-col items-center text-center py-8">
                            <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center mb-4">
                                <CheckCircle className="h-12 w-12 text-green-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-green-600">Password Reset!</h2>
                            <p className="text-muted-foreground mt-2 mb-6">
                                Your password has been successfully reset. You can now log in with your new password.
                            </p>
                            <Link href="/login">
                                <Button className="gradient-primary">
                                    Continue to Login
                                    <ArrowRight className="h-4 w-4 ml-2" />
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Valid state - show reset form
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                        <Lock className="h-8 w-8 text-primary" />
                    </div>
                    <CardTitle>Reset Your Password</CardTitle>
                    <CardDescription>
                        {maskedEmail && `Enter a new password for ${maskedEmail}`}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="password">New Password</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Enter new password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={isSubmitting}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                            <p className="text-xs text-muted-foreground">Must be at least 6 characters</p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <Input
                                id="confirmPassword"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Confirm new password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                disabled={isSubmitting}
                            />
                        </div>
                        <Button
                            type="submit"
                            className="w-full gradient-primary"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Resetting...
                                </>
                            ) : (
                                'Reset Password'
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

function LoadingFallback() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
            <Card className="w-full max-w-md">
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

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<LoadingFallback />}>
            <ResetPasswordContent />
        </Suspense>
    );
}
