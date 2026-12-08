// Typed view of lol.json. The JSON is rewritten daily by scripts/lol-update.sh,
// so entries are heterogeneous (icon/note optional) — TS's literal inference
// from the JSON would otherwise reject `m.note` on entries that lack it.
import raw from './lol.json';

export interface LolEntry {
  name: string;
  org: string;
  score: string;
  open: boolean;
  icon?: string | null;
  note?: string;
}

export interface LolBoard {
  id: string;
  label: string;
  metric: string;
  unit: string;
  source: string;
  sourceUrl: string;
  top: LolEntry[];
}

export interface Lol {
  updated: string;
  boards: LolBoard[];
}

const lol: Lol = raw;
export default lol;
