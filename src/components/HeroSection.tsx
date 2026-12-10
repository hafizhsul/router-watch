import {
  ArrowRight,
  ArrowUpDown,
  Cpu,
  Flag,
  Globe,
  Maximize2,
  Menu,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { GatewayEntry } from '../data/gateways';
import { GatewayBadge } from './GatewayBadge';
import { HeroVortex } from './HeroVortex';

interface HeroSectionProps {
  gateways: GatewayEntry[];
  monitoredCount: number;
  onExploreBoard: () => void;
  onFilterVerified: () => void;
  onOpenReportModal: () => void;
  onInspectGateway: (gateway: GatewayEntry) => void;
  onApplyEstimatorFilter: (modelQuery: string, requireNoGithub: boolean) => void;
}

type PoolTab = 'verified' | 'anthropic' | 'wide' | 'all';

const ESTIMATOR_MODELS = [
  { id: 'claude', label: 'Claude 5', full: 'Claude Opus 5', query: 'claude' },
  { id: 'gpt', label: 'GPT-5.6', full: 'GPT-5.6 Sol', query: 'gpt-5.6' },
  { id: 'deepseek', label: 'DeepSeek', full: 'DeepSeek V4', query: 'deepseek' },
  { id: 'mimo', label: 'MiMo V2.5', full: 'MiMo V2.5', query: 'mimo' },
];

const ECOSYSTEM_LOGOS = [
  { name: 'Claude Opus', query: 'claude', icon: Shield },
  { name: 'GPT-5.6 Sol', query: 'gpt-5.6', icon: Cpu },
  { name: 'DeepSeek V4', query: 'deepseek', icon: Terminal },
  { name: 'Gemini 3.6', query: 'gemini', icon: Sparkles },
  { name: 'Kimi K3', query: 'kimi', icon: Globe },
];

function MiniSparkline({ points, color = '#9A9490' }: { points: number[]; color?: string }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const span = Math.max(max - min, 1);
  const width = 54;
  const height = 18;
  const coords = points
    .map((val, idx) => {
      const x = (idx / (points.length - 1)) * width;
      const y = height - ((val - min) / span) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible" aria-hidden="true">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords}
      />
    </svg>
  );
}

export function HeroSection({
  gateways,
  monitoredCount,
  onExploreBoard,
  onFilterVerified,
  onOpenReportModal,
  onInspectGateway,
  onApplyEstimatorFilter,
}: HeroSectionProps) {
  const [poolTab, setPoolTab] = useState<PoolTab>('verified');
  const [selectedModelId, setSelectedModelId] = useState<string>('claude');
  const [noGithubOnly, setNoGithubOnly] = useState<boolean>(false);

  const totalTracked = gateways.length + monitoredCount;

  const topVerified = useMemo(() => {
    return gateways
      .filter((g) => g.verification === 'verified')
      .sort((a, b) => (b.creditUsd ?? 0) - (a.creditUsd ?? 0) || b.rating - a.rating)
      .slice(0, 3);
  }, [gateways]);

  const poolStats = useMemo(() => {
    const filtered = gateways.filter((g) => {
      if (poolTab === 'verified') return g.verification === 'verified';
      if (poolTab === 'anthropic') return g.modelType === 'anthropic';
      if (poolTab === 'wide') return g.modelType === 'wide';
      return true;
    });
    const totalUsd = filtered.reduce((sum, g) => sum + (g.creditUsd ?? 0), 0);
    const verifiedCount = filtered.filter((g) => g.verification === 'verified').length;
    const allTotalUsd = gateways.reduce((sum, g) => sum + (g.creditUsd ?? 0), 0);
    const pct = allTotalUsd > 0 ? Math.round((totalUsd / allTotalUsd) * 100) : 0;

    const curveBase =
      poolTab === 'verified'
        ? [28, 16, 48, 36, 72, 54, 70, 56, 26, 76, 86, 48, 68, 64]
        : poolTab === 'anthropic'
          ? [22, 34, 28, 56, 44, 68, 58, 72, 38, 66, 78, 52, 62, 58]
          : poolTab === 'wide'
            ? [32, 24, 52, 42, 66, 60, 76, 52, 34, 72, 82, 50, 64, 60]
            : [25, 42, 30, 62, 48, 78, 64, 56, 36, 80, 90, 54, 70, 66];

    return {
      totalUsd,
      count: filtered.length,
      verifiedCount,
      pct,
      curveBase,
    };
  }, [gateways, poolTab]);

  const estimatorResult = useMemo(() => {
    const model = ESTIMATOR_MODELS.find((m) => m.id === selectedModelId) ?? ESTIMATOR_MODELS[0];
    const matching = gateways.filter((g) => {
      if (g.verification === 'disputed') return false;
      if (noGithubOnly && g.login === 'github') return false;
      return g.models.some((m) => m.toLowerCase().includes(model.query));
    });
    const verifiedMatches = matching.filter((g) => g.verification === 'verified');
    const stackableUsd = matching.reduce((sum, g) => sum + (g.creditUsd ?? 0), 0);
    return {
      model,
      matchingCount: matching.length,
      verifiedCount: verifiedMatches.length,
      stackableUsd,
    };
  }, [gateways, selectedModelId, noGithubOnly]);

  const flankingNodes = useMemo(() => {
    const find = (id: string) => gateways.find((g) => g.id === id);
    return {
      topLeft: find('bluesminds'),
      bottomLeft: find('agent-router'),
      topRight: find('gorouter'),
      bottomRight: find('xiaomi-mimo'),
    };
  }, [gateways]);

  const centerChartPath = useMemo(() => {
    const pts = poolStats.curveBase;
    const width = 250;
    const height = 96;
    const activeEndIndex = 8;
    const coords = pts.map((v, i) => ({
      x: (i / (pts.length - 1)) * width,
      y: height - (v / 100) * (height - 16) - 8,
    }));

    const buildSmooth = (list: { x: number; y: number }[]) => {
      if (list.length < 2) return '';
      let d = `M ${list[0].x.toFixed(1)} ${list[0].y.toFixed(1)}`;
      for (let i = 1; i < list.length; i++) {
        const prev = list[i - 1];
        const curr = list[i];
        const midX = ((prev.x + curr.x) / 2).toFixed(1);
        d += ` C ${midX} ${prev.y.toFixed(1)}, ${midX} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
      }
      return d;
    };

    return {
      fullPath: buildSmooth(coords),
      activePath: buildSmooth(coords.slice(0, activeEndIndex + 1)),
      activeDot: coords[activeEndIndex],
    };
  }, [poolStats.curveBase]);

  return (
    <section
      id="overview"
      className="relative overflow-x-clip pt-24 pb-20 sm:pt-28 sm:pb-24"
    >
      <HeroVortex />

      <div className="relative z-10 mx-auto max-w-[1120px] px-5 sm:px-8">
        {/* Centered Headline + Wide-Safe Flanking Interactive Provider Pills */}
        <div className="relative mx-auto max-w-[1060px] pt-8 pb-12 text-center sm:pt-12 sm:pb-14">
          {flankingNodes.topLeft && (
            <button
              type="button"
              onClick={() => onInspectGateway(flankingNodes.topLeft!)}
              className="hidden xl:inline-flex items-center gap-3 absolute left-0 top-10 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.1] pl-4 pr-2 py-1.5 text-[12px] font-medium text-[#C5BEB9] hover:text-white backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
            >
              <span>{flankingNodes.topLeft.name}</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/[0.07] border border-white/[0.12] font-mono text-[10px] text-[#EAE4E0]">
                {flankingNodes.topLeft.code.slice(0, 2)}
              </span>
            </button>
          )}

          {flankingNodes.bottomLeft && (
            <button
              type="button"
              onClick={() => onInspectGateway(flankingNodes.bottomLeft!)}
              className="hidden xl:inline-flex items-center gap-3 absolute left-8 top-32 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.1] pl-4 pr-2 py-1.5 text-[12px] font-medium text-[#C5BEB9] hover:text-white backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
            >
              <span>{flankingNodes.bottomLeft.name}</span>
              <GatewayBadge
                name={flankingNodes.bottomLeft.name}
                code={flankingNodes.bottomLeft.code.slice(0, 2)}
                favicon={flankingNodes.bottomLeft.favicon}
                className="h-6 w-6 rounded-full bg-white/[0.07] border border-white/[0.12] text-[10px] text-[#EAE4E0]"
              />
            </button>
          )}

          {flankingNodes.topRight && (
            <button
              type="button"
              onClick={() => onInspectGateway(flankingNodes.topRight!)}
              className="hidden xl:inline-flex items-center gap-3 absolute right-0 top-10 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.1] pl-2 pr-4 py-1.5 text-[12px] font-medium text-[#C5BEB9] hover:text-white backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/[0.07] border border-white/[0.12] font-mono text-[10px] text-[#EAE4E0]">
                {flankingNodes.topRight.code.slice(0, 2)}
              </span>
              <span>{flankingNodes.topRight.name}</span>
            </button>
          )}

          {flankingNodes.bottomRight && (
            <button
              type="button"
              onClick={() => onInspectGateway(flankingNodes.bottomRight!)}
              className="hidden xl:inline-flex items-center gap-3 absolute right-8 top-32 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.1] pl-2 pr-4 py-1.5 text-[12px] font-medium text-[#C5BEB9] hover:text-white backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
            >
              <GatewayBadge
                name={flankingNodes.bottomRight.name}
                code={flankingNodes.bottomRight.code.slice(0, 2)}
                favicon={flankingNodes.bottomRight.favicon}
                className="h-6 w-6 rounded-full bg-white/[0.07] border border-white/[0.12] text-[10px] text-[#EAE4E0]"
              />
              <span>{flankingNodes.bottomRight.name}</span>
            </button>
          )}

          <h1 className="mx-auto max-w-[600px] text-[clamp(2.35rem,4.8vw,4rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.45)]">
            Free Credit For Every AI Gateway
          </h1>

          <p className="mx-auto mt-4 max-w-[460px] text-[15px] leading-[1.6] text-[#CEC7C2] sm:text-[15.5px]">
            Compare signup bonuses, models, and limits in one board.
          </p>

          <div className="mt-7 flex items-center justify-center">
            <button
              type="button"
              onClick={onExploreBoard}
              className="rw-btn-ember inline-flex min-h-[44px] items-center gap-3 rounded-full py-2 pl-5 pr-2 text-[14px] font-semibold text-white cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Browse {totalTracked} Gateways</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#FF4E0E]">
                <ArrowRight className="h-3.5 w-3.5 stroke-[2.6]" />
              </span>
            </button>
          </div>
        </div>

        {/* 3-Panel Hero Preview Triad */}
        <div className="mx-auto mt-4 grid max-w-[1020px] grid-cols-1 items-center gap-5 lg:grid-cols-12">
          {/* Left Panel: Top Verified Gateways */}
          <div className="rw-glass-left rounded-[20px] p-5 lg:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-white">Top Verified</h2>
              <button
                type="button"
                onClick={onExploreBoard}
                className="text-[12px] font-medium text-[#FF6F36] hover:text-[#FF9166] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] rounded"
              >
                See All
              </button>
            </div>

            <div className="space-y-2.5">
              {topVerified.map((gw, idx) => (
                <button
                  key={gw.id}
                  type="button"
                  onClick={() => onInspectGateway(gw)}
                  className="group flex w-full items-center justify-between gap-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] px-3 py-2.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GatewayBadge
                      name={gw.name}
                      code={gw.code}
                      favicon={gw.favicon}
                      className={`h-8 w-8 rounded-lg text-[11px] font-bold ${
                        idx === 0
                          ? 'bg-[#36407A]/45 text-[#9EB0FF] border border-[#6378FF]/30'
                          : idx === 1
                            ? 'bg-[#FF4E0E]/25 text-[#FF8757] border border-[#FF4E0E]/40'
                            : 'bg-[#0E6A85]/40 text-[#66D8FA] border border-[#38BDF8]/30'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-[12.5px] font-semibold text-white group-hover:text-[#FF7F4D] transition-colors">
                        {gw.name}
                      </div>
                      <div className="font-mono text-[11px] text-[#9E9792] tabular-nums">
                        {gw.rating.toFixed(1)}★
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 opacity-80">
                    <MiniSparkline
                      points={gw.uptimeSparkline}
                      color={idx === 1 ? '#FF7538' : '#9E9792'}
                    />
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-mono text-[12.5px] font-semibold text-white tabular-nums">
                      {gw.creditUsd ? `$${gw.creditUsd}.00` : '300k'}
                    </div>
                    <div className="font-mono text-[11px] text-[#8E8782] tabular-nums">
                      {gw.totalModelCount ?? gw.models.length} models
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Center Elevated Card */}
          <div className="rw-glass-center rounded-[22px] p-5 sm:p-6 lg:col-span-4 lg:-my-5">
            <div className="mb-4 flex items-center justify-between text-[#9E9792]">
              <button
                type="button"
                onClick={onExploreBoard}
                aria-label="Jump to full gateway board"
                title="Browse full gateway board"
                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onFilterVerified}
                  aria-label="Filter verified gateways"
                  title="Filter verified gateways"
                  className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
                >
                  <ShieldCheck className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenReportModal}
                  aria-label="Report a disputed offer"
                  title="Report a disputed offer"
                  className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
                >
                  <Flag className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Filter credit pool"
              className="mb-5 grid grid-cols-4 gap-1 rounded-xl bg-black/80 p-1 border border-white/[0.07]"
            >
              {(
                [
                  { id: 'verified', label: 'Verified' },
                  { id: 'anthropic', label: 'Claude' },
                  { id: 'wide', label: 'Wide' },
                  { id: 'all', label: 'All' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={poolTab === tab.id}
                  type="button"
                  onClick={() => setPoolTab(tab.id)}
                  className={`rounded-lg py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] ${
                    poolTab === tab.id
                      ? 'bg-[#24201E] text-white'
                      : 'text-[#8E8782] hover:text-[#EAE4E0]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-baseline gap-1.5">
              <span className="font-[var(--font-display)] text-[28px] font-bold tracking-tight text-white tabular-nums">
                ${poolStats.totalUsd.toLocaleString()}.00
              </span>
              <span className="font-mono text-[11.5px] font-medium text-[#9A938E]">USD</span>
            </div>

            <div className="my-4">
              <svg viewBox="0 0 250 96" className="h-[98px] w-full overflow-visible" role="img" aria-label={`Credit trend curve for ${poolTab} gateways`}>
                <path
                  d={centerChartPath.fullPath}
                  fill="none"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d={centerChartPath.activePath}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
                <circle
                  cx={centerChartPath.activeDot.x}
                  cy={centerChartPath.activeDot.y}
                  r="4"
                  fill="#0C0B0B"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                />
              </svg>
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.07] pt-3 text-[12px]">
              <span className="text-[#9E9792]">Verified Pool</span>
              <span className="font-mono text-[#EAE4E0] tabular-nums">
                {poolStats.verifiedCount} audited{' '}
                <span className="text-[#FF6F36]">({poolStats.pct}%)</span>
              </span>
            </div>
          </div>

          {/* Right Panel: Quick Credit Estimator */}
          <div className="rw-glass-right rounded-[20px] p-5 lg:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-white">Credit Estimator</h2>
              <button
                type="button"
                onClick={onExploreBoard}
                aria-label="Open full gateway board"
                title="Jump to gateway board"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#9E9792] hover:bg-white/[0.07] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mb-3 flex items-center justify-between gap-2 text-[11px] text-[#9A938E]">
              <span className="rounded-md bg-black/75 border border-white/[0.08] px-2 py-0.5 font-mono text-[#E2DCD8]">
                STACK
              </span>
              <span>Verified + unverified</span>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-black/60 border border-white/[0.08] px-3 py-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3B82F6]/20 text-[#86B8FF]">
                  <SlidersHorizontal className="h-3 w-3" />
                </span>
                <select
                  aria-label="Select target AI model"
                  value={selectedModelId}
                  onChange={(e) => setSelectedModelId(e.target.value)}
                  className="bg-transparent text-[12.5px] font-semibold text-white focus:outline-none cursor-pointer"
                >
                  {ESTIMATOR_MODELS.map((m) => (
                    <option key={m.id} value={m.id} className="bg-[#121010] text-white">
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono text-[13px] font-semibold text-white tabular-nums">
                  ${estimatorResult.stackableUsd}.00
                </div>
                <div className="font-mono text-[11px] text-[#9A938E] tabular-nums">
                  {estimatorResult.matchingCount} routers
                </div>
              </div>
            </div>

            <div className="relative z-10 -my-2.5 flex justify-center">
              <button
                type="button"
                onClick={() => setNoGithubOnly((prev) => !prev)}
                aria-label="Toggle GitHub login requirement"
                title="Switch between all logins and no-GitHub-required gateways"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1F1B1A] hover:bg-[#2F2826] border border-white/[0.16] text-[#E5DFDB] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-black/60 border border-white/[0.08] px-3 py-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FF4E0E]/22 text-[#FF7B47]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-semibold text-[#F0EAE6]">
                    {noGithubOnly ? 'No GitHub' : 'All Logins'}
                  </div>
                  <div className="font-mono text-[11px] text-emerald-400 tabular-nums">
                    {estimatorResult.verifiedCount} verified
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onApplyEstimatorFilter(estimatorResult.model.query, noGithubOnly)
                }
                className="rounded-lg bg-[#FF4E0E]/15 hover:bg-[#FF4E0E]/25 border border-[#FF4E0E]/35 px-2.5 py-1.5 text-[11.5px] font-semibold text-[#FF7F4D] hover:text-white transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
              >
                Filter →
              </button>
            </div>
          </div>
        </div>

        {/* 5-Item Interactive Monochrome Proof Strip */}
        <div className="mx-auto mt-16 max-w-[960px] text-center">
          <p className="text-[12.5px] text-[#9E9792]">
            Tracking{' '}
            <span className="font-semibold text-[#F0EAE6] tabular-nums">
              {totalTracked}+ AI Gateways
            </span>
          </p>
          <div className="mt-5 grid grid-cols-2 items-center justify-items-center gap-4 sm:grid-cols-5">
            {ECOSYSTEM_LOGOS.map(({ name, query, icon: Icon }) => (
              <button
                key={name}
                type="button"
                onClick={() => onApplyEstimatorFilter(query, false)}
                className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13.5px] font-semibold tracking-tight text-[#A29C98] hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded bg-white/[0.09] text-[#B8B2AE]">
                  <Icon className="h-3 w-3" />
                </span>
                <span>{name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
