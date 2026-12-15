"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import {
  CASE_STUDY_AUDIT_PROMPT,
  CASE_STUDY_JSON_PROMPT,
} from "@/lib/case-study-audit-prompt";
import { resolveClientApiUrl } from "@/lib/client-api";
import { parseProjectObjectInput } from "@/lib/parse-project-input";
import { extractDiagramEmbedUrl } from "./DiagramViewer";
import {
  saveCustomProject,
  slugifyProjectId,
  type CaseStudyDecision,
  type CaseStudyMetric,
  type CaseStudyStackGroup,
  type DiagramLayout,
  type EngineeringDiagram,
  type Project,
  type ProjectCaseStudy,
  type ProjectStatus,
} from "./project-data";

const PROJECT_STATUSES: ProjectStatus[] = [
  "On Going",
  "Finished",
  "Sold",
  "Archived",
];
const BELONG_TYPES = ["Course", "Team", "Project"] as const;
const STACKS = ["MERN", "PERN", "Serverless", "React Native"];
const TECHNOLOGIES = [
  "NestJS",
  "Next.js",
  "Express.js",
  "TypeScript",
  "PostgreSQL",
  "PostGIS",
  "MongoDB",
  "Prisma",
  "Redis",
  "BullMQ",
  "Socket.IO",
  "Docker",
];
const CATEGORIES = [
  "Backend Platform",
  "Real-time System",
  "Health Tech",
  "Marketplace",
  "Job Intelligence",
  "Multi-Tenant SaaS",
  "Data & Publishing",
  "Geospatial & Community",
];

type ModalTab =
  | "basics"
  | "context"
  | "architecture"
  | "decisions"
  | "outcomes"
  | "verification";

const TABS: { id: ModalTab; num: string; label: string }[] = [
  { id: "basics", num: "01", label: "Basics" },
  { id: "context", num: "02", label: "Overview" },
  { id: "architecture", num: "03", label: "Architecture" },
  { id: "decisions", num: "04", label: "Decisions" },
  { id: "outcomes", num: "05", label: "Outcomes" },
  { id: "verification", num: "06", label: "Stack & Evidence" },
];

interface MemberForm {
  name: string;
  profileUrl: string;
  image: File | null;
}

interface DecisionForm {
  title: string;
  summary: string;
  detailsText: string;
  hasTable: boolean;
  tableHeaderLeft: string;
  tableHeaderRight: string;
  tableRowsText: string;
}

interface TechGroupForm {
  layer: string;
  itemsText: string;
}

interface ProjectForm {
  id: string;
  idTouched: boolean;
  title: string;
  category: string;
  description: string;
  githubFrontend: string;
  githubBackend: string;
  liveDemo: string;
  backendServer: string;
  status: ProjectStatus;
  isPrivateRepo: boolean;
  hasBelonging: boolean;
  belongType: (typeof BELONG_TYPES)[number];
  belongName: string;
  hasMembers: boolean;
  members: MemberForm[];
  hasInstructor: boolean;
  instructorName: string;
  instructorProfileUrl: string;
  stacks: string[];
  customStack: string;
  technologies: string[];
  customTechnology: string;
  images: File[];
  diagramLayout: DiagramLayout;
  diagrams: { title: string; description: string; embedUrl: string }[];
  includeCaseStudy: boolean;
  projectName: string;
  subtitle: string;
  visibilityLabel: string;
  overviewText: string;
  challengeIntro: string;
  challengesText: string;
  architectureStyle: string;
  architectureSummaryText: string;
  architectureLayers: { name: string; role: string; tech: string }[];
  evolutionText: string;
  decisions: DecisionForm[];
  tradeoffs: { title: string; analysis: string }[];
  resultsText: string;
  validationText: string;
  metrics: CaseStudyMetric[];
  techStack: TechGroupForm[];
  evidenceTitle: string;
  evidenceNotesText: string;
}

const createEmptyDecision = (): DecisionForm => ({
  title: "",
  summary: "",
  detailsText: "",
  hasTable: false,
  tableHeaderLeft: "Dimension",
  tableHeaderRight: "Value",
  tableRowsText: "",
});

const INITIAL_FORM: ProjectForm = {
  id: "",
  idTouched: false,
  title: "",
  category: "Backend Platform",
  description: "",
  githubFrontend: "",
  githubBackend: "",
  liveDemo: "",
  backendServer: "",
  status: "Finished",
  isPrivateRepo: true,
  hasBelonging: false,
  belongType: "Project",
  belongName: "",
  hasMembers: false,
  members: [{ name: "", profileUrl: "", image: null }],
  hasInstructor: false,
  instructorName: "",
  instructorProfileUrl: "",
  stacks: ["PERN"],
  customStack: "",
  technologies: ["NestJS", "PostgreSQL", "Prisma"],
  customTechnology: "",
  images: [],
  diagramLayout: "stacked",
  diagrams: [],
  includeCaseStudy: true,
  projectName: "",
  subtitle: "",
  visibilityLabel: "Private Repository · Engineering Case Study",
  overviewText: "",
  challengeIntro: "",
  challengesText: "",
  architectureStyle: "Modular Monolith",
  architectureSummaryText: "",
  architectureLayers: [{ name: "", role: "", tech: "" }],
  evolutionText: "",
  decisions: [createEmptyDecision()],
  tradeoffs: [{ title: "", analysis: "" }],
  resultsText: "",
  validationText: "",
  metrics: [{ label: "", value: "", detail: "" }],
  techStack: [{ layer: "Backend", itemsText: "NestJS, Node.js, TypeScript" }],
  evidenceTitle: "Evidence & Verification",
  evidenceNotesText:
    "The architecture and codebase metrics are based on source-code inspection.",
};

const fieldClassName =
  "mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--text)]";
const labelClassName = "block text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]";

const splitLines = (value: string) =>
  value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

const splitParagraphs = (value: string) =>
  value
    .split(/\r?\n\s*\r?\n|\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);

