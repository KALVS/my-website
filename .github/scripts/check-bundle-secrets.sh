#!/usr/bin/env bash
# Fails if a built bundle contains anything that looks like a server-side secret.
# Git-based scanners (gitleaks) can't catch this: the leak happens at build time,
# when nuxt.config.js copies env vars into the client bundle.
# Usage: check-bundle-secrets.sh <dir>   (default: frontend/dist)
set -euo pipefail

dir="${1:-frontend/dist}"
[ -d "$dir" ] || { echo "check-bundle-secrets: $dir not found; build first" >&2; exit 1; }

patterns=(
  '(AKIA|ASIA)[0-9A-Z]{16}'                       # AWS access key id (long-lived / STS)
  'aws_secret_access_key|AWS_SECRET_(ACCESS_)?KEY' # AWS secret key names
  '(sk|rk)_(live|test)_[0-9A-Za-z]{10,}'          # Stripe secret / restricted keys (pk_ is fine)
  'whsec_[0-9A-Za-z]{10,}'                        # Stripe webhook secret
  'sk-ant-[0-9A-Za-z_-]{10,}'                     # Anthropic API key
  'gh[pousr]_[0-9A-Za-z]{30,}'                    # GitHub tokens
  '-----BEGIN [A-Z ]*PRIVATE KEY-----'            # PEM private keys
)

found=0
for p in "${patterns[@]}"; do
  # Print file and a redacted prefix only, never the secret itself.
  if hits=$(grep -rEoI --exclude='*.map' -e "$p" "$dir" 2>/dev/null); then
    found=1
    while IFS= read -r line; do
      file="${line%%:*}"; match="${line#*:}"
      echo "::error file=$file::possible secret in bundle: ${match:0:8}… (pattern: $p)"
    done <<<"$hits"
  fi
done

if [ "$found" -ne 0 ]; then
  echo "check-bundle-secrets: secrets found in $dir. Do not deploy; remove them from nuxt.config.js env and rotate them." >&2
  exit 1
fi
echo "check-bundle-secrets: no secrets found in $dir"
