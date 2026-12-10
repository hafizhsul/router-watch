import { ArrowUpRight, ChevronDown, ChevronUp, Flag, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MonitoredGateway } from '../data/gateways';
import { GatewayBadge } from './GatewayBadge';

interface MonitoredDirectoryProps {
  gateways: MonitoredGateway[];
  onSuggestBonus: (gatewayName: string, baseUrl: string) => void;
}

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('') || 'GW'
  );
}

function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function MonitoredDirectory({
  gateways,
  onSuggestBonus,
}: MonitoredDirectoryProps) {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return gateways;
    return gateways.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.baseUrl.toLowerCase().includes(q)
    );
  }, [gateways, query]);

  const visible = expanded || query.trim() !== '' ? filtered : filtered.slice(0, 12);

  return (
    <section id="directory" className="relative scroll-mt-24 py-16 sm:py-20 border-t border-white/[0.07]">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[520px]">
            <h2 className="text-[clamp(1.5rem,2.6vw,2.15rem)] font-bold tracking-[-0.02em] text-white">
              Monitored Directory ({gateways.length})
            </h2>
            <p className="mt-2 text-[14.5px] leading-[1.6] text-[#A8A19C]">
              Synced from the aigratis.my.id directory. No signup bonus recorded yet — check the provider site.
            </p>
          </div>

          <div className="relative w-full sm:w-[280px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#948D88]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter directory..."
              aria-label="Filter monitored directory"
              className="w-full min-h-[42px] rounded-xl bg-[#110F0E] border border-white/[0.11] pl-10 pr-9 py-2.5 text-[13.5px] text-white placeholder:text-[#8E8782] focus:border-[#FF4E0E]/70 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear directory filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-lg text-[#9E9792] hover:bg-white/[0.08] hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => {
            const domain = getDomain(item.baseUrl);
            return (
              <div
                key={item.id}
                className="rw-surface flex flex-col justify-between rounded-xl p-4 transition-colors hover:border-white/[0.16]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <GatewayBadge
                        name={item.name}
                        code={getInitials(item.name)}
                        favicon={item.favicon}
                        className="h-8 w-8 rounded-lg bg-[#1A1615] border border-white/[0.09] text-[11px] text-[#FF7F4D]"
                      />
                      <div className="min-w-0">
                        <h3 className="truncate text-[14.5px] font-semibold text-white">
                          {item.name}
                        </h3>
                        {domain && (
                          <div className="truncate font-mono text-[11px] text-[#8E8782]">
                            {domain}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="font-mono text-[12px] text-[#A8A19C] tabular-nums whitespace-nowrap shrink-0">
                      {item.modelCount} models
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-1 text-[13px] text-[#9A938E]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-3.5 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[12.5px]">
                  <button
                    type="button"
                    onClick={() => onSuggestBonus(item.name, item.baseUrl)}
                    className="inline-flex items-center gap-1.5 text-[#A29B96] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] rounded"
                  >
                    <Flag className="h-3 w-3" />
                    <span>Report bonus</span>
                  </button>

                  <a
                    href={item.signupUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#E5DFDB] hover:text-[#FF6F36] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] rounded"
                  >
                    <span>Portal</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="mt-8 rounded-xl border border-white/[0.08] bg-[#100E0D] py-10 text-center text-[14px] text-[#A8A19C]">
            No monitored gateways match &ldquo;{query}&rdquo;.
          </div>
        )}

        {query.trim() === '' && filtered.length > 12 && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#151211] hover:bg-[#1E1A18] border border-white/[0.12] px-5 py-2.5 text-[13px] font-medium text-[#F0EAE6] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
            >
              {expanded ? (
                <>
                  <span>Show fewer monitored gateways</span>
                  <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  <span>Show all {filtered.length} monitored gateways</span>
                  <ChevronDown className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