function projectToForm(
  parsed: Partial<Project>,
  fallback: ProjectForm = INITIAL_FORM,
): ProjectForm {
  const cs = parsed.caseStudy;
  return {
    ...fallback,
    id: parsed.id ?? (parsed.title ? slugifyProjectId(parsed.title) : fallback.id),
    idTouched: Boolean(parsed.id),
    title: parsed.title ?? fallback.title,
    category: parsed.category ?? fallback.category,
    description: parsed.description ?? fallback.description,
    status: parsed.status ?? fallback.status,
    isPrivateRepo: parsed.isPrivateRepo ?? fallback.isPrivateRepo,
    githubFrontend: parsed.githubFrontend ?? "",
    githubBackend: parsed.githubBackend ?? "",
    liveDemo: parsed.liveDemo ?? "",
    backendServer: parsed.backendServer ?? "",
    hasBelonging: Boolean(parsed.belongsTo),
    belongType: parsed.belongsTo?.type ?? fallback.belongType,
    belongName: parsed.belongsTo?.name ?? "",
    hasMembers: Boolean(parsed.members && parsed.members.length > 0),
    members:
      parsed.members && parsed.members.length > 0
        ? parsed.members.map((m) => ({
            name: m.name,
            profileUrl: m.profileUrl ?? "",
            image: null,
          }))
        : [{ name: "", profileUrl: "", image: null }],
    hasInstructor: Boolean(parsed.instructor),
    instructorName: parsed.instructor?.name ?? "",
    instructorProfileUrl: parsed.instructor?.profileUrl ?? "",
    stacks: parsed.stack ?? fallback.stacks,
    technologies: parsed.technologies ?? fallback.technologies,
    diagramLayout: parsed.diagramLayout ?? "stacked",
    diagrams:
      parsed.diagrams && parsed.diagrams.length > 0
        ? parsed.diagrams.map((d) => ({
            title: d.title,
            description: d.description ?? "",
            embedUrl: d.embedUrl,
          }))
        : [],
    includeCaseStudy: Boolean(cs),
    projectName: cs?.projectName ?? "",
    subtitle: cs?.subtitle ?? "",
    visibilityLabel:
      cs?.visibilityLabel ?? "Private Repository · Engineering Case Study",
    overviewText: cs?.overview?.join("\n\n") ?? "",
    challengeIntro: cs?.challengeIntro ?? "",
    challengesText: cs?.challenges?.join("\n") ?? "",
    architectureStyle: cs?.architecture?.style ?? fallback.architectureStyle,
    architectureSummaryText: cs?.architecture?.summary?.join("\n\n") ?? "",
    architectureLayers:
      cs?.architecture?.layers && cs.architecture.layers.length > 0
        ? cs.architecture.layers
        : [{ name: "", role: "", tech: "" }],
    evolutionText: cs?.evolution?.join("\n\n") ?? "",
    decisions:
      cs?.decisions && cs.decisions.length > 0
        ? cs.decisions.map((d) => ({
            title: d.title,
            summary: d.summary,
            detailsText: d.details.join("\n"),
            hasTable: Boolean(d.table),
            tableHeaderLeft: d.table?.headers[0] ?? "Dimension",
            tableHeaderRight: d.table?.headers[1] ?? "Value",
            tableRowsText:
              d.table?.rows.map(([a, b]) => `${a} | ${b}`).join("\n") ?? "",
          }))
        : [createEmptyDecision()],
    tradeoffs:
      cs?.tradeoffs && cs.tradeoffs.length > 0
        ? cs.tradeoffs
        : [{ title: "", analysis: "" }],
    resultsText: cs?.results?.join("\n") ?? "",
    validationText: cs?.validation?.join("\n\n") ?? "",
    metrics:
      cs?.metrics && cs.metrics.length > 0
        ? cs.metrics
        : [{ label: "", value: "", detail: "" }],
    techStack:
      cs?.techStack && cs.techStack.length > 0
        ? cs.techStack.map((g) => ({
            layer: g.layer,
            itemsText: g.items.join(", "),
          }))
        : [{ layer: "Backend", itemsText: "" }],
    evidenceTitle: cs?.evidenceTitle ?? "Evidence & Verification",
    evidenceNotesText: cs?.evidenceNotes?.join("\n\n") ?? "",
  };
}

interface AddProjectModalProps {
  open: boolean;
  isAdmin: boolean;
  initialProject?: Project | null;
  onClose: () => void;
  onCreated: (project: Project) => void;
}

