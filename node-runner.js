// Simulated Node.js virtual runtime, ESM/CJS transformer, 18 graded labs, and Web Worker UI binder.
// Safe to load in browser main thread, Web Worker (importScripts when document is undefined), and Node vm.

const NODE_RUNTIME_LABEL = 'Simulated Node.js sandbox';

function nodeEscapeHtml(value) {
  if (typeof escapeHtml === 'function') return escapeHtml(value);
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function nodeClone(value) {
  if (value === null || typeof value !== 'object') return value;
  if (value instanceof Uint8Array) return new Uint8Array(value);
  if (value instanceof Date) return new Date(value.getTime());
  if (Array.isArray(value)) return value.map(nodeClone);
  const out = {};
  for (const key of Object.keys(value)) {
    out[key] = nodeClone(value[key]);
  }
  return out;
}

function createNodeBufferPolyfill() {
  function utf8Encode(str) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(String(str));
    const s = unescape(encodeURIComponent(String(str)));
    const arr = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) arr[i] = s.charCodeAt(i);
    return arr;
  }
  function utf8Decode(bytes) {
    if (typeof TextDecoder !== 'undefined') return new TextDecoder().decode(bytes);
    let out = '';
    for (let i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
    return decodeURIComponent(escape(out));
  }
  function attachMethods(buf) {
    if (buf && typeof buf.toString === 'function' && buf._isNodeBuf) return buf;
    Object.defineProperty(buf, '_isNodeBuf', { value: true, enumerable: false });
    Object.defineProperty(buf, 'toString', {
      value: function (encoding = 'utf8') {
        const enc = String(encoding).toLowerCase();
        if (enc === 'hex') {
          let h = '';
          for (let i = 0; i < this.length; i++) h += this[i].toString(16).padStart(2, '0');
          return h;
        }
        if (enc === 'latin1' || enc === 'binary') {
          let s = '';
          for (let i = 0; i < this.length; i++) s += String.fromCharCode(this[i]);
          return s;
        }
        return utf8Decode(this);
      },
      enumerable: false,
      configurable: true
    });
    return buf;
  }
  return {
    from(input, encoding = 'utf8') {
      if (input instanceof Uint8Array) return attachMethods(new Uint8Array(input));
      if (Array.isArray(input)) return attachMethods(new Uint8Array(input));
      const enc = String(encoding).toLowerCase();
      if (enc === 'latin1' || enc === 'binary') {
        const str = String(input);
        const arr = new Uint8Array(str.length);
        for (let i = 0; i < str.length; i++) arr[i] = str.charCodeAt(i) & 0xff;
        return attachMethods(arr);
      }
      if (enc === 'hex') {
        const hex = String(input).replace(/\s+/g, '');
        const arr = new Uint8Array(Math.floor(hex.length / 2));
        for (let i = 0; i < arr.length; i++) arr[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16) || 0;
        return attachMethods(arr);
      }
      return attachMethods(utf8Encode(String(input ?? '')));
    },
    alloc(size, fill = 0) {
      const arr = new Uint8Array(Math.max(0, Number(size) || 0));
      if (fill) arr.fill(Number(fill) & 0xff);
      return attachMethods(arr);
    },
    isBuffer(obj) {
      return Boolean(obj && obj instanceof Uint8Array);
    },
    concat(list) {
      const arrays = (list || []).map(x => (x instanceof Uint8Array ? x : utf8Encode(String(x))));
      const total = arrays.reduce((sum, a) => sum + a.length, 0);
      const out = new Uint8Array(total);
      let offset = 0;
      for (const a of arrays) {
        out.set(a, offset);
        offset += a.length;
      }
      return attachMethods(out);
    }
  };
}

// Pure-JS SHA-256 + HMAC-SHA256 + CRC32 + Stored-Deflate Gzip (zero native deps, deterministic across Worker & VM)
const NODE_CRYPTO_TOOLS = (() => {
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  function toUtf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(String(str));
    const s = unescape(encodeURIComponent(String(str)));
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }

  function fromUtf8Bytes(bytes) {
    if (typeof TextDecoder !== 'undefined') return new TextDecoder().decode(bytes);
    let s = '';
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return decodeURIComponent(escape(s));
  }

  function sha256Bytes(msgBytes) {
    const len = msgBytes.length;
    const bitLen = len * 8;
    const paddedLen = Math.ceil((len + 9) / 64) * 64;
    const padded = new Uint8Array(paddedLen);
    padded.set(msgBytes, 0);
    padded[len] = 0x80;
    const view = new DataView(padded.buffer);
    view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(paddedLen - 4, bitLen >>> 0, false);

    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Uint32Array(64);

    for (let off = 0; off < paddedLen; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ ((~e) & g);
        const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }

    const out = new Uint8Array(32);
    const ov = new DataView(out.buffer);
    [h0, h1, h2, h3, h4, h5, h6, h7].forEach((val, idx) => ov.setUint32(idx * 4, val, false));
    return out;
  }

  function hmacSha256(keyStr, msgStr) {
    let keyBytes = toUtf8Bytes(keyStr);
    if (keyBytes.length > 64) keyBytes = sha256Bytes(keyBytes);
    const keyBlock = new Uint8Array(64);
    keyBlock.set(keyBytes);
    const oPad = new Uint8Array(64);
    const iPad = new Uint8Array(64);
    for (let i = 0; i < 64; i++) {
      oPad[i] = keyBlock[i] ^ 0x5c;
      iPad[i] = keyBlock[i] ^ 0x36;
    }
    const msgBytes = toUtf8Bytes(msgStr);
    const inner = new Uint8Array(64 + msgBytes.length);
    inner.set(iPad, 0);
    inner.set(msgBytes, 64);
    const innerHash = sha256Bytes(inner);
    const outer = new Uint8Array(64 + 32);
    outer.set(oPad, 0);
    outer.set(innerHash, 64);
    return sha256Bytes(outer);
  }

  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  function bytesToBase64Url(bytes) {
    let out = '';
    for (let i = 0; i < bytes.length; i += 3) {
      const b0 = bytes[i];
      const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
      const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
      const triplet = (b0 << 16) | (b1 << 8) | b2;
      out += B64[(triplet >> 18) & 63];
      out += B64[(triplet >> 12) & 63];
      if (i + 1 < bytes.length) out += B64[(triplet >> 6) & 63];
      if (i + 2 < bytes.length) out += B64[triplet & 63];
    }
    return out.replace(/\+/g, '-').replace(/\//g, '_');
  }

  function base64UrlToBytes(str) {
    const clean = String(str).replace(/-/g, '+').replace(/_/g, '/');
    const pad = clean.length % 4 === 0 ? '' : '='.repeat(4 - (clean.length % 4));
    const full = clean + pad;
    const out = [];
    for (let i = 0; i < full.length; i += 4) {
      const c0 = B64.indexOf(full[i]);
      const c1 = B64.indexOf(full[i + 1]);
      const c2 = full[i + 2] === '=' ? 0 : B64.indexOf(full[i + 2]);
      const c3 = full[i + 3] === '=' ? 0 : B64.indexOf(full[i + 3]);
      if (c0 < 0 || c1 < 0 || (full[i + 2] !== '=' && c2 < 0) || (full[i + 3] !== '=' && c3 < 0)) {
        throw new Error('Invalid base64url token segment');
      }
      const n = (c0 << 18) | (c1 << 12) | (c2 << 6) | c3;
      out.push((n >> 16) & 255);
      if (full[i + 2] !== '=') out.push((n >> 8) & 255);
      if (full[i + 3] !== '=') out.push(n & 255);
    }
    return new Uint8Array(out);
  }

  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    crcTable[n] = c >>> 0;
  }

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      c = crcTable[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function gzipBytes(inputBytes) {
    const blocks = [];
    let offset = 0;
    do {
      const chunkLen = Math.min(65535, inputBytes.length - offset);
      const isFinal = offset + chunkLen >= inputBytes.length;
      const block = new Uint8Array(5 + chunkLen);
      block[0] = isFinal ? 1 : 0;
      block[1] = chunkLen & 0xff;
      block[2] = (chunkLen >> 8) & 0xff;
      const nlen = (~chunkLen) & 0xffff;
      block[3] = nlen & 0xff;
      block[4] = (nlen >> 8) & 0xff;
      if (chunkLen > 0) block.set(inputBytes.subarray(offset, offset + chunkLen), 5);
      blocks.push(block);
      offset += chunkLen;
    } while (offset < inputBytes.length);

    const bodyLen = blocks.reduce((s, b) => s + b.length, 0);
    const out = new Uint8Array(10 + bodyLen + 8);
    out[0] = 0x1f; out[1] = 0x8b; out[2] = 0x08; out[3] = 0x00;
    out[8] = 0x00; out[9] = 0xff;
    let pos = 10;
    for (const b of blocks) {
      out.set(b, pos);
      pos += b.length;
    }
    const dv = new DataView(out.buffer);
    dv.setUint32(pos, crc32(inputBytes), true);
    dv.setUint32(pos + 4, inputBytes.length >>> 0, true);
    return out;
  }

  return {
    toUtf8Bytes,
    fromUtf8Bytes,
    sha256Bytes,
    hmacSha256,
    bytesToBase64Url,
    base64UrlToBytes,
    gzipBytes
  };
})();

