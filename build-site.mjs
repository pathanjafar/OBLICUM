import { createHash } from 'node:crypto';
import { existsSync, realpathSync } from 'node:fs';
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DEFAULT_ROOT = new URL('./', import.meta.url);
const EXTERNAL_OR_ABSOLUTE_RE = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\/)/i;
const LINK_ASSET_EXT_RE = /\.(?:css|js|mjs|json|svg|png|ico|wasm|woff2|py|txt|webmanifest)$/i;

// Ship only the website and its browser runtimes. Local research and project files stay out of dist.
export const SITE_RUNTIME_ASSETS = [
  'icon-192.png',
  'icon-512.png',
  'python-worker.js',
  'python-trace.py',
  'sql-trace-worker.js',
  'ts-shims.js',
  'typescript-worker.js',
  'node-worker.js',
  'vendor',
  'editor-ui.js',
  'progress.js',
  'sync.js',
  'router.js',
  'knowledge-tree.js',
  'tree-topic-guides.js',
  'tree-diagrams.js',
  'full-stack-topics.js',
  'full-stack-map.js',
  'course-topics.js',
  'course-topic-checks.js',
  'offline-cache.js',
  'sw.js',
  'manifest.webmanifest',
  'roadmap-content.js',
  'java-course.js',
  'java-runs.js',
  'python-dsa.js',
  'dsa-traces.js',
  'dsa-experiments.js',
  'python-playback.js',
  'code-recorder.js',
  'preview-recorder.js',
  'python-playground.js',
  'python-fundamentals.js',
  'lesson-scenarios.js',
  'predict-questions.js',
  'predict-data.js',
  'predict-types.js',
  'predict-react.js',
  'predict-frameworks.js',
  'predict-web.js',
  'predict-web-courses.js',
  'predict-node.js',
  'predict-java.js',
  'predict-systems.js',
  'lesson-traces.js',
  'code-player.js',
  'lesson-activities.js',
  'teaching-notes.js',
  'lesson-teaching.js',
  'roadmap-checks.js',
  'ts-react-labs.js',
  'framework-runners.js',
  'node-runner.js',
  'simulators.js',
  'diff-hints.js',
  'capstone-lab.js',
  'portfolio.js',
  'interactive-curriculum.js',
  'roadmap-labs.js',
  'roadmap-plan.js',
  'roadmap.js',
  'course-checkpoints.js',
  'learning-plan.js',
  'topic-exercises.js',
  'theory-extensions.js',
  'study-topics.js',
  'study-examples.js',
  'study-browser.js',
  'study-react.js',
  'study-next.js',
  'study-backend.js',
  'study-labs.js',
  'study-guide.js',
  'player.js'
];

// Optional future lazy/manifest entries verified with existsSync before copying.
export const SITE_OPTIONAL_ASSETS = [];

function normalizeLocalAsset(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || EXTERNAL_OR_ABSOLUTE_RE.test(trimmed)) return null;
  const cleaned = trimmed.split(/[?#]/)[0].replace(/^\.\//, '');
  if (!cleaned || cleaned.split('/').includes('..')) return null;
  return cleaned;
}

function extractHtmlAssets(html) {
  const found = [];
  for (const match of html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)) {
    const asset = normalizeLocalAsset(match[1]);
    if (asset) found.push(asset);
  }
  for (const match of html.matchAll(/<link\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi)) {
    const asset = normalizeLocalAsset(match[1]);
    if (asset && LINK_ASSET_EXT_RE.test(asset)) found.push(asset);
  }
  return found;
}

/**
 * Collect the deduplicated static assets needed for dist/ from index.html,
 * SITE_RUNTIME_ASSETS, and optional lazy/manifest hooks.
 */
