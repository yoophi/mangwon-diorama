#!/bin/sh
# Reuse the named, agent-controlled ego-browser workspace and page.
# Example: sh scripts/walk-qa/run.sh pairs /tmp/walks 'space name' p1 4287 4292
set -eu
case "$1" in play|pairs) ;; *) exit 2 ;; esac
mkdir -p "$2"
{
 node --input-type=module - "$2" "$3" "$4" "$5" "$6" <<'NODE'
import {resolve} from 'node:path'
const [root,space,label,left,right]=process.argv.slice(2)
const url=port=>'http://127.0.0.1:'+Number(port)+'/'
console.log('const {root,space,label,before,after}='+JSON.stringify({root:resolve(root),space,label,before:url(left),after:url(right)}))
console.log("const task=await useTaskSpace(space),p=task.page(label),dir=root,base=after")
NODE
 cat "scripts/walk-qa/$1.mjs"
} | ego-browser nodejs