function createVirtualPathModule(pathMode = 'posix') {
  function splitWinRoot(p) {
    const m = /^([a-zA-Z]:)?([\\/]*)(.*)$/.exec(p);
    return { drive: m[1] || '', slash: m[2] || '', rest: m[3] || '' };
  }

  function normalizeSegments(parts, allowLeadingDotDot) {
    const stack = [];
    for (const seg of parts) {
      if (!seg || seg === '.') continue;
      if (seg === '..') {
        if (stack.length && stack[stack.length - 1] !== '..') stack.pop();
        else if (allowLeadingDotDot) stack.push('..');
      } else {
        stack.push(seg);
      }
    }
    return stack;
  }

  const posix = {
    sep: '/',
    delimiter: ':',
    isAbsolute(p) {
      return String(p || '').startsWith('/');
    },
    normalize(p) {
      const str = String(p || '');
      if (!str) return '.';
      const isAbs = str.startsWith('/');
      const trailing = str.length > 1 && str.endsWith('/');
      const segs = normalizeSegments(str.split('/'), !isAbs);
      let res = (isAbs ? '/' : '') + segs.join('/');
      if (!res) res = isAbs ? '/' : '.';
      if (trailing && res !== '/' && !res.endsWith('/')) res += '/';
      return res;
    },
    join(...parts) {
      const filtered = parts.map(p => String(p ?? '')).filter(Boolean);
      if (!filtered.length) return '.';
      return posix.normalize(filtered.join('/'));
    },
    resolve(...parts) {
      let resolved = '/';
      for (const raw of parts) {
        const p = String(raw ?? '');
        if (!p) continue;
        resolved = p.startsWith('/') ? p : resolved + '/' + p;
      }
      const segs = normalizeSegments(resolved.split('/'), false);
      return '/' + segs.join('/');
    },
    basename(p, ext) {
      const clean = String(p || '').replace(/\/+$/, '');
      if (!clean) return '';
      const idx = clean.lastIndexOf('/');
      let base = idx >= 0 ? clean.slice(idx + 1) : clean;
      if (ext && base.endsWith(ext) && base.length > ext.length) {
        base = base.slice(0, -ext.length);
      }
      return base;
    },
    dirname(p) {
      const str = String(p || '');
      if (!str) return '.';
      const clean = str.replace(/\/+$/, '');
      if (!clean) return '/';
      const idx = clean.lastIndexOf('/');
      if (idx < 0) return '.';
      if (idx === 0) return '/';
      return clean.slice(0, idx);
    },
    extname(p) {
      const base = posix.basename(p);
      const idx = base.lastIndexOf('.');
      if (idx <= 0) return '';
      return base.slice(idx);
    }
  };

  const win32 = {
    sep: '\\',
    delimiter: ';',
    isAbsolute(p) {
      const str = String(p || '');
      return /^[a-zA-Z]:[\\/]/.test(str) || /^[\\/]{2}/.test(str) || /^[\\/]/.test(str);
    },
    normalize(p) {
      const raw = String(p || '').replace(/\//g, '\\');
      if (!raw) return '.';
      const { drive, slash, rest } = splitWinRoot(raw);
      const isAbs = Boolean(slash);
      const segs = normalizeSegments(rest.split('\\'), !isAbs);
      let res = drive + (isAbs ? '\\' : '') + segs.join('\\');
      if (!res) res = drive ? drive + (isAbs ? '\\' : '.') : (isAbs ? '\\' : '.');
      return res;
    },
    join(...parts) {
      const filtered = parts.map(p => String(p ?? '')).filter(Boolean);
      if (!filtered.length) return '.';
      return win32.normalize(filtered.join('\\'));
    },
    resolve(...parts) {
      let resolved = 'C:\\';
      for (const raw of parts) {
        const p = String(raw ?? '').replace(/\//g, '\\');
        if (!p) continue;
        if (/^[a-zA-Z]:\\/.test(p) || /^\\\\/.test(p)) {
          resolved = p;
        } else if (/^\\/.test(p)) {
          const d = /^([a-zA-Z]:)/.exec(resolved)?.[1] || 'C:';
          resolved = d + p;
        } else {
          resolved = resolved + '\\' + p;
        }
      }
      const { drive, rest } = splitWinRoot(resolved);
      const segs = normalizeSegments(rest.split('\\'), false);
      return (drive || 'C:') + '\\' + segs.join('\\');
    },
    basename(p, ext) {
      const clean = String(p || '').replace(/[\\/]+$/, '');
      if (!clean) return '';
      const last = Math.max(clean.lastIndexOf('/'), clean.lastIndexOf('\\'));
      let base = last >= 0 ? clean.slice(last + 1) : clean;
      if (/^[a-zA-Z]:$/.test(base)) return '';
      if (ext && base.endsWith(ext) && base.length > ext.length) {
        base = base.slice(0, -ext.length);
      }
      return base;
    },
    dirname(p) {
      const clean = String(p || '').replace(/[\\/]+$/, '');
      if (!clean) return '.';
      const last = Math.max(clean.lastIndexOf('/'), clean.lastIndexOf('\\'));
      if (last < 0) return '.';
      if (last === 0) return '\\';
      return clean.slice(0, last);
    },
    extname(p) {
      const base = win32.basename(p);
      const idx = base.lastIndexOf('.');
      if (idx <= 0) return '';
      return base.slice(idx);
    }
  };

  posix.posix = posix;
  posix.win32 = win32;
  win32.posix = posix;
  win32.win32 = win32;
  return pathMode === 'win32' ? win32 : posix;
}

function createVirtualEventsModule() {
  class EventEmitter {
    constructor() {
      this._listeners = new Map();
    }
    on(event, fn) {
      if (typeof fn !== 'function') return this;
      if (!this._listeners.has(event)) this._listeners.set(event, []);
      this._listeners.get(event).push(fn);
      return this;
    }
    addListener(event, fn) {
      return this.on(event, fn);
    }
    once(event, fn) {
      if (typeof fn !== 'function') return this;
      const wrapped = (...args) => {
        this.off(event, wrapped);
        fn.apply(this, args);
      };
      wrapped._orig = fn;
      return this.on(event, wrapped);
    }
    off(event, fn) {
      const list = this._listeners.get(event);
      if (!list) return this;
      this._listeners.set(event, list.filter(item => item !== fn && item._orig !== fn));
      return this;
    }
    removeListener(event, fn) {
      return this.off(event, fn);
    }
    removeAllListeners(event) {
      if (event === undefined) this._listeners.clear();
      else this._listeners.delete(event);
      return this;
    }
    listenerCount(event) {
      return (this._listeners.get(event) || []).length;
    }
    emit(event, ...args) {
      const list = [...(this._listeners.get(event) || [])];
      if (!list.length) return false;
      for (const fn of list) fn.apply(this, args);
      return true;
    }
  }

  function once(emitter, event) {
    return new Promise((resolve, reject) => {
      if (!emitter || typeof emitter.once !== 'function') {
        reject(new TypeError('Expected an EventEmitter'));
        return;
      }
      const onEvent = (...args) => {
        if (event !== 'error' && typeof emitter.off === 'function') emitter.off('error', onErr);
        resolve(args);
      };
      const onErr = err => {
        if (typeof emitter.off === 'function') emitter.off(event, onEvent);
        reject(err);
      };
      emitter.once(event, onEvent);
      if (event !== 'error') emitter.once('error', onErr);
    });
  }

  return { EventEmitter, once };
}

function createVirtualZodModule() {
  function makeIssue(message, path = []) {
    return { message, path };
  }

  function makeError(issues) {
    return {
      issues,
      name: 'ZodError',
      get message() {
        return JSON.stringify(issues, null, 2);
      },
      flatten() {
        const formErrors = [];
        const fieldErrors = {};
        for (const issue of issues) {
          if (!issue.path || issue.path.length === 0) {
            formErrors.push(issue.message);
          } else {
            const key = String(issue.path[0]);
            if (!fieldErrors[key]) fieldErrors[key] = [];
            fieldErrors[key].push(issue.message);
          }
        }
        return { formErrors, fieldErrors };
      }
    };
  }

  function makeSchema(runParse) {
    const schema = {
      _parse: runParse,
      safeParse(data) {
        return runParse(data);
      },
      parse(data) {
        const res = schema.safeParse(data);
        if (!res.success) {
          const msg = res.error?.issues?.map(i => (i.path?.length ? `${i.path.join('.')}: ` : '') + i.message).join('; ') || 'Validation failed';
          const err = new Error(msg);
          err.name = 'ZodError';
          err.issues = res.error.issues;
          err.flatten = () => res.error.flatten();
          throw err;
        }
        return res.data;
      },
      optional() {
        return makeSchema(data => (data === undefined ? { success: true, data: undefined } : schema.safeParse(data)));
      },
      nullable() {
        return makeSchema(data => (data === null ? { success: true, data: null } : schema.safeParse(data)));
      },
      default(defaultVal) {
        return makeSchema(data => {
          if (data === undefined) {
            const val = typeof defaultVal === 'function' ? defaultVal() : nodeClone(defaultVal);
            return { success: true, data: val };
          }
          return schema.safeParse(data);
        });
      }
    };
    return schema;
  }

  function stringSchema({ coerce = false } = {}) {
    const steps = [];
    const api = makeSchema(raw => {
      let val = coerce && raw !== undefined && raw !== null ? String(raw) : raw;
      if (typeof val !== 'string') {
        return { success: false, error: makeError([makeIssue('Expected string')]) };
      }
      for (const step of steps) {
        if (step.kind === 'transform') {
          val = step.fn(val);
        } else {
          const msg = step.fn(val);
          if (msg) return { success: false, error: makeError([makeIssue(msg)]) };
        }
      }
      return { success: true, data: val };
    });
    api.trim = () => { steps.push({ kind: 'transform', fn: v => v.trim() }); return api; };
    api.toLowerCase = () => { steps.push({ kind: 'transform', fn: v => v.toLowerCase() }); return api; };
    api.min = (n, msg) => { steps.push({ kind: 'check', fn: v => (v.length < n ? (msg || `String must contain at least ${n} character(s)`) : null) }); return api; };
    api.max = (n, msg) => { steps.push({ kind: 'check', fn: v => (v.length > n ? (msg || `String must contain at most ${n} character(s)`) : null) }); return api; };
    api.regex = (re, msg) => {
      steps.push({
        kind: 'check',
        fn: v => {
          re.lastIndex = 0;
          return re.test(v) ? null : (msg || 'Invalid');
        }
      });
      return api;
    };
    api.email = msg => { steps.push({ kind: 'check', fn: v => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? null : (msg || 'Invalid email')) }); return api; };
    api.url = msg => {
      steps.push({
        kind: 'check',
        fn: v => {
          try {
            const u = new URL(v);
            return u.protocol ? null : (msg || 'Invalid url');
          } catch {
            return msg || 'Invalid url';
          }
        }
      });
      return api;
    };
    return api;
  }

  function numberSchema({ coerce = false } = {}) {
    const checks = [];
    const api = makeSchema(raw => {
      let val = raw;
      if (coerce) {
        if (raw === '' || raw === null || raw === undefined || typeof raw === 'boolean') {
          val = NaN;
        } else {
          val = Number(raw);
        }
      }
      if (typeof val !== 'number' || Number.isNaN(val)) {
        return { success: false, error: makeError([makeIssue('Expected number')]) };
      }
      for (const check of checks) {
        const msg = check(val);
        if (msg) return { success: false, error: makeError([makeIssue(msg)]) };
      }
      return { success: true, data: val };
    });
    api.min = (n, msg) => { checks.push(v => (v < n ? (msg || `Number must be >= ${n}`) : null)); return api; };
    api.max = (n, msg) => { checks.push(v => (v > n ? (msg || `Number must be <= ${n}`) : null)); return api; };
    api.int = msg => { checks.push(v => (Number.isInteger(v) ? null : (msg || 'Expected integer'))); return api; };
    api.positive = msg => { checks.push(v => (v > 0 ? null : (msg || 'Number must be positive'))); return api; };
    return api;
  }

  function booleanSchema({ coerce = false } = {}) {
    return makeSchema(raw => {
      const val = coerce ? Boolean(raw) : raw;
      return typeof val === 'boolean'
        ? { success: true, data: val }
        : { success: false, error: makeError([makeIssue('Expected boolean')]) };
    });
  }

  const z = {
    string: () => stringSchema({ coerce: false }),
    number: () => numberSchema({ coerce: false }),
    boolean: () => booleanSchema({ coerce: false }),
    coerce: {
      string: () => stringSchema({ coerce: true }),
      number: () => numberSchema({ coerce: true }),
      boolean: () => booleanSchema({ coerce: true })
    },
    enum(values) {
      const allowed = Array.isArray(values) ? values : [];
      return makeSchema(val => (
        allowed.includes(val)
          ? { success: true, data: val }
          : { success: false, error: makeError([makeIssue(`Invalid enum value. Expected ${allowed.join(' | ')}`)]) }
      ));
    },
    literal(expected) {
      return makeSchema(val => (
        val === expected
          ? { success: true, data: val }
          : { success: false, error: makeError([makeIssue(`Expected literal ${JSON.stringify(expected)}`)]) }
      ));
    },
    array(itemSchema) {
      const checks = [];
      const api = makeSchema(val => {
        if (!Array.isArray(val)) return { success: false, error: makeError([makeIssue('Expected array')]) };
        const out = [];
        const issues = [];
        for (let i = 0; i < val.length; i++) {
          const r = itemSchema.safeParse(val[i]);
          if (!r.success) {
            for (const iss of r.error.issues) issues.push(makeIssue(iss.message, [i, ...(iss.path || [])]));
          } else {
            out.push(r.data);
          }
        }
        if (issues.length) return { success: false, error: makeError(issues) };
        for (const check of checks) {
          const msg = check(out);
          if (msg) return { success: false, error: makeError([makeIssue(msg)]) };
        }
        return { success: true, data: out };
      });
      api.min = (n, msg) => { checks.push(v => (v.length < n ? (msg || `Too few items (min ${n})`) : null)); return api; };
      return api;
    },
    object(shape) {
      return makeSchema(val => {
        if (!val || typeof val !== 'object' || Array.isArray(val)) {
          return { success: false, error: makeError([makeIssue('Expected object')]) };
        }
        const out = {};
        const issues = [];
        for (const key of Object.keys(shape || {})) {
          const r = shape[key].safeParse(val[key]);
          if (!r.success) {
            for (const iss of r.error.issues) {
              issues.push(makeIssue(iss.message, [key, ...(iss.path || [])]));
            }
          } else if (r.data !== undefined || Object.hasOwn(val, key)) {
            out[key] = r.data;
          }
        }
        if (issues.length) return { success: false, error: makeError(issues) };
        return { success: true, data: out };
      });
    },
    unknown() {
      return makeSchema(val => ({ success: true, data: val }));
    },
    any() {
      return makeSchema(val => ({ success: true, data: val }));
    }
  };

  return z;
}

function createVirtualPrismaModule(sharedState) {
  const state = sharedState || {
    lead: [],
    call: [],
    user: [],
    nextIds: { lead: 1, call: 1, user: 1 }
  };

  function matchesWhere(row, where) {
    if (!where || typeof where !== 'object') return true;
    for (const key of Object.keys(where)) {
      const cond = where[key];
      const val = row[key];
      if (cond && typeof cond === 'object' && !Array.isArray(cond) && !(cond instanceof Date)) {
        if ('equals' in cond && val !== cond.equals) return false;
        if ('not' in cond && val === cond.not) return false;
        if ('in' in cond && !cond.in.includes(val)) return false;
        if ('contains' in cond && !String(val ?? '').includes(String(cond.contains))) return false;
        if ('gt' in cond && !(val > cond.gt)) return false;
        if ('gte' in cond && !(val >= cond.gte)) return false;
        if ('lt' in cond && !(val < cond.lt)) return false;
        if ('lte' in cond && !(val <= cond.lte)) return false;
      } else if (val !== cond) {
        return false;
      }
    }
    return true;
  }

  function applyIncludeAndSelect(modelName, row, query) {
    if (!row) return null;
    const out = nodeClone(row);
    const inc = query?.include;
    if (inc && typeof inc === 'object') {
      if (modelName === 'lead' && inc.calls) {
        out.calls = state.call.filter(c => c.leadId === row.id).map(nodeClone);
      }
      if (modelName === 'call' && inc.lead) {
        const parent = state.lead.find(l => l.id === row.leadId);
        out.lead = parent ? nodeClone(parent) : null;
      }
    }
    const sel = query?.select;
    if (sel && typeof sel === 'object') {
      const picked = {};
      for (const key of Object.keys(sel)) {
        if (sel[key]) picked[key] = out[key];
      }
      return picked;
    }
    return out;
  }

  function makeModel(modelName) {
    return {
      async create(args = {}) {
        const raw = nodeClone(args.data || {});
        if (modelName === 'lead') {
          if (raw.phone && state.lead.some(l => l.phone === raw.phone)) {
            const err = new Error('Unique constraint failed on the fields: (`phone`)');
            err.code = 'P2002';
            throw err;
          }
          if (raw.status === undefined) raw.status = 'NEW';
          if (raw.createdAt === undefined) raw.createdAt = new Date().toISOString();
        }
        if (modelName === 'user') {
          if (raw.email && state.user.some(u => u.email === raw.email)) {
            const err = new Error('Unique constraint failed on the fields: (`email`)');
            err.code = 'P2002';
            throw err;
          }
          if (raw.role === undefined) raw.role = 'member';
        }
        if (raw.id === undefined) {
          raw.id = state.nextIds[modelName]++;
        } else if (typeof raw.id === 'number' && raw.id >= state.nextIds[modelName]) {
          state.nextIds[modelName] = raw.id + 1;
        }
        state[modelName].push(raw);
        return applyIncludeAndSelect(modelName, raw, args);
      },

      async findMany(args = {}) {
        let rows = state[modelName].filter(r => matchesWhere(r, args.where));
        if (args.orderBy) {
          const orders = Array.isArray(args.orderBy) ? args.orderBy : [args.orderBy];
          rows = [...rows].sort((a, b) => {
            for (const item of orders) {
              for (const field of Object.keys(item || {})) {
                const dir = String(item[field]).toLowerCase() === 'desc' ? -1 : 1;
                if (a[field] < b[field]) return -1 * dir;
                if (a[field] > b[field]) return 1 * dir;
              }
            }
            return 0;
          });
        }
        const start = Number.isFinite(args.skip) ? Math.max(0, args.skip) : 0;
        const end = Number.isFinite(args.take) ? start + Math.max(0, args.take) : undefined;
        rows = rows.slice(start, end);
        return rows.map(r => applyIncludeAndSelect(modelName, r, args));
      },

      async findUnique(args = {}) {
        const found = state[modelName].find(r => matchesWhere(r, args.where));
        return applyIncludeAndSelect(modelName, found || null, args);
      },

      async findFirst(args = {}) {
        const rows = await this.findMany({ ...args, take: 1 });
        return rows[0] || null;
      },

      async update(args = {}) {
        const found = state[modelName].find(r => matchesWhere(r, args.where));
        if (!found) {
          const err = new Error('Record to update not found.');
          err.code = 'P2025';
          throw err;
        }
        const data = args.data || {};
        for (const key of Object.keys(data)) {
          const val = data[key];
          if (val && typeof val === 'object' && 'increment' in val && typeof found[key] === 'number') {
            found[key] += Number(val.increment);
          } else {
            found[key] = nodeClone(val);
          }
        }
        return applyIncludeAndSelect(modelName, found, args);
      },

      async delete(args = {}) {
        const idx = state[modelName].findIndex(r => matchesWhere(r, args.where));
        if (idx === -1) {
          const err = new Error('Record to delete does not found.');
          err.code = 'P2025';
          throw err;
        }
        const [removed] = state[modelName].splice(idx, 1);
        return nodeClone(removed);
      },

      async count(args = {}) {
        return state[modelName].filter(r => matchesWhere(r, args.where)).length;
      }
    };
  }

  class PrismaClient {
    constructor() {
      this.lead = makeModel('lead');
      this.call = makeModel('call');
      this.user = makeModel('user');
    }
    async $connect() {}
    async $disconnect() {}
    async $transaction(input) {
      if (typeof input === 'function') return input(this);
      if (Array.isArray(input)) return Promise.all(input);
      return [];
    }
  }

  return { PrismaClient, _state: state };
}

function createVirtualBcryptModule() {
  function computeDigest(password, salt) {
    const bytes = NODE_CRYPTO_TOOLS.sha256Bytes(NODE_CRYPTO_TOOLS.toUtf8Bytes(`${salt}:${password}`));
    return NODE_CRYPTO_TOOLS.bytesToBase64Url(bytes).slice(0, 31);
  }
  function hashSync(password, saltRounds = 10) {
    const rounds = String(Math.max(4, Math.min(31, Number(saltRounds) || 10))).padStart(2, '0');
    const saltBytes = NODE_CRYPTO_TOOLS.sha256Bytes(NODE_CRYPTO_TOOLS.toUtf8Bytes(`salt:${rounds}:${password}`)).slice(0, 16);
    const salt = NODE_CRYPTO_TOOLS.bytesToBase64Url(saltBytes).slice(0, 22);
    const digest = computeDigest(String(password ?? ''), salt);
    return `$2b$${rounds}$${salt}${digest}`;
  }
  function compareSync(password, hashed) {
    const str = String(hashed || '');
    const m = /^\$2[aby]\$\d{2}\$(.{22})(.+)$/.exec(str);
    if (!m) return false;
    const [, salt, digest] = m;
    return computeDigest(String(password ?? ''), salt) === digest;
  }
  return {
    genSaltSync(rounds = 10) {
      const r = String(Math.max(4, Math.min(31, Number(rounds) || 10))).padStart(2, '0');
      return `$2b$${r}$OrbitSalt00000000000000`;
    },
    async genSalt(rounds = 10) {
      return this.genSaltSync(rounds);
    },
    hashSync,
    compareSync,
    async hash(password, saltRounds = 10) {
      return hashSync(password, saltRounds);
    },
    async compare(password, hashed) {
      return compareSync(password, hashed);
    }
  };
}

function createVirtualJwtModule() {
  class JsonWebTokenError extends Error {
    constructor(message) {
      super(message);
      this.name = 'JsonWebTokenError';
    }
  }
  class TokenExpiredError extends JsonWebTokenError {
    constructor(message, expiredAt) {
      super(message);
      this.name = 'TokenExpiredError';
      this.expiredAt = expiredAt;
    }
  }

  function parseExpirySeconds(val) {
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    const m = /^(-?\d+(?:\.\d+)?)\s*(ms|s|m|h|d)?$/i.exec(String(val || '').trim());
    if (!m) return null;
    const n = Number(m[1]);
    const unit = (m[2] || 's').toLowerCase();
    const mult = { ms: 0.001, s: 1, m: 60, h: 3600, d: 86400 }[unit];
    return n * mult;
  }

  function sign(payload, secret, options = {}) {
    if (!secret) throw new JsonWebTokenError('secretOrPrivateKey must have a value');
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new JsonWebTokenError('Expected payload to be a plain object');
    }
    const header = { alg: 'HS256', typ: 'JWT' };
    const now = Math.floor(Date.now() / 1000);
    const body = { ...nodeClone(payload) };
    if (!options.noTimestamp && body.iat === undefined) body.iat = now;
    if (options.expiresIn !== undefined) {
      const secs = parseExpirySeconds(options.expiresIn);
      if (secs === null) throw new JsonWebTokenError('Invalid expiresIn option');
      body.exp = Math.floor(now + secs);
    }
    if (options.issuer !== undefined) body.iss = options.issuer;
    if (options.audience !== undefined) body.aud = options.audience;
    if (options.subject !== undefined) body.sub = options.subject;

    const headB64 = NODE_CRYPTO_TOOLS.bytesToBase64Url(NODE_CRYPTO_TOOLS.toUtf8Bytes(JSON.stringify(header)));
    const bodyB64 = NODE_CRYPTO_TOOLS.bytesToBase64Url(NODE_CRYPTO_TOOLS.toUtf8Bytes(JSON.stringify(body)));
    const signingInput = `${headB64}.${bodyB64}`;
    const sig = NODE_CRYPTO_TOOLS.bytesToBase64Url(NODE_CRYPTO_TOOLS.hmacSha256(String(secret), signingInput));
    return `${signingInput}.${sig}`;
  }

  function decode(token) {
    try {
      const parts = String(token || '').split('.');
      if (parts.length !== 3) return null;
      return JSON.parse(NODE_CRYPTO_TOOLS.fromUtf8Bytes(NODE_CRYPTO_TOOLS.base64UrlToBytes(parts[1])));
    } catch {
      return null;
    }
  }

  function verify(token, secret, options = {}) {
    if (!token || typeof token !== 'string') throw new JsonWebTokenError('jwt must be provided');
    if (!secret) throw new JsonWebTokenError('secretOrPublicKey must be provided');
    const parts = token.split('.');
    if (parts.length !== 3) throw new JsonWebTokenError('jwt malformed');
    const [headB64, bodyB64, sigB64] = parts;
    const expectedSig = NODE_CRYPTO_TOOLS.bytesToBase64Url(
      NODE_CRYPTO_TOOLS.hmacSha256(String(secret), `${headB64}.${bodyB64}`)
    );
    if (sigB64.length !== expectedSig.length) throw new JsonWebTokenError('invalid signature');
    let diff = 0;
    for (let i = 0; i < sigB64.length; i++) diff |= sigB64.charCodeAt(i) ^ expectedSig.charCodeAt(i);
    if (diff !== 0) throw new JsonWebTokenError('invalid signature');

    let payload;
    try {
      payload = JSON.parse(NODE_CRYPTO_TOOLS.fromUtf8Bytes(NODE_CRYPTO_TOOLS.base64UrlToBytes(bodyB64)));
    } catch {
      throw new JsonWebTokenError('jwt malformed');
    }

    const now = options.clockTimestamp ?? Math.floor(Date.now() / 1000);
    if (typeof payload.exp === 'number' && !options.ignoreExpiration && now >= payload.exp) {
      throw new TokenExpiredError('jwt expired', new Date(payload.exp * 1000));
    }
    if (options.issuer !== undefined && payload.iss !== options.issuer) {
      throw new JsonWebTokenError('jwt issuer invalid');
    }
    if (options.audience !== undefined && payload.aud !== options.audience) {
      throw new JsonWebTokenError('jwt audience invalid');
    }
    return payload;
  }

  return { sign, verify, decode, JsonWebTokenError, TokenExpiredError };
}

function attachNonEnumerableDefault(mod, defaultValue) {
  if (mod && (typeof mod === 'object' || typeof mod === 'function')) {
    Object.defineProperty(mod, 'default', {
      value: defaultValue === undefined ? mod : defaultValue,
      enumerable: false,
      configurable: true,
      writable: true
    });
  }
  return mod;
}

