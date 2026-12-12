import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { scanTarget } from '../audit/scanner.js';

export interface BehavioralFingerprint {
  hrefs: string[];
  formActions: string[];
  inputNames: string[];
  buttonCount: number;
  h1Count: number;
  landmarks: string[];
  eventHandlers: string[];
}

export interface RefineVerificationReport {
  beforePath: string;
  afterPath: string;
  auditBeforeCount: number;
  auditAfterCount: number;
  auditImproved: boolean;
  newRuleRegressions: string[];
  missingHrefs: string[];
  missingFormActions: string[];
  missingInputNames: string[];
  missingEventHandlers: string[];
  missingLandmarks: string[];
  h1Preserved: boolean;
  behaviorPreserved: boolean;
  pass: boolean;
}

const MARKUP_EXTS = new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro']);

function collectMarkupContent(target: string): string {
  const abs = resolve(target);
  const st = statSync(abs);
  if (st.isFile()) {
    return MARKUP_EXTS.has(extname(abs).toLowerCase()) ? readFileSync(abs, 'utf8') : '';
  }
  const chunks: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir)) {
      if (entry === 'node_modules' || entry === '.git' || entry === 'dist') continue;
      const full = join(dir, entry);
      const entryStat = statSync(full);
      if (entryStat.isDirectory()) walk(full);
      else if (MARKUP_EXTS.has(extname(full).toLowerCase())) {
        chunks.push(readFileSync(full, 'utf8'));
      }
    }
  };
  walk(abs);
  return chunks.join('\n');
}

function extractAttrValues(html: string, tagPattern: string, attr: string): string[] {
  const regex = new RegExp(
    `<${tagPattern}\\b[^>]*\\b${attr}\\s*=\\s*["']([^"']+)["']`,
    'gi'
  );
  const values = new Set<string>();
  let m: RegExpExecArray | null;
  while ((m = regex.exec(html)) !== null) {
    if (m[1]) values.add(m[1].trim());
  }
  return [...values].sort();
}

export function extractFingerprint(markup: string): BehavioralFingerprint {
  const hrefs = extractAttrValues(markup, 'a', 'href');
  const formActions = extractAttrValues(markup, 'form', 'action');
  const inputNames = extractAttrValues(markup, '(?:input|select|textarea)', 'name');
  const buttonCount = (markup.match(/<button\b/gi) ?? []).length;
  const h1Count = (markup.match(/<h1\b/gi) ?? []).length;

  const landmarkTags = ['header', 'nav', 'main', 'footer'];
  const landmarks = landmarkTags.filter((tag) =>
    new RegExp(`<${tag}\\b`, 'i').test(markup)
  );

  const handlerMatches = markup.match(/\bon[A-Z][a-zA-Z]+\s*=|\bon(?:click|submit|change|input)\s*=/g) ?? [];
  const eventHandlers = [...new Set(handlerMatches.map((h) => h.replace(/\s*=$/, '')))].sort();

  return {
    hrefs,
    formActions,
    inputNames,
    buttonCount,
    h1Count,
    landmarks,
    eventHandlers
  };
}

export function verifyRefinement(
  beforePath: string,
  afterPath: string
): RefineVerificationReport {
  const auditBefore = scanTarget(beforePath);
  const auditAfter = scanTarget(afterPath);

  const beforeRuleIds = new Set(auditBefore.findings.map((f) => f.ruleId));
  const afterRuleIds = new Set(auditAfter.findings.map((f) => f.ruleId));
  const newRuleRegressions = [...afterRuleIds].filter((id) => !beforeRuleIds.has(id));

  const fpBefore = extractFingerprint(collectMarkupContent(beforePath));
  const fpAfter = extractFingerprint(collectMarkupContent(afterPath));

  const afterHrefs = new Set(fpAfter.hrefs);
  const afterActions = new Set(fpAfter.formActions);
  const afterInputs = new Set(fpAfter.inputNames);
  const afterHandlers = new Set(fpAfter.eventHandlers);
  const afterLandmarks = new Set(fpAfter.landmarks);

  const missingHrefs = fpBefore.hrefs.filter((h) => !afterHrefs.has(h));
  const missingFormActions = fpBefore.formActions.filter((a) => !afterActions.has(a));
  const missingInputNames = fpBefore.inputNames.filter((n) => !afterInputs.has(n));
  const missingEventHandlers = fpBefore.eventHandlers.filter((e) => !afterHandlers.has(e));
  const missingLandmarks = fpBefore.landmarks.filter((l) => !afterLandmarks.has(l));
  const h1Preserved = fpBefore.h1Count === 0 || fpAfter.h1Count >= 1;

  const behaviorPreserved =
    missingHrefs.length === 0 &&
    missingFormActions.length === 0 &&
    missingInputNames.length === 0 &&
    missingEventHandlers.length === 0 &&
    missingLandmarks.length === 0 &&
    h1Preserved;

  const auditImproved =
    auditAfter.summary.total < auditBefore.summary.total &&
    newRuleRegressions.length === 0;

  return {
    beforePath: resolve(beforePath),
    afterPath: resolve(afterPath),
    auditBeforeCount: auditBefore.summary.total,
    auditAfterCount: auditAfter.summary.total,
    auditImproved,
    newRuleRegressions,
    missingHrefs,
    missingFormActions,
    missingInputNames,
    missingEventHandlers,
    missingLandmarks,
    h1Preserved,
    behaviorPreserved,
    pass: auditImproved && behaviorPreserved
  };
}
