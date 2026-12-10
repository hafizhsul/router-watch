import {
  AlertTriangle,
  ArrowDown,
  ArrowUpDown,
  ArrowUpRight,
  Check,
  CheckCircle2,
  GitCompareArrows,
  HelpCircle,
  LayoutGrid,
  RotateCcw,
  Search,
  Star,
  Table as TableIcon,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { GatewayEntry, ModelFocus, VerificationStatus } from '../data/gateways';
import { GatewayBadge } from './GatewayBadge';

export type QuickFilterId =
  | 'all'
  | 'verified'
  | 'claude'
  | 'agents'
  | 'deepseek'
  | 'no-github';

export type SortOrder = 'featured' | 'credit' | 'rating' | 'name';
export type ViewMode = 'grid' | 'table';

interface GatewayBoardProps {
  gateways: GatewayEntry[];
  search: string;
  onSearchChange: (value: string) => void;
  quickFilter: QuickFilterId;
  onQuickFilterChange: (value: QuickFilterId) => void;
  modelFocus: 'all' | ModelFocus;
  onModelFocusChange: (value: 'all' | ModelFocus) => void;
  sortOrder: SortOrder;
  onSortOrderChange: (value: SortOrder) => void;
  viewMode: ViewMode;
  onViewModeChange: (value: ViewMode) => void;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onOpenCompareModal: () => void;
  onClearCompare: () => void;
  onInspectGateway: (gateway: GatewayEntry) => void;
  onResetFilters: () => void;
}

const QUICK_FILTERS: { id: QuickFilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'verified', label: 'Verified Only' },
  { id: 'claude', label: 'Claude Opus' },
  { id: 'agents', label: 'Coding Agents' },
  { id: 'deepseek', label: 'DeepSeek V4' },
  { id: 'no-github', label: 'No GitHub' },
];

export function StatusIndicator({ status }: { status: VerificationStatus }) {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-400 whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>Verified</span>
      </span>
    );
  }
  if (status === 'disputed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-rose-400 whitespace-nowrap">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        <span>Disputed</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-amber-400 whitespace-nowrap">
      <HelpCircle className="h-3.5 w-3.5 shrink-0" />
      <span>Unverified</span>
    </span>
  );
}

function loginLabel(login: GatewayEntry['login']) {
  if (login === 'github') return 'GitHub login';
  if (login === 'google') return 'Google login';
  return 'Open signup';
}

