import { MetadataRoute } from "next";
import { getAllJobSlugs } from "@/app/actions/job.actions";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://eduhirepro.com";

/**
 * Dynamic sitemap for SEO
 * Lists all active jobs for Google indexing
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    // Get all active job slugs
    const jobSlugs = await getAllJobSlugs();

    // Static pages
    const staticPages: MetadataRoute.Sitemap = [
        {
            url: BASE_URL,
            lastModified: new Date(),
            changeFrequency: "daily",
            priority: 1,
        },
        {
            url: `${BASE_URL}/jobs`,
            lastModified: new Date(),
            changeFrequency: "hourly",
            priority: 0.9,
        },
        {
            url: `${BASE_URL}/login`,
            lastModified: new Date(),
            changeFrequency: "monthly",
            priority: 0.5,
        },
        {
            url: `${BASE_URL}/signup`,
            lastModified: new Date(),
            changeFrequency: "monthly",
            priority: 0.5,
        },
    ];

    // Dynamic job pages
    const jobPages: MetadataRoute.Sitemap = jobSlugs.map((slug) => ({
        url: `${BASE_URL}/jobs/${slug}`,
        lastModified: new Date(),
        changeFrequency: "daily" as const,
        priority: 0.8,
    }));

    return [...staticPages, ...jobPages];
}
