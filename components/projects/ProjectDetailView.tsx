"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { checkAdminSession, resolveClientApiUrl } from "@/lib/client-api";
import AddProjectModal from "./AddProjectModal";
import DiagramViewer from "./DiagramViewer";
import {
  INITIAL_PROJECTS,
  loadAllProjects,
  mergeProjects,
  type Project,
} from "./project-data";

function ExternalActionLink({ href, label }: { href?: string; label: string }) {
  if (!href) return null;

  return (
    <a
      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--text)]"
      href={href}
      target="_blank"
      rel="noreferrer"
    >
      <span>{label}</span>
      <span aria-hidden="true">↗</span>
    </a>
  );
}

function getSectionAnchors(options: {
  hasDiagrams: boolean;
  hasEvolution: boolean;
  hasValidation: boolean;
}) {
  const sections = [
    { id: "overview", label: "Overview" },
    { id: "challenge", label: "Challenge" },
    { id: "architecture", label: "Architecture" },
  ];

  if (options.hasDiagrams) {
    sections.push({ id: "diagrams", label: "Diagrams" });
  }

  sections.push(
    { id: "decisions", label: "Decisions" },
    { id: "tradeoffs", label: "Trade-offs" },
  );

  if (options.hasEvolution) {
    sections.push({ id: "evolution", label: "Evolution" });
  }

  sections.push({ id: "results", label: "Results" });

  if (options.hasValidation) {
    sections.push({ id: "validation", label: "Validation" });
  }

  sections.push(
    { id: "stack", label: "Tech Stack" },
    { id: "evidence", label: "Verification" },
  );

  return sections.map((section, idx) => ({
    ...section,
    num: String(idx + 1).padStart(2, "0"),
  }));
}

