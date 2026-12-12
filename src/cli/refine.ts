#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { verifyRefinement } from '../refine/verify.js';
import { resolveUserPath } from '../utils/paths.js';
import { CliError, handleCliError, requireOptionValue } from './args.js';

const USAGE = `Usage: ample-refine --before <path> --after <path> [options]

Verify that refinement reduced audit findings while preserving links, forms, handlers, and structure.

Options:
  --before <path>   Path to original file or directory (required)
  --after <path>    Path to refined file or directory (required)
  --json            Output machine-readable JSON report
  -h, --help        Show this help message
`;

function main(): void {
  const args = process.argv.slice(2);
  let beforePath = '';
  let afterPath = '';
  let asJson = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    if (arg === '-h' || arg === '--help') {
      console.log(USAGE);
      return;
    } else if (arg === '--before') {
      beforePath = requireOptionValue(args, i, '--before');
      i++;
    } else if (arg === '--after') {
      afterPath = requireOptionValue(args, i, '--after');
      i++;
    } else if (arg === '--json') {
      asJson = true;
    } else if (arg.startsWith('-')) {
      throw new CliError(`Unknown option "${arg}". Run with --help for usage.`);
    } else {
      throw new CliError(`Unexpected positional argument "${arg}". Run with --help for usage.`);
    }
  }

  if (!beforePath || !afterPath) {
    throw new CliError('Both --before <path> and --after <path> are required. Run with --help for usage.');
  }

  const resolvedBefore = resolveUserPath(beforePath);
  const resolvedAfter = resolveUserPath(afterPath);
  if (!existsSync(resolvedBefore)) {
    throw new CliError(`--before path does not exist: ${resolvedBefore}`);
  }
  if (!existsSync(resolvedAfter)) {
    throw new CliError(`--after path does not exist: ${resolvedAfter}`);
  }

  const report = verifyRefinement(resolvedBefore, resolvedAfter);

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
      if (report.missingIds.length) console.log(`  Missing IDs: ${report.missingIds.join(', ')}`);
      if (report.missingBehavioralAttrs.length) {
        console.log(`  Changed/missing attributes: ${report.missingBehavioralAttrs.join(', ')}`);
      }
      if (report.missingEventHandlers.length) console.log(`  Missing handlers: ${report.missingEventHandlers.join(', ')}`);
      if (report.missingLandmarks.length) console.log(`  Missing landmarks: ${report.missingLandmarks.join(', ')}`);
      if (report.elementCountDrops.length) {
        const formatted = report.elementCountDrops
          .map((d) => `${d.file}: <${d.element}> ${d.before} -> ${d.after}`)
          .join(', ');
        console.log(`  Dropped elements: ${formatted}`);
      }
      if (!report.h1Preserved) console.log('  Missing top-level <h1> heading');
    }
  }

  if (!report.pass) process.exit(1);
}

try {
  main();
} catch (error) {
  handleCliError(error);
}
