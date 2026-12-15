"use client";

import { useMemo, useState } from "react";
import type { DiagramLayout, EngineeringDiagram } from "./project-data";

const ALLOWED_DIAGRAM_HOSTS = new Set([
  "viewer.diagrams.net",
  "app.diagrams.net",
  "embed.diagrams.net",
]);

/**
 * Accepts either a direct diagrams.net embed URL or a pasted <iframe> HTML snippet
 * and returns a validated HTTPS embed URL (or null if invalid).
 */
export function extractDiagramEmbedUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const srcMatch = trimmed.match(/src\s*=\s*["']([^"']+)["']/i);
  const candidate = srcMatch ? srcMatch[1].trim() : trimmed;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") return null;
    if (!ALLOWED_DIAGRAM_HOSTS.has(parsed.hostname.toLowerCase())) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function DiagramCard({
  diagram,
  index,
  projectTitle,
}: {
  diagram: EngineeringDiagram;
  index: number;
  projectTitle: string;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] px-5 py-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-xs text-purple dark:text-purple-light">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className="font-display text-base font-bold text-[var(--text)]">
              {diagram.title}
            </h3>
          </div>
          {diagram.description && (
            <p className="mt-1.5 text-xs leading-6 text-[var(--muted)] md:text-sm">
              {diagram.description}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-full border border-[var(--border)] px-3 py-1 font-mono text-[0.68rem] text-[var(--muted)]">
            draw.io · read-only
          </span>
          <a
            href={diagram.embedUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1 font-mono text-[0.7rem] font-medium text-[var(--text)] transition-colors hover:border-[var(--text)]"
          >
            <span>Open standalone</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <iframe
        src={diagram.embedUrl}
        title={`${projectTitle} — ${diagram.title}`}
        className="h-[520px] w-full border-0 bg-[var(--bg)] md:h-[700px]"
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer"
      />
    </div>
  );
}

export default function DiagramViewer({
  diagrams,
  projectTitle,
  layout = "stacked",
  sectionNumber,
}: {
  diagrams: EngineeringDiagram[];
  projectTitle: string;
  layout?: DiagramLayout;
  sectionNumber?: string;
}) {
  const validDiagrams = useMemo(
    () =>
      diagrams
        .map((diagram) => {
          const safeUrl = extractDiagramEmbedUrl(diagram.embedUrl);
          return safeUrl ? { ...diagram, embedUrl: safeUrl } : null;
        })
        .filter((item): item is EngineeringDiagram => item !== null),
    [diagrams],
  );

  const [activeIndex, setActiveIndex] = useState(0);

  if (validDiagrams.length === 0) return null;

  const useTabs = layout === "tabs" && validDiagrams.length > 1;
  const currentIndex = activeIndex < validDiagrams.length ? activeIndex : 0;

  return (
    <section
      id="diagrams"
      className="scroll-mt-28 border-t border-[var(--border)] pt-14"
    >
      <div>
        <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
          {sectionNumber ? `${sectionNumber} · ` : ""}Interactive Diagrams
        </div>
        <h2 className="mt-3 font-display text-2xl font-black tracking-[-0.03em] text-[var(--text)] md:text-3xl">
          System &amp; Schema Diagrams
        </h2>
      </div>

      {useTabs ? (
        <>
          <div
            role="tablist"
            aria-label="Engineering diagrams"
            className="mt-6 flex flex-wrap gap-2"
          >
            {validDiagrams.map((diagram, idx) => {
              const isSelected = idx === currentIndex;
              return (
                <button
                  key={`${diagram.title}-${idx}`}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    isSelected
                      ? "bg-[var(--text)] text-[var(--bg)]"
                      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--text)] hover:text-[var(--text)]"
                  }`}
                >
                  <span className="font-mono text-[0.68rem]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{diagram.title}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6">
            <DiagramCard
              key={validDiagrams[currentIndex].embedUrl}
              diagram={validDiagrams[currentIndex]}
              index={currentIndex}
              projectTitle={projectTitle}
            />
          </div>
        </>
      ) : (
        <div className="mt-6 space-y-8">
          {validDiagrams.map((diagram, idx) => (
            <DiagramCard
              key={`${diagram.title}-${idx}`}
              diagram={diagram}
              index={idx}
              projectTitle={projectTitle}
            />
          ))}
        </div>
      )}
    </section>
  );
}