export default function ProjectDetailView({ projectId }: { projectId: string }) {
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [isAdmin, setIsAdmin] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const closeEdit = useCallback(() => setEditOpen(false), []);

  useEffect(() => {
    let active = true;
    checkAdminSession().then((admin) => {
      if (active) setIsAdmin(admin);
    });
    return () => {
      active = false;
    };
  }, []);

  // Merge local custom projects and optional remote API records.
  useEffect(() => {
    setProjects(loadAllProjects());

    let active = true;

    const loadProjects = async () => {
      const projectsApiUrl = resolveClientApiUrl(
        process.env.NEXT_PUBLIC_PROJECTS_API_URL,
      );
      if (!projectsApiUrl) return;

      try {
        const response = await fetch(projectsApiUrl, { credentials: "include" });
        if (!response.ok) return;
        const result: unknown = await response.json();
        const remoteProjects = Array.isArray(result)
          ? result
          : result && typeof result === "object" && "data" in result
            ? (result as { data?: unknown }).data
            : null;

        if (active && Array.isArray(remoteProjects) && remoteProjects.length > 0) {
          setProjects((current) =>
            mergeProjects(current, remoteProjects as Project[]),
          );
        }
      } catch {
        // Keep seeded/local data on offline fallback.
      }
    };

    loadProjects();
    return () => {
      active = false;
    };
  }, []);

  const { project, prevProject, nextProject } = useMemo(() => {
    const index = projects.findIndex((item) => item.id === projectId);
    if (index === -1) {
      return { project: null, prevProject: null, nextProject: null };
    }
    return {
      project: projects[index],
      prevProject: index > 0 ? projects[index - 1] : null,
      nextProject: index < projects.length - 1 ? projects[index + 1] : null,
    };
  }, [projectId, projects]);

  if (!project) {
    return (
      <main className="min-h-screen bg-[var(--bg)] px-6 pb-28 pt-36 text-[var(--text)] md:px-14">
        <div className="mx-auto max-w-3xl border-y border-[var(--border)] py-14">
          <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
            Project archive
          </div>
          <h1 className="mt-4 font-display text-4xl font-black tracking-[-0.04em] text-[var(--text)]">
            Project not found
          </h1>
          <p className="mt-4 text-base leading-7 text-[var(--muted)]">
            The project you requested is not in the archive or may have moved.
          </p>
          <Link
            href="/projects"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--text)] px-6 py-3 text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-80"
          >
            <span aria-hidden="true">←</span>
            <span>Back to all projects</span>
          </Link>
        </div>
      </main>
    );
  }

  const cs = project.caseStudy;

  return (
    <main className="min-h-screen bg-[var(--bg)] px-6 pb-28 pt-32 text-[var(--text)] md:px-14">
      <div className="mx-auto max-w-7xl">
        {/* Top breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)] transition-colors hover:text-[var(--text)]"
          >
            <span aria-hidden="true">←</span>
            <span>All projects</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[var(--muted)]">
              /projects/{project.id}
            </span>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--text)]"
              >
                Edit project
              </button>
            )}
          </div>
        </div>

        {/* Editorial header */}
        <header className="pt-12 md:pt-16">
          <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
            {project.category}
            {cs ? " · Engineering Case Study" : " · Project Overview"}
          </div>

          <h1 className="mt-5 max-w-5xl font-display text-[clamp(2.6rem,5.8vw,4.8rem)] font-black leading-[0.94] tracking-[-0.045em] text-[var(--text)]">
            {project.title}
          </h1>

          {cs && (
            <p className="mt-4 font-mono text-sm text-[var(--muted)] md:text-base">
              {cs.subtitle}
            </p>
          )}

          <div className="mt-8 max-w-3xl border-l-2 border-purple pl-6">
            <p className="text-base leading-8 text-[var(--muted)] md:text-lg">
              {project.description}
            </p>
          </div>

          {(project.githubFrontend ||
            project.githubBackend ||
            project.liveDemo ||
            project.backendServer) && (
            <div className="mt-8 flex flex-wrap gap-3">
              <ExternalActionLink href={project.githubFrontend} label="Frontend repository" />
              <ExternalActionLink href={project.githubBackend} label="Backend repository" />
              <ExternalActionLink href={project.liveDemo} label="Live demo" />
              <ExternalActionLink href={project.backendServer} label="API endpoint" />
            </div>
          )}

          {/* Specification bar */}
          <dl className="mt-12 grid grid-cols-2 border-y border-[var(--border)] md:grid-cols-4">
            <div className="py-5 pr-4 md:py-6">
              <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                Status
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[var(--text)]">
                {project.status}
              </dd>
            </div>
            <div className="border-l border-[var(--border)] py-5 pl-4 pr-4 md:py-6 md:pl-6">
              <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                Stack
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[var(--text)]">
                {project.stack.join(" / ")}
              </dd>
            </div>
            <div className="border-t border-[var(--border)] py-5 pr-4 md:border-l md:border-t-0 md:py-6 md:pl-6">
              <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                {cs ? "Architecture" : "Technologies"}
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[var(--text)]">
                {cs ? cs.architecture.style : project.technologies.slice(0, 3).join(", ")}
              </dd>
            </div>
            <div className="border-l border-t border-[var(--border)] py-5 pl-4 md:border-t-0 md:py-6 md:pl-6">
              <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                Source access
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[var(--text)]">
                {project.githubBackend || project.githubFrontend
                  ? "Public repository"
                  : "Private repository"}
              </dd>
            </div>
          </dl>
        </header>

        {cs ? (() => {
          const anchors = getSectionAnchors({
            hasDiagrams: Boolean(project.diagrams && project.diagrams.length > 0),
            hasEvolution: Boolean(cs.evolution && cs.evolution.length > 0),
            hasValidation: Boolean(cs.validation && cs.validation.length > 0),
          });
          const numFor = (id: string) =>
            anchors.find((item) => item.id === id)?.num ?? "";

          return (
            <>
              {/* Source-code metrics row matching AboutV2 hairline cadence */}
              <section
                aria-label="Implementation metrics"
                className="grid border-b border-[var(--border)] sm:grid-cols-2 lg:grid-cols-4"
              >
                {cs.metrics.map((metric, idx) => (
                  <div
                    key={metric.label}
                    className={`py-7 md:py-8 ${
                      idx > 0
                        ? "border-t border-[var(--border)] lg:border-l lg:border-t-0 lg:pl-6"
                        : ""
                    } ${idx % 2 === 1 ? "sm:border-l sm:pl-6 lg:border-l" : "sm:pr-6"} ${
                      idx >= 2 ? "sm:border-t lg:border-t-0" : ""
                    }`}
                  >
                    <div className="font-display text-3xl font-black tracking-[-0.04em] text-[var(--text)] md:text-4xl">
                      {metric.value}
                    </div>
                    <div className="mt-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-purple dark:text-purple-light">
                      {metric.label}
                    </div>
                    <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
                      {metric.detail}
                    </p>
                  </div>
                ))}
              </section>

              {/* Two-column editorial reading layout */}
              <div className="mt-16 grid gap-12 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-16">
                {/* Sticky left section index */}
                <aside className="lg:sticky lg:top-28 lg:self-start">
                  <div className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                    Contents
                  </div>
                  <nav aria-label="Case study sections" className="mt-4">
                    <ul className="flex flex-wrap gap-2 border-l border-[var(--border)] pl-4 lg:flex-col lg:gap-2.5">
                      {anchors.map((item) => (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            className="inline-flex items-center gap-2.5 text-xs font-medium text-[var(--muted)] transition-colors hover:text-[var(--text)]"
                          >
                            <span className="font-mono text-[0.68rem]">
                              {item.num}
                            </span>
                            <span>{item.label}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </aside>

                {/* Main editorial content */}
                <div className="max-w-3xl space-y-16">
                  {/* 01 Overview */}
                  <section id="overview" className="scroll-mt-28">
                    <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
                      {numFor("overview")} · Context
                    </div>
                  <h2 className="mt-3 font-display text-2xl font-black tracking-[-0.03em] text-[var(--text)] md:text-3xl">
                    Project Overview
                  </h2>
                  <div className="mt-5 space-y-5 text-base leading-8 text-[var(--text)]">
                    {cs.overview.map((paragraph, index) => (
                      <p
                        key={paragraph}
                        className={
                          index === 1
                            ? "border-l-2 border-purple pl-5 text-[var(--muted)]"
                            : ""
                        }
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </section>

                {/* 02 Engineering Challenge */}
                <section
                  id="challenge"
                  className="scroll-mt-28 border-t border-[var(--border)] pt-14"
                >
                  <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
                    {numFor("challenge")} · Problem Space
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-black tracking-[-0.03em] text-[var(--text)] md:text-3xl">
                    The Engineering Challenge
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-[var(--muted)] md:text-base">
                    {cs.challengeIntro}
                  </p>

                  <ol className="mt-8 divide-y divide-[var(--border)] border-y border-[var(--border)]">
                    {cs.challenges.map((challenge, idx) => (
                      <li
                        key={challenge}
                        className="grid gap-2 py-4 sm:grid-cols-[44px_minmax(0,1fr)] sm:items-baseline"
                      >
                        <span className="font-mono text-xs text-[var(--muted)]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="text-sm leading-7 text-[var(--text)] md:text-base">
                          {challenge}
                        </span>
                      </li>
                    ))}
                  </ol>
                </section>

                {/* 03 Architecture */}
                <section
                  id="architecture"
                  className="scroll-mt-28 border-t border-[var(--border)] pt-14"
                >
                  <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
                    {numFor("architecture")} · System Design
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-black tracking-[-0.03em] text-[var(--text)] md:text-3xl">
                    Architecture
                  </h2>

                  <div className="mt-5 space-y-4 text-sm leading-7 text-[var(--muted)] md:text-base">
                    {cs.architecture.summary.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>

                  {/* Clean architectural layer specification */}
                  <div className="mt-8 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                    <div className="divide-y divide-[var(--border)]">
                      {cs.architecture.layers.map((layer, idx) => (
                        <div
                          key={layer.name}
                          className="grid gap-3 p-5 md:grid-cols-[190px_minmax(0,1fr)] md:gap-6 md:p-6"
                        >
                          <div>
                            <div className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-purple dark:text-purple-light">
                              Layer 0{idx + 1}
                            </div>
                            <h3 className="mt-1 font-display text-base font-bold text-[var(--text)]">
                              {layer.name}
                            </h3>
                          </div>
                          <div>
                            <p className="text-sm leading-6 text-[var(--muted)]">
                              {layer.role}
                            </p>
                            <p className="mt-2.5 font-mono text-xs text-[var(--text)]/80">
                              {layer.tech}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {project.diagrams && project.diagrams.length > 0 && (
                  <DiagramViewer
                    diagrams={project.diagrams}
                    projectTitle={project.title}
                    layout={project.diagramLayout}
                    sectionNumber={numFor("diagrams")}
                  />
                )}

                {/* Key Engineering Decisions */}
                <section
                  id="decisions"
                  className="scroll-mt-28 border-t border-[var(--border)] pt-14"
                >
                  <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
                    {numFor("decisions")} · Implementation
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-black tracking-[-0.03em] text-[var(--text)] md:text-3xl">
                    Key Engineering Decisions
                  </h2>

                  <div className="mt-8 divide-y divide-[var(--border)] border-y border-[var(--border)]">
                    {cs.decisions.map((decision, idx) => (
                      <article key={decision.title} className="py-7">
                        <div className="grid gap-4 md:grid-cols-[44px_minmax(0,1fr)]">
                          <span className="font-mono text-xs text-[var(--muted)] md:pt-1">
                            {numFor("decisions").replace(/^0/, "")}.{idx + 1}
                          </span>
                          <div>
                            <h3 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--text)] md:text-xl">
                              {decision.title}
                            </h3>
                            <p className="mt-2 text-sm leading-7 text-[var(--muted)] md:text-base">
                              {decision.summary}
                            </p>
                            <ul className="mt-3 space-y-1.5 text-sm leading-7 text-[var(--text)]/90">
                              {decision.details.map((detail) => (
                                <li
                                  key={detail}
                                  className="flex items-start gap-2.5"
                                >
                                  <span
                                    className="mt-3 h-1 w-1 shrink-0 rounded-full bg-purple dark:bg-purple-light"
                                    aria-hidden="true"
                                  />
                                  <span>{detail}</span>
                                </li>
                              ))}
                            </ul>
                            {decision.table && (
                              <div className="mt-5 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                                <table className="w-full border-collapse text-left text-sm">
                                  <thead>
                                    <tr className="border-b border-[var(--border)]">
                                      <th className="px-4 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                                        {decision.table.headers[0]}
                                      </th>
                                      <th className="px-4 py-3 text-right text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                                        {decision.table.headers[1]}
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-[var(--border)]">
                                    {decision.table.rows.map(([label, weight]) => (
                                      <tr key={label}>
                                        <td className="px-4 py-2.5 text-[var(--text)]">
                                          {label}
                                        </td>
                                        <td className="px-4 py-2.5 text-right font-mono text-xs font-semibold text-purple dark:text-purple-light">
                                          {weight}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                {/* 05 Architecture Trade-offs */}
                <section
                  id="tradeoffs"
                  className="scroll-mt-28 border-t border-[var(--border)] pt-14"
                >
                  <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
                    {numFor("tradeoffs")} · Engineering Judgment
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-black tracking-[-0.03em] text-[var(--text)] md:text-3xl">
                    Architecture Trade-offs
                  </h2>

                  <div className="mt-8 grid gap-4">
                    {cs.tradeoffs.map((tradeoff) => (
                      <div
                        key={tradeoff.title}
                        className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6"
                      >
                        <h3 className="font-display text-base font-bold text-[var(--text)]">
                          {tradeoff.title}
                        </h3>
                        <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                          {tradeoff.analysis}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Optional Architecture Evolution */}
                {cs.evolution && cs.evolution.length > 0 && (
                  <section
                    id="evolution"
                    className="scroll-mt-28 border-t border-[var(--border)] pt-14"
                  >
                    <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
                      {numFor("evolution")} · Migration
                    </div>
                    <h2 className="mt-3 font-display text-2xl font-black tracking-[-0.03em] text-[var(--text)] md:text-3xl">
                      Architecture Evolution
                    </h2>
                    <div className="mt-5 space-y-4 text-sm leading-7 text-[var(--muted)] md:text-base">
                      {cs.evolution.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                  </section>
                )}

                {/* Concrete Implementation Results */}
                <section
                  id="results"
                  className="scroll-mt-28 border-t border-[var(--border)] pt-14"
                >
                  <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
                    {numFor("results")} · Outcomes
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-black tracking-[-0.03em] text-[var(--text)] md:text-3xl">
                    Concrete Implementation Results
                  </h2>

                  <ul className="mt-8 divide-y divide-[var(--border)] border-y border-[var(--border)]">
                    {cs.results.map((result) => (
                      <li
                        key={result}
                        className="flex items-start gap-3 py-4 text-sm leading-7 text-[var(--text)] md:text-base"
                      >
                        <span
                          className="mt-1 font-mono text-xs text-purple dark:text-purple-light"
                          aria-hidden="true"
                        >
                          ✓
                        </span>
                        <span>{result}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Optional Recorded Technical Validation */}
                {cs.validation && cs.validation.length > 0 && (
                  <section
                    id="validation"
                    className="scroll-mt-28 border-t border-[var(--border)] pt-14"
                  >
                    <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
                      {numFor("validation")} · Benchmarks &amp; Staging
                    </div>
                    <h2 className="mt-3 font-display text-2xl font-black tracking-[-0.03em] text-[var(--text)] md:text-3xl">
                      Recorded Technical Validation
                    </h2>
                    <div className="mt-6 space-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-sm leading-7 text-[var(--muted)] md:text-base">
                      {cs.validation.map((entry) => (
                        <p key={entry}>{entry}</p>
                      ))}
                    </div>
                  </section>
                )}

                {/* Technology Stack */}
                <section
                  id="stack"
                  className="scroll-mt-28 border-t border-[var(--border)] pt-14"
                >
                  <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
                    {numFor("stack")} · Tooling
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-black tracking-[-0.03em] text-[var(--text)] md:text-3xl">
                    Technology Stack
                  </h2>

                  <dl className="mt-8 divide-y divide-[var(--border)] border-y border-[var(--border)]">
                    {cs.techStack.map((group) => (
                      <div
                        key={group.layer}
                        className="grid gap-2 py-4 sm:grid-cols-[240px_minmax(0,1fr)] sm:items-baseline"
                      >
                        <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                          {group.layer}
                        </dt>
                        <dd className="font-mono text-sm text-[var(--text)]">
                          {group.items.join(" · ")}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>

                {/* Evidence & Verification */}
                <section
                  id="evidence"
                  className="scroll-mt-28 border-t border-[var(--border)] pt-14"
                >
                  <div className="rounded-xl border border-[var(--border)] border-l-2 border-l-purple bg-[var(--surface)] p-6 md:p-7">
                    <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
                      {numFor("evidence")} · {cs.evidenceTitle ?? "Evidence & Verification"}
                    </div>
                    <div className="mt-3 space-y-3 text-sm leading-7 text-[var(--muted)] md:text-base">
                      {cs.evidenceNotes.map((note) => (
                        <p key={note}>{note}</p>
                      ))}
                    </div>
                  </div>
                </section>
                </div>
              </div>
            </>
          );
        })() : (
          /* Clean summary layout for projects without a full case study yet */
          <div className="mt-14 space-y-12">
            <section className="max-w-3xl space-y-8">
              <div>
                <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
                  Technical Summary
                </div>
                <h2 className="mt-3 font-display text-2xl font-black tracking-[-0.03em] text-[var(--text)] md:text-3xl">
                  Core Technologies &amp; Scope
                </h2>
                <p className="mt-4 text-base leading-8 text-[var(--muted)]">
                  {project.description}
                </p>
              </div>

              <dl className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
                <div className="grid gap-2 py-4 sm:grid-cols-[180px_minmax(0,1fr)]">
                  <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                    Technologies
                  </dt>
                  <dd className="font-mono text-sm text-[var(--text)]">
                    {project.technologies.join(" · ")}
                  </dd>
                </div>
                {project.belongsTo && (
                  <div className="grid gap-2 py-4 sm:grid-cols-[180px_minmax(0,1fr)]">
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                      {project.belongsTo.type}
                    </dt>
                    <dd className="text-sm text-[var(--text)]">
                      {project.belongsTo.name}
                    </dd>
                  </div>
                )}
                {project.members && project.members.length > 0 && (
                  <div className="grid gap-2 py-4 sm:grid-cols-[180px_minmax(0,1fr)]">
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                      Team
                    </dt>
                    <dd className="text-sm text-[var(--text)]">
                      {project.members.map((member) => member.name).join(", ")}
                    </dd>
                  </div>
                )}
                {project.instructor && (
                  <div className="grid gap-2 py-4 sm:grid-cols-[180px_minmax(0,1fr)]">
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                      Instructor
                    </dt>
                    <dd className="text-sm text-[var(--text)]">
                      {project.instructor.name}
                    </dd>
                  </div>
                )}
              </dl>
            </section>

            {project.diagrams && project.diagrams.length > 0 && (
              <DiagramViewer
                diagrams={project.diagrams}
                projectTitle={project.title}
                layout={project.diagramLayout}
              />
            )}

            <div className="max-w-3xl rounded-xl border border-[var(--border)] border-l-2 border-l-purple bg-[var(--surface)] p-6 text-sm leading-7 text-[var(--muted)]">
              A detailed engineering case study for{" "}
              <span className="font-semibold text-[var(--text)]">
                {project.title}
              </span>{" "}
              (context, architectural decisions, trade-offs, and verified
              implementation results) is currently being documented. For a
              complete example, read the{" "}
              <Link
                href="/projects/task-management-system"
                className="font-semibold text-[var(--text)] underline underline-offset-4 hover:text-purple dark:hover:text-purple-light"
              >
                Task Management System (Suplify) case study
              </Link>
              .
            </div>
          </div>
        )}

        {/* Bottom prev/next editorial navigation */}
        <footer className="mt-20 grid gap-6 border-t border-[var(--border)] pt-10 sm:grid-cols-2">
          <div>
            {prevProject && (
              <Link
                href={`/projects/${prevProject.id}`}
                className="group block rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--text)]/40"
              >
                <span className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[var(--muted)]">
                  ← Previous project
                </span>
                <div className="mt-1.5 font-display text-lg font-bold text-[var(--text)] transition-colors group-hover:text-purple dark:group-hover:text-purple-light">
                  {prevProject.title}
                </div>
              </Link>
            )}
          </div>
          <div className="sm:text-right">
            {nextProject && (
              <Link
                href={`/projects/${nextProject.id}`}
                className="group block rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--text)]/40"
              >
                <span className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[var(--muted)]">
                  Next project →
                </span>
                <div className="mt-1.5 font-display text-lg font-bold text-[var(--text)] transition-colors group-hover:text-purple dark:group-hover:text-purple-light">
                  {nextProject.title}
                </div>
              </Link>
            )}
          </div>
        </footer>
      </div>

      {editOpen && (
        <AddProjectModal
          open={editOpen}
          isAdmin={isAdmin}
          initialProject={project}
          onClose={closeEdit}
          onCreated={(updated) =>
            setProjects((current) => mergeProjects(current, [updated]))
          }
        />
      )}
    </main>
  );
}
