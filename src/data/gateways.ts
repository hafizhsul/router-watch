import { activeProviders, buildSignupUrl } from "./providers.js";

export type VerificationStatus = "verified" | "unverified" | "disputed" | "none";
export type ModelFocus = "wide" | "anthropic" | "chinese";
export type LoginRequirement = "github" | "google" | "any";

export interface GatewayEntry {
  id: string;
  name: string;
  code: string;
  favicon?: string;
  category: string;
  description: string;
  bonusHeadline: string;
  restrictionNote: string;
  constraints: string[];
  models: string[];
  totalModelCount?: number;
  modelType: ModelFocus;
  login: LoginRequirement;
  verification: VerificationStatus;
  creditUsd: number | null;
  rating: number;
  featured: boolean;
  baseUrl: string;
  signupUrl: string;
  auditNote: string;
  lastChecked: string;
  codingAgentsOnly?: boolean;
  uptimeSparkline: number[];
  userSubmitted?: boolean;
}

export interface MonitoredGateway {
  id: string;
  name: string;
  favicon?: string;
  description: string;
  modelCount: number;
  baseUrl: string;
  signupUrl: string;
}

interface GatewayEditorialMeta {
  id: string;
  code: string;
  bonusHeadline: string;
  restrictionNote: string;
  constraints: string[];
  totalModelCount?: number;
  auditNote: string;
  lastChecked: string;
  codingAgentsOnly?: boolean;
  uptimeSparkline: number[];
}

const EDITORIAL_META: Record<string, GatewayEditorialMeta> = {
  "Agent Router": {
    id: "agent-router",
    code: "AGR",
    bonusHeadline: "$100–$200 credit",
    restrictionNote:
      "Coding agents only (Claude Code, Codex, Cline) · GitHub login required",
    constraints: ["GitHub login only", "Coding agents only", "No web chat clients"],
    totalModelCount: 12,
    auditNote:
      "Welcome grant and Claude Code / Cline endpoint routing independently confirmed. Standard chat UI requests are rejected by user-agent policy.",
    lastChecked: "2 days ago",
    codingAgentsOnly: true,
    uptimeSparkline: [88, 92, 91, 95, 96, 94, 98, 97],
  },
  "Xiaomi Mimo": {
    id: "xiaomi-mimo",
    code: "XMM",
    bonusHeadline: "$3 + $3/referral",
    restrictionNote: "Official Xiaomi vendor portal · Referral cap of 30 invites",
    constraints: [
      "Official vendor domain",
      "Up to 30 referrals ($90 max)",
      "MiMo model family",
    ],
    totalModelCount: 8,
    auditNote:
      "Confirmed official vendor platform with predictable billing and zero reseller middleman risk. Includes voice ASR/TTS endpoints.",
    lastChecked: "1 day ago",
    uptimeSparkline: [94, 95, 96, 96, 97, 98, 97, 99],
  },
  Bai: {
    id: "bai",
    code: "BAI",
    bonusHeadline: "300k free tokens",
    restrictionNote:
      "Google login · Limited free tier model selection · Crypto top-ups",
    constraints: [
      "Google login",
      "300k starter tokens",
      "Crypto payments supported",
    ],
    totalModelCount: 24,
    auditNote:
      "Token grant credits immediately upon Google authentication. Reliable latency on Gemini Flash and DeepSeek V4.",
    lastChecked: "3 days ago",
    uptimeSparkline: [85, 89, 90, 92, 91, 94, 95, 94],
  },
  GoRouter: {
    id: "gorouter",
    code: "GOR",
    bonusHeadline: "$70 signup credit",
    restrictionNote:
      "Pre-2026 GitHub account required · Anthropic models only",
    constraints: [
      "GitHub account pre-2026",
      "Anthropic models only",
      "$40 referral reward",
    ],
    totalModelCount: 6,
    auditNote:
      "Verified $70 credit allocation for eligible GitHub accounts created before 2026. Strictly serves Anthropic Claude endpoints.",
    lastChecked: "2 days ago",
    uptimeSparkline: [82, 86, 88, 91, 90, 93, 92, 95],
  },
  Bluesminds: {
    id: "bluesminds",
    code: "BLM",
    bonusHeadline: "$100 base credit",
    restrictionNote:
      "GitHub signup · Scales with account age · Occasional model intermittency",
    constraints: [
      "GitHub signup",
      "160+ models routed",
      "OpenAI-compatible endpoint",
    ],
    totalModelCount: 160,
    auditNote:
      "Large OpenAI-compatible catalog confirmed. Older GitHub accounts receive full $100+ grant; certain frontier endpoints experience peak-hour throttling.",
    lastChecked: "1 day ago",
    uptimeSparkline: [78, 84, 80, 87, 83, 89, 86, 90],
  },
  TaBiAi: {
    id: "tabiai",
    code: "TBI",
    bonusHeadline: "$120 claimed",
    restrictionNote:
      "Disputed payout terms · GitHub signup only · Anthropic models only",
    constraints: [
      "GitHub signup only",
      "Anthropic models only",
      "Under audit review",
    ],
    totalModelCount: 4,
    auditNote:
      "Flagged as Disputed: multiple users reported credit expiration or reduced rate caps before full $120 allocation could be spent.",
    lastChecked: "4 days ago",
    uptimeSparkline: [90, 86, 82, 79, 75, 72, 74, 71],
  },
  JustDoWork: {
    id: "justdowork",
    code: "JDW",
    bonusHeadline: "$100 + $20 daily",
    restrictionNote:
      "Unverified grant · GitHub signup only · Anthropic models only",
    constraints: [
      "GitHub signup only",
      "$20 daily check-in",
      "Anthropic models only",
    ],
    totalModelCount: 4,
    auditNote:
      "Pending independent non-affiliate verification of the $100 signup grant and daily $20 check-in persistence.",
    lastChecked: "5 days ago",
    uptimeSparkline: [72, 74, 71, 76, 75, 78, 76, 79],
  },
  Hcnsec: {
    id: "hcnsec",
    code: "HCN",
    bonusHeadline: "Unverified grant",
    restrictionNote:
      "Disputed credit scale · Chinese models only · Non-USD internal units",
    constraints: [
      "Chinese models only",
      "Amount disputed",
      "Any email login",
    ],
    totalModelCount: 14,
    auditNote:
      "Disputed: internal credit unit conversion rate does not match USD claims; check effective token cost before committing.",
    lastChecked: "6 days ago",
    uptimeSparkline: [68, 65, 62, 66, 61, 59, 63, 60],
  },
  KKToken: {
    id: "kktoken",
    code: "KKT",
    bonusHeadline: "Login-gated bonus",
    restrictionNote:
      "Pricing & bonus hidden behind login · Unverified catalog",
    constraints: [
      "Referral access",
      "Login required to inspect",
      "Unverified catalog",
    ],
    totalModelCount: 4,
    auditNote:
      "Unverified because public documentation and pricing tables are hidden behind authenticated dashboards.",
    lastChecked: "6 days ago",
    uptimeSparkline: [60, 62, 64, 61, 63, 65, 62, 64],
  },
  "See Kai": {
    id: "see-kai",
    code: "SKI",
    bonusHeadline: "$200 reported",
    restrictionNote:
      "Unverified claim · Chat models focus · Affiliate-only reports",
    constraints: [
      "Chat models focus",
      "Unverified $200 claim",
      "Open registration",
    ],
    totalModelCount: 18,
    auditNote:
      "Unverified: $200 figure originates solely from referral posts without independent billing ledger confirmation.",
    lastChecked: "7 days ago",
    uptimeSparkline: [58, 55, 59, 54, 57, 56, 53, 55],
  },
};

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function makeCode(name: string): string {
  const letters = name.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  return letters.slice(0, 3) || "GW";
}

