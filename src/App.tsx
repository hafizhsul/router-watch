import { useEffect, useMemo, useRef, useState } from 'react';
import { AnalyticsBento } from './components/AnalyticsBento';
import {
  GatewayBoard,
  QuickFilterId,
  SortOrder,
  ViewMode,
} from './components/GatewayBoard';
import {
  CompareModal,
  GatewayDetailDrawer,
  SubmitModalSeed,
  SubmitRouterModal,
} from './components/GatewayModals';
import { HeroSection } from './components/HeroSection';
import { MonitoredDirectory } from './components/MonitoredDirectory';
import { Navbar } from './components/Navbar';
import {
  GatewayEntry,
  ModelFocus,
  MONITORED_GATEWAYS,
  PRIMARY_GATEWAYS,
} from './data/gateways';

const STORAGE_SUBMITTED_KEY = 'rw_user_submitted_gateways_v1';
const STORAGE_DISPUTES_KEY = 'rw_user_disputes_v1';

export default function App() {
  const [activeSection, setActiveSection] = useState('overview');
  const scrollLockUntilRef = useRef<number>(0);

  const [userGateways, setUserGateways] = useState<GatewayEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SUBMITTED_KEY);
      return saved ? (JSON.parse(saved) as GatewayEntry[]) : [];
    } catch {
      return [];
    }
  });

  const [userDisputes, setUserDisputes] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_DISPUTES_KEY);
      return saved ? (JSON.parse(saved) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  const [search, setSearch] = useState('');
  const [quickFilter, setQuickFilter] = useState<QuickFilterId>('all');
  const [modelFocus, setModelFocus] = useState<'all' | ModelFocus>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [inspectedGateway, setInspectedGateway] = useState<GatewayEntry | null>(null);
  const [submitModalSeed, setSubmitModalSeed] = useState<SubmitModalSeed | null>(null);

  const allPrimaryGateways = useMemo(() => {
    const merged = [...PRIMARY_GATEWAYS, ...userGateways];
    return merged.map((gw) => {
      const disputeNote = userDisputes[gw.name.toLowerCase()];
      if (!disputeNote) return gw;
      return {
        ...gw,
        verification: 'disputed' as const,
        auditNote: `${gw.auditNote} Community report: ${disputeNote}`,
      };
    });
  }, [userGateways, userDisputes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SUBMITTED_KEY, JSON.stringify(userGateways));
    } catch {
      // Ignore storage quota errors
    }
  }, [userGateways]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DISPUTES_KEY, JSON.stringify(userDisputes));
    } catch {
      // Ignore storage quota errors
    }
  }, [userDisputes]);

  useEffect(() => {
    const ids = ['overview', 'analytics', 'audit', 'gateways', 'directory'];
    const handleScroll = () => {
      if (Date.now() < scrollLockUntilRef.current) return;

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 48;
      if (atBottom) {
        setActiveSection('directory');
        return;
      }

      let current = 'overview';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    scrollLockUntilRef.current = Date.now() + 750;

    if (sectionId === 'overview') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const handleApplyEstimatorFilter = (modelQuery: string, requireNoGithub: boolean) => {
    setSearch(modelQuery);
    setModelFocus('all');
    setQuickFilter(requireNoGithub ? 'no-github' : 'all');
    scrollToSection('gateways');
  };

  const handleFilterVerified = () => {
    setSearch('');
    setModelFocus('all');
    setQuickFilter('verified');
    scrollToSection('gateways');
  };

  const handleResetFilters = () => {
    setSearch('');
    setQuickFilter('all');
    setModelFocus('all');
  };

  const handleDeleteUserGateway = (id: string) => {
    setUserGateways((prev) => prev.filter((item) => item.id !== id));
    setCompareIds((prev) => prev.filter((item) => item !== id));
  };

  const comparedGateways = useMemo(
    () => allPrimaryGateways.filter((g) => compareIds.includes(g.id)),
    [allPrimaryGateways, compareIds]
  );

  return (
    <div className="min-h-screen bg-black text-[#F5F3F1] selection:bg-[#FF4E0E]/30 selection:text-white">
      <Navbar
        activeSection={activeSection}
        onNavigate={scrollToSection}
        onOpenSubmit={() => setSubmitModalSeed({ mode: 'submit' })}
      />

      <main>
        <HeroSection
          gateways={allPrimaryGateways}
          monitoredCount={MONITORED_GATEWAYS.length}
          onExploreBoard={() => scrollToSection('gateways')}
          onFilterVerified={handleFilterVerified}
          onOpenReportModal={() => setSubmitModalSeed({ mode: 'report' })}
          onInspectGateway={setInspectedGateway}
          onApplyEstimatorFilter={handleApplyEstimatorFilter}
        />

        <AnalyticsBento
          gateways={allPrimaryGateways}
          onFilterVerified={handleFilterVerified}
          onInspectGateway={setInspectedGateway}
          onOpenReportModal={() => setSubmitModalSeed({ mode: 'report' })}
        />

        <GatewayBoard
          gateways={allPrimaryGateways}
          search={search}
          onSearchChange={setSearch}
          quickFilter={quickFilter}
          onQuickFilterChange={setQuickFilter}
          modelFocus={modelFocus}
          onModelFocusChange={setModelFocus}
          sortOrder={sortOrder}
          onSortOrderChange={setSortOrder}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          compareIds={compareIds}
          onToggleCompare={handleToggleCompare}
          onOpenCompareModal={() => setCompareModalOpen(true)}
          onClearCompare={() => setCompareIds([])}
          onInspectGateway={setInspectedGateway}
          onResetFilters={handleResetFilters}
        />

        <MonitoredDirectory
          gateways={MONITORED_GATEWAYS}
          onSuggestBonus={(gatewayName, baseUrl) =>
            setSubmitModalSeed({ mode: 'submit', gatewayName, baseUrl })
          }
        />
      </main>

      <footer className="border-t border-white/[0.08] bg-[#040404] py-12 pb-20">
        <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-[560px]">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#FF6C24] to-[#E63B00]"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M16.5 7.5A6.5 6.5 0 1 0 18.5 12"
                      stroke="#FFFFFF"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <circle cx="17.5" cy="7.5" r="2.2" fill="#FFFFFF" />
                  </svg>
                </span>
                <span className="font-[var(--font-display)] text-[15px] font-bold text-white">
                  RouterWatch
                </span>
              </div>
              <p className="mt-2.5 text-[12.5px] leading-[1.6] text-[#8E8782]">
                Outbound links include referral codes; verification status and ratings remain strictly evidence-based.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-[13px] text-[#B5AEA9]">
              <button
                type="button"
                onClick={() => scrollToSection('analytics')}
                className="hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] rounded"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('gateways')}
                className="hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] rounded"
              >
                Gateways
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('directory')}
                className="hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] rounded"
              >
                Directory
              </button>
              <button
                type="button"
                onClick={() => setSubmitModalSeed({ mode: 'submit' })}
                className="hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] rounded"
              >
                Submit Router
              </button>
            </div>
          </div>

          <div className="mt-8 border-t border-white/[0.07] pt-6 text-[12.5px] text-[#8A837E]">
            © 2026 Router Watch Index · Independent Free Credit AI Gateway Board.
          </div>
        </div>
      </footer>

      <GatewayDetailDrawer
        gateway={inspectedGateway}
        onClose={() => setInspectedGateway(null)}
        onReportDisputed={(gw) => {
          setInspectedGateway(null);
          setSubmitModalSeed({
            mode: 'report',
            gatewayName: gw.name,
            baseUrl: gw.baseUrl,
          });
        }}
        onDeleteSubmitted={handleDeleteUserGateway}
      />

      {compareModalOpen && (
        <CompareModal
          gateways={comparedGateways}
          onClose={() => setCompareModalOpen(false)}
          onRemove={(id) => {
            const next = compareIds.filter((item) => item !== id);
            setCompareIds(next);
            if (next.length === 0) setCompareModalOpen(false);
          }}
        />
      )}

      <SubmitRouterModal
        seed={submitModalSeed}
        onClose={() => setSubmitModalSeed(null)}
        onSubmitGateway={(entry) => setUserGateways((prev) => [entry, ...prev])}
        onSubmitDispute={(gatewayName, note) =>
          setUserDisputes((prev) => ({
            ...prev,
            [gatewayName.toLowerCase()]: note,
          }))
        }
      />
    </div>
  );
}
