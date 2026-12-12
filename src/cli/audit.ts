#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { scanTarget, type AuditReport } from '../audit/scanner.js';
import { resolveUserPath } from '../utils/paths.js';
import { CliError, handleCliError, requireOptionValue } from './args.js';

const USAGE = `Usage: ample-audit [target] [options]

Scan HTML, CSS, JSX, TSX, Vue, Svelte, Astro, and MDX files for generic AI UI patterns.

Arguments:
  target                  File or directory to scan (default: ".")

Options:
  --json                  Output machine-readable JSON report
  --fail-on <severity>    Exit non-zero if findings meet severity: high | medium | low
  -h, --help              Show this help message
`;

function formatTextReport(report: AuditReport): string {
  const lines: string[] = [];
  lines.push(`ample-audit report for ${report.target}`);
  lines.push(
    `Scanned ${report.filesScanned} file(s) | ${report.summary.total} finding(s) (${report.summary.high} high, ${report.summary.medium} medium, ${report.summary.low} low) | ${report.suppressedCount} suppressed`
  );
  lines.push('');

  if (report.warnings.length > 0) {
    for (const warning of report.warnings) {
      lines.push(`[WARN] ${warning}`);
    }
    lines.push('');
  }

  if (report.findings.length === 0) {
    lines.push('No generic AI-look anti-patterns detected.');
    return lines.join('\n');
  }

  for (const finding of report.findings) {
    lines.push(
      `[${finding.severity.toUpperCase()}] ${finding.file}:${finding.line} (${finding.ruleId})`
    );
    lines.push(`  Code: ${finding.snippet}`);
    lines.push(`  Why:  ${finding.why}`);
    lines.push(`  Fix:  ${finding.fix}`);
    lines.push('');
  }

  return lines.join('\n');
}

function main(): void {
  const args = process.argv.slice(2);
  let target = '.';
  let targetSet = false;
  let asJson = false;
  let failOn: 'high' | 'medium' | 'low' | null = null;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    if (arg === '-h' || arg === '--help') {
      console.log(USAGE);
      return;
    } else if (arg === '--json') {
      asJson = true;
    } else if (arg === '--fail-on') {
      const val = requireOptionValue(args, i, '--fail-on');
      if (val !== 'high' && val !== 'medium' && val !== 'low') {
        throw new CliError(
          `Invalid --fail-on value "${val}". Valid values: high, medium, low.`
        );
      }
      failOn = val;
      i++;
    } else if (arg.startsWith('-')) {
      throw new CliError(`Unknown option "${arg}". Run with --help for usage.`);
    } else {
      if (targetSet) {
        throw new CliError(
          `Unexpected extra positional argument "${arg}". Provide a single target path.`
        );
      }
      target = arg;
      targetSet = true;
    }
  }

  const resolvedTarget = resolveUserPath(target);
  if (!existsSync(resolvedTarget)) {
    throw new CliError(`Target path does not exist: ${resolvedTarget}`);
  }

  const report = scanTarget(resolvedTarget);
  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatTextReport(report));
  }

  if (failOn === 'high' && report.summary.high > 0) process.exit(1);
  if (failOn === 'medium' && (report.summary.high > 0 || report.summary.medium > 0)) {
    process.exit(1);
  }
  if (failOn === 'low' && report.summary.total > 0) process.exit(1);
}

try {
  main();
} catch (error) {
  handleCliError(error);
}
