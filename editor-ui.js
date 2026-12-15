/**
 * Return 1-based line numbers separated by "\n" for an editor source string.
 * @param {string} source
 * @returns {string}
 */
function lineNumbersText(source) {
  const count = Math.max(1, String(source ?? '').split(/\r\n|\r|\n/).length);
  const lines = new Array(count);
  for (let i = 0; i < count; i++) lines[i] = String(i + 1);
  return lines.join('\n');
}

/**
 * Compute UTF-16 [start, end] offsets for a 1-based line number (clamped to valid lines).
 * @param {string} source
 * @param {number} lineNumber
 * @returns {{ start: number, end: number }}
 */
function lineOffset(source, lineNumber) {
  const text = String(source ?? '');
  const lines = [];
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '\r' || ch === '\n') {
      lines.push({ start, end: i });
      if (ch === '\r' && text[i + 1] === '\n') i++;
      start = i + 1;
    }
  }
  lines.push({ start, end: text.length });
  const raw = Number(lineNumber);
  const target = Number.isFinite(raw) ? Math.trunc(raw) : 1;
  const clamped = Math.max(1, Math.min(lines.length, target));
  return lines[clamped - 1];
}

/**
 * Indent or outdent by 2 spaces while preserving multi-line selections cleanly.
 * @param {string} value
 * @param {number} selectionStart
 * @param {number} selectionEnd
 * @param {boolean} [outdent]
 * @returns {{ value: string, selectionStart: number, selectionEnd: number }}
 */
function applyIndentEdit(value, selectionStart, selectionEnd, outdent = false) {
  const text = String(value ?? '');
  const start = Math.max(0, Math.min(text.length, Number(selectionStart) || 0));
  const end = Math.max(start, Math.min(text.length, Number(selectionEnd) || 0));

  if (start === end && !outdent) {
    return {
      value: text.slice(0, start) + '  ' + text.slice(end),
      selectionStart: start + 2,
      selectionEnd: start + 2
    };
  }

  const blockStart = start > 0 ? text.lastIndexOf('\n', start - 1) + 1 : 0;
  const endsAtLineStart = end > start && text[end - 1] === '\n';
  const effectiveEnd = endsAtLineStart ? end - 1 : end;
  const nextNl = text.indexOf('\n', effectiveEnd);
  const blockEnd = nextNl === -1 ? text.length : nextNl;

  const origLines = text.slice(blockStart, blockEnd).split('\n');
  const origStarts = [];
  let cursor = blockStart;
  for (const line of origLines) {
    origStarts.push(cursor);
    cursor += line.length + 1;
  }

  const newLines = [];
  const newStarts = [];
  const deltas = [];
  let newCursor = blockStart;
  for (const line of origLines) {
    newStarts.push(newCursor);
    if (outdent) {
      const stripped = line.replace(/^ {1,2}/, '');
      const removed = line.length - stripped.length;
      newLines.push(stripped);
      deltas.push(-removed);
      newCursor += stripped.length + 1;
    } else {
      newLines.push('  ' + line);
      deltas.push(2);
      newCursor += line.length + 3;
    }
  }

  const newBlock = newLines.join('\n');
  const updated = text.slice(0, blockStart) + newBlock + text.slice(blockEnd);

  const nextStart = outdent
    ? newStarts[0] + Math.max(0, (start - origStarts[0]) - (-deltas[0]))
    : (start === origStarts[0] && start < end ? newStarts[0] : start + 2);

  let nextEnd;
  if (endsAtLineStart) {
    nextEnd = blockStart + newBlock.length + 1;
  } else {
    const last = origLines.length - 1;
    nextEnd = outdent
      ? newStarts[last] + Math.max(0, (end - origStarts[last]) - (-deltas[last]))
      : newStarts[last] + (end - origStarts[last]) + 2;
  }

  return {
    value: updated,
    selectionStart: nextStart,
    selectionEnd: Math.max(nextStart, nextEnd)
  };
}

/**
 * Create a clickable button that focuses and highlights an error line in the editor.
 * @param {number} lineNumber
 * @param {{ focusLine?: (line: number) => void }} editorApi
 * @returns {HTMLButtonElement}
 */
function createErrorJumpButton(lineNumber, editorApi) {
  const line = Math.max(1, Math.trunc(Number(lineNumber) || 1));
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'error-line-jump';
  button.setAttribute('data-jump-line', String(line));
  button.textContent = 'Line ' + line;
  button.onclick = () => editorApi?.focusLine?.(line);
  return button;
}

function createNoopEditorApi() {
  return {
    updateGutter() {},
    highlightLine() {},
    clearError() {},
    focusLine() {},
    reset() {},
    getTabMode() { return 'navigate'; },
    destroy() {}
  };
}

function escapeEditorHtml(value) {
  return String(value ?? '').replace(/[&<>]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch]));
}

/**
 * Highlight code safely into <span> tokens matching JS, TS, JSX, HTML, CSS, SQL, and Python.
 * Trailing newline gets an extra space so backdrop height matches the textarea line count.
 * @param {string} source
 * @returns {string}
 */
