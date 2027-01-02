
import { NextResponse } from "next/server";
import { mkdir, writeFile, unlink } from "fs/promises";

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

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGES = 10;

const ALLOWED_TYPES: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
};

function isUpload(value: FormDataEntryValue): value is File {
    return typeof value !== "string" && "arrayBuffer" in value;
}

async function saveImage(file: File, uploadDir: string) {
    if (!ALLOWED_TYPES[file.type]) {
        throw new Error("Only JPG, PNG and WEBP images are allowed.");
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
        throw new Error("Each image must be smaller than 5 MB.");
    }

    const extension = ALLOWED_TYPES[file.type];
    const name = `${randomUUID()}${extension}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    await writeFile(path.join(uploadDir, name), bytes, { flag: "wx" });

    return {
        name,
        url: `/images/media/${name}`,
    };
}

export async function GET() {
    const admin = await isAdminAuthenticated();
    const cms = readCms();

    const items = admin
        ? cms.mediaItems
        : cms.mediaItems.filter((item) => item.published);

    return NextResponse.json({
        items: [...items].sort((a, b) => a.order - b.order),
    });
}

export async function POST(req: Request) {
    if (!(await isAdminAuthenticated())) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const savedFiles: string[] = [];

    try {
        const form = await req.formData();

        const title = String(form.get("title") || "").trim();
        const description = String(form.get("description") || "").trim();
        const instagramUrl = String(form.get("instagramUrl") || "").trim();
        const videoUrl = String(form.get("videoUrl") || "").trim();
        const category = String(form.get("category") || "gallery").trim();

        const images = form.getAll("images").filter(isUpload);
        const thumbnailValue = form.get("thumbnail");

        const thumbnail =
            thumbnailValue && isUpload(thumbnailValue)
                ? thumbnailValue
                : null;

        if (!title) {
            return NextResponse.json({ error: "Title required" }, { status: 400 });
        }

        if (images.length > MAX_IMAGES) {
            return NextResponse.json(
                { error: "Maximum 10 images can be uploaded." },
                { status: 400 }
            );
        }

        if (category === "instagram" && !instagramUrl) {
            return NextResponse.json(
                { error: "Instagram Reel URL required." },
                { status: 400 }
            );
        }

        if (category === "instagram" && !thumbnail) {
            return NextResponse.json(
                { error: "Please upload an Instagram Reel thumbnail." },
                { status: 400 }
            );
        }

        if (category === "youtube" && !videoUrl) {
            return NextResponse.json(
                { error: "YouTube video URL required." },
                { status: 400 }
            );
        }

        if (!["instagram", "youtube"].includes(category) && images.length === 0) {
            return NextResponse.json(
                { error: "Please upload at least one image." },
                { status: 400 }
            );
        }

        if (instagramUrl) {
            try {
                const url = new URL(instagramUrl);
                if (
                    url.protocol !== "https:" ||
                    !["instagram.com", "www.instagram.com"].includes(url.hostname)
                ) {
                    throw new Error("Invalid Instagram URL");
                }
            } catch {
                return NextResponse.json(
                    { error: "Enter a valid Instagram URL." },
                    { status: 400 }
                );
            }
        }

        if (videoUrl) {
            try {
                const url = new URL(videoUrl);
                if (
                    url.protocol !== "https:" ||
                    !["youtube.com", "www.youtube.com", "youtu.be"].includes(url.hostname)
                ) {
                    throw new Error("Invalid YouTube URL");
                }
            } catch {
                return NextResponse.json(
                    { error: "Enter a valid YouTube URL." },
                    { status: 400 }
                );
            }
        }

        const uploadDir = path.join(process.cwd(), "public", "images", "media");
        await mkdir(uploadDir, { recursive: true });

        const uploadedImages: { name: string; url: string }[] = [];

        for (const image of images) {
            const saved = await saveImage(image, uploadDir);
            uploadedImages.push(saved);
            savedFiles.push(saved.name);
        }

        let savedThumbnail: { name: string; url: string } | undefined;

        if (thumbnail) {
            savedThumbnail = await saveImage(thumbnail, uploadDir);
            savedFiles.push(savedThumbnail.name);
        }

        const primaryImage = savedThumbnail || uploadedImages[0];

        const cms = readCms();

        const item: MediaItem = {
            id: randomUUID(),
            title,
            description,
            imageUrl: primaryImage?.url || "",
            imageName: primaryImage?.name || "",
            imageUrls: uploadedImages.map((image) => image.url),
            imageNames: uploadedImages.map((image) => image.name),
            thumbnailUrl: savedThumbnail?.url,
            thumbnailName: savedThumbnail?.name,
            instagramUrl: instagramUrl || undefined,
            videoUrl: videoUrl || undefined,
            category,
            published: true,
            order: cms.mediaItems.length + 1,
            createdAt: new Date().toISOString(),
        };

        cms.mediaItems.push(item);
        writeCms(cms);

        return NextResponse.json({ item });
    } catch (error) {
        await Promise.all(
            savedFiles.map(async (name) => {
                const filePath = path.join(
                    process.cwd(),
                    "public",
                    "images",
                    "media",
                    name
                );
                if (existsSync(filePath)) await unlink(filePath).catch(() => { });
            })
        );

        const message =
            error instanceof Error ? error.message : "Unable to upload media.";

        const status =
            message.includes("Only JPG") || message.includes("smaller than 5 MB")
                ? 400
                : 500;

        return NextResponse.json({ error: message }, { status });
    }
}

export async function PUT(req: Request) {
    if (!(await isAdminAuthenticated())) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const cms = readCms();
        const index = cms.mediaItems.findIndex((item) => item.id === body.id);

        if (index < 0) {
            return NextResponse.json({ error: "Media not found" }, { status: 404 });
        }

        const current = cms.mediaItems[index];

        cms.mediaItems[index] = {
            ...current,
            published:
                typeof body.published === "boolean" ? body.published : current.published,
            order: typeof body.order === "number" ? body.order : current.order,
        };

        writeCms(cms);

        return NextResponse.json({ item: cms.mediaItems[index] });
    } catch {
        return NextResponse.json(
            { error: "Unable to update media." },
            { status: 500 }
        );
    }
}

export async function DELETE(req: Request) {
    if (!(await isAdminAuthenticated())) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const cms = readCms();
        const item = cms.mediaItems.find((entry) => entry.id === body.id);

        if (!item) {
            return NextResponse.json({ error: "Media not found" }, { status: 404 });
        }

        const fileNames = new Set([
            item.imageName,
            ...(item.imageNames || []),
            item.thumbnailName || "",
        ].filter(Boolean));

        for (const name of fileNames) {
            const imagePath = path.join(
                process.cwd(),
                "public",
                "images",
                "media",
                path.basename(name)
            );

            if (existsSync(imagePath)) {
                await unlink(imagePath);
            }
        }

        cms.mediaItems = cms.mediaItems.filter((entry) => entry.id !== body.id);
        writeCms(cms);

        return NextResponse.json({ ok: true });
    } catch {
        return NextResponse.json(
            { error: "Unable to delete media." },
            { status: 500 }
        );
    }
}
