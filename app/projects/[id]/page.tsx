import type { Metadata } from "next";
import Nav from "@/components/Nav";
import ProjectDetailView from "@/components/projects/ProjectDetailView";
import { INITIAL_PROJECTS } from "@/components/projects/project-data";
import ScrollToTop from "@/components/ScrollToTop";

export function generateMetadata({
  params,
}: {
  params: { id: string };
}): Metadata {
  const project = INITIAL_PROJECTS.find((item) => item.id === params.id);
  if (!project) {
    return {
      title: "Project Details — Mohammad Sheakh",
    };
  }

  return {
    title: project.caseStudy?.projectName
      ? `${project.title} (${project.caseStudy.projectName}) — Case Study | Mohammad Sheakh`
      : `${project.title} — Mohammad Sheakh`,
    description: project.description,
  };
}

export default function ProjectDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <>
      <Nav />
      <ProjectDetailView projectId={params.id} />
      <ScrollToTop />
    </>
  );
}

