// skills-lib.mjs — shared skills-registry logic.
// Single source of truth: the `skills[]` array in the "recommended-skills"
// blog entry's frontmatter. Used by:
//   - (retired) gen-skills-json.mjs → api/skills.registry.js  [deprecated/scripts/]
//   - astro.config.mjs              (static /s/<slug> files in dist/, amd2)
//
// Compact install format (in frontmatter) → expanded registry entry:
//   pi-skill                → { type: pi-skill, source: devskale/skale-skills }
//   pi-skillset:a,b,c       → { type: pi-skillset, names:[a,b,c], source: … }
//   command:<cmd>           → { type: command, install: <cmd> }
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const yaml = createRequire(import.meta.url)('js-yaml');

const BLOG_DIR = 'src/content/blog';
const DEFAULT_SOURCE = 'devskale/skale-skills';

function readFrontmatter(fp) {
  const raw = fs.readFileSync(fp, 'utf8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return m ? yaml.load(m[1]) : null;
}

// Find the one blog entry carrying the `skills[]` registry array.
export function findSkillsEntry(blogDir = BLOG_DIR) {
  for (const dir of fs.readdirSync(blogDir)) {
    for (const f of ['index.mdx', 'index.md']) {
      const fp = path.join(blogDir, dir, f);
      if (!fs.existsSync(fp)) continue;
      const fm = readFrontmatter(fp);
      if (fm && Array.isArray(fm.skills) && fm.skills.length) return fm.skills;
    }
  }
  return null;
}

function expand(s) {
  const entry = { title: s.slug, desc: s.desc || '' };
  const inst = String(s.install || '').trim();
  if (inst === 'pi-skill') {
    entry.type = 'pi-skill';
    entry.source = DEFAULT_SOURCE;
  } else if (inst.startsWith('pi-skillset:')) {
    entry.type = 'pi-skillset';
    entry.names = inst.slice('pi-skillset:'.length).split(',').map((x) => x.trim()).filter(Boolean);
    entry.source = DEFAULT_SOURCE;
  } else if (inst.startsWith('pi-or-npx:')) {
    // pi-or-npx:<skill> — pi-native when pi is installed (package whitelist,
    // no symlink conflict), npx skills (vercel-labs, 80+ agents) otherwise.
    entry.type = 'pi-or-npx';
    entry.name = inst.slice('pi-or-npx:'.length).trim();
    entry.source = DEFAULT_SOURCE;
  } else if (inst.startsWith('command:')) {
    entry.type = 'command';
    entry.install = inst.slice('command:'.length);
  } else {
    entry.type = 'command';
    entry.install = inst;
  }
  entry.hidden = !!s.hidden;
  return entry;
}

// Full expanded registry keyed by slug (hidden entries included).
export function buildRegistry() {
  const skills = findSkillsEntry();
  if (!skills) {
    console.error('[skills-lib] no blog entry with a `skills` array found in', BLOG_DIR);
    process.exit(1);
  }
  const registry = {};
  for (const s of skills) registry[s.slug] = expand(s);
  return registry;
}

// The bash install script for a registry entry — byte-identical to what the
// retired Vercel function (now deprecated/api/skills.js) served at /s/<slug>.
export function bashScript(skill, slug) {
  const head = `#!/usr/bin/env bash
# ${slug} — ${skill.desc}
set -euo pipefail
`;

  if (skill.type === 'command') {
    return head + skill.install + '\n';
  }

  if (skill.type === 'pi-skill' || skill.type === 'pi-skillset' || skill.type === 'pi-or-npx') {
    const names = skill.type === 'pi-skill' ? [skill.title || slug] : skill.type === 'pi-or-npx' ? [skill.name] : skill.names;
    // Names are interpolated unquoted into bash below — reject anything but slug chars.
    for (const n of names) {
      if (!/^[A-Za-z0-9._-]+$/.test(String(n))) throw new Error(`[skills-lib] invalid skill name for ${slug}: ${n}`);
    }
    const namesJson = JSON.stringify(names);
    // Ensure the pi package is installed, then idempotently add the skill name(s)
    // to that package's `skills` whitelist in settings.json. (pi-native enable;
    // avoids the loose-symlink vs package co-load conflict.)
    // pi-or-npx: falls back to `npx skills add` (open agent-skills CLI) when
    // pi isn't installed — one slug, both worlds, no conflict path taken.
    return head + `
SOURCE="${skill.source}"
PKG="git:github.com/\${SOURCE}"
SETTINGS="\$HOME/.pi/agent/settings.json"
if command -v pi >/dev/null 2>&1; then
  grep -q "\${SOURCE}" "\${SETTINGS}" 2>/dev/null || pi install "\${PKG}"
  python3 - '${namesJson}' "\${SOURCE}" <<'PY'
import json, sys, pathlib
names = json.loads(sys.argv[1]); src = sys.argv[2]
p = pathlib.Path.home() / ".pi/agent/settings.json"
s = json.loads(p.read_text())
pkg = next((x for x in s.get("packages", []) if isinstance(x, dict) and src in x.get("source", "")), None)
if pkg is None:
    raise SystemExit("package %s not found in %s — run: pi install git:github.com/%s" % (src, p, src))
arr = pkg.setdefault("skills", [])
for n in names:
    if n not in arr:
        arr.append(n)
p.write_text(json.dumps(s, indent=2) + "\\n")
print("✓ enabled " + ", ".join(names) + " — restart pi to load")
PY
else
  echo "ℹ pi not found — installing via the open skills CLI (npx) instead"
  command -v npx >/dev/null 2>&1 || { echo "✗ neither pi nor npx found — install one: https://pi.dev or https://nodejs.org" >&2; exit 1; }
  npx -y skills@latest add "https://github.com/\${SOURCE}" --skill ${names.join(' ')} -g -y </dev/null
  # CLI mitliefern: skill-eigene Kommandos (z.B. visualize) in den PATH (~/.local/bin),
  # damit der Skill nicht nur im Agenten lebt, sondern auch im Terminal tippbar ist.
  for NAME in ${names.join(' ')}; do
    SKILL_DIR="\$HOME/.agents/skills/\${NAME}"
    [ -x "\${SKILL_DIR}/install.sh" ] && "\${SKILL_DIR}/install.sh" || echo "ℹ CLI-Install übersprungen (kein install.sh) — Skill liegt in \${SKILL_DIR}"
  done
fi
`;
  }

  return head + `echo "✗ unsupported skill type: ${skill.type}" >&2; exit 1\n`;
}

// Body served for unknown slugs (the retired function's 404 text).
export function notFoundText(registry) {
  const visible = Object.keys(registry).filter((k) => !registry[k].hidden);
  return (
    (visible.length
      ? `available: ${visible.join(', ')}\n`
      : `(registry is empty — check the recommended-skills blog entry)\n`) +
    `browse: https://skale.dev/skills\n`
  );
}

// Generic pi installer with runtime args: /s/pi <skill> [<skill>…]
// Installs the skale-skills package (if missing) and reduces the pi skills
// whitelist to EXACTLY the named skills — one command, subskill-precise.
// No args → prints usage + the installable names (the pi-* registry entries).
export function piScript(registry) {
  const piSkills = Object.values(registry)
    .filter((s) => s.type === 'pi-skill' || s.type === 'pi-skillset' || s.type === 'pi-or-npx')
    .flatMap((s) => (s.type === 'pi-skillset' ? s.names : [s.type === 'pi-or-npx' ? s.name : s.title]));
  const namesJson = JSON.stringify([...new Set(piSkills)]);
  return `#!/usr/bin/env bash
# pi — install skale-skills into pi with a per-skill whitelist.
#   curl -fsSL https://skale.dev/s/pi | bash -s visualize
#   curl -fsSL https://skale.dev/s/pi | bash -s fetch-url web-search surf
#   (no args → list installable skills)
set -euo pipefail

SOURCE="${'devskale/skale-skills'}"
PKG="git:github.com/\${SOURCE}"
SETTINGS="\$HOME/.pi/agent/settings.json"
command -v pi >/dev/null 2>&1 || { echo "✗ pi not found — install it first: https://pi.dev" >&2; exit 1; }

NAMES="\$*"
if [ -z "\${NAMES}" ]; then
  echo "usage: curl -fsSL https://skale.dev/s/pi | bash -s <skill> [<skill>…]"
  echo "installable: ${[...new Set(piSkills)].join(', ')}"
  echo "browse: https://skale.dev/skills"
  exit 0
fi

grep -q "\${SOURCE}" "\${SETTINGS}" 2>/dev/null || pi install "\${PKG}"
python3 - "\${NAMES}" "\${SOURCE}" <<'PY'
import json, sys, pathlib
names = sys.argv[1].split(); src = sys.argv[2]
p = pathlib.Path.home() / ".pi/agent/settings.json"
s = json.loads(p.read_text())
pkg = next((x for x in s.get("packages", []) if isinstance(x, dict) and src in x.get("source", "")), None)
if pkg is None:
    raise SystemExit("package %s not found in %s — run: pi install git:github.com/%s" % (src, p, src))
if names == ["all"]:
    pkg.pop("skills", None)  # no whitelist → pi loads every skill in the package
    names = ["(all skills in the package)"]
else:
    pkg["skills"] = names  # whitelist = EXACTLY the requested skills
known = set(json.loads(r'''${namesJson}'''))
unknown = [n for n in names if n not in known]
if unknown:
    print("⚠ not in the skale.dev registry (installed anyway): " + ", ".join(unknown))
p.write_text(json.dumps(s, indent=2) + "\\n")
print("✓ pi loads exactly: " + ", ".join(names) + " — restart pi")
PY
`;
}