function parseModelCount(tags: string[]): number {
  const tag = tags.find((item) => /^\d+\s+models?$/i.test(item));
  return tag ? Number.parseInt(tag, 10) : 0;
}

export const PRIMARY_GATEWAYS: GatewayEntry[] = activeProviders
  .filter((p) => p.verification !== "none")
  .map((p) => {
    const meta = EDITORIAL_META[p.name];
    const favicon = "favicon" in p && typeof p.favicon === "string" ? p.favicon : undefined;
    return {
      id: meta?.id ?? slugify(p.name),
      name: p.name,
      code: meta?.code ?? makeCode(p.name),
      favicon,
      category: p.category,
      description: p.description,
      bonusHeadline:
        meta?.bonusHeadline ??
        (p.creditUsd !== null ? `$${p.creditUsd} credit` : p.tags[0] ?? "Signup offer"),
      restrictionNote: meta?.restrictionNote ?? p.tags.join(" · "),
      constraints: meta?.constraints ?? p.tags,
      models: p.models,
      totalModelCount: meta?.totalModelCount ?? p.models.length,
      modelType: p.modelType as ModelFocus,
      login: p.login as LoginRequirement,
      verification: p.verification as VerificationStatus,
      creditUsd: p.creditUsd,
      rating: p.rating,
      featured: p.featured,
      baseUrl: p.baseUrl,
      signupUrl: buildSignupUrl(p),
      auditNote: meta?.auditNote ?? p.description,
      lastChecked: meta?.lastChecked ?? "Recently",
      codingAgentsOnly: meta?.codingAgentsOnly,
      uptimeSparkline: meta?.uptimeSparkline ?? [80, 82, 81, 83, 84, 82, 85, 86],
    };
  });

export const MONITORED_GATEWAYS: MonitoredGateway[] = activeProviders
  .filter((p) => p.verification === "none")
  .map((p) => {
    const favicon = "favicon" in p && typeof p.favicon === "string" ? p.favicon : undefined;
    return {
      id: slugify(p.name),
      name: p.name,
      favicon,
      description: p.description,
      modelCount: parseModelCount(p.tags),
      baseUrl: p.baseUrl,
      signupUrl: buildSignupUrl(p),
    };
  })
  .sort((a, b) => b.modelCount - a.modelCount || a.name.localeCompare(b.name));
