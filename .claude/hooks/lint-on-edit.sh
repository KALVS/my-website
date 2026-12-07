#!/usr/bin/env bash
# PostToolUse hook: run eslint --fix on a frontend file right after Claude edits it,
# and feed any remaining errors back to Claude.
set -u

file=$(node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{process.stdout.write(JSON.parse(s).tool_input?.file_path||"")}catch{}})')
root="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel)}"
frontend="$root/frontend"

case "$file" in
  "$frontend"/*.vue|"$frontend"/*.ts|"$frontend"/*.js) ;;
  *) exit 0 ;;
esac
case "$file" in
  "$frontend"/node_modules/*|"$frontend"/.nuxt/*|"$frontend"/dist/*) exit 0 ;;
esac
[ -x "$frontend/node_modules/.bin/eslint" ] || exit 0  # deps not installed yet

cd "$frontend" || exit 0
if ! out=$(./node_modules/.bin/eslint --fix "$file" 2>&1); then
  echo "eslint found problems in $file that --fix could not resolve:" >&2
  echo "$out" >&2
  exit 2  # blocking: shows stderr to Claude so it fixes them
fi
exit 0