// Shared ESM import/export rewriting helpers
function formatEsmImportStatement(specifier, clause, idx) {
  const trimmed = String(clause || '').trim();
  const req = `__require(${JSON.stringify(specifier)})`;
  if (!trimmed) return `${req};`;
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    const inside = trimmed.slice(1, -1).replace(/\b([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)\b/g, '$1: $2');
    return `const {${inside}} = ${req};`;
  }
  if (trimmed.startsWith('*')) {
    const m = /^\*\s+as\s+([A-Za-z_$][\w$]*)$/.exec(trimmed);
    return m ? `const ${m[1]} = ${req};` : `${req};`;
  }
  const commaIdx = trimmed.indexOf(',');
  if (commaIdx === -1) {
    return `const ${trimmed} = __interopDefault(${req});`;
  }
  const defName = trimmed.slice(0, commaIdx).trim();
  const rest = trimmed.slice(commaIdx + 1).trim();
  const tmp = `__imp_${idx}`;
  if (rest.startsWith('*')) {
    const m = /^\*\s+as\s+([A-Za-z_$][\w$]*)$/.exec(rest);
    return `const ${tmp} = ${req}; const ${defName} = __interopDefault(${tmp});` + (m ? ` const ${m[1]} = ${tmp};` : '');
  }
  const inside = rest.slice(1, -1).replace(/\b([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)\b/g, '$1: $2');
  return `const ${tmp} = ${req}; const ${defName} = __interopDefault(${tmp}); const {${inside}} = ${tmp};`;
}

function formatExportSpecifiers(specList, sourceExpr) {
  const items = specList.split(',').map(s => s.trim()).filter(Boolean);
  return items.map(item => {
    const m = /^([A-Za-z_$][\w$]*|default)\s+as\s+([A-Za-z_$][\w$]*|default)$/.exec(item);
    const local = m ? m[1] : item;
    const exported = m ? m[2] : item;
    if (sourceExpr) return `__exports[${JSON.stringify(exported)}] = ${sourceExpr}[${JSON.stringify(local)}];`;
    return `__exports[${JSON.stringify(exported)}] = ${local};`;
  }).join(' ');
}

function collectPatternBindingNames(patternNode, out) {
  if (!patternNode) return;
  switch (patternNode.type) {
    case 'Identifier': out.push(patternNode.name); break;
    case 'AssignmentPattern': collectPatternBindingNames(patternNode.left, out); break;
    case 'RestElement': collectPatternBindingNames(patternNode.argument, out); break;
    case 'ArrayPattern': patternNode.elements.forEach(e => collectPatternBindingNames(e, out)); break;
    case 'ObjectPattern': patternNode.properties.forEach(p => collectPatternBindingNames(p.value || p.argument, out)); break;
  }
}

function transformNodeSource(source) {
  const src = String(source ?? '');
  if (!/\b(?:import|export)\b/.test(src)) return src;

  if (typeof acorn !== 'undefined' && typeof acorn.parse === 'function') {
    try {
      const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' });
      const edits = [];
      let impCounter = 0;

      for (const node of ast.body) {
        if (node.type === 'ImportDeclaration') {
          const spec = node.source.value;
          const req = `__require(${JSON.stringify(spec)})`;
          if (!node.specifiers.length) {
            edits.push({ start: node.start, end: node.end, text: `${req};` });
            continue;
          }
          const defSpec = node.specifiers.find(s => s.type === 'ImportDefaultSpecifier');
          const nsSpec = node.specifiers.find(s => s.type === 'ImportNamespaceSpecifier');
          const namedSpecs = node.specifiers.filter(s => s.type === 'ImportSpecifier');
          const parts = [];
          const hasMixed = (defSpec && (nsSpec || namedSpecs.length)) || (nsSpec && namedSpecs.length);
          const targetExpr = hasMixed ? `__imp_${impCounter++}` : req;
          if (hasMixed) parts.push(`const ${targetExpr} = ${req};`);
          if (defSpec) parts.push(`const ${defSpec.local.name} = __interopDefault(${targetExpr});`);
          if (nsSpec) parts.push(`const ${nsSpec.local.name} = ${targetExpr};`);
          if (namedSpecs.length) {
            const bindings = namedSpecs.map(s =>
              s.imported.name === s.local.name ? s.local.name : `${s.imported.name}: ${s.local.name}`
            );
            parts.push(`const { ${bindings.join(', ')} } = ${targetExpr};`);
          }
          edits.push({ start: node.start, end: node.end, text: parts.join(' ') });
          continue;
        }

        if (node.type === 'ExportDefaultDeclaration') {
          const decl = node.declaration;
          if ((decl.type === 'FunctionDeclaration' || decl.type === 'ClassDeclaration') && decl.id) {
            const declCode = src.slice(decl.start, decl.end);
            edits.push({
              start: node.start,
              end: node.end,
              text: `${declCode} __exports.default = ${decl.id.name};`
            });
          } else {
            const exprCode = src.slice(decl.start, decl.end);
            const semi = src[node.end - 1] === ';' ? ';' : '';
            edits.push({
              start: node.start,
              end: node.end,
              text: `__exports.default = (${exprCode.replace(/;$/, '')})${semi || ';'}`
            });
          }
          continue;
        }

        if (node.type === 'ExportNamedDeclaration') {
          if (node.declaration) {
            const decl = node.declaration;
            const declCode = src.slice(decl.start, decl.end);
            const names = [];
            if ((decl.type === 'FunctionDeclaration' || decl.type === 'ClassDeclaration') && decl.id) {
              names.push(decl.id.name);
            } else if (decl.type === 'VariableDeclaration') {
              for (const d of decl.declarations) collectPatternBindingNames(d.id, names);
            }
            const assigns = names.map(n => `__exports.${n} = ${n};`).join(' ');
            const needsSemi = decl.type === 'VariableDeclaration' && !declCode.trimEnd().endsWith(';');
            edits.push({
              start: node.start,
              end: node.end,
              text: `${declCode}${needsSemi ? ';' : ''} ${assigns}`
            });
          } else if (node.specifiers) {
            const assigns = node.specifiers.map(s => {
              const local = s.local.name;
              const exported = s.exported.name;
              return node.source
                ? `__exports[${JSON.stringify(exported)}] = __re[${JSON.stringify(local)}];`
                : `__exports[${JSON.stringify(exported)}] = ${local};`;
            }).join(' ');
            const text = node.source
              ? `(() => { const __re = __require(${JSON.stringify(node.source.value)}); ${assigns} })();`
              : assigns;
            edits.push({ start: node.start, end: node.end, text });
          }
          continue;
        }

        if (node.type === 'ExportAllDeclaration') {
          const text = node.exported
            ? `__exports[${JSON.stringify(node.exported.name)}] = __require(${JSON.stringify(node.source.value)});`
            : `Object.assign(__exports, __require(${JSON.stringify(node.source.value)}));`;
          edits.push({ start: node.start, end: node.end, text });
        }
      }

      if (!edits.length) return src;
      let out = '';
      let cursor = 0;
      for (const ed of edits.sort((a, b) => a.start - b.start)) {
        out += src.slice(cursor, ed.start) + ed.text;
        cursor = ed.end;
      }
      out += src.slice(cursor);
      return out;
    } catch {
      // Fall through to scanner rewrite if source has syntax errors or parser edge cases.
    }
  }

  // Fallback scanner when acorn is unavailable (e.g. direct VM tests)
  let impCount = 0;
  let result = src;

  // Rewrite import statements (including multiline)
  result = result.replace(
    /^([ \t]*)import\s+(?:(["'])([^"']+)\2|([\s\S]*?)\s+from\s+(["'])([^"']+)\5)\s*;?/gm,
    (_m, indent, _q1, sideSpec, clause, _q2, fromSpec) => {
      if (sideSpec !== undefined) return `${indent}__require(${JSON.stringify(sideSpec)});`;
      return `${indent}${formatEsmImportStatement(fromSpec, clause, impCount++)}`;
    }
  );

  // Rewrite export { ... } from "..." and export * from "..."
  result = result.replace(
    /^([ \t]*)export\s+\*\s+from\s+(["'])([^"']+)\2\s*;?/gm,
    (_m, indent, _q, spec) => `${indent}Object.assign(__exports, __require(${JSON.stringify(spec)}));`
  );
  result = result.replace(
    /^([ \t]*)export\s+\{([^}]*)\}\s+from\s+(["'])([^"']+)\3\s*;?/gm,
    (_m, indent, list, _q, spec) => `${indent}(() => { const __re = __require(${JSON.stringify(spec)}); ${formatExportSpecifiers(list, '__re')} })();`
  );
  result = result.replace(
    /^([ \t]*)export\s+\{([^}]*)\}\s*;?/gm,
    (_m, indent, list) => `${indent}${formatExportSpecifiers(list, '')}`
  );

  // Rewrite export default
  result = result.replace(
    /^([ \t]*)export\s+default\s+(async\s+)?(function|class)\s+([A-Za-z_$][\w$]*)/gm,
    (_m, indent, asyncKw, kind, name) => `${indent}${asyncKw || ''}${kind} ${name}`
  );
  // Capture export default function/class names and export default expressions
  const defaultFnNames = [];
  const matches = [...src.matchAll(/^[ \t]*export\s+default\s+(?:async\s+)?(?:function|class)\s+([A-Za-z_$][\w$]*)/gm)];
  for (const m of matches) defaultFnNames.push(m[1]);
  result = result.replace(
    /^([ \t]*)export\s+default\s+(?!(?:async\s+)?(?:function|class)\s+[A-Za-z_$])/gm,
    '$1__exports.default = '
  );
  for (const fnName of defaultFnNames) {
    result += ` __exports.default = ${fnName};`;
  }

  // Rewrite export async function / export function / export class / export const|let|var
  const exportedNamedFns = [];
  for (const m of src.matchAll(/^[ \t]*export\s+(?:async\s+)?(?:function|class)\s+([A-Za-z_$][\w$]*)/gm)) {
    exportedNamedFns.push(m[1]);
  }
  result = result.replace(
    /^([ \t]*)export\s+((?:async\s+)?(?:function|class)\s+[A-Za-z_$][\w$]*)/gm,
    '$1$2'
  );
  for (const name of exportedNamedFns) {
    result += ` __exports.${name} = ${name};`;
  }

  // Exported variable declarations (including multi-declarator lists): export const a = 1, b = 2;
  const exportedVars = [];
  result = result.replace(
    /^([ \t]*)export\s+(const|let|var)\s+([^;\n]+)/gm,
    (_m, indent, kw, rest) => {
      const topNames = [];
      let depth = 0, inStr = '', esc = false, token = '', captureName = true;
      for (let i = 0; i < rest.length; i++) {
        const ch = rest[i];
        if (esc) { esc = false; continue; }
        if (inStr) {
          if (ch === '\\') esc = true;
          else if (ch === inStr) inStr = '';
          continue;
        }
        if (ch === '"' || ch === '\'' || ch === '`') { inStr = ch; continue; }
        if (ch === '(' || ch === '[' || ch === '{') { depth++; captureName = false; continue; }
        if (ch === ')' || ch === ']' || ch === '}') { depth = Math.max(0, depth - 1); continue; }
        if (depth === 0 && ch === '=') {
          if (token.trim()) topNames.push(token.trim());
          token = '';
          captureName = false;
          continue;
        }
        if (depth === 0 && ch === ',') {
          if (token.trim()) topNames.push(token.trim());
          token = '';
          captureName = true;
          continue;
        }
        if (depth === 0 && captureName && /[\w$]/.test(ch)) token += ch;
      }
      if (token.trim()) topNames.push(token.trim());
      for (const n of topNames) {
        if (/^[A-Za-z_$][\w$]*$/.test(n)) exportedVars.push(n);
      }
      return `${indent}${kw} ${rest}`;
    }
  );
  // Export list: export { a, b as alias };
  result = result.replace(
    /^([ \t]*)export\s*\{([^}]+)\}\s*;?/gm,
    (_m, indent, list) => {
      const binds = [];
      for (const part of list.split(',')) {
        const m = part.trim().match(/^([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?$/);
        if (m) binds.push(`if(typeof ${m[1]}!=="undefined")__exports.${m[2] || m[1]}=${m[1]};`);
      }
      return indent + binds.join(' ');
    }
  );
  if (exportedVars.length) {
    result += ' ' + exportedVars.map(n => `if(typeof ${n}!=="undefined")__exports.${n}=${n};`).join(' ');
  }

  return result;
}

function createVirtualNodeRuntime(options = {}) {
  const pathMode = options.pathMode === 'win32' ? 'win32' : 'posix';
  const pathMod = createVirtualPathModule(pathMode);
  const eventsMod = createVirtualEventsModule();
  const { EventEmitter, once } = eventsMod;
  const BufferPoly = createNodeBufferPolyfill();

  const files = Object.create(null);
  const binaryFiles = new Map();
  const dirs = new Set(['']);
  const logs = [];
  const env = { ...(options.env || {}) };
  const argv = Array.isArray(options.argv) ? [...options.argv] : ['node', 'index.js'];
  const prismaBundle = createVirtualPrismaModule();
  let createdServer = null;
  let latestExpressApp = null;
  let latestPrisma = new prismaBundle.PrismaClient();
  const moduleCache = new Map();
  const vitestSuites = [];
  let vitestRan = false;

  function normVfs(p) {
    const str = String(p ?? '').replace(/\\/g, '/');
    const cleaned = pathMod.posix.normalize(str).replace(/^\/+/, '').replace(/^\.\//, '');
    return cleaned === '.' ? '' : cleaned;
  }

  function ensureParentDirs(normPath) {
    const parts = normPath.split('/');
    for (let i = 1; i < parts.length; i++) {
      dirs.add(parts.slice(0, i).join('/'));
    }
  }

  if (options.files && typeof options.files === 'object') {
    for (const [k, v] of Object.entries(options.files)) {
      const nk = normVfs(k);
      if (v instanceof Uint8Array) {
        binaryFiles.set(nk, new Uint8Array(v));
        let s = '';
        for (let i = 0; i < v.length; i++) s += String.fromCharCode(v[i]);
        files[nk] = s;
      } else {
        files[nk] = String(v ?? '');
      }
      ensureParentDirs(nk);
    }
  }

  function makeFSError(code, pathArg, op) {
    const err = new Error(`${code}: no such file or directory, ${op} '${pathArg}'`);
    err.code = code;
    err.path = pathArg;
    return err;
  }

  function formatLogArg(v) {
    if (typeof v === 'string') return v;
    if (v instanceof Error) return v.message;
    try { return JSON.stringify(v); } catch { return String(v); }
  }

  const virtualConsole = {
    log(...args) { logs.push(args.map(formatLogArg).join(' ')); },
    info(...args) { logs.push(args.map(formatLogArg).join(' ')); },
    warn(...args) { logs.push(args.map(formatLogArg).join(' ')); },
    error(...args) { logs.push(args.map(formatLogArg).join(' ')); }
  };

  const scheduleMicrotask = typeof queueMicrotask === 'function' ? queueMicrotask : fn => Promise.resolve().then(fn);

  const virtualProcess = {
    version: 'v22.12.0',
    platform: pathMode === 'win32' ? 'win32' : 'linux',
    env,
    argv,
    exitCode: 0,
    cwd() { return '/'; },
    exit(code = 0) { virtualProcess.exitCode = code; },
    nextTick(fn, ...args) { scheduleMicrotask(() => fn(...args)); },
    hrtime: { bigint: () => BigInt(Date.now()) * 1000000n }
  };

  function readFileSync(p, opts) {
    const np = normVfs(p);
    if (!Object.hasOwn(files, np) && !binaryFiles.has(np)) throw makeFSError('ENOENT', p, 'open');
    const enc = typeof opts === 'string' ? opts : opts?.encoding;
    if (enc) {
      if (binaryFiles.has(np)) return NODE_CRYPTO_TOOLS.fromUtf8Bytes(binaryFiles.get(np));
      return files[np];
    }
    return binaryFiles.has(np) ? BufferPoly.from(binaryFiles.get(np)) : BufferPoly.from(files[np], 'utf8');
  }

  function writeFileSync(p, data) {
    const np = normVfs(p);
    ensureParentDirs(np);
    if (data instanceof Uint8Array) {
      binaryFiles.set(np, new Uint8Array(data));
      let s = '';
      for (let i = 0; i < data.length; i++) s += String.fromCharCode(data[i]);
      files[np] = s;
    } else {
      binaryFiles.delete(np);
      files[np] = String(data ?? '');
    }
  }

  function existsSync(p) {
    const np = normVfs(p);
    return Object.hasOwn(files, np) || binaryFiles.has(np) || dirs.has(np);
  }

  function mkdirSync(p, opts) {
    const np = normVfs(p);
    if (!np) return;
    if (opts?.recursive) {
      const parts = np.split('/');
      for (let i = 1; i <= parts.length; i++) dirs.add(parts.slice(0, i).join('/'));
    } else {
      const parent = np.includes('/') ? np.slice(0, np.lastIndexOf('/')) : '';
      if (parent && !dirs.has(parent)) throw makeFSError('ENOENT', p, 'mkdir');
      dirs.add(np);
    }
  }

  function readdirSync(p) {
    const np = normVfs(p);
    if (!dirs.has(np)) throw makeFSError('ENOENT', p, 'scandir');
    const prefix = np ? np + '/' : '';
    const children = new Set();
    for (const f of Object.keys(files)) {
      if (f.startsWith(prefix)) {
        const rest = f.slice(prefix.length);
        if (rest) children.add(rest.split('/')[0]);
      }
    }
    for (const d of dirs) {
      if (d && d.startsWith(prefix) && d !== np) {
        const rest = d.slice(prefix.length);
        if (rest) children.add(rest.split('/')[0]);
      }
    }
    return [...children].sort();
  }

  function createReadStream(p, opts = {}) {
    const np = normVfs(p);
    const emitter = new EventEmitter();
    const chunkSize = Math.max(1, Number(opts?.highWaterMark) || 64);
    emitter._isReadable = true;
    emitter[Symbol.asyncIterator] = async function* () {
      await Promise.resolve();
      if (!Object.hasOwn(files, np) && !binaryFiles.has(np)) {
        throw makeFSError('ENOENT', p, 'open');
      }
      if (binaryFiles.has(np)) {
        const bytes = binaryFiles.get(np);
        for (let i = 0; i < bytes.length; i += chunkSize) {
          yield bytes.subarray(i, i + chunkSize);
        }
        return;
      }
      const text = files[np];
      if (!text.length) return;
      for (let i = 0; i < text.length; i += chunkSize) {
        yield text.slice(i, i + chunkSize);
      }
    };
    return emitter;
  }

  function createWriteStream(p, opts = {}) {
    const np = normVfs(p);
    const emitter = new EventEmitter();
    const highWaterMark = Math.max(1, Number(opts?.highWaterMark) || 65536);
    const chunks = [];
    let isBinary = false;
    let bufferedBytes = 0;
    let ended = false;
    let drainScheduled = false;

    emitter._isWritable = true;
    emitter.write = function (chunk) {
      if (ended) return false;
      if (chunk instanceof Uint8Array) {
        isBinary = true;
        chunks.push(new Uint8Array(chunk));
        bufferedBytes += chunk.length;
      } else {
        const str = String(chunk ?? '');
        chunks.push(str);
        bufferedBytes += str.length;
      }
      if (bufferedBytes >= highWaterMark) {
        if (!drainScheduled) {
          drainScheduled = true;
          scheduleMicrotask(() => {
            bufferedBytes = 0;
            drainScheduled = false;
            if (!ended) emitter.emit('drain');
          });
        }
        return false;
      }
      return true;
    };
    emitter.end = function (chunk) {
      if (ended) return emitter;
      if (chunk !== undefined) emitter.write(chunk);
      ended = true;
      if (isBinary) {
        const combined = BufferPoly.concat(chunks);
        writeFileSync(p, combined);
      } else {
        writeFileSync(p, chunks.join(''));
      }
      scheduleMicrotask(() => {
        emitter.emit('finish');
        emitter.emit('close');
      });
      return emitter;
    };
    return emitter;
  }

  const fsPromisesMod = attachNonEnumerableDefault({
    async readFile(p, opts) { await Promise.resolve(); return readFileSync(p, opts); },
    async writeFile(p, data) { await Promise.resolve(); writeFileSync(p, data); },
    async mkdir(p, opts) { await Promise.resolve(); mkdirSync(p, opts); },
    async readdir(p) { await Promise.resolve(); return readdirSync(p); }
  });

  const fsMod = attachNonEnumerableDefault({
    readFileSync,
    writeFileSync,
    existsSync,
    mkdirSync,
    readdirSync,
    createReadStream,
    createWriteStream,
    promises: fsPromisesMod
  });

  const readlineMod = attachNonEnumerableDefault({
    createInterface({ input } = {}) {
      return {
        async *[Symbol.asyncIterator]() {
          if (typeof input === 'string') {
            const parts = input.split(/\r?\n/);
            if (parts.length && parts[parts.length - 1] === '') parts.pop();
            for (const line of parts) yield line;
            return;
          }
          if (!input || typeof input[Symbol.asyncIterator] !== 'function') {
            throw new TypeError('readline.createInterface requires an async iterable input stream');
          }
          let buffer = '';
          for await (const chunk of input) {
            buffer += chunk instanceof Uint8Array ? NODE_CRYPTO_TOOLS.fromUtf8Bytes(chunk) : String(chunk ?? '');
            const lines = buffer.split(/\r?\n/);
            buffer = lines.pop() ?? '';
            for (const line of lines) yield line;
          }
          if (buffer.length > 0) yield buffer;
        }
      };
    }
  });

  const zlibMod = attachNonEnumerableDefault({
    createGzip() {
      const chunks = [];
      return {
        _isTransform: true,
        transform(chunk) {
          chunks.push(chunk instanceof Uint8Array ? chunk : NODE_CRYPTO_TOOLS.toUtf8Bytes(String(chunk ?? '')));
          return null;
        },
        flush() {
          const all = BufferPoly.concat(chunks);
          return BufferPoly.from(NODE_CRYPTO_TOOLS.gzipBytes(all));
        }
      };
    }
  });

  const streamPromisesMod = attachNonEnumerableDefault({
    async pipeline(...args) {
      const streams = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
      if (streams.length < 2) throw new TypeError('pipeline requires at least source and destination');
      const source = streams[0];
      const dest = streams[streams.length - 1];
      const transforms = streams.slice(1, -1);

      async function writeToDest(data) {
        if (data === null || data === undefined) return;
        let current = [data];
        for (const t of transforms) {
          const next = [];
          for (const item of current) {
            if (typeof t.transform === 'function') {
              const res = await t.transform(item);
              if (res !== null && res !== undefined) next.push(res);
            } else {
              next.push(item);
            }
          }
          current = next;
        }
        for (const item of current) {
          if (!dest.write(item)) await once(dest, 'drain');
        }
      }

      if (typeof source[Symbol.asyncIterator] === 'function') {
        for await (const chunk of source) {
          await writeToDest(chunk);
        }
      } else if (Array.isArray(source)) {
        for (const chunk of source) await writeToDest(chunk);
      }

      // Flush transforms in order
      let tail = [];
      for (let i = 0; i < transforms.length; i++) {
        const nextTail = [];
        for (const item of tail) {
          const res = typeof transforms[i].transform === 'function' ? await transforms[i].transform(item) : item;
          if (res !== null && res !== undefined) nextTail.push(res);
        }
        if (typeof transforms[i].flush === 'function') {
          const flushed = await transforms[i].flush();
          if (flushed !== null && flushed !== undefined) nextTail.push(flushed);
        }
        tail = nextTail;
      }
      for (const item of tail) {
        if (!dest.write(item)) await once(dest, 'drain');
      }

      dest.end();
      await once(dest, 'finish');
    }
  });

  function compilePathMatcher(pattern) {
    if (pattern === '*' || pattern === '(.*)') return { keys: [], regex: /^.*$/ };
    const clean = String(pattern || '/');
    const keys = [];
    const escaped = clean.split('/').map(seg => {
      if (seg.startsWith(':')) {
        const key = seg.slice(1).replace(/\?$/, '');
        keys.push(key);
        return '([^/]+)';
      }
      return seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('/');
    return { keys, regex: new RegExp(`^${escaped}/?$`) };
  }

  function createMockReqRes(method, url, opts = {}) {
    const parsedUrl = new URL(url || '/', 'http://localhost');
    const headers = {};
    for (const [k, v] of Object.entries(opts.headers || {})) {
      if (v !== undefined) headers[String(k).toLowerCase()] = String(v);
    }
    let rawBody = '';
    if (opts.body !== undefined && opts.body !== null) {
      if (typeof opts.body === 'string') {
        rawBody = opts.body;
      } else {
        rawBody = JSON.stringify(opts.body);
        if (!headers['content-type']) headers['content-type'] = 'application/json';
      }
    }

    const query = {};
    for (const [k, v] of parsedUrl.searchParams.entries()) {
      if (Object.hasOwn(query, k)) {
        query[k] = Array.isArray(query[k]) ? [...query[k], v] : [query[k], v];
      } else {
        query[k] = v;
      }
    }

    const req = new EventEmitter();
    req.method = String(method || 'GET').toUpperCase();
    req.url = parsedUrl.pathname + parsedUrl.search;
    req.originalUrl = req.url;
    req.path = parsedUrl.pathname;
    req.baseUrl = '';
    req.headers = headers;
    req.query = query;
    req.params = {};
    req.ip = headers['x-forwarded-for'] || '127.0.0.1';
    req.body = undefined;
    req._rawBody = rawBody;
    req.get = req.header = name => headers[String(name).toLowerCase()];
    req[Symbol.asyncIterator] = async function* () {
      if (rawBody) yield rawBody;
    };

    const resHeaders = Object.create(null);
    const bodyChunks = [];
    let settled = false;
    let resolveDone;
    const donePromise = new Promise(resolve => { resolveDone = resolve; });

    const res = new EventEmitter();
    res.statusCode = 200;
    res.headersSent = false;
    res.writableEnded = false;

    res.setHeader = (name, value) => {
      resHeaders[String(name).toLowerCase()] = Array.isArray(value) ? value.join(', ') : String(value);
      return res;
    };
    res.getHeader = name => resHeaders[String(name).toLowerCase()];
    res.removeHeader = name => { delete resHeaders[String(name).toLowerCase()]; };
    res.set = res.header = (name, value) => {
      if (name && typeof name === 'object') {
        for (const [k, v] of Object.entries(name)) res.setHeader(k, v);
      } else {
        res.setHeader(name, value);
      }
      return res;
    };
    res.type = t => {
      const mime = String(t).includes('/') ? t : ({ json: 'application/json', html: 'text/html', text: 'text/plain', csv: 'text/csv' }[t] || t);
      return res.setHeader('content-type', mime);
    };
    res.status = code => {
      res.statusCode = Number(code) || 200;
      return res;
    };
    res.writeHead = (code, reasonOrHeaders, maybeHeaders) => {
      res.statusCode = Number(code) || 200;
      const hdrs = (typeof reasonOrHeaders === 'object' && reasonOrHeaders) ? reasonOrHeaders : maybeHeaders;
      if (hdrs && typeof hdrs === 'object') {
        for (const [k, v] of Object.entries(hdrs)) res.setHeader(k, v);
      }
      res.headersSent = true;
      return res;
    };
    res.write = chunk => {
      if (res.writableEnded) return false;
      res.headersSent = true;
      bodyChunks.push(chunk instanceof Uint8Array ? NODE_CRYPTO_TOOLS.fromUtf8Bytes(chunk) : String(chunk ?? ''));
      return true;
    };
    res.end = chunk => {
      if (res.writableEnded) return res;
      if (chunk !== undefined) res.write(chunk);
      res.headersSent = true;
      res.writableEnded = true;
      const body = bodyChunks.join('');
      let json = undefined;
      try { if (body) json = JSON.parse(body); } catch {}
      res.emit('finish');
      res.emit('close');
      if (!settled) {
        settled = true;
        resolveDone({ status: res.statusCode, headers: { ...resHeaders }, body, json });
      }
      return res;
    };
    res.json = val => {
      if (!res.getHeader('content-type')) res.setHeader('content-type', 'application/json');
      return res.end(JSON.stringify(val));
    };
    res.send = val => {
      if (val === undefined || val === null) return res.end('');
      if (typeof val === 'object' && !(val instanceof Uint8Array)) return res.json(val);
      if (!res.getHeader('content-type')) res.setHeader('content-type', typeof val === 'string' ? 'text/html' : 'text/plain');
      return res.end(val);
    };
    res.sendStatus = code => {
      res.status(code);
      return res.send(String(code));
    };

    return { req, res, donePromise };
  }

  async function dispatchHandlerWithTimeout(invokeFn, req, res, donePromise, timeoutMs = 400) {
    let timer = null;
    const limit = Math.max(10, Number(timeoutMs) || 400);
    const timeoutPromise = new Promise(resolve => {
      timer = setTimeout(() => {
        if (!res.writableEnded) {
          const msg = 'Middleware timed out: missing next() or response.';
          resolve({
            status: 504,
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ error: msg }),
            json: { error: msg },
            error: msg
          });
        }
      }, limit);
    });

    try {
      Promise.resolve().then(() => invokeFn(req, res)).catch(err => {
        if (!res.writableEnded) {
          res.status(err?.status || err?.statusCode || 500).json({ message: err?.message || 'Internal Server Error' });
        }
      });
      return await Promise.race([donePromise, timeoutPromise]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function createVirtualServer(handler) {
    const server = new EventEmitter();
    server._handler = handler;
    server.listening = false;
    server.listen = (...args) => {
      server.listening = true;
      const cb = args.find(a => typeof a === 'function');
      if (cb) cb();
      return server;
    };
    server.close = cb => {
      server.listening = false;
      if (typeof cb === 'function') cb();
      return server;
    };
    server.address = () => ({ address: '127.0.0.1', port: 3000 });
    createdServer = server;
    return server;
  }

  const httpMod = attachNonEnumerableDefault({
    createServer(handler) {
      return createVirtualServer(handler);
    }
  });

  function createRouterOrApp(isApp) {
    const stack = [];

    function appOrRouter(req, res, outNext) {
      let idx = 0;

      function next(err) {
        if (res.writableEnded) return;
        while (idx < stack.length) {
          const layer = stack[idx++];
          const isErrorLayer = !layer.isRouter && layer.fn.length === 4;
          if (err && !isErrorLayer && !layer.isRouter) continue;
          if (!err && isErrorLayer) continue;

          if (layer.kind === 'use') {
            const mount = layer.mount;
            const pathMatches = mount === '/' ||
              req.path === mount ||
              req.path.startsWith(mount + '/');
            if (!pathMatches) continue;

            if (layer.isRouter) {
              const prevPath = req.path;
              const prevUrl = req.url;
              const prevBase = req.baseUrl;
              const suffix = mount === '/' ? prevPath : (prevPath.slice(mount.length) || '/');
              req.baseUrl = (prevBase || '') + (mount === '/' ? '' : mount);
              req.path = suffix;
              req.url = suffix + (prevUrl.includes('?') ? prevUrl.slice(prevUrl.indexOf('?')) : '');
              let called = false;
              const subNext = subErr => {
                if (called) return;
                called = true;
                req.baseUrl = prevBase;
                req.path = prevPath;
                req.url = prevUrl;
                next(subErr);
              };
              try {
                const resPromise = layer.fn(req, res, subNext);
                if (resPromise && typeof resPromise.catch === 'function') resPromise.catch(subNext);
              } catch (e) {
                subNext(e);
              }
              return;
            }

            let called = false;
            const layerNext = e => {
              if (called) return;
              called = true;
              next(e);
            };
            try {
              const p = err ? layer.fn(err, req, res, layerNext) : layer.fn(req, res, layerNext);
              if (p && typeof p.catch === 'function') p.catch(layerNext);
            } catch (e) {
              layerNext(e);
            }
            return;
          }

          if (layer.kind === 'route') {
            if (layer.method !== 'ALL' && layer.method !== req.method) continue;
            const match = layer.matcher.regex.exec(req.path);
            if (!match) continue;
            const params = {};
            layer.matcher.keys.forEach((k, i) => {
              params[k] = decodeURIComponent(match[i + 1] || '');
            });
            req.params = { ...req.params, ...params };
            let called = false;
            const layerNext = e => {
              if (called) return;
              called = true;
              next(e);
            };
            try {
              const p = layer.fn(req, res, layerNext);
              if (p && typeof p.catch === 'function') p.catch(layerNext);
            } catch (e) {
              layerNext(e);
            }
            return;
          }
        }

        if (typeof outNext === 'function') {
          outNext(err);
          return;
        }
        if (err) {
          const status = Number(err.status || err.statusCode) || 500;
          res.status(status).json({ message: err.message || 'Internal Server Error' });
        } else {
          res.status(404).json({ error: 'Not found' });
        }
      }

      next();
    }

    function flattenHandlers(args) {
      const out = [];
      for (const item of args) {
        if (Array.isArray(item)) out.push(...flattenHandlers(item));
        else if (typeof item === 'function') out.push(item);
      }
      return out;
    }

    appOrRouter.use = (...args) => {
      let mount = '/';
      let fns = args;
      if (typeof args[0] === 'string') {
        mount = args[0] === '/' ? '/' : args[0].replace(/\/+$/, '');
        fns = args.slice(1);
      }
      for (const fn of flattenHandlers(fns)) {
        stack.push({ kind: 'use', mount, fn, isRouter: Boolean(fn._isExpressRouter) });
      }
      return appOrRouter;
    };

    for (const method of ['get', 'post', 'put', 'patch', 'delete', 'all']) {
      appOrRouter[method] = (path, ...handlers) => {
        const matcher = compilePathMatcher(path);
        for (const fn of flattenHandlers(handlers)) {
          stack.push({ kind: 'route', method: method.toUpperCase(), matcher, fn });
        }
        return appOrRouter;
      };
    }

    appOrRouter._isExpressRouter = true;
    if (isApp) {
      appOrRouter.listen = (...args) => {
        const srv = createVirtualServer(appOrRouter);
        return srv.listen(...args);
      };
      latestExpressApp = appOrRouter;
    }
    return appOrRouter;
  }

  function parseByteLimit(limit) {
    if (typeof limit === 'number') return limit;
    const m = /^(\d+(?:\.\d+)?)\s*(b|kb|mb)?$/i.exec(String(limit || '100kb'));
    if (!m) return 1024 * 1024;
    const mult = { b: 1, kb: 1024, mb: 1024 * 1024 }[(m[2] || 'b').toLowerCase()];
    return Number(m[1]) * mult;
  }

  function expressFactory() {
    return createRouterOrApp(true);
  }
  expressFactory.Router = () => createRouterOrApp(false);
  expressFactory.json = (opts = {}) => {
    const maxBytes = parseByteLimit(opts.limit || '1mb');
    return (req, res, next) => {
      if (req.body !== undefined) return next();
      const raw = String(req._rawBody || '');
      if (raw.length > maxBytes) {
        const err = new Error('Payload Too Large');
        err.status = 413;
        return next(err);
      }
      if (!raw.trim()) {
        req.body = {};
        return next();
      }
      try {
        req.body = JSON.parse(raw);
        next();
      } catch {
        const err = new SyntaxError('Invalid JSON body');
        err.status = 400;
        next(err);
      }
    };
  };
  expressFactory.urlencoded = () => (req, res, next) => {
    if (req.body === undefined) req.body = {};
    next();
  };
  attachNonEnumerableDefault(expressFactory);

  function rateLimitFactory(opts = {}) {
    const windowMs = Math.max(10, Number(opts.windowMs) || 60000);
    const maxHits = Number(opts.limit ?? opts.max ?? 5);
    const statusCode = Number(opts.statusCode) || 429;
    const hits = new Map();
    return (req, res, next) => {
      const key = (typeof opts.keyGenerator === 'function' ? opts.keyGenerator(req) : null) || req.ip || '127.0.0.1';
      const now = Date.now();
      let entry = hits.get(key);
      if (!entry || now >= entry.resetAt) {
        entry = { count: 0, resetAt: now + windowMs };
        hits.set(key, entry);
      }
      entry.count++;
      res.setHeader('X-RateLimit-Limit', String(maxHits));
      res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxHits - entry.count)));
      if (entry.count > maxHits) {
        const body = opts.message !== undefined
          ? (typeof opts.message === 'object' ? opts.message : { error: String(opts.message) })
          : { error: 'Too many requests, please try again later.' };
        return res.status(statusCode).json(body);
      }
      next();
    };
  }
  rateLimitFactory.rateLimit = rateLimitFactory;
  attachNonEnumerableDefault(rateLimitFactory);

  function helmetFactory() {
    return (req, res, next) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'SAMEORIGIN');
      res.setHeader('X-DNS-Prefetch-Control', 'off');
      res.setHeader('Referrer-Policy', 'no-referrer');
      res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
      res.setHeader('Content-Security-Policy', "default-src 'self'");
      res.removeHeader('X-Powered-By');
      next();
    };
  }
  attachNonEnumerableDefault(helmetFactory);

  function corsFactory(opts = {}) {
    return (req, res, next) => {
      const reqOrigin = req.headers?.origin;
      const rule = opts.origin;
      let allowOrigin = null;
      if (rule === undefined || rule === '*' || rule === true) {
        allowOrigin = '*';
      } else if (typeof rule === 'string') {
        if (!reqOrigin || reqOrigin === rule) allowOrigin = rule;
      } else if (Array.isArray(rule)) {
        if (reqOrigin && rule.includes(reqOrigin)) allowOrigin = reqOrigin;
      } else if (rule instanceof RegExp) {
        if (reqOrigin && rule.test(reqOrigin)) allowOrigin = reqOrigin;
      } else if (typeof rule === 'function') {
        if (reqOrigin && rule(reqOrigin)) allowOrigin = reqOrigin;
      }
      if (allowOrigin) {
        res.setHeader('Access-Control-Allow-Origin', allowOrigin);
        if (allowOrigin !== '*') res.setHeader('Vary', 'Origin');
        if (opts.credentials) res.setHeader('Access-Control-Allow-Credentials', 'true');
      }
      if (req.method === 'OPTIONS') return res.status(204).end();
      next();
    };
  }
  attachNonEnumerableDefault(corsFactory);

  function loadDotenv(opts = {}) {
    const file = normVfs(opts.path || '.env');
    if (!Object.hasOwn(files, file)) return { parsed: {} };
    const parsed = {};
    for (const rawLine of files[file].split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq <= 0) continue;
      const key = line.slice(0, eq).trim();
      let val = line.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      parsed[key] = val;
      if (env[key] === undefined) env[key] = val;
    }
    return { parsed };
  }

  async function invokeTarget(target, method, url, opts = {}) {
    const handler = typeof target === 'function' ? target : target?._handler;
    if (typeof handler !== 'function') {
      return {
        status: 500,
        headers: {},
        body: '',
        json: undefined,
        error: 'No HTTP server or Express app handler registered.'
      };
    }
    const { req, res, donePromise } = createMockReqRes(method, url, opts);
    return dispatchHandlerWithTimeout(handler, req, res, donePromise, opts.timeoutMs ?? 400);
  }

  async function invokeRequest(method, url, opts = {}) {
    const target = latestExpressApp || createdServer;
    return invokeTarget(target, method, url, opts);
  }

  function createSupertestModule() {
    function request(target) {
      function makeChain(method, url) {
        const hdrs = {};
        let bodyVal;
        const expectations = [];
        const chain = {
          set(k, v) {
            if (k && typeof k === 'object') Object.assign(hdrs, k);
            else hdrs[k] = v;
            return chain;
          },
          send(b) {
            bodyVal = b;
            return chain;
          },
          query(q) {
            const sep = url.includes('?') ? '&' : '?';
            const qs = new URLSearchParams(q).toString();
            if (qs) url += sep + qs;
            return chain;
          },
          expect(arg1) {
            expectations.push(arg1);
            return chain;
          },
          then(resolve, reject) {
            return invokeTarget(target, method, url, { headers: hdrs, body: bodyVal }).then(res => {
              for (const exp of expectations) {
                if (typeof exp === 'number' && res.status !== exp) {
                  throw new Error(`Expected status ${exp}, got ${res.status}`);
                }
              }
              return {
                status: res.status,
                statusCode: res.status,
                headers: res.headers,
                text: res.body,
                body: res.json !== undefined ? res.json : res.body
              };
            }).then(resolve, reject);
          }
        };
        return chain;
      }
      return {
        get: u => makeChain('GET', u),
        post: u => makeChain('POST', u),
        put: u => makeChain('PUT', u),
        patch: u => makeChain('PATCH', u),
        delete: u => makeChain('DELETE', u)
      };
    }
    return attachNonEnumerableDefault(request);
  }

  function createVitestModule() {
    function deepMatches(actual, expected) {
      if (expected === actual) return true;
      if (!expected || typeof expected !== 'object') return false;
      if (!actual || typeof actual !== 'object') return false;
      for (const k of Object.keys(expected)) {
        if (!deepMatches(actual[k], expected[k])) return false;
      }
      return true;
    }

    function describe(name, fn) {
      const suite = { name, tests: [] };
      vitestSuites.push(suite);
      const prev = currentSuite;
      currentSuite = suite;
      try { fn(); } finally { currentSuite = prev; }
    }
    let currentSuite = null;
    function it(name, fn) {
      const target = currentSuite || { name: 'default', tests: [] };
      if (!currentSuite) vitestSuites.push(target);
      target.tests.push({ name, fn });
    }
    function expect(actual) {
      return {
        toBe(exp) {
          if (!Object.is(actual, exp)) {
            throw new Error(`Expected ${JSON.stringify(exp)}, got ${JSON.stringify(actual)}`);
          }
        },
        toEqual(exp) {
          if (JSON.stringify(actual) !== JSON.stringify(exp)) {
            throw new Error(`Expected ${JSON.stringify(exp)}, got ${JSON.stringify(actual)}`);
          }
        },
        toMatchObject(exp) {
          if (!deepMatches(actual, exp)) {
            throw new Error(`Expected object matching ${JSON.stringify(exp)}, got ${JSON.stringify(actual)}`);
          }
        },
        toContain(item) {
          const ok = typeof actual === 'string' || Array.isArray(actual) ? actual.includes(item) : false;
          if (!ok) throw new Error(`Expected ${JSON.stringify(actual)} to contain ${JSON.stringify(item)}`);
        },
        toBeTruthy() {
          if (!actual) throw new Error(`Expected truthy value, got ${JSON.stringify(actual)}`);
        },
        toHaveLength(n) {
          if (actual?.length !== n) throw new Error(`Expected length ${n}, got ${actual?.length}`);
        },
        toThrow() {
          if (typeof actual !== 'function') throw new Error('Expected function for toThrow');
          let threw = false;
          try { actual(); } catch { threw = true; }
          if (!threw) throw new Error('Expected function to throw');
        }
      };
    }
    return { describe, it, test: it, expect };
  }

  const zodMod = attachNonEnumerableDefault({ z: createVirtualZodModule() }, createVirtualZodModule());
  zodMod.z = zodMod.default;
  const bcryptMod = attachNonEnumerableDefault(createVirtualBcryptModule());
  const jwtMod = attachNonEnumerableDefault(createVirtualJwtModule());
  const supertestMod = createSupertestModule();
  const vitestMod = createVitestModule();
  const dotenvMod = attachNonEnumerableDefault({ config: loadDotenv });

  const prismaExports = attachNonEnumerableDefault({
    PrismaClient: class RuntimePrismaClient extends prismaBundle.PrismaClient {
      constructor() {
        super();
        latestPrisma = this;
      }
    }
  });

  const BUILTIN_MODULES = {
    'node:fs': fsMod,
    fs: fsMod,
    'node:fs/promises': fsPromisesMod,
    'fs/promises': fsPromisesMod,
    'node:readline': readlineMod,
    readline: readlineMod,
    'node:path': pathMod,
    path: pathMod,
    'node:http': httpMod,
    http: httpMod,
    'node:events': eventsMod,
    events: eventsMod,
    'node:stream/promises': streamPromisesMod,
    'stream/promises': streamPromisesMod,
    'node:zlib': zlibMod,
    zlib: zlibMod,
    express: expressFactory,
    '@prisma/client': prismaExports,
    zod: zodMod,
    bcrypt: bcryptMod,
    jsonwebtoken: jwtMod,
    'express-rate-limit': rateLimitFactory,
    helmet: helmetFactory,
    cors: corsFactory,
    dotenv: dotenvMod,
    supertest: supertestMod,
    vitest: vitestMod
  };

  let activeModuleEval = null;

  function resolveVirtualFile(specifier, fromFile = '') {
    const baseDir = fromFile && fromFile.includes('/') ? fromFile.slice(0, fromFile.lastIndexOf('/')) : '';
    const joined = pathMod.posix.resolve('/', baseDir, specifier);
    const clean = joined.replace(/^\/+/, '').replace(/^\.\//, '');
    const candidates = [clean, `${clean}.js`, `${clean}.mjs`, `${clean}.cjs`, `${clean}.json`, `${clean}/index.js`];
    for (const c of candidates) {
      if (Object.hasOwn(files, c)) return c;
    }
    return null;
  }

  function requireModule(specifier, fromFile = '') {
    const spec = String(specifier || '');
    if (spec === 'dotenv/config') {
      loadDotenv();
      return {};
    }
    if (Object.hasOwn(BUILTIN_MODULES, spec)) {
      return BUILTIN_MODULES[spec];
    }
    if (spec.startsWith('./') || spec.startsWith('../')) {
      const target = resolveVirtualFile(spec, fromFile);
      if (!target) {
        const err = new Error(`Cannot find module '${spec}'`);
        err.code = 'MODULE_NOT_FOUND';
        throw err;
      }
      if (moduleCache.has(target)) return moduleCache.get(target);
      if (target.endsWith('.json')) {
        const parsed = JSON.parse(files[target]);
        moduleCache.set(target, parsed);
        return parsed;
      }
      if (typeof activeModuleEval !== 'function') {
        throw new Error(`No evaluator available for virtual module '${target}'`);
      }
      const mod = { exports: {} };
      moduleCache.set(target, mod.exports);
      const childReq = childSpec => requireModule(childSpec, target);
      activeModuleEval(files[target], mod, childReq);
      moduleCache.set(target, mod.exports);
      return mod.exports;
    }
    const err = new Error(`Cannot find module '${spec}'`);
    err.code = 'MODULE_NOT_FOUND';
    throw err;
  }

  async function runVitestIfAny() {
    if (vitestRan || !vitestSuites.length) return null;
    vitestRan = true;
    const results = [];
    let passed = 0;
    let failed = 0;
    let firstError;
    for (const suite of vitestSuites) {
      for (const tc of suite.tests) {
        try {
          await tc.fn();
          passed++;
          results.push({ suite: suite.name, name: tc.name, passed: true });
        } catch (err) {
          failed++;
          const msg = err?.message || String(err);
          if (!firstError) firstError = msg;
          results.push({ suite: suite.name, name: tc.name, passed: false, error: msg });
        }
      }
    }
    return { passed, failed, total: passed + failed, results, firstError };
  }

  function snapshotPrisma() {
    return {
      lead: nodeClone(prismaBundle._state.lead),
      call: nodeClone(prismaBundle._state.call),
      user: nodeClone(prismaBundle._state.user)
    };
  }

  async function seedPrisma(seed) {
    if (!seed || typeof seed !== 'object') return;
    for (const model of ['lead', 'call', 'user']) {
      if (Array.isArray(seed[model])) {
        for (const row of seed[model]) await latestPrisma[model].create({ data: row });
      }
    }
  }

  return {
    files,
    process: virtualProcess,
    requireModule,
    invokeRequest,
    getCreatedServer: () => createdServer,
    getExpressApp: () => latestExpressApp,
    getPrisma: () => latestPrisma,
    logs,
    _setModuleEvaluator(fn) { activeModuleEval = fn; },
    _runVitestIfAny: runVitestIfAny,
    _hasVitestSuites: () => vitestSuites.length > 0,
    _snapshotPrisma: snapshotPrisma,
    _seedPrisma: seedPrisma,
    _buffer: BufferPoly,
    _console: virtualConsole
  };
}

function extractNodeErrorLine(err, recorder, lineOffset = 0) {
  if (recorder && typeof recorder.line === 'number' && recorder.line > 0) return recorder.line;
  if (err?.loc?.line) return Math.max(1, Number(err.loc.line));
  const stack = String(err?.stack || '');
  const m = /(?:node-lab\.js|<anonymous>|evalmachine\.<anonymous>):(\d+):(\d+)/.exec(stack);
  if (m) return Math.max(1, Number(m[1]) - lineOffset);
  return 1;
}

function createBlockedNetworkApis() {
  const err = () => new Error('Network access is disabled inside the simulated Node.js sandbox.');
  const blockedFetch = async () => { throw err(); };
  function BlockedCtor() { throw err(); }
  return {
    fetch: blockedFetch,
    XMLHttpRequest: BlockedCtor,
    WebSocket: BlockedCtor,
    EventSource: BlockedCtor
  };
}

function __nodeInteropDefault(mod) {
  if (mod && (typeof mod === 'object' || typeof mod === 'function') && 'default' in mod) {
    return mod.default;
  }
  return mod;
}

async function bootNodeRuntimeSession(source, options = {}) {
  const mergedFiles = options.files ?? {};
  const mergedEnv = { ...(options.env || {}) };
  const mergedArgv = options.argv;
  const mergedPathMode = options.pathMode ?? 'posix';
  const execTimeoutMs = options.execTimeoutMs ?? 3000;

  const hasCustomEval = typeof options.evalInContext === 'function';
  const inMainDocument = typeof document !== 'undefined';
  if (inMainDocument && !hasCustomEval) {
    return {
      runtime: null,
      exports: {},
      error: 'Execution blocked: learner Node.js code must run inside node-worker.js, never on the browser main thread.',
      line: 1
    };
  }

  const runtime = createVirtualNodeRuntime({
    files: mergedFiles,
    env: mergedEnv,
    argv: mergedArgv,
    pathMode: mergedPathMode
  });
  await runtime._seedPrisma(options.seedPrisma);

  const rawSource = String(source ?? '');
  let recorder = null;
  let hookName = '__nodePlayback';
  let preparedSource = rawSource;

  if (options.trace && typeof instrumentJavaScript === 'function' && typeof createCodeRecorder === 'function') {
    hookName = typeof recorderName === 'function' ? recorderName(rawSource) : '__nodePlayback';
    recorder = createCodeRecorder(batch => options.onTrace?.(batch), 'index.js');
    try {
      preparedSource = instrumentJavaScript(rawSource, hookName, { module: true });
    } catch (syntaxErr) {
      const errLine = syntaxErr?.loc?.line || 1;
      options.onTrace?.({
        frames: [{ file: 'index.js', line: errLine, event: 'syntax', detail: syntaxErr.message, scope: '', values: {}, before: {}, added: [] }]
      });
      return { runtime, exports: {}, error: syntaxErr.message, line: errLine };
    }
  }

  const captureNames = new Set(['solve', 'app', 'server', 'env']);
  if (options.captureFn && /^[A-Za-z_$][\w$]*$/.test(options.captureFn)) captureNames.add(options.captureFn);
  const captureTail = '\n' + [...captureNames].map(
    n => `;if(typeof ${n}!=="undefined"&&__exports.${n}===undefined)__exports.${n}=${n};`
  ).join('');

  const blockedNet = createBlockedNetworkApis();
  const AsyncFunctionCtor = Object.getPrototypeOf(async function () {}).constructor;

  function compileAsyncWrapper(transformedCode) {
    if (hasCustomEval) {
      const wrapped = `(async function(__require,__interopDefault,__exports,__module,require,exports,module,process,console,Buffer,fetch,XMLHttpRequest,WebSocket,EventSource,${hookName}){${transformedCode}${captureTail}\n})`;
      return options.evalInContext(wrapped, { __nodeHook: recorder });
    }
    if (recorder) globalThis[hookName] = recorder;
    return new AsyncFunctionCtor(
      '__require', '__interopDefault', '__exports', '__module',
      'require', 'exports', 'module', 'process', 'console', 'Buffer',
      'fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', hookName,
      `${transformedCode}${captureTail}`
    );
  }

  runtime._setModuleEvaluator((childSource, mod, childRequire) => {
    const childTransformed = transformNodeSource(childSource);
    const fnSrc = `(function(__require,__interopDefault,__exports,__module,require,exports,module,process,console,Buffer,fetch,XMLHttpRequest,WebSocket,EventSource){${childTransformed}\n})`;
    const fn = hasCustomEval
      ? options.evalInContext(fnSrc, {})
      : (new (Function)(
        '__require', '__interopDefault', '__exports', '__module',
        'require', 'exports', 'module', 'process', 'console', 'Buffer',
        'fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource',
        childTransformed
      ));
    fn(
      childRequire, __nodeInteropDefault, mod.exports, mod,
      childRequire, mod.exports, mod, runtime.process, runtime._console, runtime._buffer,
      blockedNet.fetch, blockedNet.XMLHttpRequest, blockedNet.WebSocket, blockedNet.EventSource
    );
  });

  const moduleObj = { exports: {} };
  const rootRequire = spec => runtime.requireModule(spec, 'index.js');
  const lineOffset = hasCustomEval ? 0 : 2;
  let error;
  let line;
  let timer = null;

  const execPromise = (async () => {
    const transformed = transformNodeSource(preparedSource);
    const runnerFn = compileAsyncWrapper(transformed);
    await runnerFn(
      rootRequire, __nodeInteropDefault, moduleObj.exports, moduleObj,
      rootRequire, moduleObj.exports, moduleObj, runtime.process, runtime._console, runtime._buffer,
      blockedNet.fetch, blockedNet.XMLHttpRequest, blockedNet.WebSocket, blockedNet.EventSource,
      recorder
    );
  })().catch(err => {
    error = err?.message || String(err);
    line = extractNodeErrorLine(err, recorder, lineOffset);
    if (recorder) {
      options.onTrace?.({
        frames: [{ file: 'index.js', line, event: 'exception', detail: error, scope: '', values: {}, before: {}, added: [] }]
      });
    }
  });

  const timeoutPromise = new Promise(resolve => {
    timer = setTimeout(() => {
      error = `Execution timed out after ${execTimeoutMs}ms.`;
      line = recorder?.line || 1;
      resolve();
    }, execTimeoutMs);
  });

  try {
    await Promise.race([execPromise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }

  return { runtime, exports: moduleObj.exports, error, line, recorder };
}

async function executeNodeModule(source, testCaseOrRequests = null, options = {}) {
  const tc = (testCaseOrRequests && typeof testCaseOrRequests === 'object' && !Array.isArray(testCaseOrRequests))
    ? testCaseOrRequests
    : null;
  const mergedFiles = tc?.files ?? options.files ?? {};
  const mergedEnv = { ...(options.env || {}), ...(tc?.env || {}) };
  const mergedArgv = tc?.argv ?? options.argv;
  const mergedPathMode = tc?.pathMode ?? options.pathMode ?? 'posix';
  const reqTimeoutMs = tc?.timeoutMs ?? options.timeoutMs ?? 400;
  const execTimeoutMs = options.execTimeoutMs ?? 3000;

  const boot = await bootNodeRuntimeSession(source, {
    ...options,
    files: mergedFiles,
    env: mergedEnv,
    argv: mergedArgv,
    pathMode: mergedPathMode,
    seedPrisma: tc?.seedPrisma || options.seedPrisma,
    captureFn: tc?.call?.fn,
    execTimeoutMs
  });

  if (!boot.runtime) {
    return {
      result: undefined,
      responses: [],
      logs: [],
      files: { ...mergedFiles },
      error: boot.error,
      line: boot.line
    };
  }

  const runtime = boot.runtime;
  const responses = [];
  let result;
  let error = boot.error;
  let line = boot.line;

  if (!error) {
    let harnessTimer = null;
    const runHarness = async () => {
      if (runtime._hasVitestSuites()) {
        const vitestRes = await runtime._runVitestIfAny();
        result = vitestRes;
        if (vitestRes && vitestRes.failed > 0) {
          error = vitestRes.firstError || 'Test suite failed';
          line = 1;
          return;
        }
      }

      if (typeof testCaseOrRequests === 'function') {
        result = await testCaseOrRequests(runtime, { exports: boot.exports });
      } else if (Array.isArray(testCaseOrRequests)) {
        for (const reqSpec of testCaseOrRequests) {
          responses.push(await runtime.invokeRequest(reqSpec.method, reqSpec.url, {
            headers: reqSpec.headers,
            body: reqSpec.body,
            timeoutMs: reqSpec.timeoutMs ?? reqTimeoutMs
          }));
        }
      } else if (tc) {
        if (typeof tc.run === 'function') {
          result = await tc.run(runtime, { exports: boot.exports });
        } else if (tc.call) {
          const fnName = tc.call.fn;
          const targetFn = fnName
            ? (boot.exports[fnName] || (typeof boot.exports.default === 'function' ? boot.exports.default : undefined))
            : (typeof boot.exports.default === 'function' ? boot.exports.default : boot.exports.solve);
          if (typeof targetFn !== 'function') {
            throw new Error(`Function "${fnName || 'default'}" was not defined or exported.`);
          }
          result = await targetFn(...(tc.call.args || []));
        } else if (Array.isArray(tc.requests)) {
          for (const reqSpec of tc.requests) {
            responses.push(await runtime.invokeRequest(reqSpec.method, reqSpec.url, {
              headers: reqSpec.headers,
              body: reqSpec.body,
              timeoutMs: reqSpec.timeoutMs ?? reqTimeoutMs
            }));
          }
        } else if (tc.method && tc.url) {
          responses.push(await runtime.invokeRequest(tc.method, tc.url, {
            headers: tc.headers,
            body: tc.body,
            timeoutMs: tc.timeoutMs ?? reqTimeoutMs
          }));
        } else if (!runtime._hasVitestSuites()) {
          result = boot.exports.default !== undefined
            ? boot.exports.default
            : (Object.keys(boot.exports).length ? { ...boot.exports } : undefined);
        }
      } else if (!runtime._hasVitestSuites()) {
        result = boot.exports.default !== undefined
          ? boot.exports.default
          : (Object.keys(boot.exports).length ? { ...boot.exports } : undefined);
      }
    };

    const timeoutPromise = new Promise(resolve => {
      harnessTimer = setTimeout(() => {
        error = `Execution timed out after ${execTimeoutMs}ms.`;
        line = boot.recorder?.line || 1;
        resolve();
      }, execTimeoutMs);
    });

    try {
      await Promise.race([
        runHarness().catch(err => {
          error = err?.message || String(err);
          line = extractNodeErrorLine(err, boot.recorder, typeof options.evalInContext === 'function' ? 0 : 2);
        }),
        timeoutPromise
      ]);
    } finally {
      if (harnessTimer) clearTimeout(harnessTimer);
    }
  }

  return {
    result,
    responses,
    logs: [...runtime.logs],
    files: { ...runtime.files },
    prisma: runtime._snapshotPrisma(),
    error,
    line
  };
}

function nodeDeepMatches(actual, expected) {
  if (expected === actual) return true;
  if (expected === null || typeof expected !== 'object') return false;
  if (actual === null || typeof actual !== 'object') return false;
  if (Array.isArray(expected)) {
    if (!Array.isArray(actual) || actual.length !== expected.length) return false;
    return expected.every((v, i) => nodeDeepMatches(actual[i], v));
  }
  for (const k of Object.keys(expected)) {
    if (!nodeDeepMatches(actual[k], expected[k])) return false;
  }
  return true;
}

function gradeNodeTestCase(reply, testCase) {
  const exp = testCase?.expect;
  const failures = [];
  if (!exp) {
    if (reply.error) failures.push(reply.error);
    return { passed: failures.length === 0, failures };
  }

  if (exp.errorMatches) {
    const re = new RegExp(exp.errorMatches, 'i');
    if (!reply.error || !re.test(reply.error)) {
      failures.push(`Expected error matching /${exp.errorMatches}/, got ${reply.error ? JSON.stringify(reply.error) : 'no error'}`);
    }
    return { passed: failures.length === 0, failures };
  }

  if (reply.error) {
    failures.push(`Runtime error: ${reply.error}`);
    return { passed: false, failures };
  }

  if ('resultEquals' in exp) {
    if (JSON.stringify(reply.result) !== JSON.stringify(exp.resultEquals)) {
      failures.push(`Expected result ${JSON.stringify(exp.resultEquals)}, got ${JSON.stringify(reply.result)}`);
    }
  }
  if ('resultIncludes' in exp) {
    if (!nodeDeepMatches(reply.result, exp.resultIncludes)) {
      failures.push(`Expected result matching ${JSON.stringify(exp.resultIncludes)}, got ${JSON.stringify(reply.result)}`);
    }
  }
  if (exp.logsInclude) {
    const list = Array.isArray(exp.logsInclude) ? exp.logsInclude : [exp.logsInclude];
    const joined = (reply.logs || []).join('\n');
    for (const needle of list) {
      if (!joined.includes(needle)) failures.push(`Expected logs to include ${JSON.stringify(needle)}`);
    }
  }
  if (exp.filesExist) {
    for (const f of exp.filesExist) {
      if (!reply.files || !Object.hasOwn(reply.files, f)) failures.push(`Expected virtual file "${f}" to exist`);
    }
  }
  if (exp.fileIncludes) {
    for (const [f, needle] of Object.entries(exp.fileIncludes)) {
      const content = reply.files?.[f];
      if (typeof content !== 'string' || !content.includes(needle)) {
        failures.push(`Expected file "${f}" to include ${JSON.stringify(needle)}`);
      }
    }
  }
  if (exp.responses) {
    for (let i = 0; i < exp.responses.length; i++) {
      const rExp = exp.responses[i];
      const actual = reply.responses?.[i];
      if (!actual) {
        failures.push(`Missing HTTP response #${i + 1}`);
        continue;
      }
      if (rExp.status !== undefined && actual.status !== rExp.status) {
        failures.push(`Request #${i + 1}: expected status ${rExp.status}, got ${actual.status}`);
      }
      if (rExp.headerIncludes) {
        for (const [hk, hv] of Object.entries(rExp.headerIncludes)) {
          const gotH = String(actual.headers?.[hk.toLowerCase()] || '');
          if (!gotH.toLowerCase().includes(String(hv).toLowerCase())) {
            failures.push(`Request #${i + 1}: expected header "${hk}" to include "${hv}", got "${gotH}"`);
          }
        }
      }
      if ('jsonEquals' in rExp) {
        if (JSON.stringify(actual.json) !== JSON.stringify(rExp.jsonEquals)) {
          failures.push(`Request #${i + 1}: expected JSON ${JSON.stringify(rExp.jsonEquals)}, got ${actual.body}`);
        }
      }
      if (rExp.jsonMatch) {
        if (!nodeDeepMatches(actual.json, rExp.jsonMatch)) {
          failures.push(`Request #${i + 1}: expected JSON matching ${JSON.stringify(rExp.jsonMatch)}, got ${actual.body}`);
        }
      }
      if (rExp.bodyIncludes) {
        if (!String(actual.body || '').includes(rExp.bodyIncludes)) {
          failures.push(`Request #${i + 1}: expected body to include ${JSON.stringify(rExp.bodyIncludes)}, got ${actual.body}`);
        }
      }
    }
  }
  if (exp.prismaCount && reply.prisma) {
    for (const [model, count] of Object.entries(exp.prismaCount)) {
      const got = (reply.prisma[model] || []).length;
      if (got !== count) failures.push(`Expected prisma.${model} count ${count}, got ${got}`);
    }
  }
  if (exp.prismaHas && reply.prisma) {
    for (const [model, matchObj] of Object.entries(exp.prismaHas)) {
      const rows = reply.prisma[model] || [];
      if (!rows.some(r => nodeDeepMatches(r, matchObj))) {
        failures.push(`Expected prisma.${model} to contain row matching ${JSON.stringify(matchObj)}`);
      }
    }
  }

  return { passed: failures.length === 0, failures };
}

const nodeExercises = {
  // Catalog nodejs (3)
  'Wait for a file before parsing it': {
    language: 'Node.js',
    title: 'Wait for a file before parsing it',
    httpInteractive: false,
    task: 'Implement async function titles(path) using await readFile(path, "utf8"), parse the JSON array, and return each record\'s title.',
    files: { 'courses.json': '[{"title":"CSS"},{"title":"Node"}]' },
    starter: 'import { readFile } from "node:fs/promises";\n\nexport async function titles(path) {\n  const text = readFile(path, "utf8");\n  return text;\n}',
    solution: 'import { readFile } from "node:fs/promises";\n\nexport async function titles(path) {\n  const text = await readFile(path, "utf8");\n  const records = JSON.parse(text);\n  return records.map(record => record.title);\n}',
    cases: [
      {
        name: 'Parses array of course titles',
        files: { 'courses.json': '[{"title":"CSS"},{"title":"Node"}]' },
        call: { fn: 'titles', args: ['courses.json'] },
        expect: { resultEquals: ['CSS', 'Node'] }
      },
      {
        name: 'Returns empty array for []',
        files: { 'empty.json': '[]' },
        call: { fn: 'titles', args: ['empty.json'] },
        expect: { resultEquals: [] }
      },
      {
        name: 'Rejects cleanly on missing file',
        files: {},
        call: { fn: 'titles', args: ['missing.json'] },
        expect: { errorMatches: 'ENOENT' }
      }
    ],
    hint: 'Await readFile(path, "utf8"), parse with JSON.parse(text), and return records.map(record => record.title).'
  },

  'Process records one line at a time': {
    language: 'Node.js',
    title: 'Process records one line at a time',
    httpInteractive: false,
    task: 'Read courses.ndjson line by line with readline, skip blank lines, sum each record\'s days field, and log and export the total.',
    files: { 'courses.ndjson': '{"days":3}\n\n{"days":5}\n' },
    starter: 'import { createReadStream } from "node:fs";\nimport { createInterface } from "node:readline";\n\nconst lines = createInterface({ input: createReadStream("courses.ndjson"), crlfDelay: Infinity });\nlet days = 0;\nfor await (const line of lines) {\n  days += JSON.parse(line).days;\n}\nconsole.log(days);\nexport default days;',
    solution: 'import { createReadStream } from "node:fs";\nimport { createInterface } from "node:readline";\n\nconst lines = createInterface({ input: createReadStream("courses.ndjson"), crlfDelay: Infinity });\nlet days = 0;\nfor await (const line of lines) {\n  if (!line.trim()) continue;\n  days += JSON.parse(line).days;\n}\nconsole.log(days);\nexport default days;',
    cases: [
      {
        name: 'Sums days and skips blank line',
        files: { 'courses.ndjson': '{"days":3}\n\n{"days":5}\n' },
        expect: { resultEquals: 8, logsInclude: ['8'] }
      },
      {
        name: 'Handles CRLF and trailing blank lines',
        files: { 'courses.ndjson': '{"days":2}\r\n\r\n{"days":4}\r\n{"days":6}\r\n\r\n' },
        expect: { resultEquals: 12, logsInclude: ['12'] }
      }
    ],
    hint: 'Skip empty lines before calling JSON.parse(line): if (!line.trim()) continue;'
  },

  'Return distinct HTTP results': {
    language: 'Node.js',
    title: 'Return distinct HTTP results',
    httpInteractive: true,
    defaultRequest: { method: 'GET', path: '/courses', body: '' },
    task: 'Use node:http createServer to return 200 [] with Content-Type application/json for GET /courses, and 404 {"error":"Route unavailable"} for other paths.',
    starter: 'import { createServer } from "node:http";\n\nconst server = createServer((req, res) => {\n  res.writeHead(200, { "Content-Type": "application/json" });\n  res.end(JSON.stringify([]));\n});\n\nserver.listen(3000, "127.0.0.1");',
    solution: 'import { createServer } from "node:http";\n\nconst server = createServer((req, res) => {\n  const found = req.method === "GET" && req.url === "/courses";\n  res.writeHead(found ? 200 : 404, { "Content-Type": "application/json" });\n  res.end(JSON.stringify(found ? [] : { error: "Route unavailable" }));\n});\n\nserver.listen(3000, "127.0.0.1");',
    cases: [
      {
        name: 'GET /courses returns 200 JSON array',
        requests: [{ method: 'GET', url: '/courses' }],
        expect: { responses: [{ status: 200, headerIncludes: { 'content-type': 'application/json' }, jsonEquals: [] }] }
      },
      {
        name: 'Unknown route returns 404 JSON error',
        requests: [{ method: 'GET', url: '/unknown' }],
        expect: { responses: [{ status: 404, headerIncludes: { 'content-type': 'application/json' }, jsonEquals: { error: 'Route unavailable' } }] }
      }
    ],
    hint: 'Check req.method === "GET" && req.url === "/courses" and send 404 with { error: "Route unavailable" } otherwise.'
  },

  // Roadmap node (15)
  'What Node.js is': {
    language: 'Node.js',
    title: 'What Node.js is',
    httpInteractive: false,
    task: 'Read process.version, user CLI arguments with process.argv.slice(2), and process.env.NODE_ENV (defaulting to "development"), then export { version, args, env }.',
    starter: 'const version = process.version;\nconst args = process.argv;\nconst env = process.env.NODE_ENV;\nconsole.log(version, args, env);\nexport default { version, args, env };',
    solution: 'const version = process.version;\nconst args = process.argv.slice(2);\nconst env = process.env.NODE_ENV || "development";\nconsole.log("Node version", version);\nconsole.log("Arguments", args);\nconsole.log("Env", env);\nexport default { version, args, env };',
    cases: [
      {
        name: 'Slices CLI arguments and reads production NODE_ENV',
        argv: ['node', 'hello.js', 'a', 'b'],
        env: { NODE_ENV: 'production' },
        expect: { resultEquals: { version: 'v22.12.0', args: ['a', 'b'], env: 'production' } }
      },
      {
        name: 'Defaults empty NODE_ENV to development',
        argv: ['node', 'hello.js'],
        env: { NODE_ENV: '' },
        expect: { resultEquals: { version: 'v22.12.0', args: [], env: 'development' } }
      }
    ],
    hint: 'Use process.argv.slice(2) to skip the node binary and script path, and default NODE_ENV with || "development".'
  },

  'Modules in Node': {
    language: 'Node.js',
    title: 'Modules in Node',
    httpInteractive: false,
    task: 'Import { add } from "./math.js", implement and export multiply(a, b), and export { add } alongside default { add, multiply }.',
    files: { 'math.js': 'export function add(a, b) { return a + b; }' },
    starter: 'import { add } from "./math.js";\n\nexport function multiply(a, b) {\n  return 0;\n}\n\nexport default { add, multiply };',
    solution: 'import { add } from "./math.js";\n\nexport function multiply(a, b) {\n  return a * b;\n}\n\nexport { add };\nexport default { add, multiply };',
    cases: [
      {
        name: 'Imports add from ./math.js and computes multiply',
        files: { 'math.js': 'export function add(a, b) { return a + b; }' },
        call: { fn: 'multiply', args: [4, 5] },
        expect: { resultEquals: 20 }
      },
      {
        name: 'Re-exports add cleanly',
        files: { 'math.js': 'export function add(a, b) { return a + b; }' },
        call: { fn: 'add', args: [7, 8] },
        expect: { resultEquals: 15 }
      }
    ],
    hint: 'Return a * b from multiply and add export { add }; to expose the imported helper.'
  },

  'Files and paths': {
    language: 'Node.js',
    title: 'Files and paths',
    httpInteractive: false,
    task: 'Join "data" and "leads.json" with path.join, create "data" via mkdir(..., { recursive: true }), write [{ name: "Asha" }], read it back, and export { file, count }.',
    starter: 'import { readFile, writeFile, mkdir } from "node:fs/promises";\nimport path from "node:path";\n\nconst file = "data/leads.json";\nawait writeFile(file, "[]");\nconst leads = JSON.parse(await readFile(file, "utf8"));\nexport default { file, count: leads.length };',
    solution: 'import { readFile, writeFile, mkdir } from "node:fs/promises";\nimport path from "node:path";\n\nconst file = path.join("data", "leads.json");\nawait mkdir("data", { recursive: true });\nawait writeFile(file, JSON.stringify([{ name: "Asha" }], null, 2));\nconst leads = JSON.parse(await readFile(file, "utf8"));\nconsole.log(leads.length);\nexport default { file, count: leads.length };',
    cases: [
      {
        name: 'POSIX path joining and file round-trip',
        pathMode: 'posix',
        expect: { resultEquals: { file: 'data/leads.json', count: 1 }, filesExist: ['data/leads.json'] }
      },
      {
        name: 'Win32 path joining and file round-trip',
        pathMode: 'win32',
        expect: { resultEquals: { file: 'data\\leads.json', count: 1 }, filesExist: ['data/leads.json'] }
      }
    ],
    hint: 'Use path.join("data", "leads.json"), await mkdir("data", { recursive: true }), and write JSON.stringify([{ name: "Asha" }]).'
  },

  'A raw HTTP server': {
    language: 'Node.js',
    title: 'A raw HTTP server',
    httpInteractive: true,
    defaultRequest: { method: 'GET', path: '/health', body: '' },
    task: 'Serve GET /health returning 200 JSON { ok: true } with Content-Type application/json, and 404 "Not found" for other paths.',
    starter: 'import http from "node:http";\n\nconst server = http.createServer((req, res) => {\n  res.writeHead(404);\n  res.end("Not found");\n});\n\nserver.listen(3000, () => console.log("http://localhost:3000"));',
    solution: 'import http from "node:http";\n\nconst server = http.createServer((req, res) => {\n  if (req.method === "GET" && req.url === "/health") {\n    res.writeHead(200, { "Content-Type": "application/json" });\n    return res.end(JSON.stringify({ ok: true }));\n  }\n  res.writeHead(404);\n  res.end("Not found");\n});\n\nserver.listen(3000, () => console.log("http://localhost:3000"));',
    cases: [
      {
        name: 'GET /health returns 200 { ok: true }',
        requests: [{ method: 'GET', url: '/health' }],
        expect: { responses: [{ status: 200, headerIncludes: { 'content-type': 'application/json' }, jsonEquals: { ok: true } }], logsInclude: ['http://localhost:3000'] }
      },
      {
        name: 'Other paths return 404 Not found',
        requests: [{ method: 'GET', url: '/other' }],
        expect: { responses: [{ status: 404, bodyIncludes: 'Not found' }] }
      }
    ],
    hint: 'Handle req.method === "GET" && req.url === "/health" with status 200 and JSON.stringify({ ok: true }).'
  },

  'Express: routes': {
    language: 'Node.js',
    title: 'Express: routes',
    httpInteractive: true,
    defaultRequest: { method: 'POST', path: '/leads', body: '{"name":"Asha"}' },
    task: 'Mount express.json(), support GET /leads (with ?status filter), GET /leads/:id (404 if missing), and POST /leads returning 201 with id and status "NEW".',
    starter: 'import express from "express";\nconst app = express();\nconst leads = [];\n\napp.get("/leads", (req, res) => {\n  res.json(leads);\n});\n\napp.post("/leads", (req, res) => {\n  res.status(200).json({});\n});\n\napp.listen(3000);',
    solution: 'import express from "express";\nconst app = express();\napp.use(express.json());\n\nconst leads = [];\n\napp.get("/leads", (req, res) => {\n  const { status } = req.query;\n  res.json(status ? leads.filter(l => l.status === status) : leads);\n});\n\napp.get("/leads/:id", (req, res) => {\n  const lead = leads.find(l => l.id === Number(req.params.id));\n  if (!lead) return res.status(404).json({ message: "Lead not found" });\n  res.json(lead);\n});\n\napp.post("/leads", (req, res) => {\n  const lead = { id: leads.length + 1, status: "NEW", ...req.body };\n  leads.push(lead);\n  res.status(201).json(lead);\n});\n\napp.listen(3000);\nexport { app };',
    cases: [
      {
        name: 'POST /leads creates lead (201) and GET /leads/:id returns it or 404',
        requests: [
          { method: 'POST', url: '/leads', body: { name: 'Asha' } },
          { method: 'GET', url: '/leads/1' },
          { method: 'GET', url: '/leads/999' }
        ],
        expect: {
          responses: [
            { status: 201, jsonMatch: { id: 1, name: 'Asha', status: 'NEW' } },
            { status: 200, jsonMatch: { id: 1, name: 'Asha' } },
            { status: 404 }
          ]
        }
      },
      {
        name: 'GET /leads?status= filters by status',
        requests: [
          { method: 'POST', url: '/leads', body: { name: 'Asha', status: 'NEW' } },
          { method: 'POST', url: '/leads', body: { name: 'Vikram', status: 'CALLED' } },
          { method: 'GET', url: '/leads?status=CALLED' }
        ],
        expect: {
          responses: [
            { status: 201 },
            { status: 201 },
            { status: 200, jsonEquals: [{ id: 2, status: 'CALLED', name: 'Vikram' }] }
          ]
        }
      }
    ],
    hint: 'Call app.use(express.json()), read req.query.status and Number(req.params.id), and respond 201 on POST.'
  },

  'Express: middleware': {
    language: 'Node.js',
    title: 'Express: middleware',
    httpInteractive: true,
    defaultRequest: { method: 'DELETE', path: '/leads/1', body: '' },
    task: 'Fix logger to call next(), attach req.user from x-role header, and return 403 { message: "Forbidden" } from requireRole("admin") for non-admins.',
    starter: 'import express from "express";\nconst app = express();\n\nfunction logger(req, res, next) {\n  console.log(req.method, req.url);\n  // Missing next() causes the request to hang!\n}\n\nfunction requireRole(role) {\n  return (req, res, next) => {\n    next();\n  };\n}\n\napp.use(logger);\napp.delete("/leads/:id", requireRole("admin"), (req, res) => {\n  res.json({ deleted: Number(req.params.id) });\n});',
    solution: 'import express from "express";\nconst app = express();\n\nfunction logger(req, res, next) {\n  res.on("finish", () => console.log(req.method, req.url, res.statusCode));\n  next();\n}\n\nfunction attachUser(req, res, next) {\n  req.user = { role: req.headers["x-role"] || "guest" };\n  next();\n}\n\nfunction requireRole(role) {\n  return (req, res, next) => {\n    if (req.user?.role !== role) return res.status(403).json({ message: "Forbidden" });\n    next();\n  };\n}\n\napp.use(logger, attachUser);\napp.delete("/leads/:id", requireRole("admin"), (req, res) => {\n  res.json({ deleted: Number(req.params.id) });\n});',
    cases: [
      {
        name: 'Blocks non-admin with 403 Forbidden',
        timeoutMs: 200,
        requests: [{ method: 'DELETE', url: '/leads/1', headers: { 'x-role': 'viewer' } }],
        expect: { responses: [{ status: 403, jsonEquals: { message: 'Forbidden' } }] }
      },
      {
        name: 'Allows admin to delete lead',
        timeoutMs: 200,
        requests: [{ method: 'DELETE', url: '/leads/1', headers: { 'x-role': 'admin' } }],
        expect: { responses: [{ status: 200, jsonEquals: { deleted: 1 } }] }
      }
    ],
    hint: 'Always call next() inside logger and attachUser, and check req.user?.role !== role inside requireRole.'
  },

  'REST API design': {
    language: 'Node.js',
    title: 'REST API design',
    httpInteractive: true,
    defaultRequest: { method: 'POST', path: '/leads', body: '{"name":"Asha"}' },
    task: 'Implement REST endpoints on /leads: POST -> 201, GET /:id -> 200 or 404, PATCH /:id -> 200 or 404, and DELETE /:id -> 204 or 404.',
    starter: 'import express from "express";\nconst app = express();\napp.use(express.json());\nconst leads = [];\n\napp.post("/leads", (req, res) => {\n  const lead = { id: leads.length + 1, status: "NEW", ...req.body };\n  leads.push(lead);\n  res.status(200).json(lead);\n});\n\napp.patch("/leads/:id", (req, res) => {\n  res.status(404).json({ message: "Not implemented" });\n});\n\napp.delete("/leads/:id", (req, res) => {\n  res.status(200).json({ ok: true });\n});',
    solution: 'import express from "express";\nconst app = express();\napp.use(express.json());\nconst leads = [];\n\napp.get("/leads", (req, res) => res.json(leads));\n\napp.get("/leads/:id", (req, res) => {\n  const lead = leads.find(l => l.id === Number(req.params.id));\n  if (!lead) return res.status(404).json({ message: "Lead not found" });\n  res.json(lead);\n});\n\napp.post("/leads", (req, res) => {\n  const lead = { id: leads.length + 1, status: "NEW", ...req.body };\n  leads.push(lead);\n  res.status(201).json(lead);\n});\n\napp.patch("/leads/:id", (req, res) => {\n  const lead = leads.find(l => l.id === Number(req.params.id));\n  if (!lead) return res.status(404).json({ message: "Lead not found" });\n  Object.assign(lead, req.body);\n  res.status(200).json(lead);\n});\n\napp.delete("/leads/:id", (req, res) => {\n  const idx = leads.findIndex(l => l.id === Number(req.params.id));\n  if (idx === -1) return res.status(404).json({ message: "Lead not found" });\n  leads.splice(idx, 1);\n  res.status(204).end();\n});',
    cases: [
      {
        name: 'POST 201 -> PATCH 200 -> DELETE 204 -> GET 404',
        requests: [
          { method: 'POST', url: '/leads', body: { name: 'Asha' } },
          { method: 'PATCH', url: '/leads/1', body: { status: 'WON' } },
          { method: 'DELETE', url: '/leads/1' },
          { method: 'GET', url: '/leads/1' }
        ],
        expect: {
          responses: [
            { status: 201, jsonMatch: { id: 1, name: 'Asha', status: 'NEW' } },
            { status: 200, jsonMatch: { id: 1, status: 'WON' } },
            { status: 204 },
            { status: 404 }
          ]
        }
      },
      {
        name: 'Missing ID returns 404 on PATCH and DELETE',
        requests: [
          { method: 'PATCH', url: '/leads/42', body: { status: 'WON' } },
          { method: 'DELETE', url: '/leads/42' }
        ],
        expect: { responses: [{ status: 404 }, { status: 404 }] }
      }
    ],
    hint: 'Return 201 on POST, 200 on PATCH with updated lead, 204 with res.status(204).end() on DELETE, and 404 when not found.'
  },

  'Validating input': {
    language: 'Node.js',
    title: 'Validating input',
    httpInteractive: true,
    defaultRequest: { method: 'POST', path: '/leads', body: '{"name":"  Asha  ","phone":"9876543210"}' },
    task: 'Validate req.body with CreateLead.safeParse(req.body): return 400 { errors: parsed.error.flatten().fieldErrors } on failure or 201 with parsed.data.',
    starter: 'import express from "express";\nimport { z } from "zod";\n\nconst app = express();\napp.use(express.json());\n\nconst CreateLead = z.object({\n  name: z.string().trim().min(2),\n  phone: z.string().regex(/^\\d{10}$/),\n  source: z.enum(["website", "ads", "referral"]).default("website"),\n});\n\napp.post("/leads", (req, res) => {\n  res.status(201).json(req.body);\n});',
    solution: 'import express from "express";\nimport { z } from "zod";\n\nconst app = express();\napp.use(express.json());\n\nconst CreateLead = z.object({\n  name: z.string().trim().min(2),\n  phone: z.string().regex(/^\\d{10}$/),\n  source: z.enum(["website", "ads", "referral"]).default("website"),\n});\n\napp.post("/leads", (req, res) => {\n  const parsed = CreateLead.safeParse(req.body);\n  if (!parsed.success) {\n    return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });\n  }\n  res.status(201).json(parsed.data);\n});',
    cases: [
      {
        name: 'Rejects invalid phone with 400 fieldErrors',
        requests: [{ method: 'POST', url: '/leads', body: { name: 'Asha', phone: '12' } }],
        expect: { responses: [{ status: 400, bodyIncludes: 'phone' }] }
      },
      {
        name: 'Trims name and applies default source returning 201',
        requests: [{ method: 'POST', url: '/leads', body: { name: '  Asha  ', phone: '9876543210' } }],
        expect: { responses: [{ status: 201, jsonEquals: { name: 'Asha', phone: '9876543210', source: 'website' } }] }
      }
    ],
    hint: 'Call CreateLead.safeParse(req.body) and return 400 when !parsed.success.'
  },

  'Connecting a database with Prisma': {
    language: 'Node.js',
    title: 'Connecting a database with Prisma',
    httpInteractive: true,
    defaultRequest: { method: 'POST', path: '/leads', body: '{"name":"Asha","phone":"9876543210"}' },
    task: 'Use PrismaClient from "@prisma/client" in Express routes: POST /leads (201), GET /leads (findMany ordered by id asc), and GET /leads/:id (with include: { calls: true }, 404 if missing).',
    starter: 'import express from "express";\nimport { PrismaClient } from "@prisma/client";\n\nconst app = express();\nconst prisma = new PrismaClient();\napp.use(express.json());\n\napp.get("/leads", async (req, res) => {\n  res.json([]);\n});',
    solution: 'import express from "express";\nimport { PrismaClient } from "@prisma/client";\n\nconst app = express();\nconst prisma = new PrismaClient();\napp.use(express.json());\n\napp.post("/leads", async (req, res) => {\n  const lead = await prisma.lead.create({ data: req.body });\n  res.status(201).json(lead);\n});\n\napp.get("/leads", async (req, res) => {\n  const leads = await prisma.lead.findMany({ orderBy: { id: "asc" }, include: { calls: true } });\n  res.json(leads);\n});\n\napp.get("/leads/:id", async (req, res) => {\n  const lead = await prisma.lead.findUnique({\n    where: { id: Number(req.params.id) },\n    include: { calls: true }\n  });\n  if (!lead) return res.status(404).json({ message: "Lead not found" });\n  res.json(lead);\n});',
    cases: [
      {
        name: 'Creates lead via Prisma and fetches with include calls',
        requests: [
          { method: 'POST', url: '/leads', body: { name: 'Asha', phone: '9876543210' } },
          { method: 'GET', url: '/leads/1' },
          { method: 'GET', url: '/leads/99' }
        ],
        expect: {
          responses: [
            { status: 201, jsonMatch: { id: 1, name: 'Asha', status: 'NEW' } },
            { status: 200, jsonMatch: { id: 1, name: 'Asha', calls: [] } },
            { status: 404 }
          ],
          prismaCount: { lead: 1 }
        }
      },
      {
        name: 'Reads seeded leads and calls via findMany',
        seedPrisma: {
          lead: [{ id: 1, name: 'Vikram', phone: '9000000001', status: 'CALLED' }],
          call: [{ id: 1, leadId: 1, note: 'Follow up' }]
        },
        requests: [{ method: 'GET', url: '/leads' }],
        expect: { responses: [{ status: 200, jsonMatch: [{ id: 1, name: 'Vikram' }] }] }
      }
    ],
    hint: 'Await prisma.lead.create, prisma.lead.findMany, and prisma.lead.findUnique with include: { calls: true }.'
  },

  'Authentication: passwords and JWT': {
    language: 'Node.js',
    title: 'Authentication: passwords and JWT',
    httpInteractive: true,
    defaultRequest: { method: 'POST', path: '/signup', body: '{"email":"a@x.com","password":"secret"}' },
    task: 'Hash passwords with bcrypt on POST /signup, verify credentials and sign a 15m JWT on POST /login (401 on mismatch), and protect GET /me with jwt.verify.',
    starter: 'import express from "express";\nimport bcrypt from "bcrypt";\nimport jwt from "jsonwebtoken";\nimport { PrismaClient } from "@prisma/client";\n\nconst app = express();\nconst prisma = new PrismaClient();\napp.use(express.json());\n\napp.post("/signup", async (req, res) => {\n  const user = await prisma.user.create({ data: { email: req.body.email, password: req.body.password } });\n  res.status(201).json({ id: user.id, email: user.email });\n});\n\napp.post("/login", async (req, res) => {\n  res.status(401).json({ message: "Not implemented" });\n});\n\napp.get("/me", (req, res) => {\n  res.status(401).json({ message: "Please log in" });\n});',
    solution: 'import express from "express";\nimport bcrypt from "bcrypt";\nimport jwt from "jsonwebtoken";\nimport { PrismaClient } from "@prisma/client";\n\nconst app = express();\nconst prisma = new PrismaClient();\nconst SECRET = process.env.JWT_SECRET || "dev-secret-at-least-32-chars-long";\napp.use(express.json());\n\napp.post("/signup", async (req, res) => {\n  const hash = await bcrypt.hash(req.body.password, 10);\n  const user = await prisma.user.create({\n    data: { email: req.body.email, password: hash, role: req.body.role || "member" }\n  });\n  res.status(201).json({ id: user.id, email: user.email });\n});\n\napp.post("/login", async (req, res) => {\n  const user = await prisma.user.findUnique({ where: { email: req.body.email } });\n  if (!user || !(await bcrypt.compare(req.body.password, user.password))) {\n    return res.status(401).json({ message: "Wrong email or password" });\n  }\n  const token = jwt.sign({ sub: user.id, role: user.role }, SECRET, { expiresIn: "15m" });\n  res.json({ token });\n});\n\nfunction authenticate(req, res, next) {\n  const token = req.headers.authorization?.replace("Bearer ", "");\n  try {\n    req.user = jwt.verify(token, SECRET);\n    next();\n  } catch {\n    res.status(401).json({ message: "Please log in" });\n  }\n}\n\napp.get("/me", authenticate, (req, res) => {\n  res.json({ user: req.user });\n});',
    cases: [
      {
        name: 'Signup hashes password, login issues JWT, bad password returns 401',
        requests: [
          { method: 'POST', url: '/signup', body: { email: 'a@x.com', password: 'secret' } },
          { method: 'POST', url: '/login', body: { email: 'a@x.com', password: 'wrong' } },
          { method: 'POST', url: '/login', body: { email: 'a@x.com', password: 'secret' } }
        ],
        expect: {
          responses: [
            { status: 201 },
            { status: 401 },
            { status: 200, bodyIncludes: 'token' }
          ],
          prismaHas: { user: { email: 'a@x.com' } }
        }
      },
      {
        name: 'GET /me rejects missing or invalid Bearer tokens with 401',
        requests: [
          { method: 'GET', url: '/me' },
          { method: 'GET', url: '/me', headers: { authorization: 'Bearer invalid.token.value' } }
        ],
        expect: { responses: [{ status: 401 }, { status: 401 }] }
      }
    ],
    hint: 'Await bcrypt.hash on signup, await bcrypt.compare on login, sign a JWT with jwt.sign, and verify in authenticate middleware.'
  },

  'Error-handling middleware': {
    language: 'Node.js',
    title: 'Error-handling middleware',
    httpInteractive: true,
    defaultRequest: { method: 'GET', path: '/leads/99', body: '' },
    task: 'Pass errors via next(err) to a 4-argument error middleware (err, req, res, next) that sends err.status (<500) or masks 500 errors as "Something went wrong".',
    starter: 'import express from "express";\nimport { PrismaClient } from "@prisma/client";\n\nconst app = express();\nconst prisma = new PrismaClient();\n\nclass AppError extends Error {\n  constructor(status, message) { super(message); this.status = status; }\n}\n\napp.get("/leads/:id", async (req, res, next) => {\n  const lead = await prisma.lead.findUnique({ where: { id: Number(req.params.id) } });\n  res.json(lead);\n});',
    solution: 'import express from "express";\nimport { PrismaClient } from "@prisma/client";\n\nconst app = express();\nconst prisma = new PrismaClient();\n\nclass AppError extends Error {\n  constructor(status, message) { super(message); this.status = status; }\n}\n\napp.get("/leads/:id", async (req, res, next) => {\n  try {\n    if (req.params.id === "boom") throw new Error("Sensitive DB string");\n    const lead = await prisma.lead.findUnique({ where: { id: Number(req.params.id) } });\n    if (!lead) throw new AppError(404, "Lead not found");\n    res.json(lead);\n  } catch (err) {\n    next(err);\n  }\n});\n\napp.use((err, req, res, next) => {\n  const status = err.status ?? 500;\n  if (status >= 500) console.error(err.message);\n  res.status(status).json({ message: status >= 500 ? "Something went wrong" : err.message });\n});',
    cases: [
      {
        name: 'Missing lead routes AppError(404) to error middleware',
        requests: [{ method: 'GET', url: '/leads/99' }],
        expect: { responses: [{ status: 404, jsonEquals: { message: 'Lead not found' } }] }
      },
      {
        name: 'Internal 500 error masks sensitive details',
        requests: [{ method: 'GET', url: '/leads/boom' }],
        expect: { responses: [{ status: 500, jsonEquals: { message: 'Something went wrong' } }] }
      }
    ],
    hint: 'Throw new AppError(404, "Lead not found"), forward catch(err) with next(err), and register (err, req, res, next) last.'
  },

  'Configuration and environments': {
    language: 'Node.js',
    title: 'Configuration and environments',
    httpInteractive: false,
    files: {
      '.env': 'NODE_ENV=production\nPORT=4000\nDATABASE_URL=https://db.example.test/app\nJWT_SECRET=12345678901234567890123456789012\n'
    },
    task: 'Load ".env" via "dotenv/config" and validate process.env with Zod (NODE_ENV enum, coerced PORT default 3000, URL DATABASE_URL, JWT_SECRET min 32 chars). Export env.',
    starter: 'import "dotenv/config";\nimport { z } from "zod";\n\nconst Env = z.object({\n  NODE_ENV: z.string(),\n  PORT: z.string(),\n  DATABASE_URL: z.string(),\n  JWT_SECRET: z.string()\n});\n\nexport const env = Env.parse(process.env);\nexport default env;',
    solution: 'import "dotenv/config";\nimport { z } from "zod";\n\nconst Env = z.object({\n  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),\n  PORT: z.coerce.number().default(3000),\n  DATABASE_URL: z.string().url(),\n  JWT_SECRET: z.string().min(32),\n});\n\nexport const env = Env.parse(process.env);\nexport default env;',
    cases: [
      {
        name: 'Loads .env and coerces PORT to number',
        files: {
          '.env': 'NODE_ENV=production\nPORT=4000\nDATABASE_URL=https://db.example.test/app\nJWT_SECRET=12345678901234567890123456789012\n'
        },
        expect: {
          resultEquals: {
            NODE_ENV: 'production',
            PORT: 4000,
            DATABASE_URL: 'https://db.example.test/app',
            JWT_SECRET: '12345678901234567890123456789012'
          }
        }
      },
      {
        name: 'Fails fast when JWT_SECRET is under 32 chars',
        env: { NODE_ENV: 'test', DATABASE_URL: 'https://db.example.test/app', JWT_SECRET: 'short' },
        expect: { errorMatches: 'JWT_SECRET|32|least' }
      }
    ],
    hint: 'Use z.enum(["development", "production", "test"]).default("development"), z.coerce.number().default(3000), z.string().url(), and z.string().min(32).'
  },

  'Testing an API': {
    language: 'Node.js',
    title: 'Testing an API',
    httpInteractive: false,
    files: {
      'src/app.js': 'import express from "express";\nimport { z } from "zod";\nexport const app = express();\napp.use(express.json());\nconst Schema = z.object({ name: z.string().min(2), phone: z.string().regex(/^\\d{10}$/) });\napp.post("/leads", (req, res) => {\n  const p = Schema.safeParse(req.body);\n  if (!p.success) return res.status(400).json({ errors: p.error.flatten().fieldErrors });\n  res.status(201).json({ id: 1, status: "NEW", ...p.data });\n});'
    },
    task: 'Use supertest and vitest (describe/it/expect) to verify POST /leads on "../src/app.js": assert 201 with { name: "Asha", status: "NEW" } and 400 for a bad phone.',
    starter: 'import request from "supertest";\nimport { describe, it, expect } from "vitest";\nimport { app } from "../src/app.js";\n\ndescribe("POST /leads", () => {\n  it("creates a lead", async () => {\n    const res = await request(app).post("/leads").send({ name: "Asha", phone: "9876543210" });\n    expect(res.status).toBe(200);\n  });\n});',
    solution: 'import request from "supertest";\nimport { describe, it, expect } from "vitest";\nimport { app } from "../src/app.js";\n\ndescribe("POST /leads", () => {\n  it("creates a lead", async () => {\n    const res = await request(app).post("/leads").send({ name: "Asha", phone: "9876543210" });\n    expect(res.status).toBe(201);\n    expect(res.body).toMatchObject({ name: "Asha", status: "NEW" });\n  });\n\n  it("rejects a bad phone", async () => {\n    const res = await request(app).post("/leads").send({ name: "Asha", phone: "12" });\n    expect(res.status).toBe(400);\n  });\n});',
    cases: [
      {
        name: 'Passes both 201 create and 400 validation integration tests',
        files: {
          'src/app.js': 'import express from "express";\nimport { z } from "zod";\nexport const app = express();\napp.use(express.json());\nconst Schema = z.object({ name: z.string().min(2), phone: z.string().regex(/^\\d{10}$/) });\napp.post("/leads", (req, res) => {\n  const p = Schema.safeParse(req.body);\n  if (!p.success) return res.status(400).json({ errors: p.error.flatten().fieldErrors });\n  res.status(201).json({ id: 1, status: "NEW", ...p.data });\n});'
        },
        expect: { resultIncludes: { passed: 2, failed: 0 } }
      },
      {
        name: 'Fails when app forgets 400 validation',
        files: {
          'src/app.js': 'import express from "express";\nexport const app = express();\napp.use(express.json());\napp.post("/leads", (req, res) => res.status(201).json({ id: 1, status: "NEW", ...req.body }));'
        },
        expect: { errorMatches: 'Expected 400' }
      }
    ],
    hint: 'Assert expect(res.status).toBe(201) + toMatchObject({ name: "Asha", status: "NEW" }), and add a second it() checking 400.'
  },

  'Streams': {
    language: 'Node.js',
    title: 'Streams',
    httpInteractive: false,
    files: { 'leads.csv': 'name,phone\nAsha,9876543210\nVikram,9876543211\n' },
    task: 'Compress "leads.csv" to "leads.csv.gz" using pipeline(createReadStream, createGzip, createWriteStream), then stream scored rows into "export.csv" respecting backpressure with once(out, "drain") and export { compressed: true, total }.',
    starter: 'import { createReadStream, createWriteStream } from "node:fs";\nimport { pipeline } from "node:stream/promises";\nimport { createGzip } from "node:zlib";\nimport { once } from "node:events";\n\nexport default { compressed: false, total: 0 };',
    solution: 'import { createReadStream, createWriteStream } from "node:fs";\nimport { pipeline } from "node:stream/promises";\nimport { createGzip } from "node:zlib";\nimport { once } from "node:events";\n\nawait pipeline(\n  createReadStream("leads.csv"),\n  createGzip(),\n  createWriteStream("leads.csv.gz")\n);\n\nconst out = createWriteStream("export.csv", { highWaterMark: 12 });\nconst rows = [{ name: "Asha", score: 10 }, { name: "Vikram", score: 15 }];\nlet total = 0;\nif (!out.write("name,score\\n")) await once(out, "drain");\nfor (const row of rows) {\n  total += row.score;\n  if (!out.write(`${row.name},${row.score}\\n`)) await once(out, "drain");\n}\nout.end();\nawait once(out, "finish");\n\nexport default { compressed: true, total };',
    cases: [
      {
        name: 'Compresses leads.csv.gz and streams export.csv with drain + sum',
        files: { 'leads.csv': 'name,phone\nAsha,9876543210\nVikram,9876543211\n' },
        expect: {
          resultEquals: { compressed: true, total: 25 },
          filesExist: ['leads.csv.gz', 'export.csv'],
          fileIncludes: { 'export.csv': 'Vikram,15' }
        }
      },
      {
        name: 'Rejects cleanly if leads.csv is missing',
        files: {},
        expect: { errorMatches: 'ENOENT' }
      }
    ],
    hint: 'Await pipeline(createReadStream("leads.csv"), createGzip(), createWriteStream("leads.csv.gz")), then write rows waiting on once(out, "drain") when write() returns false.'
  },

  'Security and rate limiting': {
    language: 'Node.js',
    title: 'Security and rate limiting',
    httpInteractive: true,
    defaultRequest: { method: 'POST', path: '/auth/login', body: '{}' },
    task: 'Apply helmet(), cors({ origin: ["https://crm.example.com"], credentials: true }), and rateLimit({ windowMs: 60000, max: 2 }) on /auth/login so the 3rd request returns 429.',
    starter: 'import express from "express";\nimport rateLimit from "express-rate-limit";\nimport helmet from "helmet";\nimport cors from "cors";\n\nconst app = express();\napp.use(express.json({ limit: "1mb" }));\n\napp.post("/auth/login", (req, res) => {\n  res.json({ ok: true });\n});',
    solution: 'import express from "express";\nimport rateLimit from "express-rate-limit";\nimport helmet from "helmet";\nimport cors from "cors";\n\nconst app = express();\napp.use(helmet());\napp.use(cors({ origin: ["https://crm.example.com"], credentials: true }));\napp.use(express.json({ limit: "1mb" }));\napp.use("/auth/login", rateLimit({ windowMs: 60_000, max: 2 }));\n\napp.post("/auth/login", (req, res) => {\n  res.json({ ok: true });\n});',
    cases: [
      {
        name: 'Sets Helmet + CORS headers and enforces 429 on 3rd attempt',
        requests: [
          { method: 'POST', url: '/auth/login', headers: { origin: 'https://crm.example.com' } },
          { method: 'POST', url: '/auth/login', headers: { origin: 'https://crm.example.com' } },
          { method: 'POST', url: '/auth/login', headers: { origin: 'https://crm.example.com' } }
        ],
        expect: {
          responses: [
            { status: 200, headerIncludes: { 'x-content-type-options': 'nosniff', 'access-control-allow-origin': 'https://crm.example.com' } },
            { status: 200 },
            { status: 429 }
          ]
        }
      },
      {
        name: 'Omits CORS allow-origin for untrusted origins while keeping Helmet',
        requests: [
          { method: 'POST', url: '/auth/login', headers: { origin: 'https://evil.example.com' } }
        ],
        expect: {
          responses: [
            { status: 200, headerIncludes: { 'x-frame-options': 'SAMEORIGIN' } }
          ]
        }
      }
    ],
    hint: 'Register app.use(helmet()), app.use(cors(...)), and app.use("/auth/login", rateLimit({ windowMs: 60_000, max: 2 })).'
  }
};

function nodeLabMarkup(lab) {
  const hasCases = Array.isArray(lab.cases) && lab.cases.length > 0;
  const defReq = lab.defaultRequest || { method: 'GET', path: '/', body: '' };
  const requestTester = lab.httpInteractive
    ? `<fieldset class="node-request-tester">
        <legend>Request tester</legend>
        <div class="node-req-row">
          <label for="node-req-method">Method</label>
          <select id="node-req-method" aria-label="HTTP method">
            ${['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'].map(m => `<option value="${m}" ${m === defReq.method ? 'selected' : ''}>${m}</option>`).join('')}
          </select>
          <label for="node-req-path">Path</label>
          <input id="node-req-path" type="text" value="${nodeEscapeHtml(defReq.path || '/')}" placeholder="/leads?status=NEW" aria-label="Request path">
        </div>
        <label for="node-req-body">Request JSON body</label>
        <textarea id="node-req-body" rows="3" spellcheck="false" placeholder='{"name":"Asha"}' aria-label="Request JSON body">${nodeEscapeHtml(defReq.body || '')}</textarea>
        <div class="actions"><button type="button" class="secondary" id="node-req-send">Send request</button></div>
      </fieldset>`
    : '';
  const caseSection = hasCases
    ? `<label for="lab-case">Example case</label><select id="lab-case">${lab.cases.map((c, i) => `<option value="${i}">Case ${i + 1}${c.name ? ': ' + nodeEscapeHtml(c.name) : ''}</option>`).join('')}</select><pre id="lab-input"></pre>`
    : '';
  const playback = typeof executionPlaybackMarkup === 'function' ? executionPlaybackMarkup('Node.js') : '';
  const solutionDetails = lab.solution
    ? `<details><summary>Worked solution</summary><pre>${nodeEscapeHtml(lab.solution)}</pre></details>`
    : '';

  return `<section class="road-reading lab node-lab"><h3>Node.js playground</h3>
    <p class="node-runtime-label"><strong>${NODE_RUNTIME_LABEL}</strong></p>
    <p>${nodeEscapeHtml(lab.task || 'Edit and run the example inside the simulated Node.js sandbox.')}</p>
    ${caseSection}
    <label for="lab-code">Your Node.js code</label>
    <textarea id="lab-code" spellcheck="false" rows="11">${nodeEscapeHtml(lab.starter || '')}</textarea>
    ${requestTester}
    <div class="actions">
      <button type="button" class="primary" id="lab-run">Run code</button>
      ${hasCases ? '<button type="button" class="secondary" id="lab-test">Check all cases</button>' : ''}
      <button type="button" class="secondary" id="lab-stop" hidden>Stop</button>
    </div>
    <pre id="lab-log" role="status" aria-live="polite"></pre>
    ${playback}
    ${solutionDetails}</section>`;
}

function formatNodeCaseSummary(tc) {
  if (!tc) return '';
  const parts = [];
  if (tc.name) parts.push(tc.name);
  if (tc.files && Object.keys(tc.files).length) parts.push('Files: ' + JSON.stringify(tc.files));
  if (tc.env && Object.keys(tc.env).length) parts.push('Env: ' + JSON.stringify(tc.env));
  if (tc.argv) parts.push('Argv: ' + JSON.stringify(tc.argv));
  if (tc.pathMode) parts.push('Path mode: ' + tc.pathMode);
  if (tc.call) parts.push(`Call: ${tc.call.fn || 'default'}(${(tc.call.args || []).map(a => JSON.stringify(a)).join(', ')})`);
  if (Array.isArray(tc.requests)) parts.push('Requests: ' + JSON.stringify(tc.requests));
  if (tc.expect) parts.push('Expected: ' + JSON.stringify(tc.expect));
  return parts.join('\n');
}

function formatNodeExecutionSummary(reply, label = 'Run') {
  const lines = [`${label} (${NODE_RUNTIME_LABEL}):`];
  if (reply.logs?.length) {
    lines.push('Console:', ...reply.logs.map(l => '  ' + l));
  }
  if (reply.responses?.length) {
    reply.responses.forEach((r, idx) => {
      lines.push(`HTTP ${idx + 1}: ${r.status}${r.error ? ' · ' + r.error : ''}`);
      if (r.body) lines.push('  ' + r.body);
    });
  }
  if (reply.result !== undefined) {
    lines.push('Result: ' + JSON.stringify(reply.result));
  }
  if (reply.error) {
    lines.push('Error: ' + reply.error);
  }
  return lines.join('\n');
}

function bindNodeLab(lab, key, options = {}) {
  const signal = options?.signal ?? (typeof currentRouteSignal === 'function' ? currentRouteSignal() : undefined);
  if (signal?.aborted) return;

  const code = document.querySelector('#lab-code');
  const select = document.querySelector('#lab-case');
  const inputPre = document.querySelector('#lab-input');
  const out = document.querySelector('#lab-log');
  const runBtn = document.querySelector('#lab-run');
  const testBtn = document.querySelector('#lab-test');
  const stopBtn = document.querySelector('#lab-stop');
  const reqMethodEl = document.querySelector('#node-req-method');
  const reqPathEl = document.querySelector('#node-req-path');
  const reqBodyEl = document.querySelector('#node-req-body');
  const reqSendBtn = document.querySelector('#node-req-send');
  if (!code || !runBtn) return;

  code.value = lab.starter || '';
  if (typeof bindDraft === 'function') bindDraft(code, key + '.lab', { signal });

  function displayCase() {
    if (!select || !inputPre || !Array.isArray(lab.cases) || !lab.cases.length) return;
    const tc = lab.cases[Number(select.value) || 0];
    inputPre.textContent = formatNodeCaseSummary(tc);
  }
  displayCase();
  if (select) select.onchange = displayCase;

  const editorApi = typeof enhanceCodeEditor === 'function'
    ? enhanceCodeEditor(code, { starter: lab.starter || '', draftKey: key + '.lab', onRun: () => runBtn.click(), statusEl: out, showReset: true, signal })
    : { clearError() {}, highlightLine() {} };
  const playback = typeof bindExecutionPlayback === 'function'
    ? bindExecutionPlayback(code, select, 'index.js', { signal })
    : { reset() {}, append() {}, finish() {} };

  const actions = runBtn?.closest?.('.actions') || code?.closest?.('.lab')?.querySelector?.('.actions') || runBtn?.parentElement;
  if (actions && typeof attachSnapshotShareButton === 'function') {
    attachSnapshotShareButton(actions, () => ({
      ...(typeof readSnapshotRouteParams === 'function' ? readSnapshotRouteParams() : { course: '', lesson: 0, step: 0 }),
      code: code.value,
      input: ''
    }), { signal });
  }

  let activeWorker = null;
  let workerTimer = null;
  let sessionWorker = null;
  let sessionSource = null;
  let activeFinish = null;
  let stopSeq = 0;

  function setBusy(busy) {
    runBtn.disabled = busy;
    if (testBtn) testBtn.disabled = busy;
    if (reqSendBtn) reqSendBtn.disabled = busy;
    if (stopBtn) stopBtn.hidden = !busy;
  }

  function stopWorkers(reason) {
    stopSeq++;
    clearTimeout(workerTimer);
    workerTimer = null;
    const finishPending = activeFinish;
    activeFinish = null;
    if (activeWorker) {
      activeWorker.terminate();
      activeWorker = null;
    }
    if (sessionWorker) {
      sessionWorker.terminate();
      sessionWorker = null;
      sessionSource = null;
    }
    finishPending?.({ error: reason || 'Execution stopped.' });
    if (!signal?.aborted) {
      setBusy(false);
      if (reason && out) out.textContent = reason;
      playback.finish();
    }
  }

  function runInWorker(payload, { persistent = false } = {}) {
    if (typeof Worker !== 'function') {
      return Promise.resolve({ error: 'Web Worker unavailable in this environment.' });
    }
    activeFinish?.({ error: 'Execution stopped.' });
    return new Promise(resolve => {
      let worker;
      if (persistent && sessionWorker && sessionSource === payload.source) {
        worker = sessionWorker;
      } else {
        if (persistent && sessionWorker) {
          sessionWorker.terminate();
          sessionWorker = null;
        }
        worker = new Worker('node-worker.js?v=1');
        if (persistent) {
          sessionWorker = worker;
          sessionSource = payload.source;
        } else {
          activeWorker = worker;
        }
      }

      let settled = false;
      function finish(res) {
        if (settled) return;
        settled = true;
        if (activeFinish === finish) activeFinish = null;
        clearTimeout(workerTimer);
        workerTimer = null;
        if (!persistent) {
          worker.terminate();
          if (activeWorker === worker) activeWorker = null;
        }
        resolve(res);
      }
      activeFinish = finish;

      workerTimer = setTimeout(() => {
        worker.terminate();
        if (sessionWorker === worker) {
          sessionWorker = null;
          sessionSource = null;
        }
        if (activeWorker === worker) activeWorker = null;
        finish({ error: 'Node.js sandbox timed out after 4 seconds. Check for infinite loops or pending promises.', line: 1 });
      }, 4000);

      worker.onerror = err => {
        worker.terminate();
        if (sessionWorker === worker) {
          sessionWorker = null;
          sessionSource = null;
        }
        finish({ error: err?.message || 'Could not start Node.js sandbox worker.' });
      };

      worker.onmessage = ({ data }) => {
        if (signal?.aborted) {
          finish({ error: 'Execution stopped.' });
          return;
        }
        if (data?.trace) {
          playback.append(data.trace);
          return;
        }
        finish(data || {});
      };

      worker.postMessage(payload);
    });
  }

  async function executeCases(indices) {
    if (signal?.aborted) return;
    const myStopSeq = stopSeq;
    setBusy(true);
    editorApi.clearError();
    if (out) out.textContent = `Running in ${NODE_RUNTIME_LABEL}…`;
    const tracing = indices.length <= 1;
    playback.reset(tracing);
    const sourceText = code.value;
    const report = [];
    let firstErrorLine = 0;

    try {
      if (!indices.length) {
        const reply = await runInWorker({
          source: sourceText,
          files: lab.files,
          env: lab.env,
          argv: lab.argv,
          pathMode: lab.pathMode,
          trace: true
        });
        if (signal?.aborted || myStopSeq !== stopSeq) return;
        if (reply.error && reply.line) firstErrorLine = Number(reply.line) || 0;
        report.push(formatNodeExecutionSummary(reply, 'Run'));
      } else {
        for (const i of indices) {
          if (signal?.aborted || myStopSeq !== stopSeq) return;
          const tc = lab.cases[i];
          const mergedFiles = tc.files ?? lab.files;
          const reply = await runInWorker({
            source: sourceText,
            testCase: {
              ...tc,
              files: mergedFiles,
              env: tc.env ?? lab.env,
              argv: tc.argv ?? lab.argv,
              pathMode: tc.pathMode ?? lab.pathMode
            },
            trace: tracing
          });
          if (signal?.aborted || myStopSeq !== stopSeq) return;
          const grade = gradeNodeTestCase(reply, tc);
          if (!grade.passed && reply.error && !firstErrorLine && reply.line) {
            firstErrorLine = Number(reply.line) || 0;
          }
          report.push(`Case ${i + 1}${tc.name ? ' (' + tc.name + ')' : ''} · ${grade.passed ? 'Passed' : 'Try again'}`);
          if (reply.logs?.length) report.push(...reply.logs.map(l => '  [log] ' + l));
          if (reply.responses?.length) {
            reply.responses.forEach((r, idx) => {
              report.push(`  [HTTP ${idx + 1}] ${r.status} ${r.body || r.error || ''}`.trimEnd());
            });
          }
          if (reply.result !== undefined) report.push('  Returned: ' + JSON.stringify(reply.result));
          if (!grade.passed) {
            for (const f of grade.failures) report.push('  ' + f);
            if (lab.hint) report.push('  Hint: ' + lab.hint);
          }
        }
      }

      if (signal?.aborted) return;
      if (firstErrorLine > 0 && typeof createErrorJumpButton === 'function' && out) {
        editorApi.highlightLine(firstErrorLine);
        out.replaceChildren(createErrorJumpButton(firstErrorLine, editorApi), document.createTextNode('\n' + report.join('\n')));
      } else if (out) {
        out.textContent = report.join('\n');
      }
    } catch (err) {
      if (!signal?.aborted && out) out.textContent = 'Runner error: ' + (err?.message || String(err));
    } finally {
      if (!signal?.aborted) {
        setBusy(false);
        playback.finish();
      }
    }
  }

  async function sendInteractiveRequest() {
    if (signal?.aborted) return;
    const myStopSeq = stopSeq;
    setBusy(true);
    editorApi.clearError();
    const method = reqMethodEl?.value || 'GET';
    const url = (reqPathEl?.value || '/').trim() || '/';
    const rawBody = reqBodyEl?.value || '';
    let parsedBody;
    const headers = {};
    if (rawBody.trim()) {
      try {
        parsedBody = JSON.parse(rawBody);
        headers['content-type'] = 'application/json';
      } catch {
        parsedBody = rawBody;
      }
    }
    if (out) out.textContent = `Sending ${method} ${url}…`;
    playback.reset(false);
    try {
      const reply = await runInWorker({
        action: 'request',
        source: code.value,
        files: lab.files,
        env: lab.env,
        argv: lab.argv,
        pathMode: lab.pathMode,
        request: { method, url, headers, body: parsedBody, timeoutMs: 400 }
      }, { persistent: true });
      if (signal?.aborted || myStopSeq !== stopSeq) return;
      if (reply.error && reply.line && typeof createErrorJumpButton === 'function' && out) {
        editorApi.highlightLine(Number(reply.line));
        out.replaceChildren(
          createErrorJumpButton(Number(reply.line), editorApi),
          document.createTextNode('\n' + formatNodeExecutionSummary(reply, `${method} ${url}`))
        );
      } else if (out) {
        out.textContent = formatNodeExecutionSummary(reply, `${method} ${url}`);
      }
    } catch (err) {
      if (!signal?.aborted && out) out.textContent = 'Request error: ' + (err?.message || String(err));
    } finally {
      if (!signal?.aborted) {
        setBusy(false);
        playback.finish();
      }
    }
  }

  const listenerOpts = signal ? { signal } : undefined;
  code.addEventListener('input', () => {
    if (sessionWorker) {
      sessionWorker.terminate();
      sessionWorker = null;
      sessionSource = null;
    }
  }, listenerOpts);

  runBtn.onclick = () => executeCases(Array.isArray(lab.cases) && lab.cases.length ? [Number(select?.value || 0)] : []);
  if (testBtn) testBtn.onclick = () => executeCases((lab.cases || []).map((_, i) => i));
  if (stopBtn) stopBtn.onclick = () => stopWorkers('Execution stopped.');
  if (reqSendBtn) reqSendBtn.onclick = sendInteractiveRequest;

  window.addEventListener('pagehide', () => stopWorkers('Execution stopped.'), signal ? { once: true, signal } : { once: true });
  signal?.addEventListener('abort', () => stopWorkers(), { once: true });
}
