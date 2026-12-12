import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import { scanTarget } from '../audit/scanner.js';
import { parseMarkupTags } from './markup-parser.js';

export interface ElementCounts {
  a: number;
  button: number;
  form: number;
  input: number;
  select: number;
  textarea: number;
  h1: number;
  header: number;
  nav: number;
  main: number;
  footer: number;
}

export interface BehavioralFingerprint {
  hrefs: string[];
  hrefCounts: Record<string, number>;
  formActions: string[];
  formActionCounts: Record<string, number>;
  inputNames: string[];
  inputNameCounts: Record<string, number>;
  ids: string[];
  idCounts: Record<string, number>;
  behavioralAttrCounts: Record<string, number>;
  buttonCount: number;
  h1Count: number;
  landmarks: string[];
  eventHandlers: string[];
  eventHandlerCounts: Record<string, number>;
  elementCounts: ElementCounts;
}

export interface FileBehaviorDiff {
  file: string;
  missingFile: boolean;
  missingHrefs: string[];
  missingFormActions: string[];
  missingInputNames: string[];
  missingIds: string[];
  missingBehavioralAttrs: string[];
  missingEventHandlers: string[];
  missingLandmarks: string[];
  elementCountDrops: Array<{ element: keyof ElementCounts; before: number; after: number }>;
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
  missingIds: string[];
  missingBehavioralAttrs: string[];
  missingEventHandlers: string[];
  missingLandmarks: string[];
  elementCountDrops: Array<{
    file: string;
    element: keyof ElementCounts;
    before: number;
    after: number;
  }>;
  fileDiffs: FileBehaviorDiff[];
  h1Preserved: boolean;
  behaviorPreserved: boolean;
  pass: boolean;
}

const MARKUP_EXTS = new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro']);
const LANDMARK_TAGS = ['header', 'nav', 'main', 'footer'] as const;
const STRICT_COUNT_ELEMENTS: Array<keyof ElementCounts> = [
  'a',
  'button',
  'form',
  'input',
  'select',
  'textarea',
  'h1'
];

function collectMarkupFiles(target: string): Map<string, string> {
  const abs = resolve(target);
  const st = statSync(abs);
  const files = new Map<string, string>();
  if (st.isFile()) {
    if (MARKUP_EXTS.has(extname(abs).toLowerCase())) {
      files.set('(file)', readFileSync(abs, 'utf8'));
    }
    return files;
  }
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir)) {
      if (entry === 'node_modules' || entry === '.git' || entry === 'dist') continue;
      const full = join(dir, entry);
      const entryStat = statSync(full);
      if (entryStat.isDirectory()) walk(full);
      else if (MARKUP_EXTS.has(extname(full).toLowerCase())) {
        const rel = relative(abs, full).replace(/\\/g, '/');
        files.set(rel, readFileSync(full, 'utf8'));
      }
    }
  };
  walk(abs);
  return files;
}

function inc(map: Record<string, number>, key: string): void {
  map[key] = (map[key] ?? 0) + 1;
}

function isEventHandlerAttr(attrName: string): boolean {
  return (
    /^on[A-Z][A-Za-z0-9]*$/.test(attrName) ||
    /^on(?:click|submit|change|input|keydown|keyup|focus|blur|mousedown|mouseup)$/i.test(attrName) ||
    /^@[a-zA-Z]/.test(attrName) ||
    /^v-on:[a-zA-Z]/.test(attrName) ||
    /^on:[a-zA-Z]/.test(attrName)
  );
}

