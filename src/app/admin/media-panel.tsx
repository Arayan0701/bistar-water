
"use client";

import { useEffect, useState } from "react";

type MediaItem = {
    id: string;
    title: string;
    description?: string;
    imageUrl: string;
    imageUrls?: string[];
    imageNames?: string[];
    thumbnailUrl?: string;
    thumbnailName?: string;
    instagramUrl?: string;
    videoUrl?: string;
    category: string;
    published: boolean;
    order: number;
};

export default function MediaPanel() {
    const [items, setItems] = useState<MediaItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [instagramUrl, setInstagramUrl] = useState("");
    const [videoUrl, setVideoUrl] = useState("");
    const [category, setCategory] = useState("event");
    const [images, setImages] = useState<File[]>([]);
    const [thumbnail, setThumbnail] = useState<File | null>(null);

    async function loadMedia() {
        try {
            const response = await fetch("/api/admin/media");
            const data = await response.json();

            if (response.ok) {
                setItems(data.items || []);
            } else {
                setMessage(data.error || "Unable to load media.");
            }
        } catch {
            setMessage("Unable to connect to media API.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadMedia();
    }, []);

    function resetForm() {
        setTitle("");
        setDescription("");
        setInstagramUrl("");
        setVideoUrl("");
        setCategory("event");
        setImages([]);
        setThumbnail(null);

        const imageInput = document.getElementById(
            "media-images"
        ) as HTMLInputElement | null;

        const thumbnailInput = document.getElementById(
            "media-thumbnail"
        ) as HTMLInputElement | null;

        if (imageInput) imageInput.value = "";
        if (thumbnailInput) thumbnailInput.value = "";
    }

    async function addMedia(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!title.trim()) {
            setMessage("Please enter a title.");
            return;
        }

        if (category === "youtube" && !videoUrl.trim()) {
            setMessage("Please enter a YouTube video URL.");
            return;
        }

        if (category === "instagram") {
            if (!instagramUrl.trim()) {
                setMessage("Please enter an Instagram Reel URL.");
                return;
            }

            if (!thumbnail) {
                setMessage("Please select a Reel thumbnail image.");
                return;
            }
        }

        if (
            !["youtube", "instagram"].includes(category) &&
            images.length === 0
        ) {
            setMessage("Please select at least one image.");
            return;
        }

        if (images.length > 10) {
            setMessage("Maximum 10 images can be uploaded at once.");
            return;
        }

        if (thumbnail && thumbnail.size > 5 * 1024 * 1024) {
            setMessage("Thumbnail must be smaller than 5 MB.");
            return;
        }

        setSaving(true);
        setMessage("");

        try {
            const formData = new FormData();

            images.forEach((image) => {
                formData.append("images", image);
            });

            formData.append("title", title.trim());
            formData.append("description", description);
            formData.append("instagramUrl", instagramUrl.trim());
            formData.append("videoUrl", videoUrl.trim());
            formData.append("category", category);

            if (thumbnail) {
                formData.append("thumbnail", thumbnail);
            }

            const response = await fetch("/api/admin/media", {
                method: "POST",
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Upload failed.");
            }

            resetForm();
            setMessage("Media uploaded successfully.");

            await loadMedia();
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Upload failed."
            );
        } finally {
            setSaving(false);
        }
    }

    async function updateMedia(
        id: string,
        changes: Partial<MediaItem>
    ) {
        try {
            const response = await fetch("/api/admin/media", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, ...changes }),
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.error || "Update failed.");
                return;
            }

            setMessage("Media updated successfully.");
            await loadMedia();
        } catch {
            setMessage("Unable to update media.");
        }
    }

    async function deleteMedia(id: string) {
        if (!window.confirm("Are you sure you want to delete this media?")) {
            return;
        }

        try {
            const response = await fetch("/api/admin/media", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.error || "Delete failed.");
                return;
            }

            setMessage("Media deleted successfully.");
            await loadMedia();
        } catch {
            setMessage("Unable to delete media.");
        }
    }

    function getImages(item: MediaItem) {
        if (item.category === "instagram" && item.thumbnailUrl) {
            return [item.thumbnailUrl];
        }

        if (item.imageUrls?.length) {
            return item.imageUrls;
        }

        return item.imageUrl ? [item.imageUrl] : [];
    }

    const isLinkOnly = ["youtube", "instagram"].includes(category);

    return (
        <section className="mt-8 space-y-8">

            {/* HEADER */}

            <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[#D80880]">
                    Bistar Brand Studio
                </p>

                <h2 className="mt-2 font-serif text-3xl">
                    Media Management
                </h2>

                <p className="mt-2 text-sm text-muted">
                    Manage videos, reels, social posts and event photo albums.
                </p>
            </div>

            {/* ADD MEDIA FORM */}

            <form
                onSubmit={addMedia}
                className="grid gap-5 rounded-[1.4rem] border border-ink/10 bg-paper p-6"
            >
                <div>
                    <h3 className="font-serif text-xl">
                        Add New Media
                    </h3>

                    <p className="mt-1 text-xs text-muted">
                        Create an event album, upload a post or add a video.
                    </p>
                </div>

                {/* CATEGORY */}

                <label className="grid gap-2 text-sm">
                    Media Type

                    <select
                        value={category}
                        onChange={(event) => {
                            setCategory(event.target.value);
                            setImages([]);
                            setThumbnail(null);
                            setMessage("");
                        }}
                        className="rounded-xl border border-ink/15 bg-white px-4 py-3"
                    >
                        <option value="event">Event Album</option>
                        <option value="post">Social Media Post</option>
                        <option value="instagram">Instagram Reel</option>
                        <option value="youtube">YouTube Video</option>
                        <option value="brand">Brand Moments</option>
                        <option value="gallery">Photo Gallery</option>
                    </select>
                </label>

                {/* TITLE */}

                <label className="grid gap-2 text-sm">
                    Title

                    <input
                        required
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        placeholder={
                            category === "event"
                                ? "Example: Khadhya Khorak Event"
                                : "Enter media title"
                        }
                        className="rounded-xl border border-ink/15 bg-white px-4 py-3"
                    />
                </label>

                {/* DESCRIPTION */}

                <label className="grid gap-2 text-sm">
                    Description

                    <textarea
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder="Write a short description"
                        rows={3}
                        className="rounded-xl border border-ink/15 bg-white px-4 py-3"
                    />
                </label>

                {/* YOUTUBE */}

                {category === "youtube" && (
                    <label className="grid gap-2 text-sm">
                        YouTube Video URL

                        <input
                            type="url"
                            required
                            value={videoUrl}
                            onChange={(event) => setVideoUrl(event.target.value)}
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="rounded-xl border border-ink/15 bg-white px-4 py-3"
                        />
                    </label>
                )}

                {/* INSTAGRAM */}

                {category === "instagram" && (
                    <>
                        <label className="grid gap-2 text-sm">
                            Instagram Reel URL

                            <input
                                type="url"
                                required
                                value={instagramUrl}
                                onChange={(event) =>
                                    setInstagramUrl(event.target.value)
                                }
                                placeholder="https://www.instagram.com/reel/..."
                                className="rounded-xl border border-ink/15 bg-white px-4 py-3"
                            />
                        </label>

                        {/* REEL THUMBNAIL */}

                        <div className="grid gap-3">
                            <label className="grid gap-2 text-sm">
                                Instagram Reel Thumbnail
                                <span className="text-xs text-muted">
                                    Upload the cover image that visitors will see on your website.
                                </span>

                                <input
                                    id="media-thumbnail"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    required
                                    onChange={(event) =>
                                        setThumbnail(
                                            event.target.files?.[0] || null
                                        )
                                    }
                                    className="rounded-xl border border-ink/15 bg-white p-3"
                                />

                                <span className="text-xs text-muted">
                                    JPG, PNG or WEBP · Maximum 5MB.
                                </span>
                            </label>

                            {thumbnail && (
                                <div className="flex items-start gap-4">
                                    <img
                                        src={URL.createObjectURL(thumbnail)}
                                        alt="Reel thumbnail preview"
                                        className="aspect-[9/16] w-32 rounded-xl border border-ink/10 object-cover"
                                    />

                                    <div className="min-w-0">
                                        <p className="break-all text-sm font-medium">
                                            {thumbnail.name}
                                        </p>

                                        <p className="mt-1 text-xs text-muted">
                                            {(thumbnail.size / 1024).toFixed(0)} KB
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setThumbnail(null);
                                                const input = document.getElementById(
                                                    "media-thumbnail"
                                                ) as HTMLInputElement | null;
                                                if (input) input.value = "";
                                            }}
                                            className="mt-3 text-xs text-red-600 underline"
                                        >
                                            Remove thumbnail
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                )}

                {/* OPTIONAL INSTAGRAM LINK */}

                {!["instagram", "youtube"].includes(category) && (
                    <label className="grid gap-2 text-sm">
                        Instagram Post / Reel URL (Optional)

                        <input
                            type="url"
                            value={instagramUrl}
                            onChange={(event) =>
                                setInstagramUrl(event.target.value)
                            }
                            placeholder="https://www.instagram.com/p/..."
                            className="rounded-xl border border-ink/15 bg-white px-4 py-3"
                        />
                    </label>
                )}

                {/* MULTIPLE IMAGE UPLOAD */}

                {!isLinkOnly && (
                    <label className="grid gap-2 text-sm">
                        {category === "event"
                            ? "Upload Event Photos (Maximum 10)"
                            : "Upload Image"}

                        <input
                            id="media-images"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            multiple
                            required
                            onChange={(event) => {
                                setImages(
                                    Array.from(event.target.files || [])
                                );
                            }}
                            className="rounded-xl border border-ink/15 bg-white p-3"
                        />

                        <span className="text-xs text-muted">
                            JPG, PNG or WEBP · Maximum 5MB per image.
                        </span>

                        {images.length > 0 && (
                            <span className="text-xs text-[#D80880]">
                                {images.length} image(s) selected
                            </span>
                        )}
                    </label>
                )}

                {/* IMAGE PREVIEW */}

                {images.length > 0 && (
                    <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                        {images.map((image, index) => (
                            <div
                                key={`${image.name}-${index}`}
                                className="overflow-hidden rounded-xl border border-ink/10"
                            >
                                <img
                                    src={URL.createObjectURL(image)}
                                    alt={`Selected ${index + 1}`}
                                    className="aspect-square w-full object-cover"
                                />
                            </div>
                        ))}
                    </div>
                )}

                {/* SUBMIT */}

                <button
                    type="submit"
                    disabled={saving}
                    className="magnetic w-fit rounded-full bg-[#D80880] px-7 py-3 text-white transition hover:opacity-90 disabled:opacity-50"
                >
                    {saving ? "Saving..." : "Add Media"}
                </button>
            </form>

            {/* MESSAGE */}

            {message && (
                <p className="text-sm text-[#D80880]">
                    {message}
                </p>
            )}

            {/* MEDIA LIBRARY */}

            <div>
                <h3 className="font-serif text-2xl">
                    Published & Saved Media
                </h3>

                {loading ? (
                    <p className="mt-4 text-sm text-muted">
                        Loading media...
                    </p>
                ) : items.length === 0 ? (
                    <p className="mt-4 text-sm text-muted">
                        No media added yet.
                    </p>
                ) : (
                    <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {items.map((item) => {
                            const itemImages = getImages(item);

                            return (
                                <article
                                    key={item.id}
                                    className="overflow-hidden rounded-[1.2rem] border border-ink/10 bg-paper"
                                >
                                    {/* PREVIEW */}

                                    {itemImages.length > 0 ? (
                                        <div className="relative">
                                            <div className="grid grid-cols-2 gap-1">
                                                {itemImages.slice(0, 4).map(
                                                    (src, index) => (
                                                        <img
                                                            key={`${src}-${index}`}
                                                            src={src}
                                                            alt={`${item.title} ${index + 1}`}
                                                            className={`w-full object-cover ${itemImages.length === 1
                                                                    ? item.category === "instagram"
                                                                        ? "col-span-2 aspect-[9/16] max-h-72"
                                                                        : "col-span-2 aspect-[4/3]"
                                                                    : "aspect-square"
                                                                }`}
                                                        />
                                                    )
                                                )}
                                            </div>

                                            {item.category === "instagram" && (
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/50 text-2xl text-white">
                                                        ▶
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="flex aspect-video items-center justify-center bg-ink/5 text-sm text-muted">
                                            {item.category === "youtube"
                                                ? "YouTube Video"
                                                : "No Preview Available"}
                                        </div>
                                    )}

                                    {/* DETAILS */}

                                    <div className="space-y-3 p-4">
                                        <div className="flex items-start justify-between gap-2">
                                            <h4 className="font-medium">
                                                {item.title}
                                            </h4>

                                            <span className="shrink-0 rounded-full bg-ink/5 px-3 py-1 text-[10px] uppercase">
                                                {item.category}
                                            </span>
                                        </div>

                                        {item.description && (
                                            <p className="text-xs text-muted">
                                                {item.description}
                                            </p>
                                        )}

                                        {item.category === "event" &&
                                            itemImages.length > 0 && (
                                                <p className="text-xs text-muted">
                                                    {itemImages.length} event photo(s)
                                                </p>
                                            )}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                updateMedia(item.id, {
                                                    published: !item.published,
                                                })
                                            }
                                            className="rounded-full border border-ink/15 px-4 py-2 text-xs"
                                        >
                                            {item.published
                                                ? "Published"
                                                : "Draft"}
                                        </button>

                                        {item.instagramUrl && (
                                            <a
                                                href={item.instagramUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="block text-sm text-[#D80880] underline"
                                            >
                                                View Instagram Reel
                                            </a>
                                        )}

                                        {item.videoUrl && (
                                            <a
                                                href={item.videoUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="block text-sm text-[#D80880] underline"
                                            >
                                                Watch YouTube Video
                                            </a>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => deleteMedia(item.id)}
                                            className="block text-sm text-red-600"
                                        >
                                            Delete Media
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}
