#!/bin/sh
# Hooks run in a non-login /bin/sh, so nvm's node is often not on PATH. Find one, then run the real check.
# If no node is found this exits non-zero, and the hook's onFailure: "block" keeps it failing closed.
NODE=$(command -v node)
if [ -z "$NODE" ]; then
	for candidate in $(ls -d "$HOME"/.nvm/versions/node/*/bin/node 2>/dev/null | sort -V -r) \
		/opt/homebrew/bin/node /usr/local/bin/node "$HOME/.volta/bin/node"; do
		if [ -x "$candidate" ]; then NODE=$candidate; break; fi
	done
fi
[ -n "$NODE" ] || { echo "block-production: node not found" >&2; exit 1; }
exec "$NODE" "$(dirname "$0")/block-production.mjs"
