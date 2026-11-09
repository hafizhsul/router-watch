/**
 * Zero-dependency smoke checks (`npm test`).
 *
 * Guards the things that break silently: provider schema drift, referral code
 * typos, signup URL shape, and locale key parity. Browser behaviour is not
 * covered here — see tests/legacy/ for the retired Playwright script.
 */
import test from "node:test";
import assert from "node:assert/strict";

import {
  PROVIDERS,
  REFERRAL_CODES,
  activeProviders,
  buildSignupUrl,
  categories,
  modelTypes,
  totalCreditUsd,
} from "../src/data/providers.js";
import { DEFAULT_LANGUAGE, LANGUAGES, LOCALES } from "../src/i18n/locales.js";
import { CATEGORY_LABELS, PROVIDER_COPY } from "../src/i18n/providerCopy.js";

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

test("referral codes point at real providers", () => {
  const names = new Set(PROVIDERS.map((p) => p.name));
  for (const name of Object.keys(REFERRAL_CODES)) {
    assert.ok(names.has(name), `referral code for unknown provider: ${name}`);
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

test("every locale defines exactly the English key set", () => {
  const expected = Object.keys(LOCALES[DEFAULT_LANGUAGE]).sort();
  for (const code of Object.keys(LANGUAGES)) {
    const locale = LOCALES[code];
    assert.ok(locale, `missing locale ${code}`);
    assert.deepEqual(Object.keys(locale).sort(), expected, `${code}: key mismatch`);
    for (const [key, value] of Object.entries(locale)) {
      assert.equal(typeof value, "string", `${code}: ${key} is not a string`);
      assert.ok(value.trim(), `${code}: ${key} is empty`);
    }
  }
});

test("translated provider copy only names real providers", () => {
  const names = new Set(PROVIDERS.map((p) => p.name));
  for (const [code, entries] of Object.entries(PROVIDER_COPY)) {
    assert.ok(LANGUAGES[code], `copy for unknown language: ${code}`);
    for (const [name, copy] of Object.entries(entries)) {
      assert.ok(names.has(name), `${code}: copy for unknown provider ${name}`);
      assert.ok(copy.description.trim(), `${code}/${name}: empty description`);
      assert.ok(Array.isArray(copy.tags) && copy.tags.length > 0, `${code}/${name}: no tags`);
    }
  }
});

test("category labels cover every language and category", () => {
  for (const code of Object.keys(LANGUAGES)) {
    if (code === DEFAULT_LANGUAGE) continue;
    for (const c of categories()) {
      assert.ok(CATEGORY_LABELS[code]?.[c], `${code}: missing label for ${c}`);
    }
  }
});