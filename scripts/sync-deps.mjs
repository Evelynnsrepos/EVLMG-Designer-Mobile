// Copy the desktop app's dependency versions into package.json and package-lock.json (after moving the desktop/ submodule to a new tag).
import { readFileSync, writeFileSync } from 'node:fs'

const TAURI_CLI = '3.0.0-alpha.6'

const desktop = JSON.parse(readFileSync('desktop/package.json', 'utf8'))
const mobile = JSON.parse(readFileSync('package.json', 'utf8'))
// Packages the desktop keeps in its own repo (file:vendor/...) are read from the submodule.
const local = (deps) => Object.fromEntries(Object.entries(deps).map(([k, v]) => [k, v.replace(/^file:/, 'file:desktop/')]))
mobile.dependencies = local(desktop.dependencies)
mobile.devDependencies = { ...mobile.devDependencies, ...desktop.devDependencies }
delete mobile.devDependencies.oxlint
// The phone builds need the Tauri 3 command line tool (the desktop's Tauri 3 build runs it with npx). Same pin as desktop plans/electron-move-plan.md.
mobile.devDependencies['@tauri-apps/cli'] = TAURI_CLI
writeFileSync('package.json', JSON.stringify(mobile, null, 2) + '\n')
// Same lock file too: the Tauri build refuses JS and Rust Tauri packages of different versions.
const lock = JSON.parse(readFileSync('desktop/package-lock.json', 'utf8').replaceAll('"file:vendor/', '"file:desktop/vendor/'))
lock.name = lock.packages[''].name = mobile.name
lock.packages[''].version = mobile.version
writeFileSync('package-lock.json', JSON.stringify(lock, null, 2) + '\n')
console.log('Done. Now run: npm install && npm test (npm install adds the Tauri 3 tool to the lock file)')