export default function AddProjectModal({
  open,
  isAdmin,
  initialProject = null,
  onClose,
  onCreated,
}: AddProjectModalProps) {
  const isEditing = Boolean(initialProject);
  const [form, setForm] = useState<ProjectForm>(() =>
    initialProject ? projectToForm(initialProject) : INITIAL_FORM,
  );
  const [activeTab, setActiveTab] = useState<ModalTab>("basics");
  const [showJsonImport, setShowJsonImport] = useState(false);
  const [jsonInput, setJsonInput] = useState("");
  const [copiedKey, setCopiedKey] = useState<"audit" | "json" | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    setForm(initialProject ? projectToForm(initialProject) : INITIAL_FORM);
    setActiveTab("basics");
    setError("");
    setShowJsonImport(false);
  }, [initialProject, open]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyPrompt = async (key: "audit" | "json", text: string) => {
    setError("");
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopiedKey(key);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 2500);
    } catch {
      setError("Could not copy the prompt. Check browser clipboard permissions.");
    }
  };

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, open]);

  if (!open) return null;

  const updateField = <Key extends keyof ProjectForm>(
    field: Key,
    value: ProjectForm[Key],
  ) => setForm((current) => ({ ...current, [field]: value }));

  const toggleListValue = (field: "stacks" | "technologies", value: string) => {
    setForm((current) => ({
      ...current,
      [field]: current[field].includes(value)
        ? current[field].filter((item) => item !== value)
        : [...current[field], value],
    }));
  };

  const addCustomChip = (
    listField: "stacks" | "technologies",
    inputField: "customStack" | "customTechnology",
  ) => {
    const raw = form[inputField].trim();
    if (!raw) return;
    setForm((current) => ({
      ...current,
      [listField]: current[listField].includes(raw)
        ? current[listField]
        : [...current[listField], raw],
      [inputField]: "",
    }));
  };

  const updateMember = (
    index: number,
    field: keyof MemberForm,
    value: string | File | null,
  ) => {
    setForm((current) => ({
      ...current,
      members: current.members.map((member, memberIndex) =>
        memberIndex === index ? { ...member, [field]: value } : member,
      ),
    }));
  };

  const handleImportJson = () => {
    setError("");
    try {
      const parsed = parseProjectObjectInput(jsonInput);
      setForm((current) => projectToForm(parsed, current));
      setShowJsonImport(false);
    } catch {
      setError(
        "Could not parse input. Paste a valid Project JSON or JS/TS object literal.",
      );
    }
  };

  const buildCaseStudy = (): ProjectCaseStudy | undefined => {
    if (!form.includeCaseStudy) return undefined;

    const overview = splitParagraphs(form.overviewText);
    const challenges = splitLines(form.challengesText);
    const architectureSummary = splitParagraphs(form.architectureSummaryText);
    const architectureLayers = form.architectureLayers.filter(
      (layer) => layer.name.trim() || layer.role.trim() || layer.tech.trim(),
    );
    const evolution = splitParagraphs(form.evolutionText);
    const decisions: CaseStudyDecision[] = form.decisions
      .filter((d) => d.title.trim() || d.summary.trim())
      .map((d) => {
        const tableRows = splitLines(d.tableRowsText)
          .map((row) => row.split("|").map((cell) => cell.trim()))
          .filter((parts) => parts.length >= 2)
          .map(([left, right]): [string, string] => [left, right]);

        return {
          title: d.title.trim(),
          summary: d.summary.trim(),
          details: splitLines(d.detailsText),
          ...(d.hasTable && tableRows.length > 0
            ? {
                table: {
                  headers: [
                    d.tableHeaderLeft.trim() || "Dimension",
                    d.tableHeaderRight.trim() || "Value",
                  ] as [string, string],
                  rows: tableRows,
                },
              }
            : {}),
        };
      });
    const tradeoffs = form.tradeoffs.filter(
      (t) => t.title.trim() || t.analysis.trim(),
    );
    const results = splitLines(form.resultsText);
    const validation = splitParagraphs(form.validationText);
    const metrics = form.metrics.filter(
      (m) => m.label.trim() || m.value.trim() || m.detail.trim(),
    );
    const techStack: CaseStudyStackGroup[] = form.techStack
      .filter((g) => g.layer.trim() && g.itemsText.trim())
      .map((g) => ({
        layer: g.layer.trim(),
        items: g.itemsText
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      }));
    const evidenceNotes = splitParagraphs(form.evidenceNotesText);

    return {
      ...(form.projectName.trim() ? { projectName: form.projectName.trim() } : {}),
      subtitle:
        form.subtitle.trim() || `${form.title.trim()} — Engineering Case Study`,
      visibilityLabel:
        form.visibilityLabel.trim() ||
        (form.isPrivateRepo
          ? "Private Repository · Engineering Case Study"
          : "Public Repository · Engineering Case Study"),
      overview: overview.length > 0 ? overview : [form.description.trim()],
      challengeIntro:
        form.challengeIntro.trim() ||
        "Engineering constraints and architectural problems addressed in this system.",
      challenges,
      architecture: {
        style: form.architectureStyle.trim() || "Modular Monolith",
        summary: architectureSummary,
        layers: architectureLayers,
      },
      decisions,
      tradeoffs,
      ...(evolution.length > 0 ? { evolution } : {}),
      results,
      ...(validation.length > 0 ? { validation } : {}),
      metrics,
      techStack,
      ...(form.evidenceTitle.trim()
        ? { evidenceTitle: form.evidenceTitle.trim() }
        : {}),
      evidenceNotes,
    };
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAdmin) return;
    if (!form.title.trim() || !form.description.trim()) {
      setActiveTab("basics");
      setError("Project title and description are required.");
      return;
    }

    setSubmitting(true);
    setError("");

    const projectId = form.id.trim() || slugifyProjectId(form.title);
    const caseStudy = buildCaseStudy();
    const diagrams: EngineeringDiagram[] = form.diagrams
      .map((d) => {
        const safeUrl = extractDiagramEmbedUrl(d.embedUrl);
        if (!safeUrl) return null;
        return {
          title: d.title.trim() || "Architecture Diagram",
          ...(d.description.trim()
            ? { description: d.description.trim() }
            : {}),
          type: "drawio" as const,
          embedUrl: safeUrl,
        };
      })
      .filter((item): item is EngineeringDiagram => item !== null);

    const localProject: Project = {
      id: projectId,
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category.trim() || "Backend Platform",
      status: form.status,
      stack: form.stacks,
      technologies: form.technologies,
      images: initialProject?.images ?? [],
      accent:
        initialProject?.accent ??
        "linear-gradient(135deg, #5b4fcf 0%, #241f5c 100%)",
      isPrivateRepo: form.isPrivateRepo,
      githubFrontend: form.githubFrontend.trim() || undefined,
      githubBackend: form.githubBackend.trim() || undefined,
      liveDemo: form.liveDemo.trim() || undefined,
      backendServer: form.backendServer.trim() || undefined,
      belongsTo:
        form.hasBelonging && form.belongName.trim()
          ? { type: form.belongType, name: form.belongName.trim() }
          : undefined,
      members: form.hasMembers
        ? form.members
            .filter((member) => member.name.trim())
            .map((member) => ({
              name: member.name.trim(),
              profileUrl: member.profileUrl.trim() || undefined,
            }))
        : undefined,
      instructor:
        form.hasInstructor && form.instructorName.trim()
          ? {
              name: form.instructorName.trim(),
              profileUrl: form.instructorProfileUrl.trim() || undefined,
            }
          : undefined,
      ...(diagrams.length > 0 ? { diagramLayout: form.diagramLayout, diagrams } : {}),
      caseStudy,
    };

    const requestBody = new FormData();
    requestBody.append("id", localProject.id);
    requestBody.append("projectTitle", localProject.title);
    requestBody.append("projectDescription", localProject.description);
    requestBody.append("category", localProject.category);
    requestBody.append("projectStatus", localProject.status);
    requestBody.append("isPrivateRepo", String(localProject.isPrivateRepo));
    requestBody.append("githubLinkForFrontEnd", form.githubFrontend);
    requestBody.append("githubLinkForBackEnd", form.githubBackend);
    requestBody.append("liveDemoLink", form.liveDemo);
    requestBody.append("backEndServerLink", form.backendServer);
    requestBody.append("hasProjectBelong", String(form.hasBelonging));
    requestBody.append("projectBelongType", form.belongType);
    requestBody.append("projectBelongName", form.belongName);
    requestBody.append("hasMembers", String(form.hasMembers));
    requestBody.append("hasInstructor", String(form.hasInstructor));
    requestBody.append("instructorName", form.instructorName);
    requestBody.append("instructorProfileLink", form.instructorProfileUrl);
    requestBody.append("stack", JSON.stringify(form.stacks));
    requestBody.append("technology", JSON.stringify(form.technologies));
    if (diagrams.length > 0) {
      requestBody.append("diagramLayout", form.diagramLayout);
      requestBody.append("diagrams", JSON.stringify(diagrams));
    }
    if (caseStudy) requestBody.append("caseStudy", JSON.stringify(caseStudy));
    requestBody.append(
      "members",
      JSON.stringify(
        form.hasMembers
          ? form.members.map((member) => ({
              memberName: member.name,
              memberLink: member.profileUrl,
            }))
          : [],
      ),
    );
    form.images.forEach((image) => requestBody.append("images", image));
    form.members.forEach((member) => {
      if (member.image) requestBody.append("memberImages", member.image);
    });

    const projectsApiUrl = resolveClientApiUrl(
      process.env.NEXT_PUBLIC_PROJECTS_API_URL,
    );

    try {
      if (projectsApiUrl) {
        const endpoint = isEditing
          ? `${projectsApiUrl}/${localProject.id}`
          : projectsApiUrl;
        const response = await fetch(endpoint, {
          method: isEditing ? "PUT" : "POST",
          credentials: "include",
          body: requestBody,
        });
        if (!response.ok) throw new Error("Project save failed");
      }

      saveCustomProject(localProject);
      onCreated(localProject);
      setForm(INITIAL_FORM);
      setActiveTab("basics");
      onClose();
    } catch {
      setError("The project could not be saved. Check your admin session and API.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/55 p-3 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-project-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] shadow-2xl">
        {/* Clean Swiss header without backdrop-blur */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface)] px-5 py-4 md:px-7">
          <div>
            <div className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
              Admin workspace · Case Study Authoring
            </div>
            <h2
              id="new-project-title"
              className="mt-1 font-display text-2xl font-black tracking-[-0.03em] text-[var(--text)]"
            >
              {isEditing
                ? "Edit project & case study"
                : "Add project & case study"}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleCopyPrompt("audit", CASE_STUDY_AUDIT_PROMPT)}
              className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 font-mono text-xs font-medium text-[var(--text)] transition-colors hover:border-[var(--text)]"
            >
              {copiedKey === "audit" ? "Copied audit ✓" : "Copy Audit Prompt"}
            </button>
            <button
              type="button"
              onClick={() => handleCopyPrompt("json", CASE_STUDY_JSON_PROMPT)}
              className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 font-mono text-xs font-medium text-[var(--text)] transition-colors hover:border-[var(--text)]"
            >
              {copiedKey === "json" ? "Copied JSON ✓" : "Copy JSON Prompt"}
            </button>
            <button
              type="button"
              onClick={() => setShowJsonImport((v) => !v)}
              className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 font-mono text-xs font-medium text-[var(--text)] transition-colors hover:border-[var(--text)]"
            >
              {showJsonImport ? "Close Import" : "Import JSON / TS"}
            </button>
            <button
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--muted)] transition-colors hover:border-[var(--text)] hover:text-[var(--text)]"
              type="button"
              aria-label="Close project form"
              onClick={onClose}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Section tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 md:px-7">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const disabled = !form.includeCaseStudy && tab.id !== "basics";
            return (
              <button
                key={tab.id}
                type="button"
                disabled={disabled}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-35 ${
                  active
                    ? "bg-[var(--text)] text-[var(--bg)]"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                <span className="font-mono text-[0.65rem]">{tab.num}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Optional JSON Import Drawer */}
        {showJsonImport && (
          <div className="border-b border-[var(--border)] bg-[var(--surface)] px-5 py-4 md:px-7">
            <label className={labelClassName}>
              Paste Project JSON or JS/TS object
              <textarea
                className={`${fieldClassName} min-h-32 font-mono text-xs`}
                placeholder='{ id: "my-project", title: "...", caseStudy: { ... } }'
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
              />
            </label>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={handleImportJson}
                className="rounded-full bg-[var(--text)] px-4 py-1.5 text-xs font-semibold text-[var(--bg)] transition-opacity hover:opacity-85"
              >
                Populate form
              </button>
            </div>
          </div>
        )}

        <form
          className="flex flex-1 flex-col overflow-hidden"
          onSubmit={handleSubmit}
          encType="multipart/form-data"
        >
          <div className="flex-1 overflow-y-auto p-5 md:p-7">
            {activeTab === "basics" && (
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="md:col-span-2">
                    <span className={labelClassName}>Project title *</span>
                    <input
                      className={fieldClassName}
                      value={form.title}
                      required
                      placeholder="e.g., Task Management System"
                      onChange={(e) => {
                        const title = e.target.value;
                        setForm((cur) => ({
                          ...cur,
                          title,
                          id: cur.idTouched ? cur.id : slugifyProjectId(title),
                        }));
                      }}
                    />
                  </label>

                  <label>
                    <span className={labelClassName}>URL Slug (id)</span>
                    <input
                      className={`${fieldClassName} font-mono`}
                      value={form.id}
                      placeholder="task-management-system"
                      onChange={(e) =>
                        setForm((cur) => ({
                          ...cur,
                          id: e.target.value,
                          idTouched: true,
                        }))
                      }
                    />
                  </label>

                  <label>
                    <span className={labelClassName}>Category</span>
                    <input
                      className={fieldClassName}
                      list="project-categories"
                      value={form.category}
                      onChange={(e) => updateField("category", e.target.value)}
                    />
                    <datalist id="project-categories">
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </label>

                  <label className="md:col-span-2">
                    <span className={labelClassName}>Summary description *</span>
                    <textarea
                      className={`${fieldClassName} min-h-24 resize-y`}
                      value={form.description}
                      required
                      placeholder="Concise, evidence-backed summary shown on /projects and the detail header."
                      onChange={(e) => updateField("description", e.target.value)}
                    />
                  </label>
                </div>

                {/* Status & Visibility */}
                <div className="grid gap-4 border-y border-[var(--border)] py-5 md:grid-cols-2">
                  <fieldset>
                    <legend className={labelClassName}>Project status</legend>
                    <div className="mt-2.5 flex flex-wrap gap-3">
                      {PROJECT_STATUSES.map((status) => (
                        <label className="flex items-center gap-2 text-sm" key={status}>
                          <input
                            type="radio"
                            name="project-status"
                            checked={form.status === status}
                            onChange={() => updateField("status", status)}
                          />
                          {status}
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <div className="space-y-2.5">
                    <span className={labelClassName}>Repository &amp; Case Study</span>
                    <label className="flex items-center gap-2.5 text-sm">
                      <input
                        type="checkbox"
                        checked={form.isPrivateRepo}
                        onChange={(e) => updateField("isPrivateRepo", e.target.checked)}
                      />
                      Private repository (show &ldquo;Private repository&rdquo; label)
                    </label>
                    <label className="flex items-center gap-2.5 text-sm">
                      <input
                        type="checkbox"
                        checked={form.includeCaseStudy}
                        onChange={(e) =>
                          updateField("includeCaseStudy", e.target.checked)
                        }
                      />
                      Include full engineering case study (Tabs 02–06)
                    </label>
                  </div>
                </div>

                {/* Stack & Technologies */}
                <div className="grid gap-6 md:grid-cols-2">
                  <fieldset>
                    <legend className={labelClassName}>Stack</legend>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {Array.from(new Set([...STACKS, ...form.stacks])).map((stack) => (
                        <label
                          key={stack}
                          className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                            form.stacks.includes(stack)
                              ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                              : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
                          }`}
                        >
                          <input
                            className="sr-only"
                            type="checkbox"
                            checked={form.stacks.includes(stack)}
                            onChange={() => toggleListValue("stacks", stack)}
                          />
                          {stack}
                        </label>
                      ))}
                    </div>
                    <div className="mt-2.5 flex gap-2">
                      <input
                        className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs"
                        placeholder="Add custom stack"
                        value={form.customStack}
                        onChange={(e) => updateField("customStack", e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => addCustomChip("stacks", "customStack")}
                        className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--text)]"
                      >
                        Add
                      </button>
                    </div>
                  </fieldset>

                  <fieldset>
                    <legend className={labelClassName}>Core technologies</legend>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {Array.from(
                        new Set([...TECHNOLOGIES, ...form.technologies]),
                      ).map((tech) => (
                        <label
                          key={tech}
                          className={`cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[0.7rem] transition-colors ${
                            form.technologies.includes(tech)
                              ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                              : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
                          }`}
                        >
                          <input
                            className="sr-only"
                            type="checkbox"
                            checked={form.technologies.includes(tech)}
                            onChange={() => toggleListValue("technologies", tech)}
                          />
                          {tech}
                        </label>
                      ))}
                    </div>
                    <div className="mt-2.5 flex gap-2">
                      <input
                        className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs"
                        placeholder="Add custom technology"
                        value={form.customTechnology}
                        onChange={(e) =>
                          updateField("customTechnology", e.target.value)
                        }
                      />
                      <button
                        type="button"
                        onClick={() =>
                          addCustomChip("technologies", "customTechnology")
                        }
                        className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--text)]"
                      >
                        Add
                      </button>
                    </div>
                  </fieldset>
                </div>

                {/* Links */}
                <div className="grid gap-4 md:grid-cols-2">
                  <label>
                    <span className={labelClassName}>Frontend GitHub URL</span>
                    <input
                      className={fieldClassName}
                      type="url"
                      placeholder="https://github.com/..."
                      value={form.githubFrontend}
                      onChange={(e) => updateField("githubFrontend", e.target.value)}
                    />
                  </label>
                  <label>
                    <span className={labelClassName}>Backend GitHub URL</span>
                    <input
                      className={fieldClassName}
                      type="url"
                      placeholder="https://github.com/..."
                      value={form.githubBackend}
                      onChange={(e) => updateField("githubBackend", e.target.value)}
                    />
                  </label>
                  <label>
                    <span className={labelClassName}>Live demo URL</span>
                    <input
                      className={fieldClassName}
                      type="url"
                      value={form.liveDemo}
                      onChange={(e) => updateField("liveDemo", e.target.value)}
                    />
                  </label>
                  <label>
                    <span className={labelClassName}>API server URL</span>
                    <input
                      className={fieldClassName}
                      type="url"
                      value={form.backendServer}
                      onChange={(e) => updateField("backendServer", e.target.value)}
                    />
                  </label>
                </div>

                {/* Optional belonging, team, instructor */}
                <div className="space-y-3 border-t border-[var(--border)] pt-4 text-sm">
                  <label className="flex items-center justify-between gap-4">
                    <span className="font-medium">
                      Belongs to a course, team, or organization
                    </span>
                    <input
                      type="checkbox"
                      checked={form.hasBelonging}
                      onChange={(e) => updateField("hasBelonging", e.target.checked)}
                    />
                  </label>
                  {form.hasBelonging && (
                    <div className="grid gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 md:grid-cols-2">
                      <select
                        className={fieldClassName}
                        value={form.belongType}
                        onChange={(e) =>
                          updateField(
                            "belongType",
                            e.target.value as (typeof BELONG_TYPES)[number],
                          )
                        }
                      >
                        {BELONG_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                      <input
                        className={fieldClassName}
                        placeholder="Organization / course name"
                        value={form.belongName}
                        onChange={(e) => updateField("belongName", e.target.value)}
                      />
                    </div>
                  )}

                  <label className="flex items-center justify-between gap-4">
                    <span className="font-medium">Add team members</span>
                    <input
                      type="checkbox"
                      checked={form.hasMembers}
                      onChange={(e) => updateField("hasMembers", e.target.checked)}
                    />
                  </label>
                  {form.hasMembers && (
                    <div className="space-y-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
                      {form.members.map((member, index) => (
                        <div key={index} className="grid gap-3 md:grid-cols-2">
                          <input
                            className={fieldClassName}
                            placeholder={`Member ${index + 1} name`}
                            value={member.name}
                            onChange={(e) =>
                              updateMember(index, "name", e.target.value)
                            }
                          />
                          <input
                            className={fieldClassName}
                            type="url"
                            placeholder="Profile URL"
                            value={member.profileUrl}
                            onChange={(e) =>
                              updateMember(index, "profileUrl", e.target.value)
                            }
                          />
                        </div>
                      ))}
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateField("members", [
                              ...form.members,
                              { name: "", profileUrl: "", image: null },
                            ])
                          }
                          className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-semibold"
                        >
                          + Add member
                        </button>
                        <button
                          type="button"
                          disabled={form.members.length === 1}
                          onClick={() =>
                            updateField("members", form.members.slice(0, -1))
                          }
                          className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-semibold disabled:opacity-40"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  )}

                  <label className="flex items-center justify-between gap-4">
                    <span className="font-medium">Add instructor / mentor</span>
                    <input
                      type="checkbox"
                      checked={form.hasInstructor}
                      onChange={(e) =>
                        updateField("hasInstructor", e.target.checked)
                      }
                    />
                  </label>
                  {form.hasInstructor && (
                    <div className="grid gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 md:grid-cols-2">
                      <input
                        className={fieldClassName}
                        placeholder="Instructor name"
                        value={form.instructorName}
                        onChange={(e) =>
                          updateField("instructorName", e.target.value)
                        }
                      />
                      <input
                        className={fieldClassName}
                        type="url"
                        placeholder="Instructor profile URL"
                        value={form.instructorProfileUrl}
                        onChange={(e) =>
                          updateField("instructorProfileUrl", e.target.value)
                        }
                      />
                    </div>
                  )}

                  {/* Engineering Diagrams (draw.io) */}
                  <div className="space-y-3 border-t border-[var(--border)] pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className={labelClassName}>
                          Engineering Diagrams (draw.io iframe)
                        </span>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          Paste a diagrams.net embed URL or full &lt;iframe&gt; snippet.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateField("diagrams", [
                            ...form.diagrams,
                            { title: "", description: "", embedUrl: "" },
                          ])
                        }
                        className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-semibold hover:border-[var(--text)]"
                      >
                        + Add diagram
                      </button>
                    </div>

                    <fieldset className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
                      <legend className={labelClassName}>
                        Diagram display layout
                      </legend>
                      <div className="mt-2 flex flex-wrap gap-5 text-xs font-medium text-[var(--text)]">
                        <label className="flex cursor-pointer items-center gap-2">
                          <input
                            type="radio"
                            name="diagram-layout"
                            checked={form.diagramLayout === "stacked"}
                            onChange={() =>
                              updateField("diagramLayout", "stacked")
                            }
                          />
                          One by one (stacked)
                        </label>
                        <label className="flex cursor-pointer items-center gap-2">
                          <input
                            type="radio"
                            name="diagram-layout"
                            checked={form.diagramLayout === "tabs"}
                            onChange={() => updateField("diagramLayout", "tabs")}
                          />
                          Switcher tabs
                        </label>
                      </div>
                    </fieldset>

                    {form.diagrams.map((diagram, idx) => (
                      <div
                        key={idx}
                        className="space-y-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs text-[var(--muted)]">
                            Diagram 0{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateField(
                                "diagrams",
                                form.diagrams.filter((_, i) => i !== idx),
                              )
                            }
                            className="text-xs text-[var(--muted)] hover:text-[var(--text)]"
                          >
                            Remove
                          </button>
                        </div>
                        <input
                          className={fieldClassName}
                          placeholder="Diagram title (e.g., Database Schema (ERD))"
                          value={diagram.title}
                          onChange={(e) =>
                            updateField(
                              "diagrams",
                              form.diagrams.map((d, i) =>
                                i === idx ? { ...d, title: e.target.value } : d,
                              ),
                            )
                          }
                        />
                        <input
                          className={fieldClassName}
                          placeholder="Short description (optional)"
                          value={diagram.description}
                          onChange={(e) =>
                            updateField(
                              "diagrams",
                              form.diagrams.map((d, i) =>
                                i === idx
                                  ? { ...d, description: e.target.value }
                                  : d,
                              ),
                            )
                          }
                        />
                        <textarea
                          className={`${fieldClassName} min-h-16 font-mono text-xs`}
                          placeholder='https://viewer.diagrams.net/... or <iframe src="https://viewer.diagrams.net/..."></iframe>'
                          value={diagram.embedUrl}
                          onChange={(e) =>
                            updateField(
                              "diagrams",
                              form.diagrams.map((d, i) =>
                                i === idx
                                  ? { ...d, embedUrl: e.target.value }
                                  : d,
                              ),
                            )
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "context" && form.includeCaseStudy && (
              <div className="space-y-5">
                <div className="grid gap-4 md:grid-cols-2">
                  <label>
                    <span className={labelClassName}>
                      Internal / Product Name (optional)
                    </span>
                    <input
                      className={fieldClassName}
                      placeholder="e.g., Suplify"
                      value={form.projectName}
                      onChange={(e) => updateField("projectName", e.target.value)}
                    />
                  </label>
                  <label>
                    <span className={labelClassName}>Visibility label</span>
                    <input
                      className={fieldClassName}
                      value={form.visibilityLabel}
                      onChange={(e) =>
                        updateField("visibilityLabel", e.target.value)
                      }
                    />
                  </label>
                  <label className="md:col-span-2">
                    <span className={labelClassName}>Case study subtitle</span>
                    <input
                      className={fieldClassName}
                      placeholder="e.g., Engineering a Collaborative Task Management Backend"
                      value={form.subtitle}
                      onChange={(e) => updateField("subtitle", e.target.value)}
                    />
                  </label>
                </div>

                <label>
                  <span className={labelClassName}>
                    01 · Project Overview (blank line between paragraphs)
                  </span>
                  <textarea
                    className={`${fieldClassName} min-h-32`}
                    placeholder="Context, users, and how the system differs from conventional apps..."
                    value={form.overviewText}
                    onChange={(e) => updateField("overviewText", e.target.value)}
                  />
                </label>

                <label>
                  <span className={labelClassName}>02 · Challenge Intro</span>
                  <textarea
                    className={`${fieldClassName} min-h-20`}
                    placeholder="High-level framing of why standard CRUD was insufficient..."
                    value={form.challengeIntro}
                    onChange={(e) => updateField("challengeIntro", e.target.value)}
                  />
                </label>

                <label>
                  <span className={labelClassName}>
                    Engineering Challenges (one per line)
                  </span>
                  <textarea
                    className={`${fieldClassName} min-h-36`}
                    placeholder="Representing shared tasks without duplicating definitions..."
                    value={form.challengesText}
                    onChange={(e) => updateField("challengesText", e.target.value)}
                  />
                </label>
              </div>
            )}

            {activeTab === "architecture" && form.includeCaseStudy && (
              <div className="space-y-6">
                <label>
                  <span className={labelClassName}>Architecture style</span>
                  <input
                    className={fieldClassName}
                    placeholder="e.g., Modular Monolith with Worker Cluster"
                    value={form.architectureStyle}
                    onChange={(e) =>
                      updateField("architectureStyle", e.target.value)
                    }
                  />
                </label>

                <label>
                  <span className={labelClassName}>
                    03 · Architecture Summary (one paragraph per line)
                  </span>
                  <textarea
                    className={`${fieldClassName} min-h-32`}
                    value={form.architectureSummaryText}
                    onChange={(e) =>
                      updateField("architectureSummaryText", e.target.value)
                    }
                  />
                </label>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={labelClassName}>Architecture Layers</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateField("architectureLayers", [
                          ...form.architectureLayers,
                          { name: "", role: "", tech: "" },
                        ])
                      }
                      className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-semibold hover:border-[var(--text)]"
                    >
                      + Add layer
                    </button>
                  </div>
                  {form.architectureLayers.map((layer, idx) => (
                    <div
                      key={idx}
                      className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-[var(--muted)]">
                          Layer 0{idx + 1}
                        </span>
                        {form.architectureLayers.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateField(
                                "architectureLayers",
                                form.architectureLayers.filter((_, i) => i !== idx),
                              )
                            }
                            className="text-xs text-[var(--muted)] hover:text-[var(--text)]"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid gap-3 md:grid-cols-2">
                        <input
                          className={fieldClassName}
                          placeholder="Layer name"
                          value={layer.name}
                          onChange={(e) =>
                            updateField(
                              "architectureLayers",
                              form.architectureLayers.map((l, i) =>
                                i === idx ? { ...l, name: e.target.value } : l,
                              ),
                            )
                          }
                        />
                        <input
                          className={fieldClassName}
                          placeholder="Tech (e.g., Node.js · Redis · BullMQ)"
                          value={layer.tech}
                          onChange={(e) =>
                            updateField(
                              "architectureLayers",
                              form.architectureLayers.map((l, i) =>
                                i === idx ? { ...l, tech: e.target.value } : l,
                              ),
                            )
                          }
                        />
                      </div>
                      <textarea
                        className={`${fieldClassName} min-h-16`}
                        placeholder="Layer responsibility..."
                        value={layer.role}
                        onChange={(e) =>
                          updateField(
                            "architectureLayers",
                            form.architectureLayers.map((l, i) =>
                              i === idx ? { ...l, role: e.target.value } : l,
                            ),
                          )
                        }
                      />
                    </div>
                  ))}
                </div>

                <label>
                  <span className={labelClassName}>
                    Architecture Evolution / Migration (optional, one paragraph per line)
                  </span>
                  <textarea
                    className={`${fieldClassName} min-h-24`}
                    value={form.evolutionText}
                    onChange={(e) => updateField("evolutionText", e.target.value)}
                  />
                </label>
              </div>
            )}

            {activeTab === "decisions" && form.includeCaseStudy && (
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className={labelClassName}>
                      04 · Key Engineering Decisions
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateField("decisions", [
                          ...form.decisions,
                          createEmptyDecision(),
                        ])
                      }
                      className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-semibold hover:border-[var(--text)]"
                    >
                      + Add decision
                    </button>
                  </div>
                  {form.decisions.map((decision, idx) => (
                    <div
                      key={idx}
                      className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-[var(--muted)]">
                          4.{idx + 1}
                        </span>
                        {form.decisions.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateField(
                                "decisions",
                                form.decisions.filter((_, i) => i !== idx),
                              )
                            }
                            className="text-xs text-[var(--muted)] hover:text-[var(--text)]"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <input
                        className={fieldClassName}
                        placeholder="Decision title"
                        value={decision.title}
                        onChange={(e) =>
                          updateField(
                            "decisions",
                            form.decisions.map((d, i) =>
                              i === idx ? { ...d, title: e.target.value } : d,
                            ),
                          )
                        }
                      />
                      <textarea
                        className={`${fieldClassName} min-h-16`}
                        placeholder="Summary"
                        value={decision.summary}
                        onChange={(e) =>
                          updateField(
                            "decisions",
                            form.decisions.map((d, i) =>
                              i === idx ? { ...d, summary: e.target.value } : d,
                            ),
                          )
                        }
                      />
                      <textarea
                        className={`${fieldClassName} min-h-20`}
                        placeholder="Supporting details (one bullet per line)"
                        value={decision.detailsText}
                        onChange={(e) =>
                          updateField(
                            "decisions",
                            form.decisions.map((d, i) =>
                              i === idx
                                ? { ...d, detailsText: e.target.value }
                                : d,
                            ),
                          )
                        }
                      />
                      <label className="flex items-center gap-2 text-xs font-medium">
                        <input
                          type="checkbox"
                          checked={decision.hasTable}
                          onChange={(e) =>
                            updateField(
                              "decisions",
                              form.decisions.map((d, i) =>
                                i === idx ? { ...d, hasTable: e.target.checked } : d,
                              ),
                            )
                          }
                        />
                        Include reference table (e.g., weights or freshness rules)
                      </label>
                      {decision.hasTable && (
                        <div className="space-y-2 border-t border-[var(--border)] pt-3">
                          <div className="grid gap-2 md:grid-cols-2">
                            <input
                              className={fieldClassName}
                              placeholder="Left header"
                              value={decision.tableHeaderLeft}
                              onChange={(e) =>
                                updateField(
                                  "decisions",
                                  form.decisions.map((d, i) =>
                                    i === idx
                                      ? { ...d, tableHeaderLeft: e.target.value }
                                      : d,
                                  ),
                                )
                              }
                            />
                            <input
                              className={fieldClassName}
                              placeholder="Right header"
                              value={decision.tableHeaderRight}
                              onChange={(e) =>
                                updateField(
                                  "decisions",
                                  form.decisions.map((d, i) =>
                                    i === idx
                                      ? { ...d, tableHeaderRight: e.target.value }
                                      : d,
                                  ),
                                )
                              }
                            />
                          </div>
                          <textarea
                            className={`${fieldClassName} min-h-20 font-mono text-xs`}
                            placeholder="Row format: Label | Value (one per line)"
                            value={decision.tableRowsText}
                            onChange={(e) =>
                              updateField(
                                "decisions",
                                form.decisions.map((d, i) =>
                                  i === idx
                                    ? { ...d, tableRowsText: e.target.value }
                                    : d,
                                ),
                              )
                            }
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="space-y-3 border-t border-[var(--border)] pt-5">
                  <div className="flex items-center justify-between">
                    <span className={labelClassName}>
                      05 · Architecture Trade-offs
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateField("tradeoffs", [
                          ...form.tradeoffs,
                          { title: "", analysis: "" },
                        ])
                      }
                      className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-semibold hover:border-[var(--text)]"
                    >
                      + Add trade-off
                    </button>
                  </div>
                  {form.tradeoffs.map((tradeoff, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-[var(--muted)]">
                          Trade-off 0{idx + 1}
                        </span>
                        {form.tradeoffs.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateField(
                                "tradeoffs",
                                form.tradeoffs.filter((_, i) => i !== idx),
                              )
                            }
                            className="text-xs text-[var(--muted)] hover:text-[var(--text)]"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <input
                        className={fieldClassName}
                        placeholder="e.g., Modular Monolith Over Microservices"
                        value={tradeoff.title}
                        onChange={(e) =>
                          updateField(
                            "tradeoffs",
                            form.tradeoffs.map((t, i) =>
                              i === idx ? { ...t, title: e.target.value } : t,
                            ),
                          )
                        }
                      />
                      <textarea
                        className={`${fieldClassName} min-h-20`}
                        placeholder="Trade-off analysis..."
                        value={tradeoff.analysis}
                        onChange={(e) =>
                          updateField(
                            "tradeoffs",
                            form.tradeoffs.map((t, i) =>
                              i === idx ? { ...t, analysis: e.target.value } : t,
                            ),
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "outcomes" && form.includeCaseStudy && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={labelClassName}>
                      Header Metrics Strip (up to 4)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateField("metrics", [
                          ...form.metrics,
                          { label: "", value: "", detail: "" },
                        ])
                      }
                      className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-semibold hover:border-[var(--text)]"
                    >
                      + Add metric
                    </button>
                  </div>
                  {form.metrics.map((metric, idx) => (
                    <div
                      key={idx}
                      className="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 md:grid-cols-3"
                    >
                      <input
                        className={fieldClassName}
                        placeholder="Value (e.g., 36 files)"
                        value={metric.value}
                        onChange={(e) =>
                          updateField(
                            "metrics",
                            form.metrics.map((m, i) =>
                              i === idx ? { ...m, value: e.target.value } : m,
                            ),
                          )
                        }
                      />
                      <input
                        className={fieldClassName}
                        placeholder="Label (e.g., Shared Abstractions)"
                        value={metric.label}
                        onChange={(e) =>
                          updateField(
                            "metrics",
                            form.metrics.map((m, i) =>
                              i === idx ? { ...m, label: e.target.value } : m,
                            ),
                          )
                        }
                      />
                      <div className="flex items-center gap-2">
                        <input
                          className={fieldClassName}
                          placeholder="Detail"
                          value={metric.detail}
                          onChange={(e) =>
                            updateField(
                              "metrics",
                              form.metrics.map((m, i) =>
                                i === idx ? { ...m, detail: e.target.value } : m,
                              ),
                            )
                          }
                        />
                        {form.metrics.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateField(
                                "metrics",
                                form.metrics.filter((_, i) => i !== idx),
                              )
                            }
                            className="mt-1.5 text-xs text-[var(--muted)] hover:text-[var(--text)]"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <label>
                  <span className={labelClassName}>
                    Concrete Implementation Results (one per line)
                  </span>
                  <textarea
                    className={`${fieldClassName} min-h-36`}
                    placeholder="Supports shared tasks with independently tracked participant progress..."
                    value={form.resultsText}
                    onChange={(e) => updateField("resultsText", e.target.value)}
                  />
                </label>

                <label>
                  <span className={labelClassName}>
                    Recorded Technical Validation (optional, one note per line)
                  </span>
                  <textarea
                    className={`${fieldClassName} min-h-24`}
                    placeholder="Benchmarks, staging tests, synthetic verification results..."
                    value={form.validationText}
                    onChange={(e) => updateField("validationText", e.target.value)}
                  />
                </label>
              </div>
            )}

            {activeTab === "verification" && form.includeCaseStudy && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={labelClassName}>Grouped Technology Stack</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateField("techStack", [
                          ...form.techStack,
                          { layer: "", itemsText: "" },
                        ])
                      }
                      className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-semibold hover:border-[var(--text)]"
                    >
                      + Add layer
                    </button>
                  </div>
                  {form.techStack.map((group, idx) => (
                    <div
                      key={idx}
                      className="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 md:grid-cols-[200px_minmax(0,1fr)_auto]"
                    >
                      <input
                        className={fieldClassName}
                        placeholder="Layer (e.g., Database)"
                        value={group.layer}
                        onChange={(e) =>
                          updateField(
                            "techStack",
                            form.techStack.map((g, i) =>
                              i === idx ? { ...g, layer: e.target.value } : g,
                            ),
                          )
                        }
                      />
                      <input
                        className={fieldClassName}
                        placeholder="Comma-separated items (e.g., MongoDB, Mongoose)"
                        value={group.itemsText}
                        onChange={(e) =>
                          updateField(
                            "techStack",
                            form.techStack.map((g, i) =>
                              i === idx ? { ...g, itemsText: e.target.value } : g,
                            ),
                          )
                        }
                      />
                      {form.techStack.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateField(
                              "techStack",
                              form.techStack.filter((_, i) => i !== idx),
                            )
                          }
                          className="mt-1.5 text-xs text-[var(--muted)] hover:text-[var(--text)]"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <label>
                  <span className={labelClassName}>Verification Section Heading</span>
                  <input
                    className={fieldClassName}
                    value={form.evidenceTitle}
                    onChange={(e) => updateField("evidenceTitle", e.target.value)}
                  />
                </label>

                <label>
                  <span className={labelClassName}>
                    Evidence &amp; Verification Notes (one paragraph per line)
                  </span>
                  <textarea
                    className={`${fieldClassName} min-h-28`}
                    value={form.evidenceNotesText}
                    onChange={(e) =>
                      updateField("evidenceNotesText", e.target.value)
                    }
                  />
                </label>
              </div>
            )}

            {error && (
              <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
                {error}
              </p>
            )}
          </div>

          {/* Solid footer bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] bg-[var(--surface)] px-5 py-4 md:px-7">
            <p className="font-mono text-xs text-[var(--muted)]">
              {isAdmin
                ? "Saves locally and posts to API when configured."
                : "Admin sign-in is required to publish."}
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[var(--border)] px-5 py-2 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--text)]"
              >
                Cancel
              </button>
              <button
                className="rounded-full bg-[var(--text)] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--bg)] transition-opacity hover:opacity-85 disabled:opacity-45"
                type="submit"
                disabled={!isAdmin || submitting}
              >
                {submitting
                  ? isEditing
                    ? "Saving..."
                    : "Publishing..."
                  : isEditing
                    ? "Save changes"
                    : "Publish project"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
