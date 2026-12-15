"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { checkAdminSession, resolveClientApiUrl } from "@/lib/client-api";
import AddProjectModal from "./AddProjectModal";
import ProjectCard from "./ProjectCard";
import {
  INITIAL_PROJECTS,
  loadAllProjects,
  mergeProjects,
  type Project,
} from "./project-data";

type AdminState = "checking" | "admin" | "guest";

export default function ProjectsExplorer() {
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [adminState, setAdminState] = useState<AdminState>("checking");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [notice, setNotice] = useState("");

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setEditingProject(null);
  }, []);

  // Load locally saved custom projects first, then merge optional remote API entries.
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
        if (active) setProjects(loadAllProjects());
      }
    };

    loadProjects();
    return () => {
      active = false;
    };
  }, []);

  // Resolve admin access independently so public browsing never waits on auth.
  useEffect(() => {
    let active = true;
    checkAdminSession().then((isAdmin) => {
      if (active) setAdminState(isAdmin ? "admin" : "guest");
    });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(projects.map((project) => project.category)))],
    [projects],
  );

  // Apply category and free-text filters in one pass over the project collection.
  const filteredProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCategory = category === "All" || project.category === category;
      const searchableText = [
        project.title,
        project.description,
        project.category,
        project.caseStudy?.projectName ?? "",
        ...project.stack,
        ...project.technologies,
      ]
        .join(" ")
        .toLowerCase();
      return matchesCategory && searchableText.includes(normalizedQuery);
    });
  }, [category, projects, query]);

  const handleAddRequest = () => {
    setNotice("");
    setEditingProject(null);
    setModalOpen(true);
    if (adminState !== "admin") {
      setNotice(
        adminState === "checking"
          ? "Checking your admin session..."
          : "You can preview the form, but admin sign-in is required to post.",
      );
    }
  };

  const caseStudyCount = useMemo(
    () => projects.filter((project) => Boolean(project.caseStudy)).length,
    [projects],
  );

  return (
    <main className="min-h-screen bg-[var(--bg)] px-6 pb-28 pt-36 text-[var(--text)] md:px-14">
      <div className="mx-auto max-w-7xl">
        {/* Editorial archive header matching landing page typography */}
        <header className="grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-end lg:gap-16">
          <div>
            <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
              Project archive
            </div>
            <h1 className="mt-5 font-display text-[clamp(2.8rem,6.4vw,5.4rem)] font-black leading-[0.92] tracking-[-0.05em] text-[var(--text)]">
              Systems shipped
              <span className="block text-purple dark:text-purple-light">
                &amp; case studies.
              </span>
            </h1>
          </div>

          <div className="border-l-2 border-purple pl-6">
            <p className="text-sm leading-7 text-[var(--muted)] md:text-base">
              Backend platforms, real-time services, and domain APIs. Public
              work links directly to repositories; private client systems are
              documented as architectural case studies.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 font-mono text-xs text-[var(--muted)]">
              <span>{projects.length} projects</span>
              <span aria-hidden="true">·</span>
              <span>{caseStudyCount} full case study</span>
            </div>
          </div>
        </header>

        {/* Hairline search & category filter bar */}
        <section
          aria-label="Filter projects"
          className="mt-14 border-y border-[var(--border)] py-5"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <label className="relative block w-full lg:max-w-sm">
              <span className="sr-only">Search projects</span>
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <input
                className="w-full rounded-full border border-[var(--border)] bg-[var(--surface)] py-2.5 pl-10 pr-4 text-sm text-[var(--text)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--text)]"
                type="search"
                value={query}
                placeholder="Filter by title, stack, or technology"
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>

            <div className="flex flex-wrap items-center gap-2">
              {categories.map((item) => {
                const active = category === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[var(--text)] text-[var(--bg)]"
                        : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--text)] hover:text-[var(--text)]"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Result count & subtle admin control */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-xs text-[var(--muted)]">
            Showing {filteredProjects.length} of {projects.length} projects
          </p>

          <div className="flex items-center gap-3">
            {adminState === "admin" && (
              <button
                type="button"
                onClick={handleAddRequest}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--text)]"
              >
                <span aria-hidden="true">+</span>
                <span>Add project</span>
              </button>
            )}
          </div>
        </div>

        {notice && (
          <p className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted)]">
            {notice}
          </p>
        )}

        {/* Content-first 2-column project grid */}
        <section className="mt-8 grid gap-6 md:grid-cols-2">
          {filteredProjects.map((project, index) => (
            <ProjectCard
              project={project}
              index={index}
              key={project.id}
              onEdit={
                adminState === "admin"
                  ? (selected) => {
                      setEditingProject(selected);
                      setModalOpen(true);
                    }
                  : undefined
              }
            />
          ))}
        </section>

        {filteredProjects.length === 0 && (
          <div className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--surface)] py-16 text-center text-sm text-[var(--muted)]">
            No projects match &ldquo;{query}&rdquo;.{" "}
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
              className="font-semibold text-[var(--text)] underline underline-offset-4"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {modalOpen && (
        <AddProjectModal
          open={modalOpen}
          isAdmin={adminState === "admin"}
          initialProject={editingProject}
          onClose={closeModal}
          onCreated={(project) =>
            setProjects((current) => mergeProjects(current, [project]))
          }
        />
      )}
    </main>
  );
}
