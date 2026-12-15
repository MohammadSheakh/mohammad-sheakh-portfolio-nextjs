import Image from "next/image";

const SPECIALTIES = ["Node.js", "NestJS", "TypeScript", "Real-time systems"];

export default function HeroV2() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-[var(--bg)] px-6 pb-16 pt-36 md:px-14 md:pb-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[var(--border)]" />
      <div className="mx-auto grid w-full max-w-7xl items-center gap-16 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)] lg:gap-20">
        <div>
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Available for backend opportunities
          </div>

          <h1 className="mt-8 max-w-5xl font-display text-[clamp(3.4rem,7.4vw,7rem)] font-black leading-[0.9] tracking-[-0.055em] text-[var(--text)]">
            Backend systems
            <span className="block text-purple dark:text-purple-light">
              built to hold.
            </span>
          </h1>

          <div className="mt-9 grid max-w-3xl gap-8 border-l-2 border-purple pl-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <p className="max-w-2xl text-base leading-8 text-[var(--muted)] md:text-lg">
              I&apos;m Mohammad Sheakh, a backend developer building dependable
              APIs, real-time services, and asynchronous workflows for products
              that need to perform beyond the demo.
            </p>
            <span className="font-mono text-xs leading-6 text-[var(--muted)]">
              Dhaka, Bangladesh
              <br />
              UTC +06:00
            </span>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <a
              className="inline-flex items-center justify-center rounded-full bg-[var(--text)] px-7 py-3.5 text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-80"
              href="#work"
            >
              View selected work
              <span className="ml-2" aria-hidden="true">↗</span>
            </a>
            <a
              className="inline-flex items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-7 py-3.5 text-sm font-semibold text-[var(--text)] transition-colors hover:border-[var(--text)]"
              href="mailto:mohammad.sheakh@gmail.com"
            >
              Start a conversation
            </a>
          </div>

          <div className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[var(--border)] pt-6">
            <span className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
              Core stack
            </span>
            {SPECIALTIES.map((specialty) => (
              <span className="text-sm font-medium text-[var(--text)]" key={specialty}>
                {specialty}
              </span>
            ))}
          </div>
        </div>

        {/* Portrait and concise identity details balance the technical message. */}
        <div className="mx-auto w-full max-w-[430px] lg:justify-self-end">
          <div className="relative mx-auto aspect-square w-[min(78vw,340px)]">
            <div className="absolute inset-0 rounded-full border border-[var(--border)] bg-[var(--surface)]" />
            <div className="absolute inset-3 rounded-full border border-[var(--border)]" />
            <div className="absolute inset-5 overflow-hidden rounded-full bg-[#dfe8f2] dark:bg-[#18212b]">
              <Image
                src="/mohammad-sheakh-portrait-cutout.png"
                alt="Mohammad Sheakh, backend developer"
                fill
                priority
                sizes="(max-width: 1024px) 340px, 380px"
                className="scale-[1.03] object-cover object-[center_23%]"
              />
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 border-y border-[var(--border)] py-5">
            <div className="border-r border-[var(--border)] pr-5">
              <div className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                Focus
              </div>
              <div className="mt-2 text-sm font-semibold text-[var(--text)]">
                Backend engineering
              </div>
            </div>
            <div className="pl-5">
              <div className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                Approach
              </div>
              <div className="mt-2 text-sm font-semibold text-[var(--text)]">
                Production-minded
              </div>
            </div>
          </div>
        </div>
      </div>

      <a
        className="absolute bottom-6 left-6 hidden items-center gap-3 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)] md:flex md:left-14"
        href="#about"
      >
        <span className="h-px w-9 bg-[var(--border)]" />
        Continue
      </a>
    </section>
  );
}
