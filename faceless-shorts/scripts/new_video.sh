#!/bin/bash
# Start a new video from a style's working example (engine + shots + script), so it renders straight away.
#   bash new_video.sh <style> <short-name> [--dir <parent>] [--look <look>]  → $FACELESS_PROJECTS (default ~/faceless-shorts)/<short-name>/
#   bash new_video.sh --list                                    the styles
# --look: a style with several looks (STYLE.md lists them). styles/<style>/example-<look>/ is copied when it exists;
# otherwise the example is copied and its script.json "look" is set.
set -eu
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
if [ "${1:-}" = "--list" ]; then for d in "$SKILL"/styles/*/; do echo "$(basename "$d")"; done; exit 0; fi
USAGE="usage: new_video.sh <style> <short-name> [--dir <parent>] [--look <look>]   (styles: $(ls "$SKILL/styles" | tr '\n' ' '))"
STYLE="${1:?$USAGE}"; NAME="${2:?$USAGE}"; shift 2
PARENT="${FACELESS_PROJECTS:-$HOME/faceless-shorts}"   # set FACELESS_PROJECTS to keep projects on another drive
LOOK=""
while [ $# -gt 0 ]; do case "$1" in --dir) PARENT="${2:?}"; shift 2 ;; --look) LOOK="${2:?}"; shift 2 ;; *) echo "unknown option $1" >&2; exit 2 ;; esac; done
SRC="$SKILL/styles/$STYLE/example"
if [ -n "$LOOK" ] && [ -d "$SRC-$LOOK" ]; then SRC="$SRC-$LOOK"; LOOK=""; fi
[ -d "$SRC" ] || { echo "no style '$STYLE' ($USAGE)" >&2; exit 2; }
DST="$PARENT/$NAME"
[ -e "$DST" ] && { echo "$DST already exists: pick another name" >&2; exit 2; }
mkdir -p "$PARENT" "$DST"
# copy the example, but not links to shared libraries (props/, lookbook/): cp would copy hundreds of MB through them
for f in "$SRC"/* "$SRC"/.[!.]*; do [ -e "$f" ] || continue; case "$(basename "$f")" in props|lookbook) continue ;; esac; cp -R "$f" "$DST/"; done
mkdir -p "$DST/renders" "$DST/review"
# Packed installs keep files several styles share once in SKILL/shared/; example/.shared lists "<path in example><TAB><shared file>"
if [ -f "$DST/.shared" ]; then
  while IFS=$'\t' read -r rel name; do [ -n "$rel" ] || continue; mkdir -p "$(dirname "$DST/$rel")"; cp "$SKILL/shared/$name" "$DST/$rel"; done < "$DST/.shared"
  rm -f "$DST/.shared"
fi
rm -f "$DST/data/narration.wav" "$DST/data/mix.wav"
if [ -n "$LOOK" ]; then
  grep -q '"look"' "$DST/script.json" || { echo "style '$STYLE' has no looks (no \"look\" in its script.json)" >&2; rm -rf "$DST"; exit 2; }
  sed -i.bak "s/\"look\": *\"[^\"]*\"/\"look\": \"$LOOK\"/" "$DST/script.json" && rm -f "$DST/script.json.bak"
fi
echo "$DST"
[ -f "$DST/tools/props_fetch.mjs" ] && echo "3D props: node tools/props_fetch.mjs --script (downloads what script.json uses, links props/)"
echo "style: $STYLE. Read $SKILL/styles/$STYLE/STYLE.md, then rewrite script.json + src/shots.js"
