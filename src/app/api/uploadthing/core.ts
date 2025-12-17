import { createUploadthing, type FileRouter } from "uploadthing/next";
import { auth } from "@/auth";
import { UserRole } from "@/models";

const f = createUploadthing();

/**
 * UploadThing file router configuration
 * Defines upload permissions and file constraints
 */
export const ourFileRouter = {
    /**
     * Resume uploader - EDUCATOR only
     * Accepts PDF and DOC files up to 4MB
     */
    resumeUploader: f({
        pdf: { maxFileSize: "4MB", maxFileCount: 1 },
        "application/msword": { maxFileSize: "4MB", maxFileCount: 1 },
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
            maxFileSize: "4MB",
            maxFileCount: 1,
        },
    })
        .middleware(async () => {
            const session = await auth();

            if (!session?.user) {
                throw new Error("Unauthorized - Please log in to upload files");
            }

            if (session.user.role !== UserRole.EDUCATOR) {
                throw new Error("Only educators can upload resumes");
            }

            return { userId: session.user.id, role: session.user.role };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            console.log("Resume upload complete for userId:", metadata.userId);
            console.log("File URL:", file.ufsUrl);

            return { uploadedBy: metadata.userId, url: file.ufsUrl };
        }),

    /**
     * Avatar uploader - All authenticated users
     * Accepts images up to 2MB
     */
    avatarUploader: f({
        image: { maxFileSize: "2MB", maxFileCount: 1 },
    })
        .middleware(async () => {
            const session = await auth();

            if (!session?.user) {
                throw new Error("Unauthorized - Please log in to upload files");
            }

            return { userId: session.user.id, role: session.user.role };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            console.log("Avatar upload complete for userId:", metadata.userId);
            console.log("File URL:", file.ufsUrl);

            return { uploadedBy: metadata.userId, url: file.ufsUrl };
        }),

    /**
     * Document uploader - RECRUITER only
     * For job-related documents (PDF, DOC, images)
     */
    documentUploader: f({
        pdf: { maxFileSize: "8MB", maxFileCount: 5 },
        image: { maxFileSize: "4MB", maxFileCount: 5 },
        "application/msword": { maxFileSize: "8MB", maxFileCount: 5 },
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
            maxFileSize: "8MB",
            maxFileCount: 5,
        },
    })
        .middleware(async () => {
            const session = await auth();

            if (!session?.user) {
                throw new Error("Unauthorized - Please log in to upload files");
            }

            if (session.user.role !== UserRole.RECRUITER) {
                throw new Error("Only recruiters can upload job documents");
            }

            return { userId: session.user.id, role: session.user.role };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            console.log("Document upload complete for userId:", metadata.userId);
            console.log("File URL:", file.ufsUrl);

            return { uploadedBy: metadata.userId, url: file.ufsUrl };
        }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
