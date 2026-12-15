"use client";

import Image from "next/image";
import { useState } from "react";
import { PHOTOS, type PhotoItem } from "./photo-data";

type GalleryMode = "grid" | "full";

function PhotoMeta({ photo, compact = false }: { photo: PhotoItem; compact?: boolean }) {
  return (
    <div className={compact ? "mt-3" : "mt-5 flex flex-wrap items-end justify-between gap-3"}>
      <div>
        <h3 className={`${compact ? "text-sm" : "text-xl"} font-semibold tracking-[-0.02em] text-[var(--text)]`}>
          {photo.title}
        </h3>
        <p className="mt-1 text-xs text-[var(--muted)]">
          {photo.location} · {photo.date}
        </p>
      </div>
      {!compact && (
        <span className="font-mono text-[0.65rem] uppercase tracking-[0.1em] text-[var(--muted)]">
          {photo.camera}
        </span>
      )}
    </div>
  );
}

export default function PhotoJournal() {
  const [leftIndex, setLeftIndex] = useState(0);
  const [rightIndex, setRightIndex] = useState(3);
  const [galleryMode, setGalleryMode] = useState<GalleryMode>("grid");

  const moveLeft = (direction: number) => {
    setLeftIndex((current) => (current + direction + PHOTOS.length) % PHOTOS.length);
  };

  const moveRight = (direction: number) => {
    setRightIndex((current) => (current + direction + PHOTOS.length) % PHOTOS.length);
  };

  return (
    <main className="min-h-screen bg-[var(--bg)] px-5 pb-24 pt-36 text-[var(--text)] md:px-12">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col gap-8 border-b border-[var(--border)] pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
              Photo journal
            </div>
            <h1 className="mt-4 font-display text-[clamp(3.5rem,8vw,7.5rem)] font-black leading-[0.88] tracking-[-0.06em]">
              Moments,
              <br /> kept close.
            </h1>
          </div>
          <p className="max-w-md text-sm leading-7 text-[var(--muted)] lg:text-right">
            A visual notebook of places, details, people, and ordinary scenes
            worth remembering.
          </p>
        </header>

        {/* Independent carousels establish two complementary ways to browse. */}
        <section className="grid gap-8 py-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)] lg:gap-12">
          <div>
            <div className="relative overflow-hidden rounded-[18px] border border-[var(--border)] bg-[var(--surface)]">
              <div className="relative aspect-[4/3] overflow-hidden">
                {PHOTOS.map((photo, index) => (
                  <div
                    className={`absolute inset-0 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      index === leftIndex
                        ? "translate-x-0 opacity-100"
                        : index < leftIndex
                          ? "-translate-x-full opacity-0"
                          : "translate-x-full opacity-0"
                    }`}
                    key={photo.id}
                  >
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      priority={index === 0}
                      sizes="(max-width: 1024px) 100vw, 62vw"
                      className="object-cover"
                    />
                  </div>
                ))}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/65 to-transparent px-5 pb-5 pt-16 text-white">
                  <span className="text-xs font-semibold uppercase tracking-[0.12em]">
                    {String(leftIndex + 1).padStart(2, "0")} / {String(PHOTOS.length).padStart(2, "0")}
                  </span>
                  <div className="flex gap-2">
                    <button className="flex size-10 items-center justify-center rounded-full border border-white/50 bg-black/15 text-lg backdrop-blur-sm transition hover:bg-white hover:text-black" type="button" aria-label="Previous featured photo" onClick={() => moveLeft(-1)}>←</button>
                    <button className="flex size-10 items-center justify-center rounded-full border border-white/50 bg-black/15 text-lg backdrop-blur-sm transition hover:bg-white hover:text-black" type="button" aria-label="Next featured photo" onClick={() => moveLeft(1)}>→</button>
                  </div>
                </div>
              </div>
            </div>
            <PhotoMeta photo={PHOTOS[leftIndex]} />
          </div>

          <div className="flex flex-col">
            <div className="relative min-h-[460px] flex-1 overflow-hidden rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:min-h-[540px]">
              <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] [background-size:32px_32px]" />
              {[2, 1, 0].map((offset) => {
                const photoIndex = (rightIndex + offset) % PHOTOS.length;
                const photo = PHOTOS[photoIndex];
                return (
                  <button
                    className="absolute left-1/2 top-1/2 w-[72%] max-w-[300px] text-left transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      zIndex: 3 - offset,
                      transform: `translate(-50%, -50%) translate(${offset * 16}px, ${offset * 20}px) rotate(${offset * 2.4 - 1.5}deg)`,
                    }}
                    type="button"
                    onClick={() => moveRight(1)}
                    key={`${photo.id}-${offset}`}
                    aria-label={offset === 0 ? "Show next stacked photo" : undefined}
                    tabIndex={offset === 0 ? 0 : -1}
                  >
                    <span className="block rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[0_18px_55px_rgba(0,0,0,0.12)]">
                      <span className="relative block aspect-[4/5] overflow-hidden rounded-[7px] bg-[var(--bg)]">
                        <Image src={photo.src} alt={photo.alt} fill sizes="300px" className="object-cover" />
                      </span>
                      <span className="mt-3 flex items-center justify-between gap-3 px-1 pb-1">
                        <span className="truncate text-xs font-semibold text-[var(--text)]">{photo.title}</span>
                        <span className="text-xs text-[var(--muted)]">↗</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-5 flex items-center justify-between gap-4">
              <PhotoMeta photo={PHOTOS[rightIndex]} compact />
              <div className="flex gap-2">
                <button className="flex size-10 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text)] transition hover:border-[var(--text)]" type="button" aria-label="Previous stacked photo" onClick={() => moveRight(-1)}>←</button>
                <button className="flex size-10 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text)] transition hover:border-[var(--text)]" type="button" aria-label="Next stacked photo" onClick={() => moveRight(1)}>→</button>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10 border-t border-[var(--border)] pt-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                The archive
              </div>
              <h2 className="mt-3 font-display text-4xl font-black tracking-[-0.045em] md:text-6xl">
                Recent frames.
              </h2>
            </div>
            <div className="flex rounded-full border border-[var(--border)] bg-[var(--surface)] p-1">
              <button className={`rounded-full px-5 py-2 text-xs font-semibold transition-colors ${galleryMode === "grid" ? "bg-[var(--text)] text-[var(--bg)]" : "text-[var(--muted)]"}`} type="button" aria-pressed={galleryMode === "grid"} onClick={() => setGalleryMode("grid")}>Grid</button>
              <button className={`rounded-full px-5 py-2 text-xs font-semibold transition-colors ${galleryMode === "full" ? "bg-[var(--text)] text-[var(--bg)]" : "text-[var(--muted)]"}`} type="button" aria-pressed={galleryMode === "full"} onClick={() => setGalleryMode("full")}>Full frame</button>
            </div>
          </div>

          {/* The archive switches between a compact masonry wall and full-frame stories. */}
          {galleryMode === "grid" ? (
            <div className="mt-10 columns-1 gap-5 sm:columns-2 lg:columns-3">
              {PHOTOS.map((photo) => (
                <figure className="mb-8 break-inside-avoid" key={photo.id}>
                  <div className={`relative overflow-hidden rounded-[12px] bg-[var(--surface)] ${photo.orientation === "portrait" ? "aspect-[4/5]" : "aspect-[4/3]"}`}>
                    <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-500 hover:scale-[1.025]" />
                  </div>
                  <PhotoMeta photo={photo} compact />
                </figure>
              ))}
            </div>
          ) : (
            <div className="mt-12 space-y-24">
              {PHOTOS.map((photo, index) => (
                <figure className="mx-auto max-w-6xl" key={photo.id}>
                  <div className={`relative overflow-hidden rounded-[14px] bg-[var(--surface)] ${photo.orientation === "portrait" ? "mx-auto aspect-[4/5] max-w-3xl" : "aspect-[16/10]"}`}>
                    <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 1024px) 100vw, 1200px" className="object-cover" />
                  </div>
                  <div className="mt-5 flex items-start gap-4">
                    <span className="pt-1 font-mono text-xs text-[var(--muted)]">{String(index + 1).padStart(2, "0")}</span>
                    <div className="flex-1"><PhotoMeta photo={photo} /></div>
                  </div>
                </figure>
              ))}
            </div>
          )}
        </section>

        <p className="mt-20 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted)]">
          Sample photography from Unsplash. Replace image URLs in <span className="font-mono">photo-data.ts</span> with your own archive.
        </p>
      </div>
    </main>
  );
}
