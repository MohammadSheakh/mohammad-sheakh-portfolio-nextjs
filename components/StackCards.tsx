"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import WaveCanvas from "./WaveCanvas";

const PROJECTS = [
  {
    id: "alora-rental",
    num: "01 / 04",
    tag: "2026 · Active",
    title: "Alora Rental",
    desc: "Multi-role apartment management platform. Owners, renters, crews, agents and admin — unified under one API. Billing, maintenance flows, and document management.",
    pills: ["NestJS", "Prisma", "PostgreSQL", "TypeScript"],
    color: "#7B6FDD",
    color2: "#5B4FCF",
    hasCaseStudy: false,
  },
  {
    id: "task-management-system",
    num: "02 / 04",
    tag: "2025–2026",
    title: "Task Management System",
    desc: "Collaborative task backend (Suplify) for individuals, families, and educational teams. Independent participant progress via TaskProgress collections, Stripe & RevenueCat webhooks, BullMQ workers, and Socket.IO across cluster workers.",
    pills: ["Express.js", "MongoDB", "BullMQ", "Socket.IO"],
    color: "#22cc88",
    color2: "#0F766E",
    hasCaseStudy: true,
  },
  {
    id: "suplify-health-platform",
    num: "03 / 04",
    tag: "2025",
    title: "Suplify — Health Platform",
    desc: "Healthcare, fitness, and wellness backend across 23 modules and 46 route prefixes. Appointment reservations with BullMQ expiry jobs, Stripe billing across five purchase flows, practitioner wallets, and Socket.IO + Redis Pub/Sub across cluster workers.",
    pills: ["Express.js", "MongoDB", "BullMQ", "Stripe"],
    color: "#F97316",
    color2: "#ea580c",
    hasCaseStudy: true,
  },
  {
    id: "kaaj-bd",
    num: "04 / 04",
    tag: "2025",
    title: "Kaaj BD — Service Marketplace",
    desc: "Multi-role marketplace for service providers and users. Real-time chat, Agora audio calling, and a generic inheritance architecture that cut code duplication by 70%.",
    pills: ["Express.js", "MongoDB", "Agora", "Socket.io"],
    color: "#3B82F6",
    color2: "#2563EB",
    hasCaseStudy: false,
  },
];

export default function StackCards() {
  const wrapRef = useRef<HTMLDivElement>(null);

  // Pin each project until the following card arrives, then fade it into depth.
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLDivElement>(".sc");
      const stickPosition = "top 100px";

      gsap.set(cards, {
        force3D: true,
        transformOrigin: "center center",
        backfaceVisibility: "hidden",
      });

      cards.forEach((card, index) => {
        const nextCard = cards[index + 1];
        if (!nextCard) return;

        ScrollTrigger.create({
          trigger: card,
          start: stickPosition,
          end: stickPosition,
          endTrigger: nextCard,
          pin: true,
          pinSpacing: false,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        });

        gsap.to(card, {
          scale: 0.9,
          autoAlpha: 0,
          ease: "none",
          overwrite: "auto",
          scrollTrigger: {
            trigger: nextCard,
            start: "top bottom",
            end: stickPosition,
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        });
      });
    });

    const refreshFrame = window.requestAnimationFrame(() =>
      ScrollTrigger.refresh(),
    );

    return () => {
      window.cancelAnimationFrame(refreshFrame);
      ctx.revert();
    };
  }, []);

  return (
    <section className="bg-[#0a0a0a] py-28" id="work">
      <div className="mb-20 px-6 md:px-12">
        <div className="mb-3 text-[0.68rem] font-semibold uppercase tracking-[3px] text-white/40">
          Selected projects
        </div>
        <h2 className="s-title mb-8 font-display text-[clamp(2.5rem,5vw,4rem)] font-black leading-[0.95] tracking-[-2.5px] text-white">
          Work that shipped.
        </h2>
      </div>

      {/* Project wrappers control the distance between each pinned card. */}
      <div className="relative" ref={wrapRef}>
        {PROJECTS.map((p, i) => (
          <div
            className="stack-card-outer flex min-h-[68vh] items-center py-3"
            style={{ zIndex: i + 1 }}
            key={p.title}
          >
            <div className="sc mx-6 grid min-h-[400px] w-[calc(100%_-_3rem)] origin-center grid-cols-1 items-center gap-12 rounded-3xl border border-[#1f1f1f] bg-[#111] px-6 pb-12 will-change-[transform,opacity] md:mx-12 md:w-[calc(100%_-_6rem)] md:grid-cols-[1fr_1.1fr] md:px-12">
              <div>
                <span className="mb-8 block pt-8 font-mono text-[0.72rem] tracking-[2px] text-[#444]">
                  {p.num}
                </span>
                <span className="mb-5 inline-block rounded-full border border-[#2a2a2a] bg-[#1a1a1a] px-3 py-1 text-[0.68rem] uppercase tracking-[2px] text-[#666]">
                  {p.tag}
                </span>
                <h3 className="mb-4 font-display text-[clamp(1.5rem,3vw,2.2rem)] font-black leading-none tracking-[-1px] text-white">
                  {p.title}
                </h3>
                <p className="mb-7 text-[0.85rem] leading-7 text-[#555]">
                  {p.desc}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {p.pills.map((pill) => (
                    <span
                      className="rounded-lg border border-[#222] bg-[#151515] px-2.5 py-1 font-mono text-[0.72rem] text-[#444]"
                      key={pill}
                    >
                      {pill}
                    </span>
                  ))}
                </div>
                <div className="mt-6">
                  <Link
                    href={`/projects/${p.id}`}
                    className="inline-flex items-center gap-2 rounded-full border border-[#2a2a2a] bg-[#171717] px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-white/40 hover:bg-[#222]"
                  >
                    {p.hasCaseStudy ? "Read case study" : "View details"}
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
              <div className="relative h-60 overflow-hidden rounded-2xl border border-[#1a1a1a] bg-[#0a0a0a] p-6">
                <WaveCanvas color={p.color} color2={p.color2} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
