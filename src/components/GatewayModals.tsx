import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Copy,
  Flag,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { GatewayEntry, LoginRequirement, ModelFocus } from '../data/gateways';
import { GatewayBadge } from './GatewayBadge';
import { StatusIndicator } from './GatewayBoard';

function useModalBehavior(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);
}

/* 1. Gateway Detail Drawer */
interface DetailDrawerProps {
  gateway: GatewayEntry | null;
  onClose: () => void;
  onReportDisputed: (gateway: GatewayEntry) => void;
  onDeleteSubmitted?: (id: string) => void;
}

export function GatewayDetailDrawer({
  gateway,
  onClose,
  onReportDisputed,
  onDeleteSubmitted,
}: DetailDrawerProps) {
  const [copied, setCopied] = useState(false);
  useModalBehavior(Boolean(gateway), onClose);

  if (!gateway) return null;

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(gateway.signupUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/78 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-gateway-title"
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full max-w-[520px] flex-col justify-between overflow-y-auto bg-[#0D0B0B] border-l border-white/[0.11] p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <GatewayBadge
                name={gateway.name}
                code={gateway.code}
                favicon={gateway.favicon}
                className="h-11 w-11 rounded-xl bg-[#191514] border border-white/[0.1] text-[13px] text-white"
              />
              <div>
                <h2 id="drawer-gateway-title" className="text-[20px] font-bold text-white">
                  {gateway.name}
                </h2>
                <div className="mt-1 flex items-center gap-2 text-[12.5px] text-[#A29B96]">
                  <span>{gateway.category}</span>
                  <span aria-hidden="true">·</span>
                  <StatusIndicator status={gateway.verification} />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close gateway details"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[#D5CFCB] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-4 border-y border-white/[0.08] py-4">
            <div>
              <div className="text-[11.5px] text-[#9A938E]">Signup Offer</div>
              <div className="mt-1 font-[var(--font-display)] text-[18px] font-bold text-white tabular-nums">
                {gateway.bonusHeadline}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[#9A938E]">Audit Rating</div>
              <div className="mt-1 inline-flex items-center gap-1 font-mono text-[16px] font-semibold text-white tabular-nums">
                <Star className="h-3.5 w-3.5 fill-[#FF5E1F] text-[#FF5E1F]" />
                <span>{gateway.rating.toFixed(1)}</span>
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[#9A938E]">Last Verified</div>
              <div className="mt-1 text-[13.5px] font-medium text-[#E5DFDB]">
                {gateway.lastChecked}
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <h3 className="text-[12px] font-semibold text-[#A29B96]">Offer Summary</h3>
              <p className="mt-1.5 text-[14px] leading-[1.65] text-[#E2DCD8]">
                {gateway.description}
              </p>
            </div>

            <div>
              <h3 className="text-[12px] font-semibold text-[#A29B96]">
                Independent Audit Notes
              </h3>
              <p className="mt-1.5 rounded-xl bg-[#141110] border border-white/[0.08] p-3.5 text-[13.5px] leading-[1.6] text-[#CBC4BF]">
                {gateway.auditNote}
              </p>
            </div>

            <div>
              <h3 className="text-[12px] font-semibold text-[#A29B96]">
                Restrictions &amp; Eligibility
              </h3>
              <ul className="mt-2 space-y-1.5 text-[13.5px] text-[#DBD5D1]">
                {gateway.constraints.map((c) => (
                  <li key={c} className="flex items-start gap-2">
                    <span aria-hidden="true" className="text-[#FF6F36] shrink-0">–</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[12px] font-semibold text-[#A29B96]">
                Tracked Models ({gateway.models.length})
              </h3>
              <div className="mt-2 font-mono text-[12px] leading-[1.85] text-[#D8D2CE]">
                {gateway.models.join(' · ')}
              </div>
            </div>

            <div>
              <h3 className="text-[12px] font-semibold text-[#A29B96]">Endpoint Portal</h3>
              <div className="mt-1.5 flex items-center justify-between gap-2 rounded-xl bg-[#141110] border border-white/[0.08] px-3.5 py-2.5">
                <span className="truncate font-mono text-[12px] text-[#CBC4BF]">
                  {gateway.signupUrl}
                </span>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-[#F0EAE6] hover:text-[#FF6F36] shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E] rounded"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onReportDisputed(gateway)}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#A8A19C] hover:text-rose-400 transition-colors cursor-pointer"
            >
              <Flag className="h-3.5 w-3.5" />
              <span>Report issue</span>
            </button>

            {gateway.userSubmitted && onDeleteSubmitted && (
              <button
                type="button"
                onClick={() => {
                  onDeleteSubmitted(gateway.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>

          <a
            href={gateway.signupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rw-btn-ember inline-flex min-h-[40px] items-center gap-2 rounded-full px-5 py-2 text-[13.5px] font-semibold text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>Visit Gateway</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}

/* 2. Side-by-Side Comparison Modal */
interface CompareModalProps {
  gateways: GatewayEntry[];
  onClose: () => void;
  onRemove: (id: string) => void;
}

export function CompareModal({ gateways, onClose, onRemove }: CompareModalProps) {
  useModalBehavior(gateways.length > 0, onClose);

  if (gateways.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[920px] max-h-[88vh] overflow-y-auto rounded-3xl bg-[#0E0C0C] border border-white/[0.11] p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id="compare-modal-title" className="text-[20px] font-bold text-white">
              Side-by-Side Gateway Comparison
            </h2>
            <p className="mt-1 text-[13.5px] text-[#A29B96]">
              Compare verified signup credit, access gates, and frontier model access.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[#D5CFCB] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-white/[0.09]">
                <th className="w-[160px] py-3 pr-4 text-[12px] font-medium text-[#A29B96]">
                  Attribute
                </th>
                {gateways.map((gw) => (
                  <th key={gw.id} className="px-4 py-3 align-top">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[15px] font-bold text-white">{gw.name}</span>
                      <button
                        type="button"
                        onClick={() => onRemove(gw.id)}
                        className="text-[11.5px] font-normal text-[#A29B96] hover:text-white cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              <tr>
                <td className="py-3.5 pr-4 text-[#A29B96]">Audit Status</td>
                {gateways.map((gw) => (
                  <td key={gw.id} className="px-4 py-3.5">
                    <StatusIndicator status={gw.verification} />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 text-[#A29B96]">Signup Offer</td>
                {gateways.map((gw) => (
                  <td key={gw.id} className="px-4 py-3.5 font-mono font-semibold text-white tabular-nums">
                    {gw.bonusHeadline}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 text-[#A29B96]">Audit Rating</td>
                {gateways.map((gw) => (
                  <td key={gw.id} className="px-4 py-3.5 font-mono text-[#FF7F4D] tabular-nums">
                    {gw.rating.toFixed(1)} / 5.0
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 text-[#A29B96]">Login Gate</td>
                {gateways.map((gw) => (
                  <td key={gw.id} className="px-4 py-3.5 text-[#E5DFDB] capitalize">
                    {gw.login === 'any' ? 'Open signup' : `${gw.login} required`}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 text-[#A29B96]">Constraints</td>
                {gateways.map((gw) => (
                  <td key={gw.id} className="px-4 py-3.5 text-[#C5BEB9]">
                    {gw.constraints.join(' · ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 text-[#A29B96]">Key Models</td>
                {gateways.map((gw) => (
                  <td key={gw.id} className="px-4 py-3.5 font-mono text-[12px] leading-relaxed text-[#B5AEA9]">
                    {gw.models.join(' · ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 pr-4 text-[#A29B96]">Portal</td>
                {gateways.map((gw) => (
                  <td key={gw.id} className="px-4 py-4">
                    <a
                      href={gw.signupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#FF6F36] hover:text-[#FF9166]"
                    >
                      <span>Visit gateway</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* 3. Submit Router / Report Disputed Modal */
export interface SubmitModalSeed {
  mode: 'submit' | 'report';
  gatewayName?: string;
  baseUrl?: string;
}

interface SubmitRouterModalProps {
  seed: SubmitModalSeed | null;
  onClose: () => void;
  onSubmitGateway: (entry: GatewayEntry) => void;
  onSubmitDispute: (gatewayName: string, note: string) => void;
}

export function SubmitRouterModal({
  seed,
  onClose,
  onSubmitGateway,
  onSubmitDispute,
}: SubmitRouterModalProps) {
  const [mode, setMode] = useState<'submit' | 'report'>(seed?.mode ?? 'submit');
  const [name, setName] = useState(seed?.gatewayName ?? '');
  const [baseUrl, setBaseUrl] = useState(seed?.baseUrl ?? '');
  const [bonusHeadline, setBonusHeadline] = useState('');
  const [creditUsd, setCreditUsd] = useState('');
  const [modelsText, setModelsText] = useState('');
  const [login, setLogin] = useState<LoginRequirement>('any');
  const [modelType, setModelType] = useState<ModelFocus>('wide');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState('');

  useModalBehavior(Boolean(seed), onClose);

  useEffect(() => {
    if (!seed) return;
    setMode(seed.mode);
    setName(seed.gatewayName ?? '');
    setBaseUrl(seed.baseUrl ?? '');
    setBonusHeadline('');
    setCreditUsd('');
    setModelsText('');
    setNotes('');
    setError('');
    setSubmittedMessage('');
  }, [seed]);

  if (!seed) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter a gateway name.');
      return;
    }

    if (mode === 'report') {
      if (notes.trim().length < 8) {
        setError('Please describe the discrepancy or expired credit terms.');
        return;
      }
      onSubmitDispute(name.trim(), notes.trim());
      setSubmittedMessage(
        `Dispute note recorded for ${name.trim()}. It is now highlighted on your board.`
      );
      return;
    }

    const trimmedUrl = baseUrl.trim();
    if (!/^https?:\/\/.+\..+/.test(trimmedUrl)) {
      setError('Please enter a valid portal URL starting with https://');
      return;
    }
    if (!bonusHeadline.trim()) {
      setError('Please summarize the free signup bonus (e.g. "$25 welcome credit").');
      return;
    }

    const parsedUsd = creditUsd.trim() ? Number(creditUsd) : null;
    const models = modelsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const code =
      name
        .trim()
        .replace(/[^A-Za-z0-9]/g, '')
        .slice(0, 3)
        .toUpperCase() || 'NEW';

    const newEntry: GatewayEntry = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      code,
      category: 'API routers',
      description:
        notes.trim() ||
        `${bonusHeadline.trim()} submitted by community contributor. Pending independent verification.`,
      bonusHeadline: bonusHeadline.trim(),
      restrictionNote:
        login === 'github'
          ? 'GitHub login required · Community submitted'
          : login === 'google'
            ? 'Google login · Community submitted'
            : 'Open registration · Community submitted',
      constraints: [
        login === 'github'
          ? 'GitHub signup'
          : login === 'google'
            ? 'Google signup'
            : 'Open signup',
        'Community submitted',
      ],
      models: models.length > 0 ? models : ['OpenAI-compatible catalog'],
      modelType,
      login,
      verification: 'unverified',
      creditUsd: parsedUsd !== null && !Number.isNaN(parsedUsd) ? parsedUsd : null,
      rating: 3.5,
      featured: false,
      baseUrl: trimmedUrl,
      signupUrl: trimmedUrl,
      auditNote:
        notes.trim() || 'Submitted via Router Watch board; awaiting independent audit check.',
      lastChecked: 'Just now',
      uptimeSparkline: [75, 76, 78, 77, 79, 80, 81, 82],
      userSubmitted: true,
    };

    onSubmitGateway(newEntry);
    setSubmittedMessage(
      `${newEntry.name} has been added to your Gateway Board as Unverified pending audit.`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[540px] max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0E0C0C] border border-white/[0.11] p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <h2 id="submit-modal-title" className="text-[20px] font-bold text-white">
            {mode === 'submit' ? 'Contribute an AI Gateway' : 'Report Disputed Offer'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[#D5CFCB] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4E0E]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-[#080707] p-1 border border-white/[0.08]">
          <button
            type="button"
            onClick={() => {
              setMode('submit');
              setError('');
              setSubmittedMessage('');
            }}
            className={`rounded-lg py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
              mode === 'submit' ? 'bg-[#241E1C] text-white' : 'text-[#A29B96] hover:text-white'
            }`}
          >
            Submit New Router
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('report');
              setError('');
              setSubmittedMessage('');
            }}
            className={`rounded-lg py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
              mode === 'report' ? 'bg-[#241E1C] text-white' : 'text-[#A29B96] hover:text-white'
            }`}
          >
            Report Disputed
          </button>
        </div>

        {submittedMessage ? (
          <div className="mt-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-5 text-center">
            <p className="text-[14px] font-medium text-emerald-300">{submittedMessage}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 rounded-full bg-white text-[#0A0909] px-5 py-2 text-[13px] font-semibold cursor-pointer"
            >
              Return to Board
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-[12.5px] font-medium text-[#B8B0AA]">
                Gateway Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. OpenRouter, NovaGate"
                className="mt-1.5 w-full rounded-xl bg-[#151211] border border-white/[0.11] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#847D78] focus:border-[#FF4E0E]/70 focus:outline-none"
              />
            </div>

            {mode === 'submit' ? (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[12.5px] font-medium text-[#B8B0AA]">
                      Signup URL
                    </label>
                    <input
                      type="url"
                      value={baseUrl}
                      onChange={(e) => setBaseUrl(e.target.value)}
                      placeholder="https://example.com/signup"
                      className="mt-1.5 w-full rounded-xl bg-[#151211] border border-white/[0.11] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#847D78] focus:border-[#FF4E0E]/70 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-medium text-[#B8B0AA]">
                      Bonus Summary
                    </label>
                    <input
                      type="text"
                      value={bonusHeadline}
                      onChange={(e) => setBonusHeadline(e.target.value)}
                      placeholder="e.g. $25 welcome credit"
                      className="mt-1.5 w-full rounded-xl bg-[#151211] border border-white/[0.11] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#847D78] focus:border-[#FF4E0E]/70 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-[12.5px] font-medium text-[#B8B0AA]">
                      USD Value (opt.)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={creditUsd}
                      onChange={(e) => setCreditUsd(e.target.value)}
                      placeholder="25"
                      className="mt-1.5 w-full rounded-xl bg-[#151211] border border-white/[0.11] px-3.5 py-2.5 font-mono text-[14px] text-white placeholder:text-[#847D78] focus:border-[#FF4E0E]/70 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-medium text-[#B8B0AA]">
                      Login Gate
                    </label>
                    <select
                      value={login}
                      onChange={(e) => setLogin(e.target.value as LoginRequirement)}
                      className="mt-1.5 w-full rounded-xl bg-[#151211] border border-white/[0.11] px-3 py-2.5 text-[13.5px] text-white focus:border-[#FF4E0E]/70 focus:outline-none"
                    >
                      <option value="any">Open signup</option>
                      <option value="github">GitHub only</option>
                      <option value="google">Google login</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-medium text-[#B8B0AA]">
                      Catalog Focus
                    </label>
                    <select
                      value={modelType}
                      onChange={(e) => setModelType(e.target.value as ModelFocus)}
                      className="mt-1.5 w-full rounded-xl bg-[#151211] border border-white/[0.11] px-3 py-2.5 text-[13.5px] text-white focus:border-[#FF4E0E]/70 focus:outline-none"
                    >
                      <option value="wide">Wide multi-model</option>
                      <option value="anthropic">Anthropic only</option>
                      <option value="chinese">Chinese models</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[12.5px] font-medium text-[#B8B0AA]">
                    Key Models (comma separated)
                  </label>
                  <input
                    type="text"
                    value={modelsText}
                    onChange={(e) => setModelsText(e.target.value)}
                    placeholder="Claude Opus 5, GPT-5.6 Sol, DeepSeek V4"
                    className="mt-1.5 w-full rounded-xl bg-[#151211] border border-white/[0.11] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#847D78] focus:border-[#FF4E0E]/70 focus:outline-none"
                  />
                </div>
              </>
            ) : null}

            <div>
              <label className="block text-[12.5px] font-medium text-[#B8B0AA]">
                {mode === 'submit'
                  ? 'Constraints & Verification Notes'
                  : 'Dispute Evidence (expired bonus, hidden paywall, broken API)'}
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  mode === 'submit'
                    ? 'Mention account-age limits, daily check-in rules, or coding-agent restrictions...'
                    : 'Explain what happened when you tested signup credits or API endpoints...'
                }
                className="mt-1.5 w-full rounded-xl bg-[#151211] border border-white/[0.11] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#847D78] focus:border-[#FF4E0E]/70 focus:outline-none"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/25 px-3.5 py-2.5 text-[13px] text-rose-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-4 py-2 text-[13px] font-medium text-[#B5AEA9] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rw-btn-ember rounded-full px-6 py-2.5 text-[13.5px] font-semibold text-white cursor-pointer"
              >
                {mode === 'submit' ? 'Add to Board' : 'Submit Dispute'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
