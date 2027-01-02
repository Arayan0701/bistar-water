
import { NextResponse } from "next/server";
import { writeFile, mkdir, unlink } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import { randomUUID } from "crypto";

import {
    isAdminAuthenticated,
    readCms,
    writeCms,
    type MediaItem,
} from "@/lib/cms";

export const runtime = "nodejs";

const UPLOAD_DIR = path.join(
    process.cwd(),
    "public",
    "images",
    "media"
);

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGES = 10;

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

function validUrl(value: string, hosts: string[]) {
    try {
        const url = new URL(value);

        return (
            url.protocol === "https:" &&
            hosts.includes(url.hostname.toLowerCase())
        );
    } catch {
        return false;
    }
}

async function saveImage(file: File) {
    if (!ALLOWED_TYPES.includes(file.type)) {
        throw new Error("Only JPG, PNG and WEBP images are allowed");
    }

    if (file.size > MAX_FILE_SIZE) {
        throw new Error("Each image must be under 5MB");
    }

    const extension =
        file.type === "image/jpeg"
            ? ".jpg"
            : file.type === "image/png"
                ? ".png"
                : ".webp";

    const fileName = `${randomUUID()}${extension}`;

    const bytes = Buffer.from(await file.arrayBuffer());

    await writeFile(
        path.join(UPLOAD_DIR, fileName),
        bytes
    );

    return {
        imageUrl: `/images/media/${fileName}`,
        imageName: fileName,
    };
}

export async function GET() {
    const admin = await isAdminAuthenticated();

    const cms = readCms();

    const items = admin
        ? cms.mediaItems
        : cms.mediaItems.filter((item) => item.published);

    return NextResponse.json({
        items: [...items].sort(
            (a, b) => a.order - b.order
        ),
    });
}

export async function POST(req: Request) {
    if (!(await isAdminAuthenticated())) {
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 401 }
        );
    }

    const savedFiles: string[] = [];

    try {
        const form = await req.formData();

        const title = String(
            form.get("title") || ""
        ).trim();

        const description = String(
            form.get("description") || ""
        ).trim();

        const category = String(
            form.get("category") || "gallery"
        ).trim();

        const instagramUrl = String(
            form.get("instagramUrl") || ""
        ).trim();

        const videoUrl = String(
            form.get("videoUrl") || ""
        ).trim();

        // Multiple images
        const uploadedFiles = form.getAll("images");

        // Old single-image support
        const legacyImage = form.get("image");

        const files =
            uploadedFiles.length > 0
                ? uploadedFiles
                : legacyImage
                    ? [legacyImage]
                    : [];

        // Instagram thumbnail
        const thumbnailValue = form.get("thumbnail");

        const thumbnailFile =
            thumbnailValue &&
                typeof thumbnailValue !== "string" &&
                typeof thumbnailValue.arrayBuffer === "function" &&
                thumbnailValue.size > 0
                ? thumbnailValue
                : null;

        if (!title) {
            return NextResponse.json(
                { error: "Title required" },
                { status: 400 }
            );
        }

        if (
            ![
                "gallery",
                "event",
                "post",
                "instagram",
                "youtube",
                "brand",
            ].includes(category)
        ) {
            return NextResponse.json(
                { error: "Invalid media category" },
                { status: 400 }
            );
        }

        if (files.length > MAX_IMAGES) {
            return NextResponse.json(
                {
                    error: `Maximum ${MAX_IMAGES} images allowed`,
                },
                { status: 400 }
            );
        }

        const validFiles = files.filter(
            (file): file is File =>
                typeof file !== "string" &&
                typeof file.arrayBuffer === "function" &&
                file.size > 0
        );

        if (validFiles.length !== files.length) {
            return NextResponse.json(
                { error: "Invalid image upload" },
                { status: 400 }
            );
        }

        // YouTube validation
        if (
            videoUrl &&
            !validUrl(videoUrl, [
                "youtube.com",
                "www.youtube.com",
                "youtu.be",
                "m.youtube.com",
            ])
        ) {
            return NextResponse.json(
                { error: "Invalid YouTube URL" },
                { status: 400 }
            );
        }

        // Instagram validation
        if (
            instagramUrl &&
            !validUrl(instagramUrl, [
                "instagram.com",
                "www.instagram.com",
            ])
        ) {
            return NextResponse.json(
                { error: "Invalid Instagram URL" },
                { status: 400 }
            );
        }

        if (category === "youtube" && !videoUrl) {
            return NextResponse.json(
                { error: "YouTube video URL required" },
                { status: 400 }
            );
        }

        if (category === "instagram") {
            if (!instagramUrl) {
                return NextResponse.json(
                    { error: "Instagram URL required" },
                    { status: 400 }
                );
            }

            if (!thumbnailFile) {
                return NextResponse.json(
                    { error: "Instagram thumbnail required" },
                    { status: 400 }
                );
            }
        }

        if (
            !["youtube", "instagram"].includes(category) &&
            validFiles.length === 0
        ) {
            return NextResponse.json(
                { error: "At least one image is required" },
                { status: 400 }
            );
        }

        await mkdir(UPLOAD_DIR, {
            recursive: true,
        });

        // Save Instagram thumbnail
        let savedThumbnail: Awaited<
            ReturnType<typeof saveImage>
        > | null = null;

        if (category === "instagram" && thumbnailFile) {
            savedThumbnail = await saveImage(thumbnailFile);

            savedFiles.push(savedThumbnail.imageName);
        }

        // Save gallery / event / post images
        const uploadedImages: Awaited<
            ReturnType<typeof saveImage>
        >[] = [];

        for (const file of validFiles) {
            const saved = await saveImage(file);

            savedFiles.push(saved.imageName);

            uploadedImages.push(saved);
        }

        const cms = readCms();

        const firstImage = uploadedImages[0];

        const primaryImage =
            savedThumbnail || firstImage;

        const item: MediaItem = {
            id: randomUUID(),

            title,
            description,

            imageUrl: primaryImage?.imageUrl || "",
            imageName: primaryImage?.imageName || "",

            imageUrls: uploadedImages.map(
                (image) => image.imageUrl
            ),

            imageNames: uploadedImages.map(
                (image) => image.imageName
            ),

            thumbnailUrl:
                savedThumbnail?.imageUrl,

            thumbnailName:
                savedThumbnail?.imageName,

            instagramUrl: instagramUrl || undefined,
            videoUrl: videoUrl || undefined,

            category,

            published: true,

            order: cms.mediaItems.length + 1,

            createdAt: new Date().toISOString(),
        };

        cms.mediaItems.push(item);

        writeCms(cms);

        return NextResponse.json({
            item,
            message: "Media saved successfully",
        });

    } catch (error) {
        // Remove uploaded files if saving fails
        await Promise.all(
            savedFiles.map((fileName) =>
                unlink(
                    path.join(UPLOAD_DIR, fileName)
                ).catch(() => { })
            )
        );

        console.error("Media upload error:", error);

        const message =
            error instanceof Error
                ? error.message
                : "Unable to save media";

        const status =
            message.includes("under 5MB") ||
                message.includes("Only JPG") ||
                message.includes("Maximum")
                ? 400
                : 500;

        return NextResponse.json(
            { error: message },
            { status }
        );
    }
}

