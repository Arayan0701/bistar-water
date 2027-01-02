
import type { Metadata } from "next";
import { readCms } from "@/lib/cms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Media & Events | Bistar Water",
  description:
    "Explore Bistar Water events, social media posts, Instagram reels and brand videos.",
};

type MediaItem = {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  imageName?: string;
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

function getImages(item: MediaItem) {
  // Instagram: Always prefer the uploaded thumbnail
  if (item.category === "instagram") {
    if (item.thumbnailUrl) return [item.thumbnailUrl];

    if (item.imageUrl) return [item.imageUrl];

    if (item.imageUrls?.length) return [item.imageUrls[0]];
  }

  if (item.imageUrls?.length) return item.imageUrls;

  return item.imageUrl ? [item.imageUrl] : [];
}

function getYouTubeEmbed(url: string) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    let videoId = "";

    if (host === "youtu.be") {
      videoId = parsed.pathname.slice(1);
    } else if (
      host === "youtube.com" ||
      host === "m.youtube.com"
    ) {
      videoId =
        parsed.searchParams.get("v") ||
        parsed.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1] ||
        "";
    }

    return videoId
      ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`
      : null;
  } catch {
    return null;
  }
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-7 md:mb-9">
      <div className="flex items-center gap-3">
        <span className="h-px w-7 bg-[#D80880]" />
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#D80880]">
          {eyebrow}
        </p>
      </div>

      <h2 className="mt-3 font-serif text-3xl leading-tight tracking-tight md:text-5xl">
        {title}
      </h2>

      <p className="mt-3 max-w-2xl text-sm leading-6 text-ink-soft md:text-base">
        {description}
      </p>
    </div>
  );
}

/* ANIMATED RING BACKGROUND */

function RingDecoration({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-0 ${className}`}
    >
      <div className="bistar-ring ring-one" />
      <div className="bistar-ring ring-two" />
      <div className="bistar-ring ring-three" />
      <div className="bistar-ring-center" />
    </div>
  );
}

/* EVENT GALLERY */

function EventGallery({ item }: { item: MediaItem }) {
  const images = getImages(item);

  if (!images.length) return null;

  return (
    <div className="mt-5 grid grid-cols-2 gap-2.5 md:grid-cols-12 md:gap-3">
      {images.map((src, index) => (
        <a
          key={`${src}-${index}`}
          href={src}
          target="_blank"
          rel="noreferrer"
          className={`group relative block overflow-hidden rounded-xl bg-paper-2 ${index === 0
              ? "col-span-2 md:col-span-7 md:row-span-2"
              : "col-span-1 md:col-span-5"
            }`}
        >
          <img
            src={src}
            alt={`${item.title} - Photo ${index + 1}`}
            loading="lazy"
            className={`w-full object-cover transition-transform duration-700 group-hover:scale-105 ${index === 0
                ? "aspect-[16/10] md:aspect-[1.15/1]"
                : "aspect-[4/3]"
              }`}
          />

          <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/10" />

          <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-sm transition-all duration-300 group-hover:opacity-100">
            ↗
          </span>
        </a>
      ))}
    </div>
  );
}

/* SOCIAL POST GALLERY */

function PostGallery({ item }: { item: MediaItem }) {
  const images = getImages(item);

  if (!images.length) return null;

  return (
    <div
      className={`grid gap-1.5 ${images.length > 1 ? "grid-cols-2" : "grid-cols-1"
        }`}
    >
      {images.slice(0, 4).map((src, index) => (
        <a
          key={`${src}-${index}`}
          href={src}
          target="_blank"
          rel="noreferrer"
          className="group relative block overflow-hidden rounded-lg bg-paper-2"
        >
          <img
            src={src}
            alt={`${item.title} - Image ${index + 1}`}
            loading="lazy"
            className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />

          {index === 3 && images.length > 4 && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-xl font-semibold text-white">
              +{images.length - 4}
            </span>
          )}
        </a>
      ))}
    </div>
  );
}

