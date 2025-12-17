import { Sidebar } from '@/components/layout/sidebar';
import { requireRecruiter } from '@/lib/auth-helpers';

export default async function RecruiterLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // RBAC check - redirects if not logged in or wrong role
    await requireRecruiter();

    return (
        <div className="flex min-h-[calc(100vh-4rem)]">
            <Sidebar />
            <div className="flex-1 lg:pl-64">
                <div className="container mx-auto px-4 py-8">
                    {children}
                </div>
            </div>
        </div>
    );
}

