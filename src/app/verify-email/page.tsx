'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { verifyEmail, resendVerificationEmail } from '@/app/actions/password.actions';
import { toast } from 'sonner';
import {
    CheckCircle,
    XCircle,
    Loader2,
    Mail,
    ArrowRight,
} from 'lucide-react';

function VerifyEmailContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get('token');

    const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'no-token'>('loading');
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        async function verify() {
            if (!token) {
                setStatus('no-token');
                return;
            }

            const result = await verifyEmail(token);

            if (result.success) {
                setStatus('success');
                toast.success('Email verified successfully!');
            } else {
                setStatus('error');
                setErrorMessage(result.error || 'Verification failed');
            }
        }

        verify();
    }, [token]);

    if (status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
                <Card className="w-full max-w-md">
                    <CardContent className="pt-6">
                        <div className="flex flex-col items-center text-center py-8">
                            <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
                            <h2 className="text-xl font-semibold">Verifying your email...</h2>
                            <p className="text-muted-foreground mt-2">Please wait a moment</p>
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
                            <h2 className="text-2xl font-bold text-green-600">Email Verified!</h2>
                            <p className="text-muted-foreground mt-2 mb-6">
                                Your email has been successfully verified. You can now access all features.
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

    if (status === 'no-token') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
                <Card className="w-full max-w-md">
                    <CardHeader className="text-center">
                        <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                            <Mail className="h-8 w-8 text-primary" />
                        </div>
                        <CardTitle>Check Your Email</CardTitle>
                        <CardDescription>
                            We sent you a verification link. Click the link in your email to verify your account.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="text-center space-y-4">
                            <p className="text-sm text-muted-foreground">
                                Didn't receive the email? Check your spam folder or request a new verification link.
                            </p>
                            <Link href="/login">
                                <Button variant="outline" className="w-full">
                                    Back to Login
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Error state
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
            <Card className="w-full max-w-md">
                <CardContent className="pt-6">
                    <div className="flex flex-col items-center text-center py-8">
                        <div className="h-20 w-20 rounded-full bg-red-100 flex items-center justify-center mb-4">
                            <XCircle className="h-12 w-12 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-red-600">Verification Failed</h2>
                        <p className="text-muted-foreground mt-2 mb-6">
                            {errorMessage || 'The verification link is invalid or has expired.'}
                        </p>
                        <div className="flex gap-4">
                            <Link href="/login">
                                <Button variant="outline">
                                    Back to Login
                                </Button>
                            </Link>
                        </div>
                    </div>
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

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={<LoadingFallback />}>
            <VerifyEmailContent />
        </Suspense>
    );
}
