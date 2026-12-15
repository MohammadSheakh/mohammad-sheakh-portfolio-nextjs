const PROFILE_FACTS = [
  { value: "1+", label: "Years building products" },
  { value: "4+", label: "Projects delivered" },
  { value: "3.73", label: "BSc CSE CGPA" },
];

const WORKING_PRINCIPLES = [
  {
    number: "01",
    title: "Clear boundaries",
    description: "APIs and modules with explicit responsibilities and predictable contracts.",
  },
  {
    number: "02",
    title: "Operational awareness",
    description: "Failures, retries, logs, and deployment concerns considered during design.",
  },
  {
    number: "03",
    title: "Useful documentation",
    description: "System diagrams and decisions that make collaboration and maintenance easier.",
  },
];

export default function AboutV2() {
  return (
    <section className="bg-[var(--surface)] px-6 py-24 md:px-14 md:py-32" id="about">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-24">
          <div>
            <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
              About Mohammad
            </div>
            <h2 className="s-title mt-5 max-w-2xl font-display text-[clamp(2.8rem,5.8vw,5.4rem)] font-black leading-[0.92] tracking-[-0.05em] text-[var(--text)]">
              Engineering with the whole system in view.
            </h2>
          </div>

          <div className="lg:pt-8">
            <p className="text-xl leading-9 text-[var(--text)] md:text-2xl md:leading-10">
              I work on the infrastructure behind digital products—where data,
              business rules, integrations, and real-time behavior meet.
            </p>
            <p className="mt-6 max-w-3xl text-base leading-8 text-[var(--muted)]">
              My experience includes health, marketplace, rental, and task
              management platforms. I care about solutions that are understandable
              to the next engineer, observable in production, and proportionate to
              the actual problem.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                className="inline-flex items-center rounded-full bg-[var(--text)] px-6 py-3 text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-80"
                href="#exp"
              >
                View experience
              </a>
              <a
                className="inline-flex items-center rounded-full border border-[var(--border)] px-6 py-3 text-sm font-semibold text-[var(--text)] transition-colors hover:border-[var(--text)]"
                href="mailto:mohammad.sheakh@gmail.com"
              >
                Contact me
              </a>
            </div>
          </div>
        </div>

        {/* Measurable context and working principles replace decorative bento cards. */}
        <div className="mt-20 border-y border-[var(--border)]">
          <div className="grid md:grid-cols-3">
            {PROFILE_FACTS.map((fact, index) => (
              <div
                className={`py-8 md:px-8 md:py-10 ${index > 0 ? "border-t border-[var(--border)] md:border-l md:border-t-0" : ""}`}
                key={fact.label}
              >
                <div className="font-display text-4xl font-black tracking-[-0.04em] text-[var(--text)] md:text-5xl">
                  {fact.value}
                </div>
                <div className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                  {fact.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-20 grid gap-10 lg:grid-cols-[0.6fr_1.4fr] lg:gap-20">
          <div>
            <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
              How I work
            </div>
            <h3 className="mt-4 font-display text-3xl font-black tracking-[-0.04em] text-[var(--text)] md:text-4xl">
              Practical principles,
              <br /> not process theatre.
            </h3>
          </div>

          <div>
            {WORKING_PRINCIPLES.map((principle) => (
              <div
                className="grid gap-4 border-b border-[var(--border)] py-6 first:pt-0 sm:grid-cols-[52px_190px_minmax(0,1fr)] sm:items-start"
                key={principle.number}
              >
                <span className="font-mono text-xs text-[var(--muted)]">
                  {principle.number}
                </span>
                <h4 className="font-display text-lg font-black text-[var(--text)]">
                  {principle.title}
                </h4>
                <p className="text-sm leading-7 text-[var(--muted)]">
                  {principle.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