export function extractFingerprint(markup: string): BehavioralFingerprint {
  const tags = parseMarkupTags(markup);
  const hrefCounts: Record<string, number> = {};
  const formActionCounts: Record<string, number> = {};
  const inputNameCounts: Record<string, number> = {};
  const idCounts: Record<string, number> = {};
  const behavioralAttrCounts: Record<string, number> = {};
  const eventHandlerCounts: Record<string, number> = {};
  const elementCounts: ElementCounts = {
    a: 0,
    button: 0,
    form: 0,
    input: 0,
    select: 0,
    textarea: 0,
    h1: 0,
    header: 0,
    nav: 0,
    main: 0,
    footer: 0
  };

  for (const tag of tags) {
    const lower = tag.name.toLowerCase();
    if (lower in elementCounts) {
      elementCounts[lower as keyof ElementCounts]++;
    }

    for (const attr of tag.attributes) {
      const attrLower = attr.name.toLowerCase();
      const val = attr.value.trim();

      if (attrLower === 'href' && val.length > 0 && (lower === 'a' || lower === 'link' || tag.name === 'Link')) {
        inc(hrefCounts, val);
      } else if (attrLower === 'action' && val.length > 0 && lower === 'form') {
        inc(formActionCounts, val);
      } else if (
        attrLower === 'name' &&
        val.length > 0 &&
        (lower === 'input' || lower === 'select' || lower === 'textarea')
      ) {
        inc(inputNameCounts, val);
      } else if (attrLower === 'id' && val.length > 0) {
        inc(idCounts, val);
      }

      // Track critical behavioral HTML/JSX attributes: type, required, disabled, method, for/htmlFor, target
      if (
        attrLower === 'type' &&
        val.length > 0 &&
        (lower === 'input' || lower === 'button' || lower === 'select' || lower === 'textarea')
      ) {
        const normalizedType = val.startsWith('{') ? val : val.toLowerCase();
        inc(behavioralAttrCounts, `${lower}[type=${normalizedType}]`);
      } else if (
        attrLower === 'required' &&
        (lower === 'input' || lower === 'select' || lower === 'textarea')
      ) {
        const key = val.length > 0 ? `${lower}[required=${val}]` : `${lower}[required]`;
        inc(behavioralAttrCounts, key);
      } else if (
        attrLower === 'disabled' &&
        (lower === 'input' ||
          lower === 'button' ||
          lower === 'select' ||
          lower === 'textarea' ||
          lower === 'fieldset')
      ) {
        const key = val.length > 0 ? `${lower}[disabled=${val}]` : `${lower}[disabled]`;
        inc(behavioralAttrCounts, key);
      } else if (attrLower === 'method' && val.length > 0 && lower === 'form') {
        const normalizedMethod = val.startsWith('{') ? val : val.toLowerCase();
        inc(behavioralAttrCounts, `form[method=${normalizedMethod}]`);
      } else if ((attrLower === 'for' || attr.name === 'htmlFor') && val.length > 0 && lower === 'label') {
        inc(behavioralAttrCounts, `label[for=${val}]`);
      } else if (attrLower === 'target' && val.length > 0 && (lower === 'a' || lower === 'form' || tag.name === 'Link')) {
        inc(behavioralAttrCounts, `${lower}[target=${val}]`);
      }

      if (isEventHandlerAttr(attr.name)) {
        const handlerKey = val.length > 0 ? `${attr.name}=${val}` : attr.name;
        inc(eventHandlerCounts, handlerKey);
      }
    }
  }

  const landmarks = LANDMARK_TAGS.filter((t) => elementCounts[t] > 0);

  return {
    hrefs: Object.keys(hrefCounts).sort(),
    hrefCounts,
    formActions: Object.keys(formActionCounts).sort(),
    formActionCounts,
    inputNames: Object.keys(inputNameCounts).sort(),
    inputNameCounts,
    ids: Object.keys(idCounts).sort(),
    idCounts,
    behavioralAttrCounts,
    buttonCount: elementCounts.button,
    h1Count: elementCounts.h1,
    landmarks,
    eventHandlers: Object.keys(eventHandlerCounts).sort(),
    eventHandlerCounts,
    elementCounts
  };
}

