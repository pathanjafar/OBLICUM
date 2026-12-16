// Line diff between a learner draft and the worked solution, plus progressive hints.
// The diff is an LCS on the lines between the common prefix and suffix. Inputs whose
// middle section would need more than DIFF_CELL_LIMIT cells fall back to a block
// replacement so very large drafts never freeze the page.

const DIFF_CELL_LIMIT = 250000;

function diffEscape(value) {
  if (typeof escapeHtml === 'function') return escapeHtml(value);
  return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function splitDiffLines(text) {
  const value = String(text ?? '').replace(/\r\n?/g, '\n');
  if (value === '') return [];
  return value.replace(/\n$/, '').split('\n');
}

function computeLineDiff(beforeText, afterText) {
  const a = splitDiffLines(beforeText), b = splitDiffLines(afterText);
  const out = [];
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) {
    out.push({ type: 'same', text: a[start], oldLine: start + 1, newLine: start + 1 });
    start++;
  }
  let endA = a.length, endB = b.length;
  const tail = [];
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--; endB--;
    tail.unshift({ type: 'same', text: a[endA], oldLine: endA + 1, newLine: endB + 1 });
  }
  const n = endA - start, m = endB - start;
  if (n * m > DIFF_CELL_LIMIT) {
    for (let i = start; i < endA; i++) out.push({ type: 'del', text: a[i], oldLine: i + 1 });
    for (let j = start; j < endB; j++) out.push({ type: 'add', text: b[j], newLine: j + 1 });
    return out.concat(tail);
  }
  // lcs[i][j] = LCS length of a[start+i..endA) and b[start+j..endB)
  const lcs = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i][j] = a[start + i] === b[start + j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[start + i] === b[start + j]) {
      out.push({ type: 'same', text: a[start + i], oldLine: start + i + 1, newLine: start + j + 1 });
      i++; j++;
    } else if (j < m && (i === n || lcs[i][j + 1] > lcs[i + 1][j])) {
      out.push({ type: 'add', text: b[start + j], newLine: start + j + 1 });
      j++;
    } else {
      out.push({ type: 'del', text: a[start + i], oldLine: start + i + 1 });
      i++;
    }
  }
  return out.concat(tail);
}

function diffStats(rows) {
  return { added: rows.filter(r => r.type === 'add').length, removed: rows.filter(r => r.type === 'del').length };
}

function diffLineMarkup(row) {
  const sign = row.type === 'add' ? '+' : row.type === 'del' ? '-' : ' ';
  const body = `<span class="diff-sign" aria-hidden="true">${sign}</span><code>${diffEscape(row.text) || ' '}</code>`;
  const label = row.type === 'add' ? 'Added: ' : row.type === 'del' ? 'Removed: ' : '';
  const inner = row.type === 'add' ? `<ins>${body}</ins>` : row.type === 'del' ? `<del>${body}</del>` : `<span class="diff-body">${body}</span>`;
  return `<li class="diff-${row.type}"><span class="diff-num">${row.oldLine ?? ''}</span><span class="diff-num">${row.newLine ?? ''}</span>${label ? `<span class="visually-hidden">${label}</span>` : ''}${inner}</li>`;
}

function renderDiffMarkup(yours, solution) {
  const rows = computeLineDiff(yours, solution);
  const { added, removed } = diffStats(rows);
  const left = [], right = [];
  // Side-by-side pairs consecutive deletions with the additions that follow them.
  for (let k = 0; k < rows.length;) {
    if (rows[k].type === 'same') { left.push(rows[k]); right.push(rows[k]); k++; continue; }
    const dels = [], adds = [];
    while (k < rows.length && rows[k].type === 'del') dels.push(rows[k++]);
    while (k < rows.length && rows[k].type === 'add') adds.push(rows[k++]);
    for (let x = 0; x < Math.max(dels.length, adds.length); x++) {
      left.push(dels[x] || { type: 'gap', text: '' });
      right.push(adds[x] || { type: 'gap', text: '' });
    }
  }
  const side = list => `<ol class="diff-lines">${list.map(r => r.type === 'gap' ? '<li class="diff-gap" aria-hidden="true"><span class="diff-num"></span><span class="diff-num"></span><code> </code></li>' : diffLineMarkup(r)).join('')}</ol>`;
  const summary = !added && !removed ? 'Your code matches the solution line for line.' : `${removed} line${removed === 1 ? '' : 's'} only in your code (−), ${added} only in the solution (+).`;
  return `<section class="diff-view" data-diff-mode="unified">
    <div class="diff-head"><p class="diff-summary">${summary}</p><div class="diff-toggle" role="group" aria-label="Diff layout"><button type="button" data-diff-layout="unified" aria-pressed="true">Unified</button><button type="button" data-diff-layout="split" aria-pressed="false">Side by side</button></div></div>
    <div class="diff-unified"><ol class="diff-lines">${rows.map(diffLineMarkup).join('')}</ol></div>
    <div class="diff-split" hidden><div><h4>Your code</h4>${side(left)}</div><div><h4>One working solution</h4>${side(right)}</div></div>
  </section>`;
}

function bindDiffToggle(root) {
  for (const view of root?.querySelectorAll?.('.diff-view') || []) {
    const buttons = view.querySelectorAll('[data-diff-layout]');
    for (const button of buttons) {
      button.addEventListener('click', () => {
        const split = button.dataset.diffLayout === 'split';
        view.dataset.diffMode = split ? 'split' : 'unified';
        view.querySelector('.diff-unified').hidden = split;
        view.querySelector('.diff-split').hidden = !split;
        for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));
      });
    }
  }
}

