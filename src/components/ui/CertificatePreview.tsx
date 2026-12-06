
"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import { createPortal } from "react-dom";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

type PDFDocument = Awaited<
    ReturnType<typeof pdfjsLib.getDocument>["promise"]
>;

type CertificatePreviewProps = {
    pdfUrl: string | null;
    title?: string;
    onClose: () => void;
};

export default function CertificatePreview({
    pdfUrl,
    title = "Document Preview",
    onClose,
}: CertificatePreviewProps) {
    const [pdf, setPdf] = useState<PDFDocument | null>(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [mounted, setMounted] = useState(false);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Browser mount
    useEffect(() => {
        setMounted(true);
    }, []);

    // Load PDF
    useEffect(() => {
        if (!pdfUrl) {
            setError("PDF document not found.");
            setLoading(false);
            return;
        }

        let cancelled = false;

        const loadingTask = pdfjsLib.getDocument({
            url: pdfUrl,
        });

        setLoading(true);
        setError("");
        setPdf(null);
        setPage(1);
        setTotalPages(0);

        const loadPdf = async () => {
            try {
                const loadedPdf = await loadingTask.promise;

                if (cancelled) return;

                setPdf(loadedPdf);
                setTotalPages(loadedPdf.numPages);
            } catch (err) {
                if (!cancelled) {
                    console.error("PDF loading error:", err);
                    setError("Unable to load this document. Please try again.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadPdf();

        return () => {
            cancelled = true;
            void loadingTask.destroy();
        };
    }, [pdfUrl]);

    // Render PDF page
    useEffect(() => {
        if (!pdf || !canvasRef.current || !containerRef.current) {
            return;
        }

        let cancelled = false;

        let renderTask: ReturnType<
            Awaited<ReturnType<typeof pdf.getPage>>["render"]
        > | null = null;

        const renderPage = async () => {
            try {
                const pdfPage = await pdf.getPage(page);

                if (
                    cancelled ||
                    !canvasRef.current ||
                    !containerRef.current
                ) {
                    return;
                }

                const canvas = canvasRef.current;
                const context = canvas.getContext("2d");

                if (!context) return;

                const baseViewport = pdfPage.getViewport({
                    scale: 1,
                });

                const availableWidth = Math.max(
                    280,
                    containerRef.current.clientWidth - 48
                );

                const scale = Math.min(
                    availableWidth / baseViewport.width,
                    1.5
                );

                const viewport = pdfPage.getViewport({
                    scale,
                });

                const pixelRatio = Math.min(
                    window.devicePixelRatio || 1,
                    2
                );

                canvas.width = Math.floor(
                    viewport.width * pixelRatio
                );

                canvas.height = Math.floor(
                    viewport.height * pixelRatio
                );

                canvas.style.width = `${viewport.width}px`;
                canvas.style.height = `${viewport.height}px`;

                context.setTransform(
                    pixelRatio,
                    0,
                    0,
                    pixelRatio,
                    0,
                    0
                );

                renderTask = pdfPage.render({
                    canvas,
                    canvasContext: context,
                    viewport,
                });

                await renderTask.promise;
            } catch (err) {
                if (!cancelled) {
                    console.error("PDF rendering error:", err);
                }
            }
        };

        renderPage();

        return () => {
            cancelled = true;
            renderTask?.cancel();
        };
    }, [pdf, page]);

    // Keyboard and background scroll
    useEffect(() => {
        if (!mounted) return;

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose();
            }

            if (event.key === "ArrowLeft") {
                setPage((current) => Math.max(1, current - 1));
            }

            if (event.key === "ArrowRight") {
                setPage((current) =>
                    Math.min(totalPages, current + 1)
                );
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [mounted, onClose, totalPages]);

    const handlePrevious = () => {
        setPage((current) => Math.max(1, current - 1));
    };

    const handleNext = () => {
        setPage((current) =>
            Math.min(totalPages, current + 1)
        );
    };

    if (!mounted) return null;

    return createPortal(
        <div
            className="fixed inset-0 z-[2147483647] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            {/* White Modal */}
            <div className="relative flex max-h-[90vh] w-[min(95vw,900px)] flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-2xl">

                {/* Header */}
                <div className="flex shrink-0 items-center justify-between gap-4 border-b border-black/10 bg-white px-5 py-4 sm:px-6">

                    <div className="min-w-0">
                        <h2 className="truncate text-base font-medium text-[#222222] sm:text-lg">
                            {title}
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            Official Document Preview
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close preview"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F60293]/10 text-2xl text-[#F60293] transition hover:bg-[#F60293] hover:text-white"
                    >
                        &times;
                    </button>
                </div>

                {/* PDF Viewer */}
                <div
                    ref={containerRef}
                    className="relative flex min-h-0 flex-1 items-start justify-center overflow-auto bg-[#F7F7F7] p-4 sm:p-6"
                >
                    {loading && (
                        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#F7F7F7]">
                            <div className="text-center">
                                <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-[#F60293]/20 border-t-[#F60293]" />

                                <p className="mt-4 text-sm text-gray-500">
                                    Loading document...
                                </p>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="flex min-h-[300px] items-center justify-center text-center">
                            <div>
                                <p className="text-red-500">{error}</p>

                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="mt-4 rounded-full bg-[#F60293] px-5 py-2 text-sm text-white hover:bg-[#d9007d]"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    )}

                    <canvas
                        ref={canvasRef}
                        className={`block h-auto max-h-none max-w-full rounded-sm shadow-md ${loading || error ? "invisible" : "visible"
                            }`}
                    />
                </div>

                {/* Footer */}
                <div className="flex shrink-0 items-center justify-between gap-3 border-t border-black/10 bg-white px-4 py-3 sm:px-6">

                    <p className="text-xs text-gray-500">
                        {totalPages > 0
                            ? `Page ${page} of ${totalPages}`
                            : "PDF Document"}
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handlePrevious}
                            disabled={page <= 1 || loading || !!error}
                            className="rounded-full border border-gray-200 px-4 py-2 text-xs text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                            Previous
                        </button>

                        <button
                            type="button"
                            onClick={handleNext}
                            disabled={
                                page >= totalPages || loading || !!error
                            }
                            className="rounded-full bg-[#F60293] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#d9007d] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}

// Certificate Preview Button
export function CertificatePreviewButton({
    pdfUrl,
    title,
}: {
    pdfUrl: string;
    title: string;
}) {
    const [open, setOpen] = useState(false);

    const handleClose = useCallback(() => {
        setOpen(false);
    }, []);

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="magnetic btn-light focus-ring !py-2.5 !px-4 text-[0.72rem]"
            >
                View
            </button>

            {open && (
                <CertificatePreview
                    pdfUrl={pdfUrl}
                    title={title}
                    onClose={handleClose}
                />
            )}
        </>
    );
}
