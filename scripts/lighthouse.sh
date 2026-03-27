#!/usr/bin/env bash
# Resolves CHROME_PATH when unset so Lighthouse uses a browser on the same OS as Node.
# On WSL2, the default Windows Chrome + Linux Node pairing often fails with ECONNREFUSED.
set -euo pipefail

mkdir -p reports

# 127.0.0.1 avoids IPv6/localhost mismatches; Snap Chromium + localhost can show chrome-error interstitials.
LIGHTHOUSE_URL="${LIGHTHOUSE_URL:-http://127.0.0.1:3000}"
# Snap/WSL headless Chromium often needs these; override with LIGHTHOUSE_CHROME_FLAGS if needed.
CHROME_FLAGS="${LIGHTHOUSE_CHROME_FLAGS:---headless --no-sandbox --disable-dev-shm-usage --disable-gpu}"

if [[ -z "${CHROME_PATH:-}" ]]; then
  candidates=(
    /usr/bin/chromium
    /usr/bin/chromium-browser
    /usr/bin/google-chrome-stable
    /snap/bin/chromium
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  )
  for c in "${candidates[@]}"; do
    if [[ -x "$c" ]]; then
      export CHROME_PATH="$c"
      break
    fi
  done
fi

echo "Lighthouse: checking ${LIGHTHOUSE_URL} ..." >&2
if ! curl -sS --connect-timeout 5 --max-time 15 -o /dev/null "$LIGHTHOUSE_URL"; then
  echo "Lighthouse: could not load ${LIGHTHOUSE_URL}. Start the app in the same environment (e.g. yarn dev), then retry." >&2
  exit 1
fi

exec lighthouse "$LIGHTHOUSE_URL" \
  --output=html \
  --output-path=reports/lighthouse-report.html \
  --chrome-flags="$CHROME_FLAGS"
