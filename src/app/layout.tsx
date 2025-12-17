import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { QueryProvider } from "@/components/providers/query-provider";
import { AuthProvider } from "@/components/providers/auth-provider";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://eduhirepro.com";

export const viewport: Viewport = {
  themeColor: "#6366f1",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "EduHirePro - Hire Top Educators | Individual & Bulk Hiring",
    template: "%s | EduHirePro",
  },
  description: "Connect with verified educators worldwide. Hire individual tutors or bulk hire for schools, colleges, and institutions. The premier platform for education recruitment.",
  keywords: [
    "educators",
    "teachers",
    "tutors",
    "hiring",
    "schools",
    "bulk hiring",
    "education",
    "recruitment",
    "online tutoring",
    "classroom teaching",
    "education jobs",
    "teacher recruitment",
  ],
  authors: [{ name: "EduHirePro" }],
  creator: "EduHirePro",
  publisher: "EduHirePro",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: BASE_URL,
    siteName: "EduHirePro",
    title: "EduHirePro - Hire Top Educators | Individual & Bulk Hiring",
    description: "Connect with verified educators worldwide. Hire individual tutors or bulk hire for schools, colleges, and institutions.",
    images: [
      {
        url: `${BASE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "EduHirePro - Education Recruitment Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "EduHirePro - Hire Top Educators",
    description: "Connect with verified educators worldwide. The premier platform for education recruitment.",
    images: [`${BASE_URL}/og-image.png`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
  alternates: {
    canonical: BASE_URL,
  },
  category: "Education",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className={`${inter.variable} font-sans antialiased`} suppressHydrationWarning>
        <AuthProvider>
          <QueryProvider>
            <div className="relative min-h-screen flex flex-col">
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
            <Toaster position="top-right" richColors />
          </QueryProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