export function getBuildAssets(html = '', hook = {}) {
  const options = Array.isArray(hook) ? { extraAssets: hook } : (hook || {});
  const root = options.root || DEFAULT_ROOT;
  const assets = new Set(SITE_RUNTIME_ASSETS);

  for (const asset of extractHtmlAssets(html)) {
    assets.add(asset);
  }

  for (const asset of options.extraAssets || []) {
    const normalized = normalizeLocalAsset(asset);
    if (normalized) assets.add(normalized);
  }

  const optionalList = [...SITE_OPTIONAL_ASSETS, ...(options.optionalAssets || [])];
  for (const asset of optionalList) {
    const normalized = normalizeLocalAsset(asset);
    if (normalized && existsSync(new URL(normalized, root))) {
      assets.add(normalized);
    }
  }

  return [...assets];
}

async function collectRelativeFiles(dirUrl, prefix) {
  if (!existsSync(dirUrl)) return [];
  const entries = await readdir(dirUrl, { withFileTypes: true });
  entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  const files = [];
  for (const entry of entries) {
    const rel = `${prefix}/${entry.name}`;
    const entryUrl = new URL(entry.isDirectory() ? `${entry.name}/` : entry.name, dirUrl);
    if (entry.isDirectory()) {
      files.push(...await collectRelativeFiles(entryUrl, rel));
    } else if (entry.isFile()) {
      files.push(rel);
    }
  }
  return files;
}

export async function buildSite({ root = DEFAULT_ROOT, output = new URL('dist/', root), hook } = {}) {
  let html = await readFile(new URL('index.html', root), 'utf8');
  // Optional public address for static deployments. Never inject credentials.
  if (process.env.TUTOR_API_URL) {
    const api = new URL(process.env.TUTOR_API_URL);
    if (api.protocol !== 'https:' || api.username || api.password || api.pathname !== '/api/chat' || api.search || api.hash)
      throw Error('TUTOR_API_URL must be an HTTPS address ending in /api/chat');
    html = html.replace('</head>', `  <meta name="tutor-endpoint" content="${api.origin}/api/chat">\n</head>`);
  }
  const mergedHook = Array.isArray(hook) ? { extraAssets: hook, root } : { ...(hook || {}), root };
  const assets = getBuildAssets(html, mergedHook);

  // A local preview can hold the dist directory open on Windows. Keep its
  // handle valid while clearing generated files, including stale assets.
  const outPath = fileURLToPath(output);
  if (outPath === fileURLToPath(new URL('dist/', DEFAULT_ROOT)) && existsSync(output) &&
      realpathSync(output) === join(realpathSync(DEFAULT_ROOT), 'dist')) {
    for (const name of await readdir(output)) {
      await rm(join(outPath, name), { recursive: true, force: true });
    }
  } else {
    await rm(output, { recursive: true, force: true });
  }
  await mkdir(output, { recursive: true });
  const hash = createHash('sha256').update(html);
  const contents = await Promise.all(assets.map(async asset => {
    const srcUrl = new URL(asset, root);
    const destUrl = new URL(asset, output);
    await mkdir(dirname(fileURLToPath(destUrl)), { recursive: true });
    await cp(srcUrl, destUrl, { recursive: true });
    if (asset !== 'vendor' && asset !== 'sw.js') {
      return readFile(srcUrl);
    }
  }));
  // Hash in manifest order, independent of concurrent I/O completion order.
  for (const content of contents) if (content) hash.update(content);
  const buildDigest = hash.digest('hex').slice(0, 12);
  if (assets.includes('sw.js')) {
    const swSrc = await readFile(new URL('sw.js', root), 'utf8');
    await writeFile(new URL('sw.js', output), `${swSrc.trimEnd()}\n// build-digest: ${buildDigest}\n`);
  }
  const vendorManifest = await collectRelativeFiles(new URL('vendor/', root), 'vendor');
  await writeFile(new URL('vendor-manifest.json', output), JSON.stringify(vendorManifest, null, 2) + '\n');
  await writeFile(new URL('index.html', output), html);
  console.log('Static site ready in dist/');
  return { assets, output, vendorManifest, buildDigest };
}

const isDirectRun = Boolean(process.argv[1]) &&
  existsSync(process.argv[1]) &&
  pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  await buildSite();
}
