import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onOpenSubmit: () => void;
}

const NAV_ITEMS = [
  { id: 'overview', label: 'Home' },
  { id: 'analytics', label: 'Features' },
  { id: 'audit', label: 'Audit' },
  { id: 'gateways', label: 'Gateways' },
  { id: 'directory', label: 'Directory' },
];

export function Navbar({ activeSection, onNavigate, onOpenSubmit }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 pointer-events-none transition-all duration-200 ${
        scrolled ? 'px-4 pt-3 sm:px-6' : 'px-5 pt-4 sm:px-8'
      }`}
    >
      <div
        className={`pointer-events-auto mx-auto flex items-center justify-between gap-4 sm:gap-8 transition-all duration-200 ${
          scrolled
            ? 'max-w-[960px] rounded-full bg-[#13100F]/90 border border-white/[0.12] px-4 py-2 shadow-[0_18px_48px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-xl'
            : 'max-w-[1120px] rounded-full border border-transparent px-0 py-0 bg-transparent'
        }`}
      >
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('overview');
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] rounded-full pl-1"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#FF6C24] to-[#E63B00] shadow-[0_0_22px_rgba(255,78,14,0.55)]"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path
                d="M16.5 7.5A6.5 6.5 0 1 0 18.5 12"
                stroke="#FFFFFF"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <circle cx="17.5" cy="7.5" r="2.2" fill="#FFFFFF" />
            </svg>
          </span>
          <span className="font-[var(--font-display)] text-[16px] font-semibold tracking-tight text-white">
            RouterWatch
          </span>
        </a>

        {/* Zone 2: Navigation Dock Links */}
        <nav
          aria-label="Primary navigation"
          className={`hidden md:flex items-center gap-1 rounded-full transition-all duration-200 ${
            scrolled
              ? 'bg-transparent border border-transparent p-0 shadow-none'
              : 'bg-white/[0.05] border border-white/[0.11] p-1 shadow-[0_12px_36px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-xl'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className={`px-4 py-1.5 text-[12.5px] font-medium rounded-full transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] ${
                  isActive
                    ? 'bg-gradient-to-b from-[#FF6624] to-[#EE4205] text-white shadow-[0_4px_18px_rgba(255,78,14,0.55),inset_0_1px_0_rgba(255,255,255,0.28)]'
                    : 'text-[#CFC9C5] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Right Pill Action Button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSubmit}
            className={`hidden sm:inline-flex items-center justify-center rounded-full px-4 py-1.5 text-[12.5px] font-medium text-[#F5F2F0] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] ${
              scrolled
                ? 'bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.14]'
                : 'bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.12] hover:border-white/[0.24] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-xl'
            }`}
          >
            Submit Router
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] border border-white/12 text-[#F5F2F0] cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Floating Drawer */}
      {mobileOpen && (
        <div className="pointer-events-auto md:hidden mx-auto mt-2 max-w-[960px] rounded-2xl border border-white/[0.11] bg-[#13100F]/95 shadow-[0_18px_48px_rgba(0,0,0,0.85)] backdrop-blur-xl px-4 py-4">
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#FF4E0E] text-white'
                      : 'text-[#B5AFAB] hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenSubmit();
              }}
              className="mt-2 w-full rounded-xl border border-white/12 bg-white/[0.06] px-4 py-2.5 text-sm font-medium text-white cursor-pointer"
            >
              Submit Router
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
