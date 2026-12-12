#!/usr/bin/env node
import { scanTarget, type AuditReport } from '../audit/scanner.js';
import { resolveUserPath } from '../utils/paths.js';

function formatTextReport(report: AuditReport): string {
  const lines: string[] = [];
  lines.push(`ample-audit report for ${report.target}`);
  lines.push(
    `Scanned ${report.filesScanned} file(s) | ${report.summary.total} finding(s) (${report.summary.high} high, ${report.summary.medium} medium, ${report.summary.low} low) | ${report.suppressedCount} suppressed`
  );
  lines.push('');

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
  let asJson = false;
  let failOn: 'high' | 'medium' | 'low' | null = null;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    if (arg === '--json') {
      asJson = true;
    } else if (arg === '--fail-on' && args[i + 1]) {
      const val = args[i + 1]!;
      if (val === 'high' || val === 'medium' || val === 'low') {
        failOn = val;
      }
      i++;
    } else if (!arg.startsWith('-')) {
      target = arg;
    }
  }

  const report = scanTarget(resolveUserPath(target));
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

main();
