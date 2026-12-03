#!/bin/bash
set -e

docker-entrypoint.sh mongod --bind_ip 127.0.0.1 &
mongo_pid=$!

cleanup() {
    if [ -n "${wlua_pid:-}" ] && kill -0 "$wlua_pid" 2>/dev/null; then
        timeout 5 wlua stop || true
        kill -TERM "$wlua_pid" 2>/dev/null || true
        wait "$wlua_pid" || true
    fi
    kill -TERM "$mongo_pid" 2>/dev/null || true
    wait "$mongo_pid" || true
}
trap cleanup EXIT
trap 'exit 0' INT TERM

for ((attempt = 0; attempt < 30; attempt++)); do
    if timeout 2 mongosh --quiet --eval 'quit(db.adminCommand({ping: 1}).ok === 1 ? 0 : 1)' >/dev/null 2>&1; then
        break
    fi
    kill -0 "$mongo_pid" 2>/dev/null || exit 1
    sleep 1
done
if ((attempt == 30)); then
    echo "MongoDB did not become ready" >&2
    exit 1
fi

wlua start --foreground &
wlua_pid=$!
wait -n "$mongo_pid" "$wlua_pid"
