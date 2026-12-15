// Completion portfolio (?view=portfolio): a printable summary plus a Markdown export.
// All learner-entered text (milestone evidence) is escaped for HTML and Markdown.

function portfolioEscape(value) {
  if (typeof escapeHtml === 'function') return escapeHtml(value);
  return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

// Escape Markdown control characters and neutralise raw HTML in learner text.
function markdownEscape(value) {
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\\`*_{}\[\]()#+!|>~]/g, ch => '\\' + ch)
    .replace(/</g, '&lt;')
    .replace(/^(\s*)([-=]{3,})/gm, '$1\\$2')
    .replace(/^(\s*\d+)\./gm, '$1\\.');
}

function portfolioData(storage) {
  const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
  const read = key => { try { return store?.getItem(key) ?? null; } catch { return null; } };
  const overall = typeof getOverallProgress === 'function' ? getOverallProgress(store) : null;
  const list = typeof courses !== 'undefined' ? courses : [];
  const rows = list.map(c => ({ c, p: getCourseProgress(c.slug, store) })).filter(({ p }) => p.completedCount > 0);
  const completedCourses = rows.filter(({ p }) => p.completedCount === p.totalLessons);
  const partial = rows.filter(({ p }) => p.completedCount < p.totalLessons);
  let passed = 0, attempted = 0;
  if (store && typeof store.length === 'number') {
    for (let i = 0; i < store.length; i++) {
      const key = store.key(i);
      if (!key || !key.startsWith('orbit.plan.') || !key.endsWith('.check')) continue;
      attempted++;
      if (read(key) === 'passed') passed++;
    }
  }
  let finished = new Set();
  try { finished = new Set(JSON.parse(read('orbit.roadmap.project.v1') || '[]')); } catch {}
  const phases = typeof leadTrackerPhases !== 'undefined' ? leadTrackerPhases : [];
  const milestones = phases.map((p, i) => ({ n: i + 1, title: p.title, artifact: p.artifact, done: finished.has(i), evidence: read('orbit.roadmap.project.v1.evidence.' + i) || '' }));
  return { overall, completedCourses, partial, checkpoints: { passed, attempted }, milestones, generatedAt: new Date().toISOString().slice(0, 10) };
}

function buildPortfolioMarkdown(storage) {
  const d = portfolioData(storage);
  const o = d.overall || {};
  const line = (label, done, total) => `| ${label} | ${done} | ${total} |`;
  const out = [
    '# Orbit School completion portfolio', '',
    `Generated ${d.generatedAt}.`, '',
    '## Progress', '',
    '| Area | Completed | Total |', '| --- | ---: | ---: |',
    line('Web course lessons', o.webCompleted ?? 0, o.webTotal ?? 0),
    line('Online course lessons', o.onlineCompleted ?? 0, o.onlineTotal ?? 0),
    line('Roadmap topics', o.roadmapCompleted ?? 0, o.roadmapTotal ?? 0),
    line('Lead tracker milestones', o.milestonesDone ?? 0, o.milestonesTotal ?? 0),
    line('Checkpoints passed', d.checkpoints.passed, d.checkpoints.attempted), '',
    '## Completed courses and tracks', ''
  ];
  if (d.completedCourses.length) for (const { c, p } of d.completedCourses) out.push(`- ${markdownEscape(c.title)} (${p.totalLessons} ${c.roadmap ? 'topics' : 'lessons'})`);
  else out.push('- None yet.');
  if (d.partial.length) {
    out.push('', '## In progress', '');
    for (const { c, p } of d.partial) out.push(`- ${markdownEscape(c.title)}: ${p.completedCount} of ${p.totalLessons}`);
  }
  out.push('', '## Lead tracker project', '');
  for (const m of d.milestones) {
    out.push(`### ${m.n}. ${markdownEscape(m.title)} ${m.done ? '(verified)' : '(not verified)'}`, '', markdownEscape(m.artifact), '');
    if (m.evidence.trim()) out.push('Evidence:', '', ...m.evidence.trim().split('\n').map(l => '> ' + markdownEscape(l)), '');
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

function portfolioHtmlMarkup(storage) {
  const d = portfolioData(storage);
  const o = d.overall || {};
  const stat = (label, done, total) => `<div class="pf-stat"><dt>${label}</dt><dd><strong>${done}</strong> / ${total}</dd></div>`;
  return `<article class="portfolio" aria-labelledby="pf-title">
    <header class="pf-head"><h2 id="pf-title">Orbit School completion portfolio</h2><p>Generated ${portfolioEscape(d.generatedAt)}</p></header>
    <dl class="pf-stats">${stat('Web course lessons', o.webCompleted ?? 0, o.webTotal ?? 0)}${stat('Online course lessons', o.onlineCompleted ?? 0, o.onlineTotal ?? 0)}${stat('Roadmap topics', o.roadmapCompleted ?? 0, o.roadmapTotal ?? 0)}${stat('Lead tracker milestones', o.milestonesDone ?? 0, o.milestonesTotal ?? 0)}${stat('Checkpoints passed', d.checkpoints.passed, d.checkpoints.attempted)}</dl>
    <section><h2>Completed courses and tracks</h2>${d.completedCourses.length ? `<ul class="pf-list">${d.completedCourses.map(({ c, p }) => `<li>${portfolioEscape(c.title)} <small>${p.totalLessons} ${c.roadmap ? 'topics' : 'lessons'}</small></li>`).join('')}</ul>` : '<p>None yet.</p>'}</section>
    ${d.partial.length ? `<section><h2>In progress</h2><ul class="pf-list">${d.partial.map(({ c, p }) => `<li>${portfolioEscape(c.title)} <small>${p.completedCount} of ${p.totalLessons}</small></li>`).join('')}</ul></section>` : ''}
    <section><h2>Lead tracker project</h2><ol class="pf-milestones">${d.milestones.map(m => `<li class="${m.done ? 'done' : ''}"><h3>${portfolioEscape(m.title)} <small>${m.done ? 'Verified' : 'Not verified'}</small></h3><p>${portfolioEscape(m.artifact)}</p>${m.evidence.trim() ? `<blockquote>${portfolioEscape(m.evidence.trim()).replace(/\n/g, '<br>')}</blockquote>` : ''}</li>`).join('')}</ol></section>
  </article>`;
}

const PORTFOLIO_NAME_KEY = 'orbit.learner.name';

function certificateResolveStorage(storage) {
  if (storage !== undefined) return storage;
  return typeof localStorage !== 'undefined' ? localStorage : null;
}

function readLearnerName(storage) {
  const store = certificateResolveStorage(storage);
  try {
    return store?.getItem?.(PORTFOLIO_NAME_KEY) || '';
  } catch {
    return '';
  }
}

function saveLearnerName(name, storage) {
  const store = certificateResolveStorage(storage);
  try {
    const clean = String(name ?? '').slice(0, 80);
    if (clean.trim()) store?.setItem?.(PORTFOLIO_NAME_KEY, clean);
    else store?.removeItem?.(PORTFOLIO_NAME_KEY);
  } catch {}
}

function certificateSerial(slug, completedCount, date) {
  let h = 0x811c9dc5;
  const text = `${slug || 'orbit'}|${completedCount || 0}|${date || ''}`;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return 'ORB-' + h.toString(16).toUpperCase().padStart(8, '0');
}

function buildCertificateSvg({ learnerName, courseTitle, courseSlug, completedCount, totalLessons, checkpointsPassed = 0, issuedDate } = {}) {
  const displayName = String(learnerName || '').trim() || 'Orbit School Learner';
  const title = String(courseTitle || 'Completed Course');
  const dateStr = String(issuedDate || new Date().toISOString().slice(0, 10));
  const serial = certificateSerial(courseSlug || title, completedCount ?? totalLessons, dateStr);
  const lessonsLabel = `${completedCount ?? totalLessons ?? 0} of ${totalLessons ?? completedCount ?? 0} interactive lessons completed`;
  const checkLabel = checkpointsPassed > 0 ? ` · ${checkpointsPassed} recall checkpoints passed` : '';
  return `<svg class="cert-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 680" width="1000" height="680" role="img" aria-label="Completion certificate for ${portfolioEscape(title)}">
  <defs>
    <linearGradient id="cert-accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#a31187"/>
      <stop offset="55%" stop-color="#6d28d9"/>
      <stop offset="100%" stop-color="#0f766e"/>
    </linearGradient>
    <linearGradient id="cert-seal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#a31187"/>
      <stop offset="100%" stop-color="#0f766e"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="1000" height="680" rx="20" fill="#faf9f6"/>
  <rect x="24" y="24" width="952" height="632" rx="14" fill="#ffffff" stroke="#d9d4df" stroke-width="2"/>
  <rect x="38" y="38" width="924" height="604" rx="10" fill="none" stroke="url(#cert-accent)" stroke-width="2.5" stroke-opacity="0.45"/>
  <rect x="38" y="38" width="924" height="12" rx="6" fill="url(#cert-accent)"/>
  <text x="500" y="114" text-anchor="middle" font-family="Plus Jakarta Sans, Segoe UI, system-ui, sans-serif" font-size="16" font-weight="700" letter-spacing="4" fill="#a31187">ORBIT SCHOOL</text>
  <text x="500" y="166" text-anchor="middle" font-family="Plus Jakarta Sans, Segoe UI, system-ui, sans-serif" font-size="38" font-weight="700" fill="#1d1824">Certificate of Completion</text>
  <text x="500" y="218" text-anchor="middle" font-family="Plus Jakarta Sans, Segoe UI, system-ui, sans-serif" font-size="18" fill="#5b5466">This certifies that</text>
  <text x="500" y="286" text-anchor="middle" font-family="Plus Jakarta Sans, Segoe UI, system-ui, sans-serif" font-size="44" font-weight="700" fill="#1d1824">${portfolioEscape(displayName)}</text>
  <line x1="220" y1="308" x2="780" y2="308" stroke="#d9d4df" stroke-width="2"/>
  <text x="500" y="356" text-anchor="middle" font-family="Plus Jakarta Sans, Segoe UI, system-ui, sans-serif" font-size="18" fill="#5b5466">has successfully completed every lesson and browser lab in</text>
  <text x="500" y="416" text-anchor="middle" font-family="Plus Jakarta Sans, Segoe UI, system-ui, sans-serif" font-size="30" font-weight="700" fill="#6d28d9">${portfolioEscape(title)}</text>
  <text x="500" y="460" text-anchor="middle" font-family="Plus Jakarta Sans, Segoe UI, system-ui, sans-serif" font-size="16" font-weight="600" fill="#0f766e">${portfolioEscape(lessonsLabel + checkLabel)}</text>
  <g transform="translate(815, 515)">
    <circle cx="0" cy="0" r="46" fill="url(#cert-seal)" fill-opacity="0.12" stroke="url(#cert-seal)" stroke-width="3"/>
    <circle cx="0" cy="0" r="35" fill="none" stroke="url(#cert-seal)" stroke-width="1.5" stroke-dasharray="4 3"/>
    <text x="0" y="-4" text-anchor="middle" font-family="Plus Jakarta Sans, Segoe UI, system-ui, sans-serif" font-size="12" font-weight="700" fill="#a31187">VERIFIED</text>
    <text x="0" y="14" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="600" fill="#0f766e">LOCAL</text>
  </g>
  <text x="90" y="556" font-family="Plus Jakarta Sans, Segoe UI, system-ui, sans-serif" font-size="15" font-weight="600" fill="#1d1824">Issued ${portfolioEscape(dateStr)}</text>
  <text x="90" y="582" font-family="IBM Plex Mono, monospace" font-size="13" fill="#5b5466">Verification ID: ${portfolioEscape(serial)} · Self-paced browser-verified coursework</text>
</svg>`;
}

function resolveCertificateSelection(data, preferredSlug) {
  const completed = Array.isArray(data?.completedCourses) ? data.completedCourses : [];
  if (!completed.length) return null;
  if (preferredSlug) {
    const match = completed.find(({ c }) => c.slug === preferredSlug);
    if (match) return match;
  }
  return completed[0];
}

function certificateStudioMarkup(data, preferredSlug = '', storage) {
  const store = certificateResolveStorage(storage);
  const completed = Array.isArray(data?.completedCourses) ? data.completedCourses : [];
  const active = resolveCertificateSelection(data, preferredSlug);
  const learnerName = readLearnerName(store);
  const optionsHtml = completed.length
    ? completed.map(({ c, p }) => `<option value="${portfolioEscape(c.slug)}"${active?.c?.slug === c.slug ? ' selected' : ''}>${portfolioEscape(c.title)} (${p.totalLessons} ${c.roadmap ? 'topics' : 'lessons'})</option>`).join('')
    : '<option value="">No completed courses yet</option>';
  const previewSvg = active
    ? buildCertificateSvg({
        learnerName,
        courseTitle: active.c.title,
        courseSlug: active.c.slug,
        completedCount: active.p.completedCount,
        totalLessons: active.p.totalLessons,
        checkpointsPassed: data?.checkpoints?.passed || 0,
        issuedDate: data?.generatedAt
      })
    : '<p class="cert-locked">No completed courses yet. Finish every lesson in any course or track (such as <a href="?course=online-html">HTML Foundations</a> or <a href="?course=practical-javascript">Practical JavaScript</a>) to generate your printable and downloadable SVG Completion Certificate.</p>';
  return `<section class="cert-studio" id="certificates" aria-labelledby="cert-studio-title">
    <div class="cert-studio-head">
      <div><h2 id="cert-studio-title">Completion certificate</h2><p>Issue a printable and downloadable SVG certificate locally from your completed courses.</p></div>
    </div>
    <div class="cert-controls no-print">
      <label for="pf-cert-name">Name on certificate<input id="pf-cert-name" type="text" maxlength="80" placeholder="Your full name" value="${portfolioEscape(learnerName)}"></label>
      <label for="pf-cert-course">Completed course<select id="pf-cert-course"${completed.length ? '' : ' disabled'}>${optionsHtml}</select></label>
      <button type="button" class="primary" id="pf-cert-download"${active ? '' : ' disabled'}>Download certificate (.svg)</button>
    </div>
    <div id="pf-cert-preview" class="cert-sheet">${previewSvg}</div>
  </section>`;
}

function renderPortfolioView(options = {}) {
  if (options?.signal?.aborted) return;
  const signal = options?.signal;
  const listenerOpts = signal ? { signal } : undefined;
  const store = certificateResolveStorage(options?.storage);
  let preferredSlug = options?.cert || '';
  if (!preferredSlug && typeof location !== 'undefined' && location.search) {
    try { preferredSlug = new URLSearchParams(location.search).get('cert') || ''; } catch {}
  }
  const mainEl = typeof main !== 'undefined' && main ? main : (document.querySelector('#main') || document.querySelector('main'));
  if (!mainEl) return;
  const data = portfolioData(store);
  document.title = 'Completion portfolio · Orbit School';
  mainEl.innerHTML = `<div class="catalog portfolio-home"><div class="trail no-print">${typeof backLink === 'function' ? backLink('Your dashboard', '?view=dashboard') : ''}</div>
    <h1 class="no-print">Completion portfolio</h1>
    <div class="actions no-print pf-actions"><button type="button" class="primary" id="pf-print">Print / Save PDF</button><button type="button" class="secondary" id="pf-md">Download portfolio (.md)</button><span id="pf-status" role="status"></span></div>
    ${certificateStudioMarkup(data, preferredSlug, store)}
    ${portfolioHtmlMarkup(store)}</div>`;

  const nameInput = mainEl.querySelector('#pf-cert-name');
  const courseSelect = mainEl.querySelector('#pf-cert-course');
  const previewBox = mainEl.querySelector('#pf-cert-preview');
  const certBtn = mainEl.querySelector('#pf-cert-download');
  const statusEl = mainEl.querySelector('#pf-status');

  function activeCertSpec() {
    const entry = resolveCertificateSelection(data, courseSelect?.value || preferredSlug);
    if (!entry) return null;
    return {
      learnerName: nameInput?.value ?? readLearnerName(store),
      courseTitle: entry.c.title,
      courseSlug: entry.c.slug,
      completedCount: entry.p.completedCount,
      totalLessons: entry.p.totalLessons,
      checkpointsPassed: data?.checkpoints?.passed || 0,
      issuedDate: data?.generatedAt
    };
  }

  function refreshCertificatePreview() {
    const spec = activeCertSpec();
    if (!spec || !previewBox) return;
    previewBox.innerHTML = buildCertificateSvg(spec);
  }

  nameInput?.addEventListener('input', () => {
    saveLearnerName(nameInput.value, store);
    refreshCertificatePreview();
  }, listenerOpts);

  courseSelect?.addEventListener('change', () => {
    refreshCertificatePreview();
  }, listenerOpts);

  certBtn?.addEventListener('click', () => {
    const spec = activeCertSpec();
    if (!spec) return;
    const svg = buildCertificateSvg(spec);
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orbit-certificate-${spec.courseSlug || 'course'}.svg`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (statusEl) statusEl.textContent = `Certificate downloaded for ${spec.courseTitle}.`;
  }, listenerOpts);

  mainEl.querySelector('#pf-print')?.addEventListener('click', () => window.print(), listenerOpts);
  mainEl.querySelector('#pf-md')?.addEventListener('click', () => {
    const blob = new Blob([buildPortfolioMarkdown(store)], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'orbit-school-portfolio.md';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (statusEl) statusEl.textContent = 'Portfolio downloaded.';
  }, listenerOpts);
}
