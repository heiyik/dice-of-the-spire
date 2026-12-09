import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const DIST_DIR = path.join(ROOT, 'dist');
const JS_OUT_DIR = path.join(DIST_DIR, 'js');
const STYLES_OUT_DIR = path.join(DIST_DIR, 'styles');

const args = new Set(process.argv.slice(2));
const includeTests = args.has('--tests');
const createZip = args.has('--zip');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function cleanDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

function walkFiles(dir, result = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, result);
    } else {
      result.push(full);
    }
  }
  return result;
}

function rewriteRelativeSpecifiers(jsCode) {
  // Append .js to relative ESM imports/exports without extension
  return jsCode.replace(
    /((?:import|export)\s+(?:[^'"]*?\s+from\s+)?|import\s*\(\s*)(['"])(\.[^'"]+)\2/g,
    (match, prefix, quote, spec) => {
      if (spec.endsWith('.js') || spec.endsWith('.mjs') || spec.endsWith('.json')) {
        return match;
      }
      return `${prefix}${quote}${spec}.js${quote}`;
    },
  );
}

cleanDir(DIST_DIR);
ensureDir(JS_OUT_DIR);
ensureDir(STYLES_OUT_DIR);

const allSrcFiles = walkFiles(SRC_DIR);
let compiledCount = 0;

for (const filePath of allSrcFiles) {
  const rel = path.relative(SRC_DIR, filePath);
  if (filePath.endsWith('.ts')) {
    if (!includeTests && rel.includes('__tests__')) {
      continue;
    }
    const tsSource = fs.readFileSync(filePath, 'utf8');
    const stripped = stripTypeScriptTypes(tsSource, { mode: 'strip' });
    const rewritten = rewriteRelativeSpecifiers(stripped);
    const outPath = path.join(JS_OUT_DIR, rel.replace(/\.ts$/, '.js'));
    ensureDir(path.dirname(outPath));
    fs.writeFileSync(outPath, rewritten, 'utf8');
    compiledCount += 1;
  }
}

// Copy CSS files
const stylesSrcDir = path.join(SRC_DIR, 'styles');
if (fs.existsSync(stylesSrcDir)) {
  for (const file of fs.readdirSync(stylesSrcDir)) {
    if (file.endsWith('.css')) {
      fs.copyFileSync(path.join(stylesSrcDir, file), path.join(STYLES_OUT_DIR, file));
    }
  }
}

// Copy index.html and manifest.webmanifest into dist/
fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(DIST_DIR, 'index.html'));
if (fs.existsSync(path.join(ROOT, 'manifest.webmanifest'))) {
  fs.copyFileSync(path.join(ROOT, 'manifest.webmanifest'), path.join(DIST_DIR, 'manifest.webmanifest'));
}

// Ensure dist/js/package.json marks ESM cleanly if needed (root already has "type": "module")
console.log(`Built ${compiledCount} JS modules -> ${DIST_DIR}`);

if (createZip) {
  const zipPath = path.join(ROOT, 'dice-of-the-spire-itch.zip');
  fs.rmSync(zipPath, { force: true });
  execFileSync('zip', ['-r', '../dice-of-the-spire-itch.zip', '.'], {
    cwd: DIST_DIR,
    stdio: 'inherit',
  });
  console.log(`Packaged itch.io archive -> ${zipPath}`);
}
