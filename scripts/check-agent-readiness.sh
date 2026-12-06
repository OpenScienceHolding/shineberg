#!/usr/bin/env bash
# Checks the agent-readiness endpoints of a running deployment.
# Usage: scripts/check-agent-readiness.sh [base-url]   (default http://localhost:3000)
# For a protected Vercel preview, set VERCEL_CURL=1 to go through `vercel curl`.
set -uo pipefail

BASE="${1:-http://localhost:3000}"
BASE="${BASE%/}"
CURL=(curl -sS -L --max-time 20)
[[ -n "${VERCEL_BYPASS:-}" ]] && CURL+=(-H "x-vercel-protection-bypass: $VERCEL_BYPASS")
fails=0
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

pass() { printf '  ok   %s\n' "$1"; }
fail() { printf '  FAIL %s\n' "$1"; fails=$((fails + 1)); }

# fetch <path> <accept> -> sets status, ctype, vary, body file
fetch() {
  if [[ -n "${VERCEL_CURL:-}" ]]; then
    vercel curl "$1" --deployment "$BASE" -- -sS --max-time 20 -o "$tmp/body" -D "$tmp/head" -H "Accept: $2" >/dev/null 2>&1 || true
  else
    "${CURL[@]}" -o "$tmp/body" -D "$tmp/head" -H "Accept: $2" "$BASE$1" || true
  fi
  status="$(awk 'toupper($1) ~ /^HTTP/ {s=$2} END {print s}' "$tmp/head")"
  ctype="$(grep -i '^content-type:' "$tmp/head" | tail -1 | cut -d' ' -f2- | tr -d '\r')"
  vary="$(grep -i '^vary:' "$tmp/head" | cut -d' ' -f2- | tr -d '\r' | paste -sd, -)"
}

expect_md() { # path status
  fetch "$1" "text/markdown"
  local label="$1 [text/markdown] -> $2 Markdown"
  if [[ "$status" == "$2" && "$ctype" == text/markdown* && ",$vary," =~ [,\ ]Accept[,\ ] && -s "$tmp/body" ]] \
    && ! grep -qi '<!doctype html' "$tmp/body"; then
    pass "$label"
  else
    fail "$label (got $status, $ctype, vary: $vary)"
  fi
}

expect_html() { # path status accept
  fetch "$1" "$3"
  local label="$1 [$3] -> $2 HTML"
  if [[ "$status" == "$2" && "$ctype" == text/html* ]]; then pass "$label"; else fail "$label (got $status, $ctype)"; fi
}

echo "Checking $BASE"

echo "Markdown negotiation"
expect_md / 200
expect_html / 200 "text/html"
expect_html / 200 "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
expect_md / 200 # again, after an HTML request, to catch a cache serving the wrong type
expect_md /contact 200
expect_md /privacy 200
expect_md /blog 200
expect_html /about 200 "text/markdown"
expect_html /book 200 "text/markdown"

echo "404s"
probe="/__agent-404-probe-$RANDOM"
expect_md "$probe" 404
if [[ "$(wc -c <"$tmp/body")" -gt 20 ]] && grep -q 'llms.txt' "$tmp/body" && grep -q 'sitemap.xml' "$tmp/body"; then
  pass "404 body explains the error and links llms.txt and the sitemap"
else
  fail "404 body content"
fi
expect_html "$probe" 404 "text/html"

echo "Trust pages"
for p in /about /contact /privacy; do expect_html "$p" 200 "text/html"; done

echo "Machine-readable files"
fetch /llms.txt "text/plain"
if [[ "$status" == 200 ]] && grep -q '^## When to use this' "$tmp/body" && grep -q '/privacy' "$tmp/body"; then
  pass "/llms.txt has When to use this"
else
  fail "/llms.txt ($status)"
fi
fetch /sitemap.xml "application/xml"
if [[ "$status" == 200 ]] && grep -q '/contact</loc>' "$tmp/body" && grep -q '/privacy</loc>' "$tmp/body"; then
  pass "/sitemap.xml lists /contact and /privacy"
else
  fail "/sitemap.xml ($status)"
fi
fetch /robots.txt "text/plain"
[[ "$status" == 200 ]] && pass "/robots.txt" || fail "/robots.txt ($status)"
fetch /.well-known/agent-card.json "application/json"
if [[ "$status" == 200 ]] && python3 -c 'import json,sys; json.load(open(sys.argv[1]))' "$tmp/body" 2>/dev/null; then
  pass "/.well-known/agent-card.json is valid JSON"
else
  fail "/.well-known/agent-card.json ($status)"
fi
fetch / "text/html"
if python3 - "$tmp/body" <<'PY'
import json, re, sys
html = open(sys.argv[1]).read()
blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
nodes = []
def walk(n):
    if isinstance(n, list):
        for x in n: walk(x)
    elif isinstance(n, dict):
        if n.get("@type") == "Person": nodes.append(n)
        for v in n.values(): walk(v)
for b in blocks: walk(json.loads(b))
sys.exit(0 if nodes and all(n.get("description") for n in nodes) else 1)
PY
then pass "home JSON-LD Person has a description"; else fail "home JSON-LD Person description"; fi

echo
if [[ $fails -eq 0 ]]; then echo "All checks passed."; else echo "$fails check(s) failed."; exit 1; fi
