#!/usr/bin/env bash
# Puts two production builds of the fan web app behind one address, as a rollout does, and measures what a
# browser gets. Everything stays on this machine: the browsers may not reach any other origin.
# Needs Docker, and read access to the production image registry (docker login).
# Usage: run.sh <frontend-checkout with node_modules> [old-tag] [new-tag]
# IMAGE names another image repository, such as two builds of a branch.
# A checkout with scripts/check-rollout.ts also runs the release workflow's check against the servers.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
checkout=$(cd "$1" && pwd)
export PLAYWRIGHT="$checkout/node_modules/@playwright/test/index.mjs"
image=${IMAGE:-asia-northeast2-docker.pkg.dev/liverty-music-prod/frontend/fan-web}
old=${2:-v1.213.0} new=${3:-v1.213.1}
work=$(mktemp -d) net="skew-$$"
containers=()
cleanup() {
	[ ${#containers[@]} -eq 0 ] || docker rm -f "${containers[@]}" >/dev/null
	docker network rm "$net" >/dev/null
	rm -rf "$work"
}
docker network create "$net" >/dev/null
trap cleanup EXIT
start() { # <name> <docker run arguments>
	local name="$net-$1"
	shift
	docker run -d --network "$net" --name "$name" "$@" >/dev/null
	containers+=("$name")
}

# The files of both releases: what the asset store would hold.
for tag in "$old" "$new"; do
	id=$(docker create "$image:$tag")
	docker cp -q "$id:/srv/assets" "$work/"
	docker rm "$id" >/dev/null
done
cat >"$work/store" <<'CADDY'
:80 {
	root * /srv
	header Cache-Control "public, max-age=31536000, immutable"
	file_server
}
CADDY
cat >"$work/balancer" <<'CADDY'
:80 {
	reverse_proxy {$SERVERS} {
		lb_policy random
	}
}
CADDY
chmod -R a+rX "$work"
conf=/etc/caddy/Caddyfile
start store -v "$work/assets:/srv/assets:ro" -v "$work/store:$conf:ro" caddy:2-alpine
# An image whose Caddyfile already asks the asset store gets no store here, so
# nothing leaves this machine.
none=ASSET_STORE=http://127.0.0.1:9
start old -e "$none" "$image:$old"
start new -e "$none" "$image:$new"
start new-keeps -e "$none" -v "$work/assets:/srv/assets:ro" "$image:$new"
for tag in old new; do
	# An image without the rule gets the proposed Caddyfile.
	proposed=(-v "$here/Caddyfile.proposed:$conf:ro")
	if docker run --rm --entrypoint grep "$image:${!tag}" -q ASSET_STORE "$conf"; then proposed=(); fi
	start "$tag-store" -e "ASSET_STORE=http://$net-store:80" "${proposed[@]}" "$image:${!tag}"
done
balance() { # <port> <servers>
	start "balancer-$1" -p "127.0.0.1:$1:80" -e "SERVERS=$2" -v "$work/balancer:$conf:ro" caddy:2-alpine
}
balance 18080 "$net-new:80"
balance 18081 "$net-old:80 $net-new:80"
balance 18082 "$net-old:80 $net-new-keeps:80"
balance 18083 "$net-old-store:80 $net-new-store:80"
sleep 2

echo "18080 one release; 18081 a rollout today; 18082 the new image also has the old files; 18083 asset store"
for port in 18080 18081 18082 18083; do node "$here/first-load.mjs" "$port" 30 >"$work/out.$port" & done
wait
cat "$work"/out.*
for port in 18080 18083; do node "$here/service-worker.mjs" "$port"; done

if [ -f "$checkout/scripts/check-rollout.ts" ]; then
	entry=$(docker run --rm --entrypoint cat "$image:$new" /srv/index.html | grep -oE 'assets/index-[A-Za-z0-9_-]+\.js' | head -1)
	for port in 18080 18081 18083; do
		echo "== check-rollout.ts against $port"
		# The one server stands for both apps the workflow watches. A rollout that
		# never ends here, so the wait is cut at 40 s.
		ROLLOUT_TIMEOUT_SECONDS=40 FAN_URL="http://localhost:$port" EXPECTED_FAN="$entry" \
			ORGANIZER_URL="http://localhost:$port" EXPECTED_ORGANIZER="$entry" \
			bun "$checkout/scripts/check-rollout.ts" | tail -8 && echo "exit 0" || echo "exit $?"
	done
fi