function highlightCodeMarkup(source) {
  const raw = String(source ?? '');
  const tokenRe = /(\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|\/\/[^\n]*|#[^\n]*|--[^\n]*|`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|<\/?[A-Za-z][A-Za-z0-9-]*(?=[\s>/])|\b(?:const|let|var|function|async|await|return|if|elif|else|for|while|in|of|def|class|import|from|export|default|type|interface|extends|implements|new|try|catch|finally|throw|true|false|null|undefined|None|True|False|lambda|with|as|pass|break|continue|switch|case|SELECT|FROM|WHERE|JOIN|LEFT|INNER|RIGHT|ON|GROUP|BY|ORDER|HAVING|LIMIT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|BEGIN|ROLLBACK|COMMIT|EXPLAIN|QUERY|PLAN|AND|OR|NOT|COUNT|SUM|AVG|DISTINCT)\b|\b\d+(?:\.\d+)?\b)/g;
  let out = '';
  let last = 0;
  for (const m of raw.matchAll(tokenRe)) {
    const idx = m.index ?? 0;
    if (idx > last) out += escapeEditorHtml(raw.slice(last, idx));
    const tok = m[0];
    let cls = 'tok-keyword';
    if (tok.startsWith('//') || tok.startsWith('/*') || tok.startsWith('<!--') || tok.startsWith('#') || tok.startsWith('--')) cls = 'tok-comment';
    else if (tok.startsWith('"') || tok.startsWith("'") || tok.startsWith('`')) cls = 'tok-string';
    else if (tok.startsWith('<')) cls = 'tok-tag';
    else if (/^\d/.test(tok)) cls = 'tok-number';
    out += `<span class="${cls}">${escapeEditorHtml(tok)}</span>`;
    last = idx + tok.length;
  }
  if (last < raw.length) out += escapeEditorHtml(raw.slice(last));
  return raw.endsWith('\n') || raw === '' ? out + ' ' : out;
}

/**
 * Wrap a code <textarea> with synchronized line numbers, live syntax highlighting,
 * non-trapping Esc-toggleable Tab/Shift+Tab indentation, Ctrl/Cmd+Enter run, error highlighting, and Reset.
 */
function enhanceCodeEditor(textarea, options = {}) {
  if (!textarea) return createNoopEditorApi();

  const {
    starter,
    draftKey,
    onRun,
    statusEl,
    showReset = true,
    signal
  } = options || {};

  if (signal?.aborted) return createNoopEditorApi();

  const controller = new AbortController();
  const listenerOpts = { signal: controller.signal };
  let destroyed = false;
  let tabMode = 'navigate';
  let renderedLineCount = 0;
  let highlightedLine = 0;

  const shell = document.createElement('div');
  shell.className = 'code-editor-shell';

  const toolbar = document.createElement('div');
  toolbar.className = 'editor-toolbar';

  const tabToggle = document.createElement('button');
  tabToggle.type = 'button';
  tabToggle.className = 'editor-tab-toggle';

  const hint = document.createElement('span');
  hint.className = 'editor-hint';
  hint.textContent = 'Ctrl+Enter run · Esc toggles Tab';

  const liveStatus = document.createElement('span');
  liveStatus.className = 'editor-status';
  liveStatus.setAttribute('role', 'status');
  liveStatus.setAttribute('aria-live', 'polite');

  toolbar.append(tabToggle, hint);

  let resetBtn = null;
  if (showReset !== false && starter !== undefined) {
    resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'secondary editor-reset';
    resetBtn.setAttribute('data-editor-reset', '');
    resetBtn.textContent = 'Reset starter';
    toolbar.append(resetBtn);
  }
  toolbar.append(liveStatus);

  const body = document.createElement('div');
  body.className = 'editor-body';

  const gutter = document.createElement('div');
  gutter.className = 'editor-gutter';
  gutter.setAttribute('aria-hidden', 'true');

  const highlightPre = document.createElement('pre');
  highlightPre.className = 'editor-highlight';
  highlightPre.setAttribute('aria-hidden', 'true');
  const highlightCode = document.createElement('code');
  highlightPre.append(highlightCode);

  textarea.before(shell);
  body.append(gutter, highlightPre, textarea);
  shell.append(toolbar, body);

  function renderTabButton() {
    const indent = tabMode === 'indent';
    tabToggle.setAttribute('aria-pressed', String(indent));
    tabToggle.textContent = indent ? 'Tab: Indent (Esc)' : 'Tab: Focus (Esc)';
  }

  function setTabMode(nextMode, announce = true) {
    tabMode = nextMode === 'indent' ? 'indent' : 'navigate';
    renderTabButton();
    if (announce) {
      liveStatus.textContent = tabMode === 'indent'
        ? 'Tab indents code by 2 spaces. Press Escape to let Tab move focus.'
        : 'Tab moves focus out of the editor. Press Escape to indent with Tab.';
    }
  }

  function applyHighlightClass() {
    const nodes = gutter.children || [];
    for (let i = 0; i < nodes.length; i++) {
      nodes[i].classList?.remove('editor-error-line');
    }
    if (highlightedLine >= 1) {
      if (highlightedLine <= nodes.length) {
        nodes[highlightedLine - 1]?.classList?.add('editor-error-line');
      }
      shell.dataset.errorLine = String(highlightedLine);
    } else {
      delete shell.dataset.errorLine;
    }
  }

  function syncScroll() {
    gutter.scrollTop = textarea.scrollTop || 0;
    highlightPre.scrollTop = textarea.scrollTop || 0;
    highlightPre.scrollLeft = textarea.scrollLeft || 0;
  }

  function updateGutter() {
    const val = String(textarea.value ?? '');
    if (highlightCode) highlightCode.innerHTML = highlightCodeMarkup(val);
    const numbers = lineNumbersText(val).split('\n');
    if (numbers.length !== renderedLineCount) {
      renderedLineCount = numbers.length;
      const rows = numbers.map(num => {
        const lineEl = document.createElement('span');
        lineEl.className = 'editor-gutter-line';
        lineEl.textContent = num;
        return lineEl;
      });
      gutter.replaceChildren(...rows);
    }
    if (highlightedLine > numbers.length) highlightedLine = numbers.length;
    applyHighlightClass();
    syncScroll();
  }

  function clearError() {
    highlightedLine = 0;
    applyHighlightClass();
  }

  function highlightLine(lineNumber) {
    const raw = Number(lineNumber);
    if (!Number.isFinite(raw) || raw < 1) {
      clearError();
      return;
    }
    const total = Math.max(1, lineNumbersText(textarea.value).split('\n').length);
    highlightedLine = Math.max(1, Math.min(total, Math.trunc(raw)));
    updateGutter();
  }

  function focusLine(lineNumber) {
    const raw = Number(lineNumber);
    const total = Math.max(1, lineNumbersText(textarea.value).split('\n').length);
    const target = Math.max(1, Math.min(total, Number.isFinite(raw) ? Math.trunc(raw) : 1));
    highlightLine(target);
    const { start, end } = lineOffset(textarea.value, target);
    textarea.focus?.();
    textarea.selectionStart = start;
    textarea.selectionEnd = end;
    textarea.setSelectionRange?.(start, end);
    const scrollHeight = textarea.scrollHeight || 0;
    const clientHeight = textarea.clientHeight || 0;
    if (scrollHeight > clientHeight) {
      const lineHeight = scrollHeight / total;
      textarea.scrollTop = Math.max(0, (target - 1) * lineHeight - clientHeight / 3);
    }
    syncScroll();
  }

  function reset() {
    if (starter === undefined) return;
    clearError();
    if (draftKey) {
      try { localStorage.removeItem(draftKey); } catch {}
    }
    textarea.value = String(starter);
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    updateGutter();
    liveStatus.textContent = 'Starter code restored.';
    if (statusEl) statusEl.textContent = 'Starter code restored.';
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    controller.abort();
    if (shell.parentNode && typeof shell.replaceWith === 'function') {
      shell.replaceWith(textarea);
    }
  }

  tabToggle.addEventListener('click', () => {
    if (destroyed || signal?.aborted) return;
    setTabMode(tabMode === 'navigate' ? 'indent' : 'navigate', true);
  }, listenerOpts);

  resetBtn?.addEventListener('click', () => {
    if (destroyed || signal?.aborted) return;
    reset();
  }, listenerOpts);

  textarea.addEventListener('input', () => {
    if (destroyed || signal?.aborted) return;
    clearError();
    updateGutter();
  }, listenerOpts);

  textarea.addEventListener('scroll', () => {
    if (destroyed || signal?.aborted) return;
    syncScroll();
  }, listenerOpts);

  textarea.addEventListener('keydown', event => {
    if (destroyed || signal?.aborted) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setTabMode(tabMode === 'navigate' ? 'indent' : 'navigate', true);
      return;
    }
    if (event.key === 'Tab' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (tabMode !== 'indent') return;
      event.preventDefault();
      const start = textarea.selectionStart ?? 0;
      const end = textarea.selectionEnd ?? start;
      const edited = applyIndentEdit(textarea.value, start, end, Boolean(event.shiftKey));
      textarea.value = edited.value;
      textarea.selectionStart = edited.selectionStart;
      textarea.selectionEnd = edited.selectionEnd;
      textarea.setSelectionRange?.(edited.selectionStart, edited.selectionEnd);
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && typeof onRun === 'function') {
      event.preventDefault();
      onRun();
    }
  }, listenerOpts);

  signal?.addEventListener('abort', destroy, { once: true, signal: controller.signal });

  setTabMode('navigate', false);
  updateGutter();

  return {
    updateGutter,
    highlightLine,
    clearError,
    focusLine,
    reset,
    getTabMode: () => tabMode,
    destroy
  };
}
