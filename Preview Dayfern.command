#!/bin/zsh
# Local demo only. This launcher never calls a deployment command.
set -eu
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null && [[ -s "$HOME/.nvm/nvm.sh" ]]; then
  source "$HOME/.nvm/nvm.sh"
fi
if ! command -v node >/dev/null; then
  print -u2 'Please install Node 22.13 or newer to run the local preview.'
  exit 1
fi
if [[ ! -x node_modules/.bin/wrangler ]]; then
  npm run install:ci
fi
if [[ ! -f dist/server/wrangler.json || "${1:-}" = '--rebuild' ]]; then
  npm run build
fi

url=http://127.0.0.1:4179/
ready() {
  curl -fsS --max-time 5 "$url" 2>/dev/null | grep 'dayfern-waitlist' >/dev/null
}
if ready; then
  print "Dayfern is already running at $url"
  if [[ "${DAYFERN_NO_OPEN:-0}" != 1 ]]; then open "$url"; fi
  exit 0
fi

# Check only the local Wrangler database. Preserve earlier demo registrations.
files=(.wrangler/state/v3/d1/miniflare-D1DatabaseObject/????????????????????????????????????????????????????????????????.sqlite(N))
if (( ${#files} > 1 )); then
  print -u2 'More than one local D1 database was found. Check the website folder.'
  exit 1
fi
columns=''
if (( ${#files} == 1 )); then
  columns=$(node --input-type=module -e '
    import { DatabaseSync } from "node:sqlite"
    const db=new DatabaseSync(process.argv[1],{readOnly:true})
    console.log(db.prepare("PRAGMA table_info(early_access)").all().map(x=>x.name).join(","))
    db.close()
  ' "$files[1]")
fi
apply_demo_schema() {
  node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file "$1"
}
if [[ -z "$columns" ]]; then apply_demo_schema drizzle/0000_many_cammi.sql; fi
if [[ "$columns" != *first_name* ]]; then apply_demo_schema drizzle/0001_certain_satana.sql; fi
if [[ "$columns" != *removal_hash* ]]; then apply_demo_schema drizzle/0002_waitlist.sql; fi
print "Local Dayfern demonstration at $url"
print 'Press Control-C to stop the preview. No invitations will be sent.'
if [[ "${DAYFERN_NO_OPEN:-0}" != 1 ]]; then
  (
    for attempt in {1..80}; do
      if ready; then open "$url"; exit 0; fi
      sleep .5
    done
  ) &
fi
exec npm start -- --port 4179
