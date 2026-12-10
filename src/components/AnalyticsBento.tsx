import { ArrowRight, FileCheck2, Lock, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { GatewayEntry } from '../data/gateways';
import { GatewayBadge } from './GatewayBadge';

interface AnalyticsBentoProps {
  gateways: GatewayEntry[];
  onFilterVerified: () => void;
  onInspectGateway: (gateway: GatewayEntry) => void;
  onOpenReportModal: () => void;
}

type ChartSlice = 'ALL' | 'VERIFIED' | 'ANTHROPIC' | 'WIDE' | 'DISPUTED' | 'TOP';

const CHART_SLICES: { id: ChartSlice; label: string; desc: string }[] = [
  { id: 'ALL', label: 'ALL', desc: 'All audited gateways' },
  { id: 'VERIFIED', label: 'VER', desc: 'Verified gateways' },
  { id: 'ANTHROPIC', label: 'CLD', desc: 'Anthropic-focused' },
  { id: 'WIDE', label: 'WIDE', desc: 'Wide multi-model' },
  { id: 'DISPUTED', label: 'DSP', desc: 'Disputed offers' },
  { id: 'TOP', label: 'TOP', desc: '4.0★+ rated' },
];

export function AnalyticsBento({
  gateways,
  onFilterVerified,
  onInspectGateway,
  onOpenReportModal,
}: AnalyticsBentoProps) {
  const [slice, setSlice] = useState<ChartSlice>('VERIFIED');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const chartData = useMemo(() => {
    const filtered = gateways.filter((g) => {
      if (slice === 'VERIFIED') return g.verification === 'verified';
      if (slice === 'ANTHROPIC') return g.modelType === 'anthropic';
      if (slice === 'WIDE') return g.modelType === 'wide';
      if (slice === 'DISPUTED') return g.verification === 'disputed';
      if (slice === 'TOP') return g.rating >= 4.0;
      return true;
    });

    const sorted = [...filtered].sort((a, b) => a.rating - b.rating);
    const wavePattern = [62, 54, 24, 68, 76, 58, 74, 62, 72];
    const points = sorted.map((g, i) => ({
      gateway: g,
      value: Math.max(
        22,
        Math.min(92, (g.creditUsd ?? 45) * 0.42 + wavePattern[i % wavePattern.length] * 0.55)
      ),
      rating: g.rating,
    }));

    const totalUsd = filtered.reduce((sum, g) => sum + (g.creditUsd ?? 0), 0);
    return { points, totalUsd, count: filtered.length };
  }, [gateways, slice]);

  const svgGeometry = useMemo(() => {
    const width = 440;
    const height = 176;
    const padX = 6;
    const padY = 20;

    const pts = chartData.points;
    if (pts.length === 0) return { linePath: '', areaPath: '', coords: [] };

    const expanded =
      pts.length >= 4
        ? pts
        : [
            { ...pts[0], value: 58 },
            { ...pts[0], value: 24 },
            ...pts,
            { ...pts[pts.length - 1], value: 72 },
            { ...pts[pts.length - 1], value: 64 },
          ];

    const coords = expanded.map((p, i) => {
      const x =
        expanded.length === 1
          ? width / 2
          : padX + (i / (expanded.length - 1)) * (width - padX * 2);
      const y = height - padY - (p.value / 100) * (height - padY * 2);
      return { x, y, ...p };
    });

    let linePath = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
    for (let i = 1; i < coords.length; i++) {
      const prev = coords[i - 1];
      const curr = coords[i];
      const cpX = ((prev.x + curr.x) / 2).toFixed(1);
      linePath += ` C ${cpX} ${prev.y.toFixed(1)}, ${cpX} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
    }

    const last = coords[coords.length - 1];
    const first = coords[0];
    const areaPath = `${linePath} L ${last.x.toFixed(1)} ${height} L ${first.x.toFixed(1)} ${height} Z`;

    return { linePath, areaPath, coords };
  }, [chartData.points]);

  const ledgerRows = useMemo(() => {
    return [...gateways].sort((a, b) => b.rating - a.rating).slice(0, 4);
  }, [gateways]);

  const activePoint =
    hoveredIdx !== null && svgGeometry.coords[hoveredIdx]
      ? svgGeometry.coords[hoveredIdx]
      : null;

  const currentSliceInfo = CHART_SLICES.find((s) => s.id === slice) ?? CHART_SLICES[1];

  return (
    <section id="analytics" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-22">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-[22%] h-[520px] w-[360px] rounded-full blur-[95px] opacity-85"
        style={{
          background:
            'radial-gradient(circle at 65% 50%, rgba(255, 102, 20, 0.85) 0%, rgba(214, 52, 6, 0.45) 42%, rgba(92, 16, 2, 0.14) 70%, transparent 100%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1020px] px-5 sm:px-8">
        <div className="mx-auto max-w-[540px] text-center">
          <h2 className="text-[clamp(1.85rem,3.6vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.025em] text-white">
            Built For Smarter Gateway Picks
          </h2>
          <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#A8A19C]">
            Verify free credits and restrictions before signing up.
          </p>
        </div>

        {/* Wide Marquee Specular Bento Card */}
        <div className="rw-bento-spotlight mt-11 rounded-[24px] p-6 sm:p-9">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h3 className="text-[clamp(1.45rem,2.4vw,1.95rem)] font-bold leading-[1.18] tracking-[-0.02em] text-white">
                Compare Credits Before Signing Up
              </h3>
              <p className="mt-3 text-[14px] leading-[1.6] text-[#B3ACA7]">
                Track verified signup bonuses, model coverage, and real API uptime in one place.
              </p>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={onFilterVerified}
                  className="rw-btn-ember inline-flex min-h-[42px] items-center gap-3 rounded-full py-2 pl-5 pr-2 text-[13.5px] font-semibold text-white cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Verified Offers</span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#FF4E0E]">
                    <ArrowRight className="h-3.5 w-3.5 stroke-[2.6]" />
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-[18px] bg-[#100E0E] border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                <div className="relative h-[192px] w-full pt-8">
                  <div className="pointer-events-none absolute inset-x-4 top-3 z-10 flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="text-[#9E9792]">
                      {activePoint
                        ? `${activePoint.gateway.name} · ${activePoint.gateway.bonusHeadline}`
                        : `${currentSliceInfo.desc} (${chartData.count})`}
                    </span>
                    <span className="font-mono text-[#FF7B47] tabular-nums">
                      {activePoint ? `${activePoint.rating.toFixed(1)}★ · Click to inspect` : 'Hover or focus curve'}
                    </span>
                  </div>

                  <svg
                    viewBox="0 0 440 176"
                    preserveAspectRatio="none"
                    className="h-full w-full overflow-visible"
                    role="img"
                    aria-label={`Credit distribution curve for ${currentSliceInfo.desc}`}
                  >
                    <defs>
                      <linearGradient id="rw-bento-area" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#FF5F1F" stopOpacity="0.62" />
                        <stop offset="48%" stopColor="#D63604" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#100E0E" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="rw-bento-line" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#FF7A38" />
                        <stop offset="50%" stopColor="#FF5312" />
                        <stop offset="100%" stopColor="#FF8847" />
                      </linearGradient>
                    </defs>

                    {svgGeometry.areaPath && (
                      <path d={svgGeometry.areaPath} fill="url(#rw-bento-area)" />
                    )}
                    {svgGeometry.linePath && (
                      <path
                        d={svgGeometry.linePath}
                        fill="none"
                        stroke="url(#rw-bento-line)"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    )}

                    {svgGeometry.coords.map((pt, idx) => (
                      <circle
                        key={`${pt.gateway.id}-${idx}`}
                        cx={pt.x}
                        cy={pt.y}
                        r={hoveredIdx === idx ? 5.5 : 8}
                        fill={hoveredIdx === idx ? '#FF6220' : 'transparent'}
                        stroke={hoveredIdx === idx ? '#FFFFFF' : 'transparent'}
                        strokeWidth="1.8"
                        tabIndex={0}
                        role="button"
                        aria-label={`Inspect ${pt.gateway.name} (${pt.gateway.bonusHeadline})`}
                        className="cursor-pointer focus:outline-none"
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                        onFocus={() => setHoveredIdx(idx)}
                        onBlur={() => setHoveredIdx(null)}
                        onClick={() => onInspectGateway(pt.gateway)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onInspectGateway(pt.gateway);
                          }
                        }}
                      />
                    ))}
                  </svg>
                </div>

                <div className="px-5 pb-4 pt-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    {CHART_SLICES.map((item) => {
                      const active = slice === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          title={item.desc}
                          onClick={() => {
                            setSlice(item.id);
                            setHoveredIdx(null);
                          }}
                          className={`rounded px-2 py-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] ${
                            active
                              ? 'text-[#FF6D33] font-semibold bg-[#FF4E0E]/10'
                              : 'text-[#96908B] hover:text-white'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3.5 flex items-center justify-between gap-3">
                    <span className="text-[12px] text-[#9A938E]">Identified Pool</span>
                    <span className="rounded-full bg-[#090808] border border-white/[0.1] px-3.5 py-1 font-mono text-[11.5px] font-medium text-[#E5DFDB] tabular-nums">
                      ${chartData.totalUsd.toLocaleString()}.00 USD
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lower 2-Column Bento Row */}
        <div id="audit" className="mt-6 scroll-mt-24 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rw-surface rounded-[24px] p-4 sm:p-5 flex flex-col justify-between">
            <div className="relative overflow-hidden rounded-[18px] bg-[#110F0F] border border-white/[0.08] p-5 sm:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 -top-12 h-48 opacity-85"
                style={{
                  background:
                    'radial-gradient(ellipse 68% 60% at 50% 15%, rgba(255, 92, 22, 0.42) 0%, rgba(184, 42, 4, 0.16) 52%, transparent 82%)',
                }}
              />

              <div className="relative z-10 space-y-2.5">
                {ledgerRows.map((gw, i) => {
                  const isOffsetRight = i % 2 === 1;
                  return (
                    <button
                      key={gw.id}
                      type="button"
                      onClick={() => onInspectGateway(gw)}
                      className={`flex items-center justify-between gap-3 rounded-xl bg-[#1A1615]/92 hover:bg-[#241E1C] border border-white/[0.1] px-3.5 py-2.5 text-left shadow-[0_10px_24px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] ${
                        isOffsetRight
                          ? 'ml-auto w-[90%] sm:w-[84%]'
                          : 'mr-auto w-[90%] sm:w-[84%]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <GatewayBadge
                          name={gw.name}
                          code={gw.code}
                          favicon={gw.favicon}
                          className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#2F2825] to-[#171312] border border-white/[0.12] text-[11px] font-semibold text-white"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-[13px] font-semibold text-white">
                            {gw.name}
                          </div>
                          <div className="font-mono text-[11px] text-[#ABA49F] tabular-nums">
                            {gw.verification === 'verified'
                              ? `${gw.rating.toFixed(1)}★ verified`
                              : `${gw.rating.toFixed(1)}★ ${gw.verification}`}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-mono text-[12.5px] font-semibold text-white tabular-nums">
                          {gw.creditUsd ? `$${gw.creditUsd}.00` : '300k tok'}
                        </div>
                        <div className="font-mono text-[11px] text-[#9A938E] tabular-nums">
                          {gw.totalModelCount ?? gw.models.length} models
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="px-2 pt-5 pb-1">
              <h3 className="text-[18px] font-bold tracking-tight text-white">
                Audit Ledger
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#A8A19C]">
                Click any router to view uptime curves, models, and verification notes.
              </p>
            </div>
          </div>

          <div className="rw-surface rounded-[24px] p-4 sm:p-5 flex flex-col justify-between">
            <div className="relative overflow-hidden rounded-[18px] bg-[#110F0F] border border-white/[0.08] px-5 pt-7 pb-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 -bottom-10 h-52 opacity-90"
                style={{
                  background:
                    'radial-gradient(ellipse 68% 65% at 50% 88%, rgba(255, 86, 18, 0.54) 0%, rgba(176, 38, 4, 0.2) 52%, transparent 82%)',
                }}
              />

              <div className="relative z-10 mx-auto grid max-w-[330px] grid-cols-2 gap-3.5">
                <div className="flex items-center justify-between gap-2 rounded-xl bg-[#1B1817]/95 border border-white/[0.1] px-3 py-2.5 shadow-lg">
                  <div className="space-y-0.5 min-w-0">
                    <div className="truncate text-[11px] font-semibold text-[#EAE4E0]">Login Gate</div>
                    <div className="truncate text-[10.5px] text-[#9A938E]">GitHub / Auth</div>
                  </div>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#FF6A24] to-[#E63B00] text-white shadow-[0_0_18px_rgba(255,78,14,0.65)]">
                    <Lock className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl bg-[#1B1817]/95 border border-white/[0.1] px-3 py-2.5 shadow-lg">
                  <div className="space-y-0.5 min-w-0">
                    <div className="truncate text-[11px] font-semibold text-[#EAE4E0]">Bonus Proof</div>
                    <div className="truncate text-[10.5px] text-[#9A938E]">Non-affiliate</div>
                  </div>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#FF6A24] to-[#E63B00] text-white shadow-[0_0_18px_rgba(255,78,14,0.65)]">
                    <FileCheck2 className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>

              <div className="relative z-10 mx-auto mt-1 flex max-w-[300px] flex-col items-center">
                <svg viewBox="0 0 260 56" className="h-14 w-64" fill="none" aria-hidden="true">
                  <path
                    d="M52 0 V28 C52 34 57 38 63 38 H108"
                    stroke="rgba(255, 255, 255, 0.16)"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M66 0 V20 C66 26 71 30 77 30 H108"
                    stroke="rgba(255, 255, 255, 0.09)"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M208 0 V28 C208 34 203 38 197 38 H152"
                    stroke="rgba(255, 255, 255, 0.16)"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M194 0 V20 C194 26 189 30 183 30 H152"
                    stroke="rgba(255, 255, 255, 0.09)"
                    strokeWidth="1.2"
                  />
                </svg>

                <div className="-mt-7 relative flex h-24 w-24 items-center justify-center">
                  <span className="absolute inset-0 rounded-full bg-[#FF4E0E]/16 border border-[#FF5E1F]/22" />
                  <span className="absolute inset-3 rounded-full bg-[#FF4E0E]/26 border border-[#FF6B2B]/32" />
                  <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-[#FF6D26] to-[#E63B00] text-white shadow-[0_0_34px_rgba(255,78,14,0.8)]">
                    <ShieldCheck className="h-6 w-6" />
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 px-2 pt-5 pb-1 sm:flex-row sm:items-end">
              <div>
                <h3 className="text-[18px] font-bold tracking-tight text-white">
                  Risk Protection
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#A8A19C]">
                  Unconfirmed claims stay Unverified; broken offers get flagged Disputed.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenReportModal}
                className="shrink-0 rounded-lg px-2 py-1 text-[13px] font-semibold text-[#FF6F36] hover:text-[#FF9166] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
              >
                Report →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
