import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';
import { getSkillsRoot } from '../utils/paths.js';

export interface SkillValidationIssue {
  skill: string;
  file: string;
  message: string;
}

const NAME_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ALLOWED_FRONTMATTER_KEYS = new Set([
  'name',
  'description',
  'license',
  'compatibility',
  'metadata',
  'allowed-tools'
]);

export function validateSkillDir(skillDir: string): SkillValidationIssue[] {
  const issues: SkillValidationIssue[] = [];
  const dirName = basename(skillDir);
  const skillFile = join(skillDir, 'SKILL.md');

  let content: string;
  try {
    content = readFileSync(skillFile, 'utf8');
  } catch {
    issues.push({
      skill: dirName,
      file: skillFile,
      message: 'Missing required SKILL.md file at skill root.'
    });
    return issues;
  }

  const lines = content.split(/\r?\n/);
  if (lines.length > 500) {
    issues.push({
      skill: dirName,
      file: skillFile,
      message: `SKILL.md has ${lines.length} lines; must be under 500 lines (move details into references/).`
    });
  }

  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match || !match[1]) {
    issues.push({
      skill: dirName,
      file: skillFile,
      message: 'SKILL.md must begin with valid YAML frontmatter delimited by ---.'
    });
    return issues;
  }

  let frontmatter: unknown;
  try {
    frontmatter = parseYaml(match[1]);
  } catch (error) {
    issues.push({
      skill: dirName,
      file: skillFile,
      message: `Invalid YAML frontmatter: ${error instanceof Error ? error.message : String(error)}`
    });
    return issues;
  }

  if (!frontmatter || typeof frontmatter !== 'object' || Array.isArray(frontmatter)) {
    issues.push({
      skill: dirName,
      file: skillFile,
      message: 'YAML frontmatter must be a mapping object.'
    });
    return issues;
  }

  const record = frontmatter as Record<string, unknown>;

  for (const key of Object.keys(record)) {
    if (!ALLOWED_FRONTMATTER_KEYS.has(key)) {
      issues.push({
        skill: dirName,
        file: skillFile,
        message: `Unexpected frontmatter field "${key}" (not in Agent Skills spec).`
      });
    }
  }

  if (typeof record['name'] !== 'string' || record['name'].trim().length === 0) {
    issues.push({
      skill: dirName,
      file: skillFile,
      message: 'Frontmatter "name" is required and must be a non-empty string.'
    });
  } else {
    const name = record['name'];
    if (name.length > 64) {
      issues.push({
        skill: dirName,
        file: skillFile,
        message: `Frontmatter "name" exceeds 64 characters (${name.length}).`
      });
    }
    if (!NAME_REGEX.test(name)) {
      issues.push({
        skill: dirName,
        file: skillFile,
        message: `Frontmatter "name" ("${name}") must use lowercase letters, digits, and single hyphens only.`
      });
    }
    if (name !== dirName) {
      issues.push({
        skill: dirName,
        file: skillFile,
        message: `Frontmatter "name" ("${name}") must match parent directory name ("${dirName}").`
      });
    }
  }

  if (
    typeof record['description'] !== 'string' ||
    record['description'].trim().length === 0
  ) {
    issues.push({
      skill: dirName,
      file: skillFile,
      message: 'Frontmatter "description" is required and must be a non-empty string.'
    });
  } else if (record['description'].length > 1024) {
    issues.push({
      skill: dirName,
      file: skillFile,
      message: `Frontmatter "description" exceeds 1024 characters (${record['description'].length}).`
    });
  }

  if (
    record['compatibility'] !== undefined &&
    (typeof record['compatibility'] !== 'string' || record['compatibility'].length > 500)
  ) {
    issues.push({
      skill: dirName,
      file: skillFile,
      message: 'Frontmatter "compatibility" must be a string up to 500 characters.'
    });
  }

  return issues;
}

export function validateAllSkills(skillsRoot = getSkillsRoot()): {
  skillsChecked: string[];
  issues: SkillValidationIssue[];
} {
  let entries: string[];
  try {
    entries = readdirSync(skillsRoot);
  } catch {
    return {
      skillsChecked: [],
      issues: [
        {
          skill: '(root)',
          file: skillsRoot,
          message: `Skills directory does not exist: ${skillsRoot}`
        }
      ]
    };
  }

  const skillDirs = entries
    .map((entry) => resolve(skillsRoot, entry))
    .filter((fullPath) => statSync(fullPath).isDirectory())
    .sort();

  const issues: SkillValidationIssue[] = [];
  for (const dir of skillDirs) {
    issues.push(...validateSkillDir(dir));
  }

  return {
    skillsChecked: skillDirs.map((dir) => basename(dir)),
    issues
  };
}

const isMain =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)).toLowerCase() ===
    resolve(process.argv[1]).toLowerCase();

if (isMain) {
  const { skillsChecked, issues } = validateAllSkills();
  if (issues.length > 0) {
    for (const issue of issues) {
      console.error(`[FAIL] ${issue.skill}: ${issue.message}`);
    }
    process.exit(1);
  }
  console.log(
    `[OK] Validated ${skillsChecked.length} skills: ${skillsChecked.join(', ')}`
  );
}
