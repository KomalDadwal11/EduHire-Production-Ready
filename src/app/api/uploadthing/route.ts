import { createRouteHandler } from "uploadthing/next";
import { ourFileRouter } from "./core";

/**
 * UploadThing API route handlers
 * Handles file upload requests at /api/uploadthing
 */
export const { GET, POST } = createRouteHandler({
    router: ourFileRouter,
});
