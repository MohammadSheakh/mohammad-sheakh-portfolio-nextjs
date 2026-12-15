const MAP_EMBED_URL =
  "https://www.openstreetmap.org/export/embed.html?bbox=90.397%2C23.752%2C90.445%2C23.790&layer=mapnik";

export default function LocationArea() {
  return (
    <section className="bg-[var(--surface)] px-6 py-24 md:px-12 md:py-32" id="location-area">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <div className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-purple dark:text-purple-light">
              Where I&apos;m based
            </div>
            <h2 className="s-title mt-5 font-display text-[clamp(2.8rem,5.5vw,5.2rem)] font-black leading-[0.92] tracking-[-0.05em] text-[var(--text)]">
              Around Rampura,
              <br /> Dhaka.
            </h2>
          </div>
          <div className="max-w-xl lg:justify-self-end">
            <p className="text-base leading-8 text-[var(--muted)]">
              I share the wider neighborhood so collaborators know my general
              timezone and working area—not a precise home or office location.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
              <span>Dhaka · Bangladesh</span>
              <span>UTC +06:00</span>
              <span>Area only</span>
            </div>
          </div>
        </div>

        {/* A broad map viewport communicates the neighborhood without an exact pin. */}
        <div className="relative mt-12 min-h-[480px] overflow-hidden rounded-[24px] border border-[var(--border)] bg-[#e8edf0] p-2 shadow-[0_18px_60px_rgba(15,23,42,0.06)] md:min-h-[580px]">
          <div className="absolute inset-2 overflow-hidden rounded-[18px] bg-[#e8edf0]">
            <iframe
              className="pointer-events-none h-full w-full border-0 grayscale-[0.12] saturate-[0.78] contrast-[0.96]"
              src={MAP_EMBED_URL}
              title="Approximate map of the Rampura area in Dhaka"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="pointer-events-none absolute inset-2 bg-white/10 dark:bg-slate-950/10" />
          <div className="pointer-events-none absolute left-1/2 top-1/2 size-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-purple/70 bg-purple/10 shadow-[0_0_0_28px_rgba(91,79,207,0.08),0_0_0_58px_rgba(91,79,207,0.04)] md:size-56">
            <span className="absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white bg-purple shadow-[0_4px_16px_rgba(61,53,168,0.35)]" />
          </div>

          <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/90 px-4 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-slate-700 backdrop-blur-md md:left-8 md:top-8">
            <span className="size-1.5 rounded-full bg-purple" />
            Approximate area only
          </div>

          <div className="absolute bottom-5 left-5 right-5 flex flex-col gap-4 rounded-[16px] border border-white/70 bg-white/[0.92] p-5 text-slate-900 backdrop-blur-md sm:left-auto sm:max-w-sm md:bottom-8 md:right-8">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-purple-pale text-purple">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              </span>
              <div>
                <div className="font-display text-lg font-black">Rampura area</div>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Broad neighborhood view. No exact address is published.
                </p>
              </div>
            </div>
            <a
              className="text-xs font-semibold text-slate-700 underline decoration-slate-300 underline-offset-4 hover:decoration-slate-700"
              href="https://www.openstreetmap.org/#map=14/23.771/90.421"
              target="_blank"
              rel="noreferrer"
            >
              Explore the general area ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
