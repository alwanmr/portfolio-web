"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

type ZoomMode = "fit" | 1 | 2;

const ZOOM_OPTIONS: { label: string; value: ZoomMode }[] = [
    { label: "Fit", value: "fit" },
    { label: "100%", value: 1 },
    { label: "200%", value: 2 },
];

interface LightboxModalProps {
    src: string;
    alt: string;
    /** Dialog heading. Defaults to alt. */
    title?: string;
    caption?: ReactNode;
    /** Tailwind aspect class for the thumbnail frame. */
    thumbAspect?: string;
    thumbSizes?: string;
    /** Maps to next/image `preload`; only for above-the-fold thumbnails. */
    preload?: boolean;
    className?: string;
}

/**
 * Thumbnail that opens a full-screen image viewer.
 * Uses a native <dialog> (focus trap, Esc to close, inert background),
 * with Fit / 100% / 200% zoom and scrolling for large screenshots.
 */
export function LightboxModal({
    src,
    alt,
    title,
    caption,
    thumbAspect = "aspect-[16/10]",
    thumbSizes = "(min-width: 1024px) 480px, (min-width: 640px) 45vw, 92vw",
    preload = false,
    className = "",
}: LightboxModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(false);
    const [zoom, setZoom] = useState<ZoomMode>("fit");
    const [naturalWidth, setNaturalWidth] = useState<number | null>(null);
    const titleId = useId();

    // Open the native dialog after its content has rendered.
    useEffect(() => {
        if (!open) return;
        const dialog = dialogRef.current;
        if (dialog && !dialog.open) dialog.showModal();
        closeRef.current?.focus();
    }, [open]);

    // Lock page scroll while open.
    useEffect(() => {
        if (!open) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previous;
        };
    }, [open]);

    function openViewer() {
        setZoom("fit");
        setNaturalWidth(null);
        setOpen(true);
    }

    function closeViewer() {
        dialogRef.current?.close(); // fires onClose -> setOpen(false)
    }

    const zoomed = zoom !== "fit" && naturalWidth !== null;

    return (
        <figure className={`min-w-0 ${className}`}>
            <button
                type="button"
                onClick={openViewer}
                aria-haspopup="dialog"
                aria-label={`Enlarge image: ${alt}`}
                className="group relative block w-full overflow-hidden rounded-xl border border-border bg-surface-muted text-left transition-colors hover:border-border-strong"
            >
                <span className={`relative block w-full ${thumbAspect}`}>
                    <Image
                        src={src}
                        alt={alt}
                        fill
                        sizes={thumbSizes}
                        preload={preload}
                        className="object-contain"
                    />
                </span>
                <span className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-full bg-ink/80 px-2.5 py-1 text-xs font-medium text-surface">
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 20 20"
                        className="size-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                    >
                        <circle cx="8.5" cy="8.5" r="5.5" />
                        <path d="m17 17-4.2-4.2M8.5 6v5M6 8.5h5" />
                    </svg>
                    Enlarge
                </span>
            </button>

            {caption ? (
                <figcaption className="mt-2 text-sm leading-snug text-ink-muted">
                    {caption}
                </figcaption>
            ) : null}

            <dialog
                ref={dialogRef}
                onClose={() => setOpen(false)}
                aria-labelledby={titleId}
                className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none border-0 bg-transparent p-0 backdrop:bg-transparent"
            >
                {open ? (
                    <div
                        className="flex h-full flex-col bg-ink/90 text-surface"
                        onClick={(event) => {
                            if (event.target === event.currentTarget) closeViewer();
                        }}
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                            <div className="min-w-0">
                                <h2
                                    id={titleId}
                                    className="truncate font-display text-base font-medium sm:text-lg"
                                >
                                    {title ?? alt}
                                </h2>
                                {caption ? (
                                    <div className="mt-0.5 text-sm text-surface/70">{caption}</div>
                                ) : null}
                            </div>

                            <div className="flex items-center gap-2">
                                <div
                                    role="group"
                                    aria-label="Zoom level"
                                    className="inline-flex overflow-hidden rounded-lg border border-surface/30"
                                >
                                    {ZOOM_OPTIONS.map((option) => (
                                        <button
                                            key={option.label}
                                            type="button"
                                            aria-pressed={zoom === option.value}
                                            disabled={option.value !== "fit" && naturalWidth === null}
                                            onClick={() => setZoom(option.value)}
                                            className={`min-h-11 min-w-12 px-3 text-sm font-medium transition-colors disabled:opacity-40 ${zoom === option.value
                                                    ? "bg-surface text-ink"
                                                    : "hover:bg-surface/10"
                                                }`}
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>

                                <button
                                    ref={closeRef}
                                    type="button"
                                    onClick={closeViewer}
                                    aria-label="Close image viewer"
                                    className="inline-flex size-11 items-center justify-center rounded-lg border border-surface/30 transition-colors hover:bg-surface/10"
                                >
                                    <svg
                                        aria-hidden="true"
                                        viewBox="0 0 20 20"
                                        className="size-4"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                    >
                                        <path d="M4 4l12 12M16 4 4 16" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        <div
                            className="flex min-h-0 flex-1 overflow-auto px-3 pb-4 sm:px-6"
                            onClick={(event) => {
                                if (event.target === event.currentTarget && !zoomed) {
                                    closeViewer();
                                }
                            }}
                        >
                            <Image
                                src={src}
                                alt={alt}
                                width={1600}
                                height={1000}
                                unoptimized
                                onLoad={(event) =>
                                    setNaturalWidth(event.currentTarget.naturalWidth)
                                }
                                onClick={() => {
                                    if (naturalWidth === null) return;
                                    setZoom((current) => (current === "fit" ? 1 : "fit"));
                                }}
                                style={
                                    zoomed
                                        ? {
                                            width: naturalWidth * (zoom as number),
                                            height: "auto",
                                            maxWidth: "none",
                                        }
                                        : {
                                            width: "auto",
                                            height: "auto",
                                            maxWidth: "100%",
                                            maxHeight: "calc(100dvh - 8rem)",
                                        }
                                }
                                className={`m-auto flex-none rounded-md bg-surface ${zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
                                    }`}
                            />
                        </div>
                    </div>
                ) : null}
            </dialog>
        </figure>
    );
}