export async function PUT(req: Request) {
    if (!(await isAdminAuthenticated())) {
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 401 }
        );
    }

    try {
        const body = await req.json();

        const cms = readCms();

        const index = cms.mediaItems.findIndex(
            (item) => item.id === body.id
        );

        if (index < 0) {
            return NextResponse.json(
                { error: "Not found" },
                { status: 404 }
            );
        }

        cms.mediaItems[index] = {
            ...cms.mediaItems[index],

            published:
                typeof body.published === "boolean"
                    ? body.published
                    : cms.mediaItems[index].published,
        };

        writeCms(cms);

        return NextResponse.json({
            item: cms.mediaItems[index],
        });

    } catch (error) {
        console.error("Media update error:", error);

        return NextResponse.json(
            { error: "Unable to update media" },
            { status: 500 }
        );
    }
}

export async function DELETE(req: Request) {
    if (!(await isAdminAuthenticated())) {
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 401 }
        );
    }

    try {
        const { id } = await req.json();

        if (!id) {
            return NextResponse.json(
                { error: "Missing id" },
                { status: 400 }
            );
        }

        const cms = readCms();

        const item = cms.mediaItems.find(
            (media) => media.id === id
        );

        if (!item) {
            return NextResponse.json(
                { error: "Not found" },
                { status: 404 }
            );
        }

        cms.mediaItems = cms.mediaItems.filter(
            (media) => media.id !== id
        );

        writeCms(cms);

        // Delete all associated images
        const fileNames = new Set([
            item.imageName,
            ...(item.imageNames || []),
            item.thumbnailName || "",
        ]);

        for (const fileName of fileNames) {
            if (
                fileName &&
                path.basename(fileName) === fileName
            ) {
                const imagePath = path.join(
                    UPLOAD_DIR,
                    fileName
                );

                if (existsSync(imagePath)) {
                    await unlink(imagePath).catch(
                        (error) => {
                            console.error(
                                "Media image delete error:",
                                error
                            );
                        }
                    );
                }
            }
        }

        return NextResponse.json({
            ok: true,
        });

    } catch (error) {
        console.error("Media delete error:", error);

        return NextResponse.json(
            { error: "Unable to delete media" },
            { status: 500 }
        );
    }
}
