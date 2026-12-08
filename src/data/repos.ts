// Featured open-source repos (github.com/devskale) — shown on the homepage
// with crawlable links + SoftwareSourceCode JSON-LD, so the repos are easier
// to find via Google and from skale.dev.
//
// Curated, not "top by stars": the most-starred devskale repos are mirrors of
// other people's projects, which must not be presented as our own work.
//
// The copy below is the source of truth for names and German descriptions.
// Stars / language are refreshed from the public GitHub API at BUILD time
// (no token, 6 requests) and fall back to the values here if the API is
// unreachable or rate-limited — the build never fails because of GitHub.

export interface Repo {
  name: string;
  desc: string;       // visible German copy
  language: string;   // fallback; refreshed at build ('' = none reported)
  stars: number;      // fallback; refreshed at build
  topics: string[];
  url: string;
}

const OWNER = 'devskale';

const curated: Omit<Repo, 'url'>[] = [
  {
    name: 'skale-skills',
    desc: 'Agent-Skills für pi, Claude Code und Codex: Web-Recherche, Browser-Steuerung, Visualisierung. Die Grundlage unserer Custom Skills.',
    language: 'Shell', stars: 2, topics: ['agent-skills', 'ai-agent', 'cli'],
  },
  {
    name: 'hamsterrad',
    desc: 'Schleifen für den pi-Coding-Agenten: Ziel-, For-each- und Iterations-Loops als kombinierbare Extension.',
    language: '', stars: 1, topics: ['ai-agent', 'automation', 'loops'],
  },
  {
    name: 'pinet',
    desc: 'Direktnachrichten zwischen Agenten für pi: dateibasiert, ohne Server.',
    language: 'JavaScript', stars: 0, topics: ['agent-communication', 'file-based'],
  },
  {
    name: 'aiui',
    desc: 'Schlankes Chat-UI für jedes OpenAI-kompatible LLM, auch lokal gehostet. Medien hochladen, Dateien referenzieren, mit Bildern und Dokumenten arbeiten.',
    language: 'JavaScript', stars: 1, topics: ['llm', 'openai-compatible', 'webui'],
  },
  {
    name: 'paddle-dgx',
    desc: 'PaddlePaddle-GPU-Builds für NVIDIA DGX Spark (aarch64, CUDA 13): OCR und Dokumentenanalyse auf eigener Hardware.',
    language: 'Shell', stars: 1, topics: ['on-premise', 'gpu', 'ocr'],
  },
  {
    name: 'herdr-flist',
    desc: 'Dateilisten-Plugin für Herdr, die Runtime, auf der unsere Agenten laufen.',
    language: 'Python', stars: 5, topics: ['developer-tools', 'plugin', 'terminal'],
  },
];

async function refresh(r: Omit<Repo, 'url'>): Promise<Repo> {
  const base: Repo = { ...r, url: `https://github.com/${OWNER}/${r.name}` };
  try {
    const res = await fetch(`https://api.github.com/repos/${OWNER}/${r.name}`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'static-site-build' },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return base;
    const d = (await res.json()) as { stargazers_count?: number; language?: string | null };
    return {
      ...base,
      stars: typeof d.stargazers_count === 'number' ? d.stargazers_count : base.stars,
      language: d.language || base.language,
    };
  } catch {
    return base;
  }
}

let cache: Promise<Repo[]> | undefined;
/** Featured repos with build-time-fresh stars/language (memoized per build). */
export function getRepos(): Promise<Repo[]> {
  cache ??= Promise.all(curated.map(refresh));
  return cache;
}

export const githubProfile = `https://github.com/${OWNER}`;
