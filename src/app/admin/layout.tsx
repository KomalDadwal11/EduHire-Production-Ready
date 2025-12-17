import { Sidebar } from '@/components/layout/sidebar';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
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
