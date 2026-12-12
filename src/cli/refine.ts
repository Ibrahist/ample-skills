#!/usr/bin/env node
import { verifyRefinement } from '../refine/verify.js';
import { resolveUserPath } from '../utils/paths.js';

function main(): void {
  const args = process.argv.slice(2);
  let beforePath = '';
  let afterPath = '';
  let asJson = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    const next = args[i + 1];
    if (arg === '--before' && next) {
      beforePath = next;
      i++;
    } else if (arg === '--after' && next) {
      afterPath = next;
      i++;
    } else if (arg === '--json') {
      asJson = true;
    }
  }

  if (!beforePath || !afterPath) {
    console.error('Usage: ample-refine --before <path> --after <path> [--json]');
    process.exit(1);
  }

  const report = verifyRefinement(resolveUserPath(beforePath), resolveUserPath(afterPath));

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`ample-refine verification:`);
    console.log(
      `  Audit findings: ${report.auditBeforeCount} -> ${report.auditAfterCount} (${report.auditImproved ? 'IMPROVED' : 'NOT IMPROVED'})`
    );
    console.log(
      `  Behavior & structure preserved: ${report.behaviorPreserved ? 'PASS' : 'FAIL'}`
    );
    if (report.newRuleRegressions.length > 0) {
      console.log(`  New audit regressions: ${report.newRuleRegressions.join(', ')}`);
    }
    if (!report.behaviorPreserved) {
      if (report.missingHrefs.length) console.log(`  Missing links: ${report.missingHrefs.join(', ')}`);
      if (report.missingFormActions.length) console.log(`  Missing form actions: ${report.missingFormActions.join(', ')}`);
      if (report.missingInputNames.length) console.log(`  Missing input names: ${report.missingInputNames.join(', ')}`);
      if (report.missingEventHandlers.length) console.log(`  Missing handlers: ${report.missingEventHandlers.join(', ')}`);
      if (report.missingLandmarks.length) console.log(`  Missing landmarks: ${report.missingLandmarks.join(', ')}`);
      if (!report.h1Preserved) console.log('  Missing top-level <h1> heading');
    }
  }

  if (!report.pass) process.exit(1);
}

main();
