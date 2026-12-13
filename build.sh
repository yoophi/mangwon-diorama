set -eu
mkdir -p dist
node scripts/assets.js
./node_modules/.bin/esbuild src/entry.js --format=esm --bundle --minify --legal-comments=linked --outfile=dist/viewer.js
cp src/index.html dist/index.html
touch dist/.nojekyll
./node_modules/.bin/esbuild src/atlas.js --format=esm --bundle --minify --legal-comments=linked --outfile=dist/atlas.js
cp src/atlas.html dist/atlas.html
./node_modules/.bin/esbuild src/seoul.js --format=esm --bundle --minify --outfile=dist/seoul.js
cp src/seoul.html dist/seoul.html
