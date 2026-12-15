"use client";

import Link from "next/link";
import { useState } from "react";
import type { Project } from "./project-data";

function ExternalLink({ href, label }: { href?: string; label: string }) {
  if (!href) return null;

  return (
    <a
      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] transition-colors hover:text-[var(--text)]"
      href={href}
      target="_blank"
      rel="noreferrer"
    >
      <span>{label}</span>
      <span aria-hidden="true">↗</span>
    </a>
  );
}

export default function ProjectCard({
  project,
  index,
  onEdit,
}: {
  project: Project;
  index: number;
  onEdit?: (project: Project) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const hasMetadata = Boolean(
    project.belongsTo ||
      (project.members && project.members.length > 0) ||
      project.instructor,
  );
  const numberLabel = String(index + 1).padStart(2, "0");

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-colors duration-200 hover:border-[var(--text)]/35 md:p-8">
      <div>
        {/* Editorial index, category, and status */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[var(--muted)]">
              {numberLabel}
            </span>
            <span className="h-3 w-px bg-[var(--border)]" aria-hidden="true" />
            <span className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
              {project.category}
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono text-[0.7rem] text-[var(--muted)]">
            <span>{project.status}</span>
            {project.stack.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>{project.stack.join(" / ")}</span>
              </>
            )}
          </div>
        </div>

        {/* Title and optional case study subtitle */}
        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-black leading-tight tracking-[-0.03em] text-[var(--text)] md:text-[1.75rem]">
              <Link
                href={`/projects/${project.id}`}
                className="transition-colors hover:text-purple dark:hover:text-purple-light"
              >
                {project.title}
              </Link>
            </h2>
            {project.caseStudy?.projectName && (
              <p className="mt-1 font-mono text-xs text-[var(--muted)]">
                {project.caseStudy.subtitle}
              </p>
            )}
          </div>

          {hasMetadata && (
            <button
              className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--muted)] transition-colors hover:border-[var(--text)] hover:text-[var(--text)]"
              type="button"
              aria-label={expanded ? "Hide project metadata" : "Show project metadata"}
              aria-expanded={expanded}
              onClick={() => setExpanded((current) => !current)}
            >
              <svg
                className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          )}
        </div>

        {/* Description */}
        <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
          {project.description}
        </p>

        {/* Optional expanded metadata */}
        {expanded && hasMetadata && (
          <div className="mt-5 space-y-2 border-t border-[var(--border)] pt-4 text-xs leading-6 text-[var(--muted)]">
            {project.belongsTo && (
              <p>
                <span className="font-semibold text-[var(--text)]">
                  {project.belongsTo.type}:
                </span>{" "}
                {project.belongsTo.name}
              </p>
            )}
            {project.members && project.members.length > 0 && (
              <p>
                <span className="font-semibold text-[var(--text)]">Team:</span>{" "}
                {project.members.map((member) => member.name).join(", ")}
              </p>
            )}
            {project.instructor && (
              <p>
                <span className="font-semibold text-[var(--text)]">
                  Instructor:
                </span>{" "}
                {project.instructor.name}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Typographic stack & action row */}
      <div className="mt-7">
        <div className="border-t border-[var(--border)] pt-4 font-mono text-xs leading-6 text-[var(--text)]/80">
          {project.technologies.join(" · ")}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-4">
          <Link
            href={`/projects/${project.id}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text)] transition-colors hover:text-purple dark:hover:text-purple-light"
          >
            <span>{project.caseStudy ? "Read case study" : "Project overview"}</span>
            <span
              className="transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            >
              →
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-4">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(project)}
                className="text-xs font-semibold text-[var(--muted)] transition-colors hover:text-[var(--text)]"
              >
                Edit
              </button>
            )}
            <ExternalLink href={project.githubFrontend} label="Frontend" />
            <ExternalLink href={project.githubBackend} label="Backend" />
            <ExternalLink href={project.liveDemo} label="Live demo" />
            <ExternalLink href={project.backendServer} label="API" />
            {project.isPrivateRepo && !project.githubBackend && (
              <span className="font-mono text-[0.7rem] text-[var(--muted)]">
                Private repository
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
