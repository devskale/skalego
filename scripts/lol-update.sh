#!/usr/bin/env bash
# lol-update — daily LoL data refresh for skale.dev
# Runs a scoped pi agent that researches the current leaderboard values
# and rewrites src/data/lol.json. Triggered by launchd (see lol-update.plist).
#
# Scope: ONLY src/data/lol.json may be written. No other files, no deploy,
# no git push — build/deploy stays manual or in a separate job.

set -euo pipefail

REPO_DIR="$HOME/code/www/skalego"
DATA_FILE="src/data/lol.json"
LOG_DIR="$REPO_DIR/research"
LOG_FILE="$LOG_DIR/lol-update-$(date +%Y-%m-%d).log"

mkdir -p "$LOG_DIR"
cd "$REPO_DIR"

# Guard: clean-ish tree (only the data file may change)
if ! git diff --quiet -- "$DATA_FILE" 2>/dev/null; then
  echo "$(date -Iseconds) WARN: $DATA_FILE has uncommitted changes — agent will overwrite" | tee -a "$LOG_FILE"
fi

PROMPT='Du aktualisierst die LoL-Daten (Leaderboard der Leaderboards) für skale.dev.

AUFGABE: Recherche die aktuellen Top-Modelle für jedes Board in src/data/lol.json
und schreibe die Datei komplett neu. Nutze dafür fetch-url und web-search.

BOARDS & PRIMÄRQUELLEN (in dieser Reihenfolge abfragen):
1. llm — Artificial Analysis Intelligence Index: https://artificialanalysis.ai/
   (aktuelle Index-Version prüfen, z.B. v4.3.x; Top 8)
2. embeddings — MTEB Leaderboard: https://huggingface.co/spaces/mteb/leaderboard
   (Top 7, note "Open Weights" wo zutreffend)
3. terminal — Terminal-Bench (aktuelle Edition prüfen, z.Zt. 4.0):
   https://www.llmlearner.com/rankings/terminal-bench-4-0 (Top 11)
4. decisions — OpenRouter: https://openrouter.ai/rankings/decisions (Top 8,
   inkl. Change-Notes wie "+4 %" / "neu")
5. image — AA Text-to-Image Arena:
   https://artificialanalysis.ai/image/leaderboard/text-to-image (Top 6, Elo)
6. tts — AA Speech Arena:
   https://artificialanalysis.ai/text-to-speech/leaderboard/provider-voice (Top 6, Elo)
7. stt — AA Speech-to-Text (AA-WER):
   https://artificialanalysis.ai/speech-to-text (Top 7, WER %)

REGELN:
- NUR src/data/lol.json schreiben. Keine anderen Dateien.
- Exakt das bestehende JSON-Schema beibehalten (updated, boards[], top[] mit
  name/org/score/open/icon/optional note). Vor dem Schreiben mit python3 -m json.tool validieren.
- JEDES Modell braucht "open": true|false (Open Weights vs. proprietär).
- "icon": Provider-Slug aus public/logos/providers/ wenn vorhanden, sonst null:
  openai, anthropic, google, alibabacloud, nvidia, microsoft, elevenlabs,
  cloudflare, perplexity, huggingface. Orgs ohne Icon: icon weglassen.
- "updated" = heutiges Datum (YYYY-MM-DD).
- Wenn eine Quelle nicht erreichbar ist: das Board unverändert lassen,
  aber im score-Feld nichts erfinden. Fehlgeschlagene Quellen am Ende berichten.
- metric/source/sourceUrl nur ändern, wenn sich die Quelle selbst geändert hat
  (z.B. neue Terminal-Bench-Edition → metric + sourceUrl aktualisieren).
- Deutsch für notes, sonst Original-Namen der Modelle/Orgs.

NACH DEM SCHREIBEN: Kurze Zusammenfassung — welche Boards aktualisiert,
welche fehlgeschlagen, welche Metriken sich geändert haben (z.B. neue Index-Version).'

echo "$(date -Iseconds) START lol-update" | tee -a "$LOG_FILE"

# Scoped pi run: non-interactive, free model on the dgx endpoint,
# writes only the data file. Model override: LOL_UPDATE_MODEL env var.
PI_MODEL="${LOL_UPDATE_MODEL:-dgxp/nvidia/Qwen3.6-35B-A3B-NVFP4}"
if pi --model "$PI_MODEL" --thinking off -p "$PROMPT" 2>&1 | tee -a "$LOG_FILE"; then
  # Validate the result
  if python3 -m json.tool "$DATA_FILE" > /dev/null; then
    echo "$(date -Iseconds) OK: $DATA_FILE valid" | tee -a "$LOG_FILE"
  else
    echo "$(date -Iseconds) FAIL: $DATA_FILE is invalid JSON — restoring from git" | tee -a "$LOG_FILE"
    git checkout -- "$DATA_FILE"
    exit 1
  fi
else
  echo "$(date -Iseconds) FAIL: pi run failed" | tee -a "$LOG_FILE"
  exit 1
fi

echo "$(date -Iseconds) DONE lol-update" | tee -a "$LOG_FILE"
