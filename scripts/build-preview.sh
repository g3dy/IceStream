#!/usr/bin/env bash
# Builds a static IceStream preview that runs from any folder (for hosting as a single page):
#   - static export with NEXT_PUBLIC_PREVIEW=1 (images resolve to img/<file>)
#   - absolute /_next/ and /sites/ paths rewritten to relative ones
#   - every poster, backdrop, logo and anime cover downloaded into img/
# Output: preview/ (index.html + assets). Needs network access to image.tmdb.org and s4.anilist.co.
set -euo pipefail
cd "$(dirname "$0")/.."

NEXT_PUBLIC_PREVIEW=1 npx next build
rm -rf preview && mkdir -p preview/img
cp out/index.html preview/
# The page host reserves names starting with "_": serve Next's assets from nx/ instead.
cp -r out/_next preview/nx
find preview/nx -name '_*' -type f -delete
mkdir -p preview/sites/icestream/fonts
cp public/sites/icestream/fonts/mona-sans-latin.woff2 preview/sites/icestream/fonts/
cp public/sites/icestream/tmdb.svg preview/sites/icestream/
cp src/app/icon.svg preview/icon.svg

# Relative paths: the page may be served from a sub-folder.
sed -i 's#"/_next/#"./nx/#g; s#\\"/_next/#\\"./nx/#g; s#(/_next/#(./nx/#g; s#"/sites/#"./sites/#g; s#"/icon.svg#"./icon.svg#g' preview/index.html
# Description used by the page host's search.
sed -i 's#</title>#</title><meta name="claude:search" content="IceStream, a dark streaming-catalog home page for browsing trending movies, TV shows and anime. Scroll a rotating featured carousel, a Top 10 row and rows of posters, browse by streaming service and preview titles. The look changes with the calendar, with seasonal and festival modes such as Christmas lights, Halloween bats and an Easter egg hunt.">#' preview/index.html
find preview/nx -name '*.js' -exec sed -i 's#"/_next/"#"./nx/"#g' {} +
find preview/nx -name '*.css' -exec sed -i 's#url(/sites/#url(../../../sites/#g' {} +

# Images: one size per role, saved under their file name.
node scripts/list-preview-images.mjs > preview/.images.txt
while read -r url; do
  f="preview/img/${url##*/}"
  [ -s "$f" ] || curl -sfL --retry 3 -o "$f" "$url" || echo "missing: $url" >&2
done < preview/.images.txt
rm preview/.images.txt
echo "preview ready: $(find preview -type f | wc -l) files, $(du -sh preview | cut -f1)"