export default function MediaPage() {
  const cms = readCms();

  const items = [...(cms.mediaItems || [])]
    .filter((item) => item.published)
    .sort((a, b) => a.order - b.order) as MediaItem[];

  const videos = items.filter(
    (item) => item.category === "youtube"
  );

  const reels = items.filter(
    (item) => item.category === "instagram"
  );

  const posts = items.filter(
    (item) => item.category === "post"
  );

  const events = items.filter(
    (item) => item.category === "event"
  );

  const brand = items.filter(
    (item) =>
      item.category === "brand" ||
      item.category === "gallery"
  );

  return (
    <main className="overflow-hidden pt-28">
      <style>{`
        .bistar-ring {
          position: absolute;
          inset: 50%;
          border: 1px solid rgba(216, 8, 128, 0.13);
          border-radius: 50%;
          transform: translate(-50%, -50%);
        }

        .ring-one {
          width: 190px;
          height: 190px;
          animation: bistarRing 18s linear infinite;
        }

        .ring-two {
          width: 285px;
          height: 285px;
          border-color: rgba(216, 8, 128, 0.10);
          animation: bistarRingReverse 25s linear infinite;
        }

        .ring-three {
          width: 390px;
          height: 390px;
          border-color: rgba(216, 8, 128, 0.07);
          animation: bistarRing 35s linear infinite;
        }

        .bistar-ring-center {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: rgba(216, 8, 128, 0.22);
          transform: translate(-50%, -50%);
          animation: bistarPulse 3.5s ease-in-out infinite;
        }

        @keyframes bistarRing {
          from {
            transform: translate(-50%, -50%) rotate(0deg);
          }
          to {
            transform: translate(-50%, -50%) rotate(360deg);
          }
        }

        @keyframes bistarRingReverse {
          from {
            transform: translate(-50%, -50%) rotate(360deg);
          }
          to {
            transform: translate(-50%, -50%) rotate(0deg);
          }
        }

        @keyframes bistarPulse {
          0%, 100% {
            opacity: 0.35;
            scale: 1;
          }
          50% {
            opacity: 0.9;
            scale: 1.5;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .bistar-ring,
          .bistar-ring-center {
            animation: none !important;
          }
        }
      `}</style>

      {/* INTRO */}

      <section className="relative isolate overflow-hidden">
        <RingDecoration className="-right-32 top-12 h-[390px] w-[390px] md:right-0 md:top-0" />

        <div className="container-page relative z-10 pb-12 pt-6 md:pb-16 md:pt-8">
          <div className="grid items-end gap-6 md:grid-cols-12">
            <div className="md:col-span-9">
              <div className="flex items-center gap-3">
                <span className="h-px w-7 bg-[#D80880]" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#D80880]">
                  Bistar Brand Studio
                </p>
              </div>

              <h1 className="mt-5 max-w-5xl font-serif text-4xl leading-[1.12] tracking-tight md:text-6xl lg:text-7xl">
                Moments, stories
                <br />
                <span className="text-[#D80880]">
                  & experiences.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-ink-soft md:text-base">
                Discover the events, celebrations, creative stories
                and memorable moments that bring the world of
                Bistar Water to life.
              </p>
            </div>

            <div className="hidden justify-end pb-2 md:col-span-3 md:flex">
              <p className="max-w-[150px] text-right text-[10px] uppercase leading-6 tracking-[0.2em] text-muted">
                Creating memories.
                <br />
                Celebrating connections.
                <br />
                Sharing experiences.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* YOUTUBE VIDEOS */}

      {videos.length > 0 && (
        <section className="container-page pb-14 md:pb-16">
          <SectionHeading
            eyebrow="Watch Bistar"
            title="Videos & Brand Films"
            description="A closer look at our brand, our products and the stories behind every moment."
          />

          <div className="grid gap-7 md:grid-cols-2 md:gap-6">
            {videos.map((item) => {
              const embedUrl = item.videoUrl
                ? getYouTubeEmbed(item.videoUrl)
                : null;

              return (
                <article key={item.id} className="group min-w-0">
                  {embedUrl ? (
                    <div className="aspect-video overflow-hidden rounded-xl bg-ink">
                      <iframe
                        src={embedUrl}
                        title={item.title}
                        className="h-full w-full"
                        loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <a
                      href={item.videoUrl || "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="flex aspect-video items-center justify-center rounded-xl bg-ink text-white"
                    >
                      Watch Video ↗
                    </a>
                  )}

                  <div className="mt-3 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-xl md:text-2xl">
                        {item.title}
                      </h3>

                      {item.description && (
                        <p className="mt-1.5 max-w-lg text-sm leading-6 text-ink-soft">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <span className="shrink-0 text-[10px] tracking-widest text-[#D80880]">
                      FILM
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* INSTAGRAM REELS */}

      {reels.length > 0 && (
        <section className="relative isolate overflow-hidden bg-[#FFF5FA] py-12 md:py-16">
          <RingDecoration className="-left-36 top-1/2 h-[390px] w-[390px]" />

          <div className="container-page relative z-10">
            <SectionHeading
              eyebrow="Follow Our Journey"
              title="Instagram Reels"
              description="Real moments, celebrations and stories from the Bistar community. Follow along with us."
            />

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
              {reels.map((item) => {
                const image = getImages(item)[0];

                return (
                  <article key={item.id} className="group min-w-0">
                    <a
                      href={item.instagramUrl || "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="relative block overflow-hidden rounded-xl bg-ink"
                    >
                      {image ? (
                        <img
                          src={image}
                          alt={item.title}
                          loading="lazy"
                          className="aspect-[9/14] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex aspect-[9/14] w-full items-center justify-center bg-[#FFF5FA] text-sm text-[#D80880]">
                          Thumbnail not available
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/10" />

                      <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-sm text-[#D80880]">
                        ↗
                      </span>

                      <span className="absolute bottom-3 left-3 flex items-center gap-2 text-[10px] font-medium uppercase tracking-widest text-white md:bottom-4 md:left-4">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/70">
                          ▶
                        </span>
                        Watch Reel
                      </span>
                    </a>

                    <h3 className="mt-3 font-serif text-base leading-snug md:text-xl">
                      {item.title}
                    </h3>

                    {item.description && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-ink-soft md:text-sm">
                        {item.description}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* SOCIAL MEDIA POSTS */}

      {posts.length > 0 && (
        <section className="relative isolate overflow-hidden py-12 md:py-16">
          <RingDecoration className="-right-48 top-1/2 h-[390px] w-[390px]" />

          <div className="container-page relative z-10">
            <SectionHeading
              eyebrow="From Our Socials"
              title="Social Media Posts"
              description="A collection of Bistar Water campaigns, announcements and creative expressions."
            />

            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
              {posts.map((item) => (
                <article key={item.id} className="group min-w-0">
                  <PostGallery item={item} />

                  <div className="pt-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-base leading-snug md:text-xl">
                        {item.title}
                      </h3>

                      <span className="shrink-0 text-xs text-[#D80880]">
                        ↗
                      </span>
                    </div>

                    {item.description && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-ink-soft md:text-sm">
                        {item.description}
                      </p>
                    )}

                    {item.instagramUrl && (
                      <a
                        href={item.instagramUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-block border-b border-[#D80880] pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D80880]"
                      >
                        View on Instagram
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* EVENTS & ACTIVITIES */}

      {events.length > 0 && (
        <section className="relative isolate overflow-hidden bg-[#FFF5FA] py-12 md:py-16">
          <RingDecoration className="-right-40 top-24 h-[390px] w-[390px]" />

          <div className="container-page relative z-10">
            <SectionHeading
              eyebrow="Our Experiences"
              title="Events & Activities"
              description="Every event has its own story. Explore the people, places and memorable experiences captured along our journey."
            />

            <div className="space-y-12 md:space-y-16">
              {events.map((item, index) => {
                const imageCount = getImages(item).length;

                return (
                  <article key={item.id}>
                    <div className="grid items-end gap-3 border-b border-[#D80880]/15 pb-4 md:grid-cols-12">
                      <div className="md:col-span-9">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D80880]">
                          Bistar Events / {String(index + 1).padStart(2, "0")}
                        </p>

                        <h3 className="mt-2.5 font-serif text-2xl leading-tight md:text-4xl">
                          {item.title}
                        </h3>

                        {item.description && (
                          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between md:col-span-3 md:block md:text-right">
                        <p className="text-[10px] uppercase tracking-widest text-muted">
                          Event Gallery
                        </p>

                        <p className="font-serif text-xl md:mt-1 md:text-2xl">
                          {String(imageCount).padStart(2, "0")}
                          <span className="ml-2 text-xs text-muted">
                            Photos
                          </span>
                        </p>
                      </div>
                    </div>

                    <EventGallery item={item} />
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* BRAND MOMENTS */}

      {brand.length > 0 && (
        <section className="container-page py-12 md:py-16">
          <SectionHeading
            eyebrow="Behind The Brand"
            title="Brand Moments"
            description="The little details, meaningful connections and moments that make Bistar what it is."
          />

          <div className="grid gap-7 md:grid-cols-3 md:gap-5">
            {brand.map((item) => (
              <article key={item.id} className="min-w-0">
                <EventGallery item={item} />

                <h3 className="mt-3 font-serif text-xl md:text-2xl">
                  {item.title}
                </h3>

                {item.description && (
                  <p className="mt-2 text-sm leading-6 text-ink-soft">
                    {item.description}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* EMPTY STATE */}

      {items.length === 0 && (
        <section className="container-page pb-16">
          <div className="rounded-2xl border border-[#D80880]/15 bg-[#FFF5FA] px-6 py-14 text-center">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#D80880]">
              Bistar Brand Studio
            </p>

            <h2 className="mt-4 font-serif text-3xl md:text-4xl">
              Stories coming soon.
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-ink-soft">
              Our latest events, videos and brand moments will appear here.
            </p>
          </div>
        </section>
      )}
    </main>
  );
}