function diffCountMaps(
  before: Record<string, number>,
  after: Record<string, number>
): string[] {
  const missing: string[] = [];
  for (const [key, bCount] of Object.entries(before)) {
    const aCount = after[key] ?? 0;
    if (aCount < bCount) {
      missing.push(bCount === 1 && aCount === 0 ? key : `${key} (${bCount} -> ${aCount})`);
    }
  }
  return missing.sort();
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

  const beforeFiles = collectMarkupFiles(beforePath);
  const afterFiles = collectMarkupFiles(afterPath);

  const fileDiffs: FileBehaviorDiff[] = [];
  const allMissingHrefs: string[] = [];
  const allMissingFormActions: string[] = [];
  const allMissingInputNames: string[] = [];
  const allMissingIds: string[] = [];
  const allMissingBehavioralAttrs: string[] = [];
  const allMissingEventHandlers: string[] = [];
  const allMissingLandmarks: string[] = [];
  const allElementCountDrops: Array<{
    file: string;
    element: keyof ElementCounts;
    before: number;
    after: number;
  }> = [];
  let h1Preserved = true;

  for (const [relFile, beforeContent] of beforeFiles.entries()) {
    const afterContent = afterFiles.get(relFile);
    const fpBefore = extractFingerprint(beforeContent);

    if (afterContent === undefined) {
      const diff: FileBehaviorDiff = {
        file: relFile,
        missingFile: true,
        missingHrefs: fpBefore.hrefs,
        missingFormActions: fpBefore.formActions,
        missingInputNames: fpBefore.inputNames,
        missingIds: fpBefore.ids,
        missingBehavioralAttrs: Object.keys(fpBefore.behavioralAttrCounts).sort(),
        missingEventHandlers: fpBefore.eventHandlers,
        missingLandmarks: fpBefore.landmarks,
        elementCountDrops: STRICT_COUNT_ELEMENTS.filter((el) => fpBefore.elementCounts[el] > 0).map(
          (el) => ({ element: el, before: fpBefore.elementCounts[el], after: 0 })
        )
      };
      fileDiffs.push(diff);
      allMissingHrefs.push(...diff.missingHrefs);
      allMissingFormActions.push(...diff.missingFormActions);
      allMissingInputNames.push(...diff.missingInputNames);
      allMissingIds.push(...diff.missingIds);
      allMissingBehavioralAttrs.push(...diff.missingBehavioralAttrs);
      allMissingEventHandlers.push(...diff.missingEventHandlers);
      allMissingLandmarks.push(...diff.missingLandmarks);
      for (const drop of diff.elementCountDrops) {
        allElementCountDrops.push({ file: relFile, ...drop });
      }
      if (fpBefore.h1Count > 0) h1Preserved = false;
      continue;
    }

    const fpAfter = extractFingerprint(afterContent);
    const missingHrefs = diffCountMaps(fpBefore.hrefCounts, fpAfter.hrefCounts);
    const missingFormActions = diffCountMaps(fpBefore.formActionCounts, fpAfter.formActionCounts);
    const missingInputNames = diffCountMaps(fpBefore.inputNameCounts, fpAfter.inputNameCounts);
    const missingIds = diffCountMaps(fpBefore.idCounts, fpAfter.idCounts);
    const missingBehavioralAttrs = diffCountMaps(
      fpBefore.behavioralAttrCounts,
      fpAfter.behavioralAttrCounts
    );
    const missingEventHandlers = diffCountMaps(
      fpBefore.eventHandlerCounts,
      fpAfter.eventHandlerCounts
    );
    const missingLandmarks = fpBefore.landmarks.filter(
      (l) => !fpAfter.landmarks.includes(l)
    );

    const elementCountDrops: Array<{
      element: keyof ElementCounts;
      before: number;
      after: number;
    }> = [];

    for (const el of STRICT_COUNT_ELEMENTS) {
      const bVal = fpBefore.elementCounts[el];
      const aVal = fpAfter.elementCounts[el];
      if (aVal < bVal) {
        elementCountDrops.push({ element: el, before: bVal, after: aVal });
        allElementCountDrops.push({ file: relFile, element: el, before: bVal, after: aVal });
      }
    }

    if (fpBefore.h1Count > 0 && fpAfter.h1Count < fpBefore.h1Count) {
      h1Preserved = false;
    }

    const hasFileIssues =
      missingHrefs.length > 0 ||
      missingFormActions.length > 0 ||
      missingInputNames.length > 0 ||
      missingIds.length > 0 ||
      missingBehavioralAttrs.length > 0 ||
      missingEventHandlers.length > 0 ||
      missingLandmarks.length > 0 ||
      elementCountDrops.length > 0;

    if (hasFileIssues) {
      fileDiffs.push({
        file: relFile,
        missingFile: false,
        missingHrefs,
        missingFormActions,
        missingInputNames,
        missingIds,
        missingBehavioralAttrs,
        missingEventHandlers,
        missingLandmarks,
        elementCountDrops
      });
    }

    allMissingHrefs.push(...missingHrefs);
    allMissingFormActions.push(...missingFormActions);
    allMissingInputNames.push(...missingInputNames);
    allMissingIds.push(...missingIds);
    allMissingBehavioralAttrs.push(...missingBehavioralAttrs);
    allMissingEventHandlers.push(...missingEventHandlers);
    allMissingLandmarks.push(...missingLandmarks);
  }

  const behaviorPreserved =
    fileDiffs.length === 0 &&
    allMissingHrefs.length === 0 &&
    allMissingFormActions.length === 0 &&
    allMissingInputNames.length === 0 &&
    allMissingIds.length === 0 &&
    allMissingBehavioralAttrs.length === 0 &&
    allMissingEventHandlers.length === 0 &&
    allMissingLandmarks.length === 0 &&
    allElementCountDrops.length === 0 &&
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
    missingHrefs: allMissingHrefs,
    missingFormActions: allMissingFormActions,
    missingInputNames: allMissingInputNames,
    missingIds: allMissingIds,
    missingBehavioralAttrs: allMissingBehavioralAttrs,
    missingEventHandlers: allMissingEventHandlers,
    missingLandmarks: allMissingLandmarks,
    elementCountDrops: allElementCountDrops,
    fileDiffs,
    h1Preserved,
    behaviorPreserved,
    pass: auditImproved && behaviorPreserved
  };
}
