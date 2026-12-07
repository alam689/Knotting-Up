// GitHub Pages has no server-side routing: serve the app for unknown paths
// (e.g. a refresh on /Knotting-Up/matches) by copying index.html to 404.html.
import { copyFileSync, writeFileSync } from 'node:fs'

copyFileSync('dist/index.html', 'dist/404.html')
// Stop GitHub Pages from running the site through Jekyll
writeFileSync('dist/.nojekyll', '')
console.log('Added dist/404.html and dist/.nojekyll for GitHub Pages')
