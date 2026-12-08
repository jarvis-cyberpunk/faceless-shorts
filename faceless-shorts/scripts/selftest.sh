#!/bin/bash
# Proves the pipeline on this computer (~2-4 min): voice + Whisper on a 2-line script, then every style's example:
# voice -> words -> check -> cues -> mix -> contact sheet -> a 4 s clip with sound. Prints SELFTEST PASSED.
#   bash selftest.sh                      all styles
#   bash selftest.sh breakdown [...]      only the styles named (e.g. a style you just built)
#   bash selftest.sh --no-voice [style]   skip Kokoro/Whisper (estimated timing), e.g. before setup.sh has finished
# Test projects go to $FACELESS_PROJECTS/_selftest (default ~/faceless-shorts/_selftest).
set -u
SKILL="$(cd "$(dirname "$0")/.." && pwd)"; PY="$SKILL/scripts/py"
VOICE=1; ONLY=()
for a in "$@"; do case "$a" in --no-voice) VOICE=0 ;; -*) echo "unknown option $a" >&2; exit 2 ;; *) [ -d "$SKILL/styles/$a" ] || { echo "no style '$a' (styles: $(ls "$SKILL/styles" | tr '\n' ' '))" >&2; exit 2; }; ONLY+=("$a") ;; esac; done
T="${FACELESS_PROJECTS:-$HOME/faceless-shorts}/_selftest"; mkdir -p "$T"; LOG="$T/selftest.log"; : > "$LOG"
fail=0; note() { printf '%-22s %s\n' "$1" "$2"; }
if [ ${#ONLY[@]} -gt 0 ]; then STYLES=("${ONLY[@]}"); else STYLES=(); for d in "$SKILL"/styles/*/; do STYLES+=("$(basename "$d")"); done; fi
# each style's example, plus its other looks: example-<look>/ folders and the "looks" listed in example/script.json
RUNS=()
for s in "${STYLES[@]}"; do
  RUNS+=("$s")
  for d in "$SKILL/styles/$s"/example-*/; do [ -d "$d" ] && RUNS+=("$s:$(basename "$d" | sed 's/^example-//')"); done
  for l in $(sed -n 's/.*"looks": *\[\(.*\)\].*/\1/p' "$SKILL/styles/$s/example/script.json" | tr -d '" ' | tr ',' ' '); do RUNS+=("$s:$l"); done
done
for r in "${RUNS[@]}"; do
  s="${r%%:*}"; look=""; [ "$r" != "$s" ] && look="${r#*:}"; id="${r/:/-}"
  P="$T/$id"; t1=$(date +%s); rm -rf "$P"
  bash "$SKILL/scripts/new_video.sh" "$s" "$id" --dir "$T" ${look:+--look "$look"} >> "$LOG" 2>&1 || { note "$r" "FAILED to create (see $LOG)"; fail=1; continue; }
  (
    cd "$P" || exit 1; echo "== $r"
    if [ $VOICE = 1 ]; then "$PY" "$SKILL/scripts/voice.py" . && "$PY" "$SKILL/scripts/words.py" . || exit 1
    else "$PY" "$SKILL/scripts/estimate.py" . || exit 1; fi
    if [ -f tools/props_fetch.mjs ]; then node tools/props_fetch.mjs --script || exit 1; fi    # 3D props the script uses (links props/)
    node tools/capture.mjs check | tee review/check.txt; grep -q "CHECK OK" review/check.txt || exit 1
    node tools/capture.mjs cues && "$PY" tools/mix.py . || exit 1
    node tools/capture.mjs sheet review/all.jpg 1 8 || exit 1
    node tools/capture.mjs video renders/selftest.mp4 2 6 --draft || exit 1
  ) >> "$LOG" 2>&1
  M="$P/renders/selftest.mp4"
  if [ -f "$M" ]; then
    A=$(ffmpeg -v info -i "$M" -af volumedetect -vn -f null - 2>&1 | awk '/mean_volume/ {printf "%d", $5}')
    if [ "${A:--99}" -gt -50 ]; then note "$r" "ok, $(( $(date +%s) - t1 )) s · sheet: $P/review/all.jpg · clip: $M"; else note "$r" "FAILED: clip is silent ($A dB)"; fail=1; fi
  else note "$r" "FAILED (see $LOG)"; fail=1; fi
done
[ $fail = 0 ] && echo "SELFTEST PASSED" || { echo "SELFTEST FAILED. Full log: $LOG"; exit 1; }
