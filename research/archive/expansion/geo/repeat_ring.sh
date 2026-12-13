#!/bin/sh
set -eu
cd "$(dirname "$0")"
export RING="${1:?ring number, e.g. 3}"
p=../../research/.venv/bin/python
case "${2:-all}" in
  collect|all)
    "$p" -u outer.py
    "$p" -u dem2.py
    "$p" -u data2.py
    "$p" -u extract2.py
    "$p" -u resolve.py
    "$p" verify_outer.py --edges
    ;;
  finish) ;;
  *) exit 2 ;;
esac
if [ "${2:-all}" != collect ]; then
  "$p" -u finish_outer.py
  "$p" refresh_trees.py
  if [ "$RING" -eq 3 ]; then
    "$p" join3.py
    export PATCH_DIR=join3
  fi
  result=$("$p" verify_outer.py)
  echo "$result"
  "$p" report_outer.py "$(printf '%s' "$result" | awk '/^edges/{print $4}')"
fi