export function GatewayBoard({
  gateways,
  search,
  onSearchChange,
  quickFilter,
  onQuickFilterChange,
  modelFocus,
  onModelFocusChange,
  sortOrder,
  onSortOrderChange,
  viewMode,
  onViewModeChange,
  compareIds,
  onToggleCompare,
  onOpenCompareModal,
  onClearCompare,
  onInspectGateway,
  onResetFilters,
}: GatewayBoardProps) {
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filteredGateways = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = gateways.filter((g) => {
      if (modelFocus !== 'all' && g.modelType !== modelFocus) return false;
      if (quickFilter === 'verified' && g.verification !== 'verified') return false;
      if (
        quickFilter === 'claude' &&
        !g.models.some((m) => m.toLowerCase().includes('claude'))
      ) {
        return false;
      }
      if (quickFilter === 'agents' && !g.codingAgentsOnly) return false;
      if (
        quickFilter === 'deepseek' &&
        !g.models.some((m) => m.toLowerCase().includes('deepseek'))
      ) {
        return false;
      }
      if (quickFilter === 'no-github' && g.login === 'github') return false;

      if (q) {
        const haystack = [
          g.name,
          g.category,
          g.description,
          g.bonusHeadline,
          g.restrictionNote,
          ...g.models,
          ...g.constraints,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortOrder === 'credit') {
        return (b.creditUsd ?? -1) - (a.creditUsd ?? -1) || b.rating - a.rating;
      }
      if (sortOrder === 'rating') {
        return b.rating - a.rating || (b.creditUsd ?? -1) - (a.creditUsd ?? -1);
      }
      if (sortOrder === 'name') {
        return a.name.localeCompare(b.name);
      }
      const score = (g: GatewayEntry) =>
        (g.verification === 'verified' ? 100 : g.verification === 'unverified' ? 30 : 10) +
        (g.featured ? 20 : 0) +
        g.rating * 5;
      return score(b) - score(a);
    });
  }, [gateways, search, quickFilter, modelFocus, sortOrder]);

  const selectedGateways = useMemo(
    () => gateways.filter((g) => compareIds.includes(g.id)),
    [gateways, compareIds]
  );

  const hasActiveFilters =
    search.trim() !== '' || quickFilter !== 'all' || modelFocus !== 'all';

  return (
    <section id="gateways" className="relative scroll-mt-24 py-16 sm:py-22 border-t border-white/[0.06]">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="mx-auto max-w-[540px] text-center">
          <h2 className="text-[clamp(1.85rem,3.4vw,2.7rem)] font-bold tracking-[-0.025em] text-white">
            Gateway Board
          </h2>
          <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#A8A19C]">
            Compare welcome credits, models, and signup rules.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-2 gap-6 border-y border-white/[0.08] py-5 sm:grid-cols-4">
          <div>
            <div className="text-[12px] text-[#9E9792]">Gateways</div>
            <div className="mt-1 font-[var(--font-display)] text-[24px] font-bold text-white tabular-nums">
              {gateways.length}
            </div>
            <div className="mt-0.5 text-[12px] text-[#8E8782] tabular-nums">
              {gateways.filter((g) => g.verification === 'verified').length} verified
            </div>
          </div>
          <div>
            <div className="text-[12px] text-[#9E9792]">Total Credits</div>
            <div className="mt-1 font-[var(--font-display)] text-[24px] font-bold text-white tabular-nums">
              ${gateways.reduce((s, g) => s + (g.creditUsd ?? 0), 0).toLocaleString()}
            </div>
            <div className="mt-0.5 text-[12px] text-[#8E8782]">Tracked offers</div>
          </div>
          <div>
            <div className="text-[12px] text-[#9E9792]">Verified Pool</div>
            <div className="mt-1 font-[var(--font-display)] text-[24px] font-bold text-[#FF6F36] tabular-nums">
              $
              {gateways
                .filter((g) => g.verification === 'verified')
                .reduce((s, g) => s + (g.creditUsd ?? 0), 0)
                .toLocaleString()}
            </div>
            <div className="mt-0.5 text-[12px] text-[#8E8782]">Confirmed</div>
          </div>
          <div>
            <div className="text-[12px] text-[#9E9792]">Disputed</div>
            <div className="mt-1 font-[var(--font-display)] text-[24px] font-bold text-white tabular-nums">
              {Math.round(
                (gateways.filter((g) => g.verification === 'disputed').length /
                  Math.max(gateways.length, 1)) *
                  100
              )}
              %
            </div>
            <div className="mt-0.5 text-[12px] text-[#8E8782] tabular-nums">
              {gateways.filter((g) => g.verification === 'disputed').length} flagged
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 max-w-[440px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#948D88]" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search gateway or model..."
                aria-label="Search gateways or models"
                className="w-full min-h-[42px] rounded-xl bg-[#110F0E] border border-white/[0.11] pl-10 pr-10 py-2.5 text-[14px] text-white placeholder:text-[#8E8782] focus:border-[#FF4E0E]/70 focus:outline-none transition-colors"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-lg text-[#9E9792] hover:bg-white/[0.08] hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-white/[0.12] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-[#8E8782] sm:inline-block"
                >
                  /
                </kbd>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="Filter by model catalog focus"
                value={modelFocus}
                onChange={(e) => onModelFocusChange(e.target.value as 'all' | ModelFocus)}
                className="min-h-[42px] rounded-xl bg-[#110F0E] border border-white/[0.11] px-3.5 py-2 text-[13px] text-[#EAE4E0] focus:border-[#FF4E0E]/70 focus:outline-none cursor-pointer"
              >
                <option value="all" className="bg-[#121010]">Any model family</option>
                <option value="wide" className="bg-[#121010]">Wide multi-model</option>
                <option value="anthropic" className="bg-[#121010]">Anthropic only</option>
                <option value="chinese" className="bg-[#121010]">Chinese models</option>
              </select>

              <select
                aria-label="Sort gateways"
                value={sortOrder}
                onChange={(e) => onSortOrderChange(e.target.value as SortOrder)}
                className="min-h-[42px] rounded-xl bg-[#110F0E] border border-white/[0.11] px-3.5 py-2 text-[13px] text-[#EAE4E0] focus:border-[#FF4E0E]/70 focus:outline-none cursor-pointer"
              >
                <option value="featured" className="bg-[#121010]">Sort: Featured</option>
                <option value="credit" className="bg-[#121010]">Sort: Highest Credit</option>
                <option value="rating" className="bg-[#121010]">Sort: Top Rated</option>
                <option value="name" className="bg-[#121010]">Sort: Name A–Z</option>
              </select>

              <div
                role="group"
                aria-label="Display layout"
                className="inline-flex min-h-[42px] items-center rounded-xl bg-[#110F0E] border border-white/[0.11] p-1"
              >
                <button
                  type="button"
                  onClick={() => onViewModeChange('grid')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] ${
                    viewMode === 'grid'
                      ? 'bg-[#26201E] text-white'
                      : 'text-[#9E9792] hover:text-white'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>Cards</span>
                </button>
                <button
                  type="button"
                  onClick={() => onViewModeChange('table')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] ${
                    viewMode === 'table'
                      ? 'bg-[#26201E] text-white'
                      : 'text-[#9E9792] hover:text-white'
                  }`}
                >
                  <TableIcon className="h-3.5 w-3.5" />
                  <span>Audit Table</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_FILTERS.map((f) => {
                const active = quickFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onQuickFilterChange(f.id)}
                    className={`min-h-[34px] rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] ${
                      active
                        ? 'bg-[#FF4E0E] text-white'
                        : 'bg-[#12100F] text-[#B5AEA9] hover:bg-[#1C1816] hover:text-white border border-white/[0.08]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-[#B0A9A4] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="text-[12.5px] text-[#9E9792] tabular-nums">
              {filteredGateways.length} of {gateways.length} gateways
            </div>
          </div>
        </div>

        {filteredGateways.length === 0 ? (
          <div className="rw-surface mt-8 rounded-2xl px-6 py-16 text-center">
            <p className="text-[16px] font-semibold text-white">
              No matching gateways.
            </p>
            <p className="mt-1.5 text-[14px] text-[#A8A19C]">
              Try clearing your search or filters.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 rounded-full bg-[#FF4E0E] hover:bg-[#FF6624] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredGateways.map((gw) => {
              const isSelected = compareIds.includes(gw.id);
              const visibleModels = gw.models.slice(0, 3);
              const extraModels = gw.models.length - visibleModels.length;

              return (
                <article
                  key={gw.id}
                  className={`rw-surface group flex flex-col justify-between rounded-2xl p-5 sm:p-6 transition-colors duration-150 hover:border-white/[0.18] ${
                    isSelected ? 'ring-1 ring-[#FF4E0E]/75 border-[#FF4E0E]/55' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <GatewayBadge
                          name={gw.name}
                          code={gw.code}
                          favicon={gw.favicon}
                          className="h-10 w-10 rounded-xl bg-[#1A1615] border border-white/[0.09] text-[12px] text-[#F5F2F0]"
                        />
                        <div className="min-w-0">
                          <h3 className="truncate text-[16px] font-semibold text-white">
                            {gw.name}
                          </h3>
                          <div className="mt-0.5 text-[12px] text-[#9A938E]">
                            {loginLabel(gw.login)}
                          </div>
                        </div>
                      </div>
                      <StatusIndicator status={gw.verification} />
                    </div>

                    <div className="mt-4 flex items-baseline justify-between border-y border-white/[0.07] py-3">
                      <div>
                        <div className="text-[11px] text-[#96908B]">Bonus</div>
                        <div className="mt-0.5 font-[var(--font-display)] text-[21px] font-bold tracking-tight text-white tabular-nums">
                          {gw.bonusHeadline}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] text-[#96908B]">Rating</div>
                        <div className="mt-0.5 inline-flex items-center gap-1 font-mono text-[15px] font-semibold text-[#F5F2F0] tabular-nums">
                          <Star className="h-3.5 w-3.5 fill-[#FF5E1F] text-[#FF5E1F]" />
                          <span>{gw.rating.toFixed(1)}</span>
                        </div>
                      </div>
                    </div>

                    <p className="mt-3.5 line-clamp-2 text-[13px] leading-[1.55] text-[#B5AEA9]">
                      {gw.restrictionNote}
                    </p>

                    <div className="mt-3 font-mono text-[11.5px] leading-relaxed text-[#9E9792]">
                      {visibleModels.join(' · ')}
                      {extraModels > 0 && (
                        <span className="text-[#FF7F4D]"> +{extraModels}</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-2 pt-4 border-t border-white/[0.07]">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onInspectGateway(gw)}
                        className="min-h-[34px] rounded-lg bg-white/[0.06] hover:bg-white/[0.12] px-3 py-1.5 text-[12.5px] font-medium text-[#F0EAE6] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleCompare(gw.id)}
                        disabled={!isSelected && compareIds.length >= 3}
                        className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] ${
                          isSelected
                            ? 'bg-[#FF4E0E]/20 text-[#FF8757] border border-[#FF4E0E]/45 cursor-pointer'
                            : compareIds.length >= 3
                              ? 'text-[#6E6763] cursor-not-allowed'
                              : 'text-[#A8A19C] hover:text-white hover:bg-white/[0.06] cursor-pointer'
                        }`}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5" />}
                        <span>{isSelected ? 'Added' : 'Compare'}</span>
                      </button>
                    </div>

                    <a
                      href={gw.signupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${gw.name} signup page`}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2 text-[13px] font-semibold text-[#FF6F36] hover:text-[#FF9166] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
                    >
                      <span>Visit</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rw-surface mt-7 overflow-hidden rounded-2xl">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.09] bg-white/[0.025] text-[12px] font-medium text-[#A8A19C]">
                    <th className="py-3.5 pl-5 pr-3">
                      <button
                        type="button"
                        onClick={() => onSortOrderChange('name')}
                        className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer"
                      >
                        <span>Gateway</span>
                        {sortOrder === 'name' ? (
                          <ArrowDown className="h-3.5 w-3.5 text-[#FF6F36]" />
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-60" />
                        )}
                      </button>
                    </th>
                    <th className="px-3 py-3.5">Audit Status</th>
                    <th className="px-3 py-3.5">
                      <button
                        type="button"
                        onClick={() => onSortOrderChange('credit')}
                        className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer"
                      >
                        <span>Claimed Bonus</span>
                        {sortOrder === 'credit' ? (
                          <ArrowDown className="h-3.5 w-3.5 text-[#FF6F36]" />
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-60" />
                        )}
                      </button>
                    </th>
                    <th className="px-3 py-3.5">Access Rule</th>
                    <th className="px-3 py-3.5">Primary Models</th>
                    <th className="px-3 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onSortOrderChange('rating')}
                        className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer"
                      >
                        <span>Rating</span>
                        {sortOrder === 'rating' ? (
                          <ArrowDown className="h-3.5 w-3.5 text-[#FF6F36]" />
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-60" />
                        )}
                      </button>
                    </th>
                    <th className="py-3.5 pl-3 pr-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-[13px]">
                  {filteredGateways.map((gw) => {
                    const isSelected = compareIds.includes(gw.id);
                    return (
                      <tr key={gw.id} className="transition-colors hover:bg-white/[0.03]">
                        <td className="py-3.5 pl-5 pr-3">
                          <button
                            type="button"
                            onClick={() => onInspectGateway(gw)}
                            className="flex items-center gap-2.5 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] rounded-lg"
                          >
                            <GatewayBadge
                              name={gw.name}
                              code={gw.code}
                              favicon={gw.favicon}
                              className="h-8 w-8 rounded-lg bg-[#1A1615] border border-white/[0.09] text-[11px] text-[#F5F2F0]"
                            />
                            <div>
                              <div className="font-semibold text-white group-hover:text-[#FF7F4D] transition-colors">
                                {gw.name}
                              </div>
                              <div className="text-[11.5px] text-[#9A938E]">{gw.category}</div>
                            </div>
                          </button>
                        </td>
                        <td className="px-3 py-3.5">
                          <StatusIndicator status={gw.verification} />
                        </td>
                        <td className="px-3 py-3.5 font-mono font-semibold text-white tabular-nums whitespace-nowrap">
                          {gw.bonusHeadline}
                        </td>
                        <td className="px-3 py-3.5 text-[#B5AEA9] whitespace-nowrap">
                          {loginLabel(gw.login)}
                        </td>
                        <td className="px-3 py-3.5 max-w-[260px]">
                          <div className="truncate font-mono text-[12px] text-[#A8A19C]">
                            {gw.models.slice(0, 3).join(' · ')}
                          </div>
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono font-semibold text-white tabular-nums">
                          {gw.rating.toFixed(1)}
                        </td>
                        <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => onToggleCompare(gw.id)}
                              disabled={!isSelected && compareIds.length >= 3}
                              className={`text-[12.5px] font-medium transition-colors cursor-pointer ${
                                isSelected
                                  ? 'text-[#FF6F36]'
                                  : 'text-[#A29B96] hover:text-white'
                              }`}
                            >
                              {isSelected ? 'Added' : 'Compare'}
                            </button>
                            <a
                              href={gw.signupUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#FF6F36] hover:text-[#FF9166]"
                            >
                              <span>Visit</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {selectedGateways.length > 0 && (
        <div className="fixed bottom-4 inset-x-0 z-30 mx-auto max-w-[760px] px-4 pointer-events-none">
          <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#13100F]/95 border border-[#FF4E0E]/40 px-4 py-2.5 shadow-[0_18px_48px_rgba(0,0,0,0.85)] backdrop-blur-xl">
            <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[#F5F2F0]">
              <GitCompareArrows className="h-4 w-4 text-[#FF6F36] shrink-0" />
              <span className="font-medium text-[#BDB6B1]">Compare:</span>
              {selectedGateways.map((gw) => (
                <span
                  key={gw.id}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/[0.07] px-2 py-0.5 text-[12px] font-medium text-white"
                >
                  <span>{gw.name}</span>
                  <button
                    type="button"
                    onClick={() => onToggleCompare(gw.id)}
                    aria-label={`Remove ${gw.name} from comparison`}
                    className="text-[#A8A19C] hover:text-white cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onClearCompare}
                className="text-[12px] font-medium text-[#A8A19C] hover:text-white cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                disabled={selectedGateways.length < 2}
                onClick={onOpenCompareModal}
                className={`rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                  selectedGateways.length >= 2
                    ? 'rw-btn-ember text-white cursor-pointer'
                    : 'bg-white/[0.08] text-[#8E8782] cursor-not-allowed'
                }`}
              >
                {selectedGateways.length < 2
                  ? 'Select 1 more'
                  : `Compare (${selectedGateways.length})`}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
