# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| `1.x` | Yes |

## Security Design Guarantees

- **Offline execution:** `ample-skills` scripts run strictly locally on the workspace files you pass to them. They make no outbound HTTP requests and send no telemetry.
- **No arbitrary code execution from scanned files:** `ample-audit` and `ample-refine` treat scanned HTML, CSS, JSX, TSX, Vue, Svelte, Astro, and MDX files strictly as static text—never evaluating or executing project source code.
- **Schema validation:** All JSON data catalogs and `.ampleignore.json` configurations are strictly parsed via Zod schemas.

## Reporting a Vulnerability

If you discover a security vulnerability (such as ReDoS in a regex detector, path traversal in a CLI script, or supply-chain issues in dependencies):

1. **Do not** open a public GitHub issue.
2. Use GitHub's **Private Vulnerability Reporting** ("Report a vulnerability" under the Security tab) or contact the maintainers privately.
3. Include reproduction steps, affected file paths, and expected vs. actual behavior.

We aim to acknowledge reports within 48 hours and provide a fix or mitigation plan within 7 days.
