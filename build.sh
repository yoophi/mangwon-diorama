set -eu
mkdir -p dist
node scripts/assets.js
node scripts/terrain.js
touch dist/.nojekyll
./node_modules/.bin/esbuild src/seoul.js --format=esm --bundle --minify --outfile=dist/seoul.js
cp src/seoul.html dist/seoul.html
node scripts/metro.js
cp src/bike-lines.json dist/bike-lines.json
./node_modules/.bin/esbuild src/walk-worker.js --format=esm --bundle --minify --outfile=dist/walk-worker.js
./node_modules/.bin/esbuild src/metro-worker.js --format=esm --bundle --minify --legal-comments=linked --outfile=dist/metro-worker.js
# Viewer QA is static and loaded only by the comparison page.
mkdir -p dist/walk-review
cp -R research/evidence/walks/. dist/walk-review/
node scripts/pages.js