/* Progressive hints -------------------------------------------------------- */

const HINT_CONSTRUCTS = [
  [/\bJOIN\b/i, 'a JOIN between the related tables'], [/\bGROUP BY\b/i, 'GROUP BY with an aggregate'], [/\bWHERE\b/i, 'a WHERE condition'],
  [/\bORDER BY\b/i, 'ORDER BY to fix the result order'], [/\buseState\b/, 'useState to remember a value between renders'],
  [/\bkey=\{/, 'a stable key on each list item'], [/\buseEffect\b/, 'useEffect for work after rendering'],
  [/\btypeof\b/, 'a typeof check to narrow the type'], [/\.filter\(/, 'Array filter'], [/\.map\(/, 'Array map'], [/\.reduce\(/, 'Array reduce'],
  [/\.sort\(|sorted\(/, 'sorting'], [/\bawait\b/, 'await on the asynchronous call'], [/\bres\.status\(/, 'an explicit response status'],
  [/\bfor\b[^\n]*\bin\b|\bfor\s*\(/, 'a loop over the input'], [/\bwhile\b/, 'a while loop'], [/\bdict\b|\{\s*\}/, 'a dictionary or object to collect results'],
  [/\bset\(|new Set\(/, 'a set to track what you have seen'], [/\bif\b/, 'a condition that handles the special case'], [/\breturn\b/, 'an explicit return value']
];

function firstSentence(text) {
  const t = String(text || '').trim();
  const m = t.match(/^[\s\S]*?[.!?](?=\s|$)/);
  return (m ? m[0] : t).trim();
}

function labCaseExample(lab) {
  const c = lab?.cases?.[0];
  if (!c) return '';
  if (Array.isArray(c)) {
    const [input, expected] = c;
    return `For example, input ${typeof input === 'string' && lab.language === 'SQLite' ? 'from the sample table' : JSON.stringify(input).slice(0, 80)} should give ${JSON.stringify(expected).slice(0, 80)}.`;
  }
  if (c.name) return `Start with the first check: “${c.name}”.`;
  return '';
}

function deriveThreeTierHints(lab) {
  if (Array.isArray(lab?.hints) && lab.hints.length >= 3) return lab.hints.slice(0, 3).map(String);
  const solution = String(lab?.solution || '');
  const task = String(lab?.task || lab?.hint || '');
  const tier1 = (lab?.hint ? String(lab.hint) : 'Restate the goal in your own words: ' + (firstSentence(task) || 'make every check pass.')) +
    ' Change one thing at a time and run the checks after each change.';
  const found = HINT_CONSTRUCTS.filter(([re]) => re.test(solution)).slice(0, 3).map(([, label]) => label);
  const tests = String(lab?.tests || '');
  const firstAssert = tests.split('\n').find(l => /^\s*assert\b/.test(l));
  const tier2 = (found.length ? `The worked solution uses ${found.join(', ')}.` : 'Compare the input and expected output of each case and name the step that turns one into the other.') +
    ' ' + (firstAssert ? `Make this check pass first: ${firstAssert.trim()}` : labCaseExample(lab));
  // Tier 3 shows the shape of the solution: first and last lines kept, the rest reduced to structure.
  const lines = splitDiffLines(solution);
  let tier3;
  if (lines.length <= 2) {
    tier3 = 'Look at the expression you return. The solution is a single expression; check its operator and argument order against the expected output.';
  } else {
    const skeleton = lines.map((line, i) => {
      if (i === 0 || i === lines.length - 1 || !line.trim()) return line;
      const indent = line.match(/^\s*/)[0];
      const lead = line.trim().match(/^(?:const|let|var|if|for|while|return|def|async|await|SELECT|FROM|WHERE|JOIN|GROUP BY|ORDER BY|app\.\w+|export|function|class|try|except|with|elif|else)\b/i);
      return indent + (lead ? lead[0] + ' …' : '…');
    });
    tier3 = 'Outline of one working solution:\n' + skeleton.join('\n');
  }
  return [tier1, tier2.trim(), tier3];
}

function progressiveHintMarkup(lab) {
  if (!lab) return '';
  // A Java exercise has gaps instead of an editor, so an outline of the solution says nothing.
  const hints = lab.language === 'Java' ? [lab.hint] : deriveThreeTierHints(lab);
  return `<section class="hint-steps" data-hint-count="${hints.length}">
    <div class="hint-head"><h3>Stuck?</h3><button type="button" class="secondary" data-hint-next>Show hint (1/${hints.length})</button></div>
    <ol class="hint-list" aria-live="polite">${hints.map((h, i) => `<li hidden data-hint="${i}">${h.includes('\n') ? `<pre>${diffEscape(h)}</pre>` : diffEscape(h)}</li>`).join('')}</ol>
  </section>`;
}

function bindProgressiveHints(root) {
  for (const box of root?.querySelectorAll?.('.hint-steps') || []) {
    const button = box.querySelector('[data-hint-next]');
    const items = [...box.querySelectorAll('[data-hint]')];
    let shown = 0;
    button?.addEventListener('click', () => {
      if (shown >= items.length) return;
      items[shown].hidden = false;
      shown++;
      if (shown >= items.length) { button.disabled = true; button.textContent = 'All hints shown'; }
      else button.textContent = `Show hint (${shown + 1}/${items.length})`;
    });
  }
}
