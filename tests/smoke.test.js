/**
 * Zero-dependency smoke checks (`npm test`).
 *
 * Guards the things that break silently: provider schema drift, referral code
 * typos, signup URL shape, totalCreditUsd, and local favicon files.
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  PROVIDERS,
  REFERRAL_CODES,
  activeProviders,
  buildSignupUrl,
  categories,
  modelTypes,
  totalCreditUsd,
} from "../src/data/providers.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VERIFICATIONS = new Set(["verified", "unverified", "disputed", "none"]);
const MODEL_TYPES = new Set(["anthropic", "chinese", "wide"]);

test("provider records are unique and complete", () => {
  const names = PROVIDERS.map((p) => p.name);
  assert.equal(new Set(names).size, names.length, "duplicate provider name");

  for (const p of PROVIDERS) {
    assert.ok(p.name.trim(), "empty name");
    assert.ok(p.description.trim(), `${p.name}: empty description`);
    assert.ok(Array.isArray(p.tags) && p.tags.length > 0, `${p.name}: no tags`);
    assert.ok(Array.isArray(p.models), `${p.name}: models must be an array`);
    assert.equal(new Set(p.models).size, p.models.length, `${p.name}: duplicate model id`);
    assert.ok(MODEL_TYPES.has(p.modelType), `${p.name}: bad modelType ${p.modelType}`);
    assert.ok(VERIFICATIONS.has(p.verification), `${p.name}: bad verification ${p.verification}`);
    assert.ok(p.rating >= 0 && p.rating <= 5, `${p.name}: rating out of range`);
    assert.ok(p.creditUsd === null || typeof p.creditUsd === "number", `${p.name}: bad creditUsd`);
    assert.ok(/^https:\/\//.test(p.baseUrl), `${p.name}: baseUrl must be https`);
    assert.ok(p.codeParam, `${p.name}: missing codeParam`);
  }
});

test("catalogue has both bonus and monitored entries", () => {
  const bonus = PROVIDERS.filter((p) => p.verification !== "none");
  const monitored = PROVIDERS.filter((p) => p.verification === "none");
  assert.ok(bonus.length > 0, "no bonus providers");
  assert.ok(monitored.length > 0, "no monitored providers");
  assert.equal(activeProviders.length, PROVIDERS.length);
});

test("referral codes cover bonus providers and point at real providers", () => {
  const names = new Set(PROVIDERS.map((p) => p.name));
  for (const name of Object.keys(REFERRAL_CODES)) {
    assert.ok(names.has(name), `referral code for unknown provider: ${name}`);
  }
  for (const p of PROVIDERS) {
    if (p.verification !== "none") {
      assert.ok(REFERRAL_CODES[p.name], `${p.name}: bonus provider missing referral code`);
    }
  }
});

test("signup URLs carry the referral code in the expected parameter", () => {
  for (const p of activeProviders) {
    const code = REFERRAL_CODES[p.name];
    if (!code) {
      assert.equal(buildSignupUrl(p), p.baseUrl, `${p.name}: bare URL when no code`);
      continue;
    }
    const query = new URLSearchParams({ [p.codeParam]: code }).toString();
    const joiner = p.baseUrl.includes("?") ? "&" : "?";
    assert.equal(buildSignupUrl(p), `${p.baseUrl}${joiner}${query}`, `${p.name}: wrong signup URL`);
  }
});

test("totalCreditUsd matches the data", () => {
  const sum = PROVIDERS.reduce((acc, p) => acc + (p.creditUsd ?? 0), 0);
  assert.equal(totalCreditUsd, sum);
  assert.ok(totalCreditUsd > 0);
});

test("filters expose only values used by the data", () => {
  const used = new Set(PROVIDERS.map((p) => p.category));
  for (const c of categories()) assert.ok(used.has(c), `unused category ${c}`);
  for (const m of modelTypes()) assert.ok(MODEL_TYPES.has(m), `unexpected model type ${m}`);
});

test("local favicon paths exist under public/", () => {
  for (const p of PROVIDERS) {
    if (!("favicon" in p) || !p.favicon) continue;
    const rel = p.favicon.replace(/^\//, "");
    const abs = path.join(ROOT, "public", rel);
    assert.ok(fs.existsSync(abs), `${p.name}: missing favicon file ${p.favicon}`);
  }
});
