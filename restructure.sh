#!/usr/bin/env bash
set -e
cd src

# make relative imports absolute first
find . -name '*.ts' -o -name '*.tsx' | xargs sed -i -E \
  -e "s#([\"'])(\.\./)+(lib|assets|components)/#\1@/\3/#g" \
  -e "s#([\"'])\./ui/#\1@/components/ui/#g"

move() {  # move <old folder> <new folder> <file names>
  local from=$1 to=$2; shift 2
  mkdir -p "$to"
  for n in "$@"; do
    mv "$from/$n".ts* "$to/"
    find . -name '*.ts' -o -name '*.tsx' | xargs sed -i -E \
      "s#([\"'])(@/|\.{1,2}/)([^\"']*/)?$n([\"'])#\1@/$to/$n\4#g"
  done
}

move components components/layout site-header site-footer
move components features/blog/components blog-card blog-home blog-slider floating-author view-count share-buttons
move components features/reader/components code-block listen-button post-content reading-progress reading-settings selection-toolbar table-of-contents
move components features/bookmarks/components bookmark-button saved-link saved-list
move lib features/bookmarks/lib bookmarks
move lib features/reader/lib glossary
echo "Done"
