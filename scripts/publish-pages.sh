#!/bin/sh
set -eu
root=$(git rev-parse --show-toplevel)
cd "$root"
remote=$(git remote get-url origin)
case "$remote" in
  https://github.com/n0f/algopia-site|https://github.com/n0f/algopia-site.git|git@github.com:n0f/algopia-site.git) ;;
  *) echo "Refusing to publish to an unexpected repository." >&2; exit 1 ;;
esac
test -z "$(git status --porcelain)" || { echo "Commit the site source before publishing."; exit 1; }
pnpm build
test -f dist/.nojekyll
test -f dist/privacy-en.html
test -f dist/terms.html
tmp=$(mktemp -d "${TMPDIR:-/tmp}/algopia-pages-publish.XXXXXXXX")
trap 'rm -rf "$tmp"' EXIT
git -C "$tmp" init -q -b gh-pages
git -C "$tmp" remote add origin "$remote"
if git -C "$tmp" ls-remote --exit-code --heads origin gh-pages >/dev/null; then
  git -C "$tmp" fetch -q --depth=1 origin gh-pages
  git -C "$tmp" checkout -q -B gh-pages FETCH_HEAD
else
  result=$?
  test "$result" -eq 2 || exit "$result"
fi
rsync -a --delete --exclude='.git' dist/ "$tmp/"
git -C "$tmp" add -A
if git -C "$tmp" diff --cached --quiet; then
  echo "This build is already on gh-pages."
  exit 0
fi
git -C "$tmp" -c user.name='Algopia Pages' -c user.email='n0f@users.noreply.github.com' \
  commit -qm "Publish static site from $(git rev-parse --short HEAD)"
git -C "$tmp" push origin gh-pages
git -C "$tmp" rev-parse HEAD
