import type { ReactNode } from 'react';
import {
  CALIBRATION_SCORES,
  DAO_TWIN_FEATURES,
  DAO_URLS,
} from '@/lib/home/content';
import { getMessages, isValidLocale, defaultLocale } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n';
import { PageShell } from '@/components/layout/PageShell';
import { QuorumReachChart } from '@/components/home/infographics/QuorumReachChart';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : defaultLocale;
  const m = getMessages(locale);

  return (
    <PageShell locale={locale}>
      {/* ── Hero ── */}
      <header
        className="relative overflow-hidden rounded-3xl p-7 sm:p-10"
        style={{
          background: 'radial-gradient(ellipse at 30% 0%, rgba(128,48,224,0.18) 0%, transparent 55%), radial-gradient(ellipse at 75% 100%, rgba(8,184,216,0.15) 0%, transparent 50%), radial-gradient(ellipse at 50% 50%, rgba(200,128,24,0.08) 0%, transparent 70%), #040210',
          border: '1px solid rgba(196,144,32,0.28)',
          boxShadow: '0 0 60px rgba(8,184,216,0.08), inset 0 1px 0 rgba(232,192,80,0.15)',
        }}
      >
        {/* Decorative crystal glow orbs */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div style={{ position:'absolute', top:'-40px', left:'-60px', width:'300px', height:'300px', borderRadius:'50%', background:'radial-gradient(circle, rgba(128,48,224,0.12) 0%, transparent 70%)', filter:'blur(40px)' }} />
          <div style={{ position:'absolute', bottom:'-60px', right:'-40px', width:'350px', height:'350px', borderRadius:'50%', background:'radial-gradient(circle, rgba(8,184,216,0.10) 0%, transparent 70%)', filter:'blur(50px)' }} />
          <div style={{ position:'absolute', top:'40%', left:'50%', width:'200px', height:'200px', borderRadius:'50%', background:'radial-gradient(circle, rgba(200,128,24,0.08) 0%, transparent 70%)', filter:'blur(30px)' }} />
        </div>

        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-12">
          {/* Left: text content */}
          <div className="flex-1">
            <p className="mucha-section-heading text-xs">
              Powered by AI & Web3
            </p>
            <h1 className="mt-4 max-w-4xl font-serif-display text-5xl leading-[1.06] sm:text-7xl animate-cave-shimmer">
              {m.home?.heroTitle ?? 'Parallel Earth Governance Simulator'}
            </h1>
            <p className="mt-5 max-w-3xl text-[1.15rem] leading-relaxed sm:text-[1.3rem]" style={{ color: '#B8B0D4' }}>
              Actionable governance findings from 21,869 simulation runs across 14 calibrated DAO digital twins.
            </p>

            {/* Primary CTA */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={`/${locale}/simulate`}
                className="pirate2pirate-cta inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-lg"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
                </svg>
                Enter the Pirate2Pirate
              </a>
            </div>
          </div>

          {/* Right: hero chart + crystal stat counters */}
          <div className="flex shrink-0 flex-col items-center gap-4 lg:w-[280px]">
            <div className="chart-gallery-item w-full rounded-2xl p-4" style={{ border:'1px solid rgba(196,144,32,0.22)', background:'rgba(10,4,34,0.7)' }}>
              <QuorumReachChart />
            </div>
            <div className="grid w-full grid-cols-3 gap-2 text-center">
              <div className="rounded-xl p-2.5" style={{ background:'rgba(8,184,216,0.10)', border:'1px solid rgba(64,232,255,0.18)' }}>
                <p className="crystal-stat text-xl font-bold" style={{ color:'var(--cx-sal-g)' }}>21,869</p>
                <p className="text-xs uppercase tracking-wide" style={{ color:'var(--cx-sal)' }}>Runs</p>
              </div>
              <div className="rounded-xl p-2.5" style={{ background:'rgba(128,48,224,0.10)', border:'1px solid rgba(176,104,248,0.18)' }}>
                <p className="crystal-stat text-xl font-bold" style={{ color:'var(--cx-gov-g)' }}>14</p>
                <p className="text-xs uppercase tracking-wide" style={{ color:'var(--cx-gov)' }}>DAOs</p>
              </div>
              <div className="rounded-xl p-2.5" style={{ background:'rgba(200,128,24,0.10)', border:'1px solid rgba(240,184,48,0.18)' }}>
                <p className="crystal-stat text-xl font-bold" style={{ color:'var(--cx-coun-g)' }}>25</p>
                <p className="text-xs uppercase tracking-wide" style={{ color:'var(--cx-coun)' }}>Agents</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ── Social Proof / Quick Stats ── */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-2xl px-6 py-3 text-sm" style={{ border:'1px solid rgba(196,144,32,0.20)', background:'rgba(10,4,34,0.65)', color:'#B8B0D4' }}>
        <span>Powered by <strong style={{ color:'var(--cx-coun-g)' }}>Gemini AI</strong></span>
        <span className="hidden sm:inline" style={{ color:'rgba(196,144,32,0.35)' }}>◆</span>
        <span><strong style={{ color:'var(--cx-gov-g)' }}>14</strong> DAOs calibrated to real data</span>
        <span className="hidden sm:inline" style={{ color:'rgba(196,144,32,0.35)' }}>◆</span>
        <span><strong style={{ color:'var(--cx-sal-g)' }}>21,869</strong> simulation runs</span>
      </div>

      {/* ── Digital Twins ── */}
      <section id="digital-twins" aria-labelledby="digital-twins-heading" className="mt-10 rounded-3xl border border-[var(--border-default)] bg-[var(--surface-panel)] p-7 sm:p-9">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-8">
          {/* Icon */}
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-warm-deep)]">
            <svg className="h-8 w-8 text-[var(--accent-teal)]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
            </svg>
          </div>

          <div className="flex-1">
            <h2 id="digital-twins-heading" className="font-serif-display text-3xl text-[var(--text-heading)] sm:text-4xl">
              {m.home?.digitalTwinsHeading ?? 'Digital Twins: 14 Real DAOs, Simulated'}
            </h2>
            <p className="mt-3 max-w-3xl text-[1.12rem] leading-relaxed text-[var(--text-body)] sm:text-[1.22rem]">
              {m.home?.digitalTwinsDesc ?? 'Every simulation is grounded in reality. We built digital twins of 14 major DAOs \u2014 each one calibrated against real on-chain governance data, Snapshot votes, forum activity, and token prices.'}
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-warm)] p-4">
                <p className="text-sm font-semibold uppercase tracking-wide text-[var(--accent-teal)]">What</p>
                <p className="mt-1.5 text-base leading-relaxed text-[var(--text-body-secondary)]">
                  {m.home?.digitalTwinsWhat ?? 'Each twin captures a DAO\u2019s actual governance stack: quorum thresholds, voting periods, proposal pipelines, treasury mechanics, and member archetypes.'}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-warm)] p-4">
                <p className="text-sm font-semibold uppercase tracking-wide text-[var(--accent-gold)]">How</p>
                <p className="mt-1.5 text-base leading-relaxed text-[var(--text-body-secondary)]">
                  {m.home?.digitalTwinsHow ?? 'Historical calibration profiles compiled from on-chain data drive agent behavior, proposal frequency, participation rates, and pass rates. Calibration scores average 0.85 across all 14 DAOs.'}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-warm)] p-4">
                <p className="text-sm font-semibold uppercase tracking-wide text-[var(--text-heading)]">Why</p>
                <p className="mt-1.5 text-base leading-relaxed text-[var(--text-body-secondary)]">
                  {m.home?.digitalTwinsWhy ?? 'Digital twins let researchers test counterfactual governance changes without risking real treasuries.'}
                </p>
              </div>
            </div>

            {/* DAO twin cards */}
            <div className="mt-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-warm-deep)] p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  {m.home?.digitalTwinsCategories ?? 'DeFi, Layer 2, Public Goods, Staking, Lending, Identity, Stablecoin, DEX'}
                </p>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {(m.home?.digitalTwinsDaos ?? 'Uniswap, Compound, Aave, Arbitrum, Optimism, ENS, Lido, Gitcoin, MakerDAO, Curve, Nouns, Balancer, dYdX, SushiSwap')
                  .split(', ')
                  .sort((a, b) => (CALIBRATION_SCORES[b] ?? 0) - (CALIBRATION_SCORES[a] ?? 0))
                  .map((dao) => {
                    const score = CALIBRATION_SCORES[dao];
                    const twin = DAO_TWIN_FEATURES[dao];
                    return (
                      <details
                        key={dao}
                        open
                        className="group rounded-lg border border-[var(--border-default)] bg-[var(--surface-warm)] overflow-hidden"
                      >
                        <summary className="flex cursor-pointer items-center justify-between gap-2 px-3 py-2 select-none">
                          <div className="flex items-center gap-2">
                            {DAO_URLS[dao] ? (
                              <a
                                href={DAO_URLS[dao]}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm font-semibold text-[var(--text-heading)] underline decoration-[var(--border-default)] underline-offset-2 hover:text-[var(--accent-teal)] hover:decoration-[var(--accent-teal)]"
                              >
                                {dao}
                              </a>
                            ) : (
                              <span className="text-sm font-semibold text-[var(--text-heading)]">{dao}</span>
                            )}
                            {twin && (
                              <span className="rounded px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wide bg-[var(--surface-warm-deep)] text-[var(--text-muted)]">
                                {twin.governance}
                              </span>
                            )}
                          </div>
                        </summary>
                        {twin && (
                          <div className="border-t border-[var(--border-subtle)] px-3 py-2">
                            <ul className="space-y-0.5">
                              {twin.features.map((f, i) => (
                                <li key={i} className="flex items-start gap-1.5 text-xs leading-relaxed text-[var(--text-body-secondary)]">
                                  <span className="mt-[0.35em] h-1 w-1 shrink-0 rounded-full bg-[var(--accent-teal)]" aria-hidden="true" />
                                  {f}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </details>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Transition Zone: Bridge to Simulator ── */}
      <div className="mt-12 overflow-hidden rounded-3xl bg-gradient-to-b from-[var(--surface-page)] via-[#1a1f2e] to-[#030712] px-7 py-12 text-center sm:px-10 sm:py-16">
        <p className="text-sm font-semibold uppercase tracking-[0.26em] text-cyan-400">
          Ready to explore?
        </p>
        <h2 className="mt-3 font-serif-display text-3xl text-white sm:text-4xl">
          See Governance in Motion
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-gray-400 sm:text-lg">
          14 real DAOs. 25 agent types. Every governance rule you can think of.
          Watch agents vote, delegate, and shape treasuries in the interactive Pirate2Pirate.
        </p>
        <a
          href={`/${locale}/simulate`}
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-cyan-500/25 transition hover:bg-cyan-400 hover:shadow-cyan-400/30"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
          </svg>
          Launch Simulator
        </a>
      </div>

      {/* ── Interactive Simulator ── */}
      <section id="simulator" aria-labelledby="simulator-heading" className="mt-10 mb-10 rounded-3xl border border-[var(--border-default)] bg-[var(--surface-panel)] p-7 sm:p-9">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-8">
          {/* Icon */}
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-warm-deep)]">
            <svg className="h-8 w-8 text-[var(--accent-teal)]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
            </svg>
          </div>

          <div className="flex-1">
            <h2 id="simulator-heading" className="font-serif-display text-3xl text-[var(--text-heading)] sm:text-4xl">
              Interactive Simulator
            </h2>
            <p className="mt-3 max-w-3xl text-[1.12rem] leading-relaxed text-[var(--text-body)] sm:text-[1.22rem]">
              Run your own governance experiments in real time. Pick any of the 14 calibrated DAOs, swap governance rules, toggle forum activity and black swan events, and watch the simulation unfold in the interactive Pirate2Pirate.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-warm)] p-4">
                <p className="text-sm font-semibold uppercase tracking-wide text-[var(--accent-teal)]">Live Pirate2Pirate</p>
                <p className="mt-1.5 text-base leading-relaxed text-[var(--text-body-secondary)]">
                  Agents move, vote, and form delegations in a live scene. Treasury, token price, and participation update every step.
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-warm)] p-4">
                <p className="text-sm font-semibold uppercase tracking-wide text-[var(--accent-gold)]">Counterfactual Testing</p>
                <p className="mt-1.5 text-base leading-relaxed text-[var(--text-body-secondary)]">
                  Switch between majority, quadratic, conviction, futarchy, and five other governance rules mid-run to see how outcomes change.
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-warm)] p-4">
                <p className="text-sm font-semibold uppercase tracking-wide text-[var(--text-heading)]">AI Council</p>
                <p className="mt-1.5 text-base leading-relaxed text-[var(--text-body-secondary)]">
                  Autonomous Gemini AI agents debate proposals, evaluate risk, and predict governance outcomes dynamically.
                </p>
              </div>
            </div>

            <div className="mt-6">
              <a
                href={`/${locale}/simulate`}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-teal)] px-6 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-[var(--accent-teal-hover)]"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
                </svg>
                Launch Simulator
              </a>
            </div>
          </div>
        </div>
      </section>

    </PageShell>
  );
}
