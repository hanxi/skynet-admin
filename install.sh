#!/bin/sh
set -eu

# wlua v0.1.0
wlua_revision=49383c027fa4ea17e17f31ef5d327be14dfcfb84
build_dir=$(mktemp -d)
trap 'rm -rf -- "$build_dir"' EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM

git init -q "$build_dir"
git -C "$build_dir" fetch --depth 1 https://github.com/hanxi/wlua.git "$wlua_revision"
git -C "$build_dir" checkout --detach FETCH_HEAD
make -C "$build_dir" install "$@"
