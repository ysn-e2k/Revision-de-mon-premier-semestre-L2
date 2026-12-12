/* Simulateur de terminal : bash (sous-ensemble), grep, sed, commandes de base,
   gcc (compile avec CInterp) et make. Système de fichiers virtuel en mémoire. */
(function (G) {
'use strict';
const CI = G.CInterp || require('./cinterp.js');

const HOME = '/home/alice', CWD0 = HOME + '/archi_sys';
const T0 = Date.UTC(2026, 11, 11, 13, 30, 0); // jeudi 11 décembre 2026, 14:30 (heure de Paris)
const TZ = 3600000;
const OBJ = '\x7fELF-OBJ\n', EXE = '\x7fELF-EXE\n';
const DEFAULT_ENV = { HOME, USER: 'alice', LOGNAME: 'alice', PATH: '/usr/local/bin:/usr/bin:/bin', SHELL: '/usr/bin/bash', LANG: 'fr_FR.UTF-8', HOSTNAME: 'pc-alice', TERM: 'xterm-256color', PWD: CWD0 };

/* ---------- chemins & système de fichiers ---------- */
function normPath(p, cwd) {
  if (!p.startsWith('/')) p = (cwd === '/' ? '' : cwd) + '/' + p;
  const out = [];
  for (const c of p.split('/')) { if (!c || c === '.') continue; if (c === '..') out.pop(); else out.push(c); }
  return '/' + out.join('/');
}
const dirOf = p => { const i = p.lastIndexOf('/'); return i <= 0 ? '/' : p.slice(0, i); };
const baseOf = p => { if (p === '/') return '/'; p = p.replace(/\/+$/, ''); const i = p.lastIndexOf('/'); return i < 0 ? p : p.slice(i + 1); };
const cmpC = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const u8len = s => new TextEncoder().encode(s).length;

class VFS {
  constructor(spec = {}, cwd = CWD0) {
    this.n = new Map(); this.now = T0;
    for (const d of ['/', '/home', HOME, cwd, '/usr', '/usr/bin', '/bin', '/tmp', '/dev', '/etc']) this.mkdirp(d, T0 - 30 * 86400000);
    this.n.set('/dev/null', { type: 'file', data: '', mode: 0o666, mtime: T0, special: 'null' });
    for (const [k, v] of Object.entries(spec)) {
      const p = normPath(k, cwd); const o = typeof v === 'string' ? { data: v } : v;
      const mt = o.mtime ? Date.parse(o.mtime.replace(' ', 'T') + (o.mtime.length <= 10 ? 'T12:00:00' : '') + '+01:00') : T0 - 86400000;
      if (o.dir) { this.mkdirp(p, mt); continue; }
      this.mkdirp(dirOf(p), T0 - 86400000);
      this.n.set(p, { type: 'file', data: o.data ?? '', mode: o.mode ?? 0o644, mtime: mt });
    }
  }
  get(p) { return this.n.get(p); }
  tick() { this.now += 1; return this.now; }
  mkdirp(p, mt) {
    if (!this.n.has('/')) this.n.set('/', { type: 'dir', mode: 0o755, mtime: mt || this.now });
    let cur = '';
    for (const x of p.split('/').filter(Boolean)) {
      cur += '/' + x; const nd = this.n.get(cur);
      if (!nd) this.n.set(cur, { type: 'dir', mode: 0o755, mtime: mt || this.tick() });
      else if (nd.type !== 'dir') return 'Not a directory';
    }
    return null;
  }
  list(dir) {
    const pre = dir === '/' ? '/' : dir + '/'; const out = [];
    for (const k of this.n.keys()) if (k !== dir && k.startsWith(pre) && !k.slice(pre.length).includes('/')) out.push(k.slice(pre.length));
    return out.sort(cmpC);
  }
  write(p, data, append) {
    const par = this.get(dirOf(p)); if (!par || par.type !== 'dir') return 'No such file or directory';
    let f = this.get(p);
    if (f && f.type === 'dir') return 'Is a directory';
    if (f && f.special === 'null') return null;
    if (!f) { f = { type: 'file', data: '', mode: 0o644, mtime: 0 }; this.n.set(p, f); }
    else if (!(f.mode & 0o200)) return 'Permission denied';
    f.data = append ? f.data + data : data; f.mtime = this.tick(); return null;
  }
  remove(p) { for (const k of [...this.n.keys()]) if (k === p || k.startsWith(p + '/')) this.n.delete(k); }
  tree(dir) { const pre = dir === '/' ? '/' : dir + '/'; return [...this.n.keys()].filter(k => k.startsWith(pre)).sort(cmpC); }
  /* fichiers texte d'un répertoire (noms relatifs) pour les programmes C */
  filesFor(cwd) {
    const o = {}; const pre = cwd === '/' ? '/' : cwd + '/';
    for (const [k, v] of this.n) if (v.type === 'file' && !v.special) { o[k] = v.data; if (k.startsWith(pre)) o[k.slice(pre.length)] = v.data; }
    return o;
  }
  syncFrom(files, cwd, before) {
    for (const [k, v] of Object.entries(files)) {
      if (before && before[k] === v) continue;
      const p = normPath(k, cwd); const nd = this.get(p);
      if (!nd || nd.data !== v) this.write(p, v, false);
    }
  }
  clone() { const f = new VFS({}); f.n = new Map([...this.n].map(([k, v]) => [k, { ...v }])); f.now = this.now; return f; }
}
function modeStr(nd) {
  const m = nd.mode; let s = nd.type === 'dir' ? 'd' : '-';
  for (let sh = 6; sh >= 0; sh -= 3) s += (m >> sh & 4 ? 'r' : '-') + (m >> sh & 2 ? 'w' : '-') + (m >> sh & 1 ? 'x' : '-');
  return s;
}

/* ---------- entrées / sorties ---------- */
class Sink { constructor() { this.buf = []; } write(s) { this.buf.push(s); } text() { return this.buf.join(''); } }
class TermSink { constructor(log, fd) { this.log = log; this.fd = fd; } write(s) { if (s) this.log.push([this.fd, s]); } }
class NullSink { write() {} }
class Reader {
  constructor(s) { this.s = s || ''; this.p = 0; }
  getc() { return this.p < this.s.length ? this.s[this.p++] : null; }
  all() { const r = this.s.slice(this.p); this.p = this.s.length; return r; }
}

/* ---------- erreurs et signaux ---------- */
class ShSyntax extends Error { constructor(msg, line) { super(msg); this.line = line; } }
class ShErr extends Error {}
class Fatal extends Error {}
class BreakSig { constructor(n) { this.n = n; } }
class ContSig { constructor(n) { this.n = n; } }
class RetSig { constructor(c) { this.code = c; } }
class ExitSh { constructor(c) { this.code = c; } }

/* ---------- analyse lexicale ---------- */
function endSq(s, j) { const e = s.indexOf("'", j); if (e < 0) throw new ShSyntax("unexpected EOF while looking for matching `''"); return e + 1; }
function endBq(s, j) { for (; j < s.length; j++) { if (s[j] === '\\') { j++; continue; } if (s[j] === '`') return j + 1; } throw new ShSyntax("unexpected EOF while looking for matching ``'"); }
function endDq(s, j) {
  for (; j < s.length; j++) {
    const c = s[j];
    if (c === '\\') { j++; continue; }
    if (c === '"') return j + 1;
    if (c === '`') { j = endBq(s, j + 1) - 1; continue; }
    if (c === '$' && s[j + 1] === '(') { j = endParen(s, j + 2) - 1; continue; }
    if (c === '$' && s[j + 1] === '{') { j = endBrace(s, j + 2) - 1; continue; }
  }
  throw new ShSyntax('unexpected EOF while looking for matching `"\'');
}
function endParen(s, j) {
  let d = 1;
  for (; j < s.length; j++) {
    const c = s[j];
    if (c === '\\') { j++; continue; }
    if (c === "'") { j = endSq(s, j + 1) - 1; continue; }
    if (c === '"') { j = endDq(s, j + 1) - 1; continue; }
    if (c === '`') { j = endBq(s, j + 1) - 1; continue; }
    if (c === '(') d++; else if (c === ')') { if (--d === 0) return j + 1; }
  }
  throw new ShSyntax("unexpected EOF while looking for matching `)'");
}
function endBrace(s, j) {
  let d = 1;
  for (; j < s.length; j++) {
    const c = s[j];
    if (c === '\\') { j++; continue; }
    if (c === "'") { j = endSq(s, j + 1) - 1; continue; }
    if (c === '"') { j = endDq(s, j + 1) - 1; continue; }
    if (c === '{') d++; else if (c === '}') { if (--d === 0) return j + 1; }
  }
  throw new ShSyntax("unexpected EOF while looking for matching `}'");
}
const OPS = ['&&', '||', ';;', '&>>', '&>', '>>', '<<<', '<<-', '<<', '>&', '<&', '>|', '<>', '|&', '|', '&', ';', '<', '>', '(', ')'];
const REDIR_OPS = new Set(['>', '>>', '<', '<<', '<<-', '<<<', '>&', '<&', '&>', '&>>', '>|', '<>']);
const RESW_START = new Set(['do', 'then', 'else', 'elif', 'if', 'while', 'until', '!', '{', 'for', 'time']);
function shLex(src) {
  const toks = []; let i = 0, line = 1; const n = src.length; let cmdStart = true, pendingHd = null; const hds = [];
  const wrap = f => { try { return f(); } catch (e) { if (e instanceof ShSyntax && e.line === undefined) e.line = line; throw e; } };
  while (i < n) {
    const c = src[i];
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '\\' && src[i + 1] === '\n') { i += 2; line++; continue; }
    if (c === '#') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '\n') {
      toks.push({ t: 'nl', line }); i++; line++; cmdStart = true;
      for (const h of hds) {
        const lines = [];
        for (;;) {
          if (i >= n) break;
          let e = src.indexOf('\n', i); if (e < 0) e = n;
          let l = src.slice(i, e).replace(/\r$/, ''); i = Math.min(e + 1, n); line++;
          if (h.strip) l = l.replace(/^\t+/, '');
          if (l === h.delim) break;
          lines.push(l);
        }
        h.tok.body = lines.length ? lines.join('\n') + '\n' : ''; h.tok.quoted = h.quoted;
      }
      hds.length = 0; continue;
    }
    if (cmdStart && c === '(' && src[i + 1] === '(') {
      let j = i + 2, d = 0;
      for (; j < n; j++) { if (src[j] === '(') d++; else if (src[j] === ')') { if (d === 0 && src[j + 1] === ')') break; d--; } }
      if (j >= n) throw new ShSyntax("« (( » sans « )) » correspondant", line);
      const raw = src.slice(i + 2, j); toks.push({ t: 'arith', raw, line }); line += (raw.match(/\n/g) || []).length; i = j + 2; cmdStart = false; continue;
    }
    let fd = null; const m = /^(\d+)(?=[<>])/.exec(src.slice(i, i + 5));
    if (m) { fd = +m[1]; i += m[1].length; }
    const op = OPS.find(o => src.startsWith(o, i));
    if (op && (fd === null || op[0] === '<' || op[0] === '>')) {
      i += op.length; const tok = { t: 'op', v: op, fd, line }; toks.push(tok);
      cmdStart = [';', '&', '&&', '||', '|', '|&', '(', ')', ';;'].includes(op);
      if (op === '<<' || op === '<<-') pendingHd = tok;
      continue;
    }
    if (fd !== null) i -= String(fd).length;
    const s = i;
    wrap(() => {
      while (i < n) {
        const ch = src[i];
        if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === ';' || ch === '&' || ch === '|' || ch === '<' || ch === '>' || ch === '(' || ch === ')') break;
        if (ch === '\\') { i += 2; continue; }
        if (ch === "'") { i = endSq(src, i + 1); continue; }
        if (ch === '"') { i = endDq(src, i + 1); continue; }
        if (ch === '`') { i = endBq(src, i + 1); continue; }
        if (ch === '$' && src[i + 1] === '(') { i = endParen(src, i + 2); continue; }
        if (ch === '$' && src[i + 1] === '{') { i = endBrace(src, i + 2); continue; }
        i++;
      }
    });
    const raw = src.slice(s, i); const tok = { t: 'w', raw, line }; toks.push(tok);
    line += (raw.match(/\n/g) || []).length;
    if (pendingHd) { hds.push({ tok: pendingHd, delim: raw.replace(/['"\\]/g, ''), strip: pendingHd.v === '<<-', quoted: /['"\\]/.test(raw) }); pendingHd = null; }
    cmdStart = RESW_START.has(raw);
  }
  toks.push({ t: 'eof', line });
  return toks;
}

/* ---------- analyse syntaxique ---------- */
class ShParser {
  constructor(toks) { this.t = toks; this.p = 0; }
  get c() { return this.t[this.p]; }
  next() { return this.t[this.p++]; }
  isW(v, o = 0) { const t = this.t[this.p + o]; return !!t && t.t === 'w' && t.raw === v; }
  isOp(v, o = 0) { const t = this.t[this.p + o]; return !!t && t.t === 'op' && t.v === v; }
  skipNl() { while (this.c.t === 'nl') this.p++; }
  err(t = this.c) {
    if (t.t === 'eof') throw new ShSyntax('syntax error: unexpected end of file', t.line);
    const v = t.t === 'nl' ? 'newline' : t.t === 'w' ? t.raw : t.t === 'arith' ? '((' : t.v;
    throw new ShSyntax(`syntax error near unexpected token \`${v}'`, t.line);
  }
  program() { const l = this.list(() => false); if (this.c.t !== 'eof') this.err(); return l; }
  list(isEnd, nonEmpty) {
    const items = []; this.skipNl();
    while (this.c.t !== 'eof' && !isEnd(this.c)) {
      if (this.isOp(';') || this.isOp('&') || this.isOp(';;') || this.isOp(')') || this.isOp('|') || this.isOp('&&') || this.isOp('||')) this.err();
      const ao = this.andOr(); let bg = false;
      if (this.isOp('&')) { this.p++; bg = true; } else if (this.isOp(';')) this.p++;
      else if (this.c.t !== 'nl' && this.c.t !== 'eof' && !isEnd(this.c)) this.err();
      items.push({ ao, bg }); this.skipNl();
    }
    if (nonEmpty && !items.length) this.err();
    return { k: 'list', items };
  }
  andOr() {
    const first = this.pipeline(); const rest = [];
    while (this.isOp('&&') || this.isOp('||')) { const op = this.next().v; this.skipNl(); rest.push({ op, p: this.pipeline() }); }
    return { k: 'andor', first, rest };
  }
  pipeline() {
    let neg = false; if (this.isW('!')) { this.p++; neg = true; }
    const cmds = [this.command()];
    while (this.isOp('|') || this.isOp('|&')) { this.p++; this.skipNl(); cmds.push(this.command()); }
    return { k: 'pipe', neg, cmds };
  }
  expectW(v) { if (!this.isW(v)) this.err(); this.p++; }
  command() {
    const t = this.c;
    if (t.t === 'arith') { this.p++; return this.redirs({ k: 'arith', expr: t.raw, line: t.line }); }
    if (t.t === 'op' && t.v === '(') { this.p++; const body = this.list(x => x.t === 'op' && x.v === ')', true); if (!this.isOp(')')) this.err(); this.p++; return this.redirs({ k: 'sub', body, line: t.line }); }
    if (t.t === 'w') {
      switch (t.raw) {
        case 'if': return this.ifCmd();
        case 'while': case 'until': return this.whileCmd();
        case 'for': return this.forCmd();
        case 'case': return this.caseCmd();
        case '{': { this.p++; const body = this.list(x => x.t === 'w' && x.raw === '}', true); this.expectW('}'); return this.redirs({ k: 'group', body, line: t.line }); }
        case 'function': { this.p++; const nt = this.next(); if (nt.t !== 'w') this.err(nt); if (this.isOp('(') && this.isOp(')', 1)) this.p += 2; this.skipNl(); return { k: 'func', name: nt.raw, body: this.command(), line: t.line }; }
        case '[[': return this.dbrCmd();
        case 'then': case 'else': case 'elif': case 'fi': case 'do': case 'done': case 'esac': case '}': this.err();
      }
    }
    return this.simple();
  }
  ifCmd() {
    const line = this.next().line; const clauses = []; let els = null;
    const isThen = x => x.t === 'w' && x.raw === 'then', isEnd = x => x.t === 'w' && (x.raw === 'elif' || x.raw === 'else' || x.raw === 'fi');
    const cond = this.list(isThen, true); this.expectW('then');
    clauses.push({ cond, body: this.list(isEnd, true) });
    for (;;) {
      if (this.isW('elif')) { this.p++; const c = this.list(isThen, true); this.expectW('then'); clauses.push({ cond: c, body: this.list(isEnd, true) }); continue; }
      if (this.isW('else')) { this.p++; els = this.list(x => x.t === 'w' && x.raw === 'fi', true); }
      this.expectW('fi'); break;
    }
    return this.redirs({ k: 'if', clauses, els, line });
  }
  whileCmd() { const t = this.next(); const cond = this.list(x => x.t === 'w' && x.raw === 'do', true); const body = this.doBody(); return this.redirs({ k: 'while', until: t.raw === 'until', cond, body, line: t.line }); }
  doBody() { this.expectW('do'); const b = this.list(x => x.t === 'w' && x.raw === 'done', true); this.expectW('done'); return b; }
  optSep() { if (this.isOp(';')) this.p++; this.skipNl(); }
  forCmd() {
    const line = this.next().line;
    if (this.c.t === 'arith') { const parts = this.next().raw.split(';'); if (parts.length !== 3) this.err(); this.optSep(); return this.redirs({ k: 'cfor', init: parts[0], cond: parts[1], step: parts[2], body: this.doBody(), line }); }
    const nt = this.next(); if (nt.t !== 'w' || !/^[A-Za-z_]\w*$/.test(nt.raw)) this.err(nt);
    let words = null;
    this.skipNl();
    if (this.isW('in')) { this.p++; words = []; while (this.c.t === 'w') words.push(this.next().raw); }
    this.optSep();
    return this.redirs({ k: 'for', name: nt.raw, words, body: this.doBody(), line });
  }
  caseCmd() {
    const line = this.next().line; const wt = this.next(); if (wt.t !== 'w') this.err(wt);
    this.skipNl(); this.expectW('in'); this.skipNl();
    const items = [];
    while (!this.isW('esac')) {
      if (this.c.t === 'eof') this.err();
      if (this.isOp('(')) this.p++;
      const pats = [];
      for (;;) { const pt = this.next(); if (pt.t !== 'w') this.err(pt); pats.push(pt.raw); if (this.isOp('|')) { this.p++; continue; } break; }
      if (!this.isOp(')')) this.err(); this.p++;
      const body = this.list(x => (x.t === 'op' && x.v === ';;') || (x.t === 'w' && x.raw === 'esac'));
      items.push({ pats, body });
      if (this.isOp(';;')) this.p++;
      this.skipNl();
    }
    this.p++;
    return this.redirs({ k: 'case', word: wt.raw, items, line });
  }
  dbrCmd() {
    const line = this.next().line; const items = [];
    while (!this.isW(']]')) { const t = this.next(); if (t.t === 'eof' || t.t === 'nl') this.err(t); items.push(t.t === 'w' ? { w: t.raw } : { op: t.v }); }
    this.p++;
    return this.redirs({ k: 'dbr', items, line });
  }
  redir(t) { const tt = this.next(); if (tt.t !== 'w') this.err(tt); return { op: t.v, fd: t.fd, target: tt.raw, body: t.body, quoted: t.quoted }; }
  simple() {
    const line = this.c.line; const assigns = [], words = [], redirs = [];
    for (;;) {
      const t = this.c;
      if (t.t === 'op' && REDIR_OPS.has(t.v)) { this.p++; redirs.push(this.redir(t)); continue; }
      if (t.t === 'w') {
        if (!words.length) {
          if (!assigns.length && this.isOp('(', 1) && this.isOp(')', 2) && /^[\w.:-]+$/.test(t.raw)) { this.p += 3; this.skipNl(); return { k: 'func', name: t.raw, body: this.command(), line }; }
          const m = /^([A-Za-z_][A-Za-z0-9_]*)(\+?)=/.exec(t.raw);
          if (m) { this.p++; if (this.isOp('(') && t.raw.length === m[0].length) this.err(); assigns.push({ name: m[1], append: !!m[2], raw: t.raw.slice(m[0].length) }); continue; }
        }
        this.p++; words.push(t.raw); continue;
      }
      break;
    }
    if (!words.length && !assigns.length && !redirs.length) this.err();
    return { k: 'simple', assigns, words, redirs, line };
  }
  redirs(node) { node.redirs = []; while (this.c.t === 'op' && REDIR_OPS.has(this.c.v)) node.redirs.push(this.redir(this.next())); return node; }
}
function parseSh(src) { return new ShParser(shLex(src)).program(); }

/* ---------- motifs (globbing) ---------- */
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\\/-]/g, '\\$&');
const POSIX_CLASS = {
  alpha: 'A-Za-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u00FF', digit: '0-9', alnum: '0-9A-Za-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u00FF',
  upper: 'A-Z\\u00C0-\\u00D6\\u00D8-\\u00DE', lower: 'a-z\\u00DF-\\u00F6\\u00F8-\\u00FF', space: ' \\t\\n\\r\\f\\v', blank: ' \\t',
  punct: '!-\\/:-@\\[-`{-~', xdigit: '0-9A-Fa-f', cntrl: '\\x00-\\x1f\\x7f', print: ' -~\\u00A0-\\uFFFF', graph: '!-~\\u00A1-\\uFFFF', word: '\\w',
};
const hasGlob = p => { for (let i = 0; i < p.length; i++) { if (p[i] === '\\') { i++; continue; } if (p[i] === '*' || p[i] === '?' || p[i] === '[') return true; } return false; };
const escGlob = s => s.replace(/[*?[\]\\]/g, '\\$&');
const unescGlob = s => s.replace(/\\(.)/g, '$1');
function globSrc(p, path) {
  let r = '', i = 0;
  while (i < p.length) {
    const c = p[i];
    if (c === '\\') { r += reEsc(p[i + 1] ?? '\\'); i += 2; continue; }
    if (c === '*') { r += path ? '[^/]*' : '[\\s\\S]*'; i++; continue; }
    if (c === '?') { r += path ? '[^/]' : '[\\s\\S]'; i++; continue; }
    if (c === '[') {
      let j = i + 1, neg = false; if (p[j] === '!' || p[j] === '^') { neg = true; j++; }
      let body = '', first = true;
      while (j < p.length && (p[j] !== ']' || first)) {
        if (p[j] === '[' && p[j + 1] === ':') { const e = p.indexOf(':]', j + 2); if (e > 0) { body += POSIX_CLASS[p.slice(j + 2, e)] || ''; j = e + 2; first = false; continue; } }
        if (p[j] === '\\') { body += reEsc(p[j + 1] || '\\'); j += 2; first = false; continue; }
        body += (p[j] === ']' || p[j] === '^' || p[j] === '[' || p[j] === '\\') ? '\\' + p[j] : p[j]; j++; first = false;
      }
      if (j >= p.length) { r += '\\['; i++; continue; }
      r += '[' + (neg ? '^' : '') + body + ']'; i = j + 1; continue;
    }
    r += reEsc(c); i++;
  }
  return r;
}
const globRe = (p, path) => new RegExp('^' + globSrc(p, path) + '$');
const globMatch = (p, s) => globRe(p, false).test(s);
function braceExpand(raw) {
  const n = raw.length; let i = 0;
  while (i < n) {
    const c = raw[i];
    if (c === '\\') { i += 2; continue; }
    if (c === "'") { i = endSq(raw, i + 1); continue; }
    if (c === '"') { i = endDq(raw, i + 1); continue; }
    if (c === '`') { i = endBq(raw, i + 1); continue; }
    if (c === '$' && raw[i + 1] === '{') { i = endBrace(raw, i + 2); continue; }
    if (c === '$' && raw[i + 1] === '(') { i = endParen(raw, i + 2); continue; }
    if (c === '{') {
      let d = 0, j = i; const commas = [];
      for (; j < n; j++) {
        const x = raw[j];
        if (x === '\\') { j++; continue; }
        if (x === "'") { j = endSq(raw, j + 1) - 1; continue; }
        if (x === '"') { j = endDq(raw, j + 1) - 1; continue; }
        if (x === '$' && raw[j + 1] === '{') { j = endBrace(raw, j + 2) - 1; continue; }
        if (x === '{') d++; else if (x === '}') { if (--d === 0) break; } else if (x === ',' && d === 1) commas.push(j);
      }
      if (j < n) {
        const pre = raw.slice(0, i), post = raw.slice(j + 1), inner = raw.slice(i + 1, j);
        let alts = null;
        if (commas.length) { alts = []; let s = i + 1; for (const k of commas) { alts.push(raw.slice(s, k)); s = k + 1; } alts.push(raw.slice(s, j)); }
        else {
          const m = /^(-?\d+|[A-Za-z])\.\.(-?\d+|[A-Za-z])(?:\.\.(-?\d+))?$/.exec(inner);
          if (m) {
            const num = /\d/.test(m[1]); const a = num ? +m[1] : m[1].charCodeAt(0), b = num ? +m[2] : m[2].charCodeAt(0); const st = Math.abs(+(m[3] || 1)) || 1;
            alts = []; const w = num && (/^-?0\d/.test(m[1]) || /^-?0\d/.test(m[2])) ? Math.max(m[1].length, m[2].length) : 0;
            for (let v = a; a <= b ? v <= b : v >= b; v += a <= b ? st : -st) alts.push(num ? String(v).padStart(w, '0') : String.fromCharCode(v));
          }
        }
        if (alts) return alts.flatMap(a => braceExpand(pre + a + post));
      }
    }
    i++;
  }
  return [raw];
}

/* ---------- arithmétique $(( )) ---------- */
const AR_OPS = ['<<=', '>>=', '**', '++', '--', '<<', '>>', '<=', '>=', '==', '!=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '+', '-', '*', '/', '%', '<', '>', '=', '!', '~', '&', '|', '^', '?', ':', '(', ')', ','];
const AR_ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%=', '<<=', '>>=', '&=', '|=', '^=']);
const AR_BP = { '||': 4, '&&': 5, '|': 6, '^': 7, '&': 8, '==': 9, '!=': 9, '<': 10, '>': 10, '<=': 10, '>=': 10, '<<': 11, '>>': 11, '+': 12, '-': 12, '*': 13, '/': 13, '%': 13, '**': 14 };
function arNum(t, src) {
  let m;
  if ((m = /^0[xX]([0-9a-fA-F]+)$/.exec(t))) return parseInt(m[1], 16);
  if ((m = /^(\d+)#([0-9a-zA-Z@_]+)$/.exec(t))) return parseInt(m[2], +m[1]);
  if (/^0[0-7]+$/.test(t)) return parseInt(t, 8);
  if (/^\d+$/.test(t)) return parseInt(t, 10);
  throw new ShErr(`${src}: value too great for base (error token is "${t}")`);
}
function arithEval(src, sh, depth = 0) {
  if (depth > 20) throw new ShErr(`${src}: expression recursion level exceeded`);
  const toks = []; let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === ' ' || c === '\t' || c === '\n') { i++; continue; }
    if (c >= '0' && c <= '9') { let j = i; while (j < src.length && /[0-9a-zA-Z#x@_]/.test(src[j])) j++; toks.push({ n: arNum(src.slice(i, j), src) }); i = j; continue; }
    if (/[A-Za-z_]/.test(c)) { let j = i; while (j < src.length && /\w/.test(src[j])) j++; toks.push({ id: src.slice(i, j) }); i = j; continue; }
    const op = AR_OPS.find(o => src.startsWith(o, i));
    if (!op) throw new ShErr(`${src}: syntax error: invalid arithmetic operator (error token is "${src.slice(i)}")`);
    toks.push({ op }); i += op.length;
  }
  if (!toks.length) return 0;
  let p = 0;
  const bad = () => { const rest = toks.slice(p).map(t => t.n ?? t.id ?? t.op).join(' '); throw new ShErr(`${src.trim()}: syntax error: ${rest ? 'operand expected' : 'operand expected'} (error token is "${rest}")`); };
  const isOp = v => toks[p] && toks[p].op === v;
  const expr = () => { let e = assign(); while (isOp(',')) { p++; e = { k: ',', a: e, b: assign() }; } return e; };
  const assign = () => { const t = toks[p]; if (t && t.id && toks[p + 1] && AR_ASSIGN.has(toks[p + 1].op)) { p += 2; return { k: 'as', id: t.id, op: toks[p - 1].op, v: assign() }; } return cond(); };
  const cond = () => { const c = bin(4); if (isOp('?')) { p++; const a = expr(); if (!isOp(':')) bad(); p++; return { k: '?', c, a, b: cond() }; } return c; };
  const bin = min => { let a = unary(); for (;;) { const t = toks[p]; const bp = t && t.op && AR_BP[t.op]; if (!bp || bp < min) return a; p++; const b = t.op === '**' ? bin(bp) : bin(bp + 1); a = { k: 'b', op: t.op, a, b }; } };
  const unary = () => {
    const t = toks[p];
    if (t && (t.op === '!' || t.op === '~' || t.op === '-' || t.op === '+')) { p++; return { k: 'u', op: t.op, a: unary() }; }
    if (t && (t.op === '++' || t.op === '--')) { p++; const id = toks[p++]; if (!id || !id.id) bad(); return { k: 'pre', op: t.op, id: id.id }; }
    const u = toks[p++]; if (!u) bad();
    if (u.n !== undefined) return { k: 'n', v: u.n };
    if (u.id) { if (isOp('++') || isOp('--')) return { k: 'post', op: toks[p++].op, id: u.id }; return { k: 'id', id: u.id }; }
    if (u.op === '(') { const e = expr(); if (!isOp(')')) bad(); p++; return e; }
    p--; bad();
  };
  const ast = expr(); if (p < toks.length) bad();
  const val = id => { const v = sh.getVar(id).trim(); if (v === '') return 0; if (/^-?\d+$/.test(v)) return parseInt(v, 10); return arithEval(v, sh, depth + 1); };
  const set = (id, v) => sh.setVar(id, String(v));
  const bop = (op, a, b) => {
    switch (op) {
      case '+': return a + b; case '-': return a - b; case '*': return a * b;
      case '/': if (b === 0) throw new ShErr(`${src.trim()}: division by 0 (error token is "${String(b)}")`); return Math.trunc(a / b);
      case '%': if (b === 0) throw new ShErr(`${src.trim()}: division by 0 (error token is "${String(b)}")`); return a % b;
      case '**': return Math.pow(a, b); case '<<': return a << b; case '>>': return a >> b;
      case '&': return a & b; case '|': return a | b; case '^': return a ^ b;
      case '<': return +(a < b); case '>': return +(a > b); case '<=': return +(a <= b); case '>=': return +(a >= b); case '==': return +(a === b); case '!=': return +(a !== b);
    }
  };
  const ev = e => {
    switch (e.k) {
      case 'n': return e.v;
      case 'id': return val(e.id);
      case 'as': { let v = ev(e.v); if (e.op !== '=') v = bop(e.op.slice(0, -1), val(e.id), v); set(e.id, v); return v; }
      case 'pre': { const v = val(e.id) + (e.op === '++' ? 1 : -1); set(e.id, v); return v; }
      case 'post': { const v = val(e.id); set(e.id, v + (e.op === '++' ? 1 : -1)); return v; }
      case 'u': { const v = ev(e.a); return e.op === '!' ? +!v : e.op === '~' ? ~v : e.op === '-' ? -v : v; }
      case 'b': if (e.op === '&&') return ev(e.a) ? +!!ev(e.b) : 0; if (e.op === '||') return ev(e.a) ? 1 : +!!ev(e.b); return bop(e.op, ev(e.a), ev(e.b));
      case '?': return ev(e.c) ? ev(e.a) : ev(e.b);
      case ',': ev(e.a); return ev(e.b);
    }
  };
  return ev(ast);
}

/* ---------- séquences d'échappement ---------- */
function escAt(s, k) { // s[k] === '\\'
  const d = s[k + 1];
  const map = { n: '\n', t: '\t', r: '\r', a: '\x07', b: '\b', f: '\f', v: '\v', e: '\x1b', E: '\x1b', '\\': '\\', '"': '"', "'": "'" };
  if (d in map) return { s: map[d], end: k + 2 };
  if (d === '0' || (d >= '1' && d <= '7')) { let j = k + 1, o = ''; if (d === '0') j++; while (o.length < 3 && s[j] >= '0' && s[j] <= '7') o += s[j++]; return { s: String.fromCharCode(parseInt(o || '0', 8)), end: j }; }
  if (d === 'x') { let j = k + 2, h = ''; while (h.length < 2 && /[0-9a-fA-F]/.test(s[j] || '')) h += s[j++]; if (h) return { s: String.fromCharCode(parseInt(h, 16)), end: j }; }
  if (d === 'c') return { s: '', end: s.length, stop: true };
  if (d === undefined) return { s: '\\', end: k + 1 };
  return { s: '\\' + d, end: k + 2 };
}
function echoEsc(s) { let out = ''; for (let k = 0; k < s.length; k++) { if (s[k] === '\\') { const r = escAt(s, k); out += r.s; if (r.stop) return { s: out, stop: true }; k = r.end - 1; } else out += s[k]; } return { s: out, stop: false }; }

/* ---------- regex POSIX (grep, sed) ---------- */
const WCH = 'A-Za-z0-9_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u00FF';
function posixRe(p, ere, who) {
  let out = '', i = 0, groups = 0; const n = p.length;
  const atStart = () => out === '' || /(\(\?:|\(|\|)$/.test(out);
  while (i < n) {
    const c = p[i];
    if (c === '\\') {
      const d = p[i + 1]; i += 2;
      if (d === undefined) throw new ShErr(`${who}: Trailing backslash`);
      if (!ere && d === '(') { out += '('; groups++; continue; }
      if (!ere && (d === ')' || d === '|' || d === '+' || d === '?')) { out += d; continue; }
      if (!ere && d === '{') { const e = p.indexOf('\\}', i); if (e < 0) throw new ShErr(`${who}: Unmatched \\{`); out += '{' + p.slice(i, e) + '}'; i = e + 2; continue; }
      if (d === '<') { out += `(?<![${WCH}])(?=[${WCH}])`; continue; }
      if (d === '>') { out += `(?<=[${WCH}])(?![${WCH}])`; continue; }
      if (d === 'b') { out += `(?:(?<![${WCH}])(?=[${WCH}])|(?<=[${WCH}])(?![${WCH}]))`; continue; }
      if (d === 'w') { out += `[${WCH}]`; continue; } if (d === 'W') { out += `[^${WCH}]`; continue; }
      if (d === 's' || d === 'S') { out += '\\' + d; continue; }
      if (d >= '1' && d <= '9') { out += '\\' + d; continue; }
      if (d === 'n') { out += '\\n'; continue; } if (d === 't') { out += '\\t'; continue; }
      out += reEsc(d); continue;
    }
    if (c === '[') {
      let j = i + 1, neg = false; if (p[j] === '^') { neg = true; j++; }
      let body = '', first = true;
      while (j < n && (p[j] !== ']' || first)) {
        if (p[j] === '[' && (p[j + 1] === ':' || p[j + 1] === '=' || p[j + 1] === '.')) {
          const cl = p[j + 1]; const e = p.indexOf(cl + ']', j + 2);
          if (e < 0) throw new ShErr(`${who}: Unmatched [, [^, [:, [., or [=`);
          const nm = p.slice(j + 2, e);
          if (cl === ':') { if (!(nm in POSIX_CLASS)) throw new ShErr(`${who}: Invalid character class name`); body += POSIX_CLASS[nm]; } else body += reEsc(nm);
          j = e + 2; first = false; continue;
        }
        const ch = p[j];
        body += (ch === '\\' || ch === ']' || ch === '[' || (ch === '^')) ? '\\' + ch : ch; j++; first = false;
      }
      if (j >= n) throw new ShErr(`${who}: Unmatched [, [^, [:, [., or [=`);
      if (!neg && body === '') throw new ShErr(`${who}: Unmatched [, [^, [:, [., or [=`);
      out += '[' + (neg ? '^' : '') + body + ']'; i = j + 1; continue;
    }
    if (c === '*') { if (atStart() || out.endsWith('^')) out += '\\*'; else out += '*'; i++; continue; }
    if (c === '^') { if (ere || atStart()) out += '^'; else out += '\\^'; i++; continue; }
    if (c === '$') { const last = i === n - 1 || (!ere && (p.startsWith('\\)', i + 1) || p.startsWith('\\|', i + 1))) || (ere && (p[i + 1] === ')' || p[i + 1] === '|')); if (ere || last) out += '$'; else out += '\\$'; i++; continue; }
    if (ere) {
      if (c === '(') { out += '('; groups++; i++; continue; }
      if (c === ')' || c === '|') { out += c; i++; continue; }
      if (c === '+' || c === '?') { if (atStart()) out += '\\' + c; else out += c; i++; continue; }
      if (c === '{') { const m = /^\{(\d*)(,?)(\d*)\}/.exec(p.slice(i)); if (m && (m[1] || m[3])) { out += m[0]; i += m[0].length; continue; } out += '\\{'; i++; continue; }
      if (c === '}') { out += '\\}'; i++; continue; }
    }
    if (c === '.') { out += '.'; i++; continue; }
    out += reEsc(c); i++;
  }
  try { new RegExp(out); } catch (e) { throw new ShErr(`${who}: expression régulière invalide (${ere ? 'ERE' : 'BRE'}) : vérifie les parenthèses et crochets`); }
  return out;
}

/* ---------- le shell ---------- */
class Shell {
  constructor(fs, o = {}) {
    this.fs = fs; this.cwd = o.cwd || CWD0; this.name = o.name || 'bash'; this.isScript = !!o.isScript;
    this.vars = new Map(); this.exported = new Set();
    const env = o.env || DEFAULT_ENV;
    for (const [k, v] of Object.entries(env)) { this.vars.set(k, v); this.exported.add(k); }
    this.vars.set('PWD', this.cwd);
    this.funcs = new Map(); this.pos = o.args ? o.args.slice() : []; this.status = 0; this.programs = o.programs || {};
    this.ctr = o.ctr || { n: 0, max: o.maxSteps || 200000 }; this.locals = []; this.line = 0; this.pid = o.pid || 4321; this.rnd = 4242;
    this.loopDepth = 0; this.funcDepth = 0; this.sourcing = 0; this.io = null; this.subStatus = null;
  }
  tick() { if (++this.ctr.n > this.ctr.max) throw new Fatal('temps dépassé : la commande tourne trop longtemps (boucle infinie ?)'); }
  ep() { return this.isScript ? `${this.name}: line ${this.line}` : 'bash'; }
  child(o = {}) {
    const env = {}; for (const k of this.exported) if (this.vars.has(k)) env[k] = this.vars.get(k);
    return new Shell(this.fs, { cwd: this.cwd, env, programs: this.programs, ctr: this.ctr, pid: this.pid + 1 + (this.ctr.n % 500), ...o });
  }
  /* --- variables --- */
  getVar(n) {
    switch (n) {
      case '#': return String(this.pos.length);
      case '@': case '*': return this.pos.join(' ');
      case '?': return String(this.status);
      case '$': return String(this.pid);
      case '!': return String(this.lastBg || '');
      case '0': return this.name;
      case '-': return 'hB';
      case 'RANDOM': this.rnd = (this.rnd * 1103515245 + 12345) % 2147483648; return String((this.rnd >> 8) % 32768);
      case 'LINENO': return String(this.line);
      case 'PWD': return this.vars.get('PWD') ?? this.cwd;
      case 'UID': return '1000';
      case 'SECONDS': return '0';
    }
    if (/^\d+$/.test(n)) { const k = +n; return k === 0 ? this.name : (this.pos[k - 1] ?? ''); }
    return this.vars.get(n) ?? '';
  }
  isSet(n) {
    if (/^\d+$/.test(n)) return +n === 0 || +n <= this.pos.length;
    if (n.length === 1 && '#?$!0-'.includes(n)) return true;
    if (n === '@' || n === '*') return this.pos.length > 0;
    return this.vars.has(n) || n === 'RANDOM' || n === 'LINENO' || n === 'UID';
  }
  setVar(n, v) { if (this.readonly && this.readonly.has(n)) throw new ShErr(`${n}: readonly variable`); this.vars.set(n, v); }
  ifs() { return this.vars.has('IFS') ? this.vars.get('IFS') : ' \t\n'; }
  /* --- expansions --- */
  segs(raw, dq) {
    const out = []; let i = 0, lit = ''; const n = raw.length;
    const flush = () => { if (lit) { out.push({ t: 'lit', s: lit, q: dq }); lit = ''; } };
    while (i < n) {
      const c = raw[i];
      if (c === '\\') {
        const d = raw[i + 1];
        if (d === undefined) { lit += '\\'; i++; continue; }
        if (dq) { if ('$`"\\\n'.includes(d)) { flush(); if (d !== '\n') out.push({ t: 'lit', s: d, q: true }); i += 2; continue; } lit += '\\'; i++; continue; }
        if (d === '\n') { i += 2; continue; }
        flush(); out.push({ t: 'lit', s: d, q: true }); i += 2; continue;
      }
      if (!dq && c === "'") { const e = endSq(raw, i + 1); flush(); out.push({ t: 'lit', s: raw.slice(i + 1, e - 1), q: true }); i = e; continue; }
      if (!dq && c === '"') {
        const e = endDq(raw, i + 1); flush(); const inner = this.segs(raw.slice(i + 1, e - 1), true);
        if (!inner.some(x => x.t === 'at')) out.push({ t: 'lit', s: '', q: true });
        out.push(...inner); i = e; continue;
      }
      if (c === '`') { const e = endBq(raw, i + 1); flush(); const inner = raw.slice(i + 1, e - 1).replace(/\\([`$\\])/g, '$1'); out.push({ t: 'exp', s: this.cmdSub(inner), q: dq }); i = e; continue; }
      if (c === '$') {
        const d = raw[i + 1];
        if (d === '(') {
          const e = endParen(raw, i + 2); flush();
          if (raw[i + 2] === '(' && raw[e - 2] === ')') out.push({ t: 'exp', s: String(this.arith(raw.slice(i + 3, e - 2))), q: dq });
          else out.push({ t: 'exp', s: this.cmdSub(raw.slice(i + 2, e - 1)), q: dq });
          i = e; continue;
        }
        if (d === '{') { const e = endBrace(raw, i + 2); flush(); const r = this.paramExp(raw.slice(i + 2, e - 1), dq); out.push(r.at ? r.at : { t: 'exp', s: r.s, q: dq }); i = e; continue; }
        if (d !== undefined && /[A-Za-z_]/.test(d)) { let j = i + 1; while (j < n && /\w/.test(raw[j])) j++; flush(); out.push({ t: 'exp', s: this.getVar(raw.slice(i + 1, j)), q: dq }); i = j; continue; }
        if (d !== undefined && /[0-9#?$!*@\-]/.test(d)) {
          flush();
          if (d === '@' && dq) out.push({ t: 'at', list: this.pos.slice() });
          else if (d === '*' && dq) out.push({ t: 'exp', s: this.pos.join(this.ifs()[0] || ''), q: true });
          else out.push({ t: 'exp', s: this.getVar(d), q: dq });
          i += 2; continue;
        }
        lit += '$'; i++; continue;
      }
      if (c === '~' && i === 0 && !dq && (n === 1 || raw[1] === '/')) { flush(); out.push({ t: 'lit', s: this.getVar('HOME'), q: true }); i++; continue; }
      lit += c; i++;
    }
    flush(); return out;
  }
  paramExp(c, dq) {
    if (c === '#') return { s: String(this.pos.length) };
    if (c[0] === '#' && c.length > 1) { const nm = c.slice(1); if (nm === '@' || nm === '*') return { s: String(this.pos.length) }; if (!/^([A-Za-z_]\w*|\d+)$/.test(nm)) throw new ShErr(`\${${c}}: bad substitution`); return { s: String([...this.getVar(nm)].length) }; }
    if (c[0] === '!') { const nm = c.slice(1); if (/^[A-Za-z_]\w*$/.test(nm)) return { s: this.getVar(this.getVar(nm)) }; }
    const m = /^([A-Za-z_]\w*|\d+|[@*#?$!\-0])/.exec(c);
    if (!m) throw new ShErr(`\${${c}}: bad substitution`);
    const name = m[1], rest = c.slice(name.length);
    let val = this.getVar(name);
    if (!rest) { if (name === '@' && dq) return { at: { t: 'at', list: this.pos.slice() } }; return { s: val }; }
    let mm;
    if ((mm = /^(:?)([-=+?])([\s\S]*)$/.exec(rest))) {
      const unset = mm[1] ? val === '' : !this.isSet(name); const w = mm[3];
      switch (mm[2]) {
        case '-': return { s: unset ? this.expandStr(w) : val };
        case '=': if (unset) { val = this.expandStr(w); this.setVar(name, val); } return { s: val };
        case '+': return { s: unset ? '' : this.expandStr(w) };
        case '?': if (unset) throw new ShErr(`${name}: ${w ? this.expandStr(w) : 'parameter null or not set'}`); return { s: val };
      }
    }
    if ((mm = /^(##?|%%?)([\s\S]*)$/.exec(rest))) {
      const re = globRe(this.expandPat(mm[2]), false); const L = val.length;
      if (mm[1] === '#') { for (let k = 0; k <= L; k++) if (re.test(val.slice(0, k))) return { s: val.slice(k) }; }
      else if (mm[1] === '##') { for (let k = L; k >= 0; k--) if (re.test(val.slice(0, k))) return { s: val.slice(k) }; }
      else if (mm[1] === '%') { for (let k = L; k >= 0; k--) if (re.test(val.slice(k))) return { s: val.slice(0, k) }; }
      else { for (let k = 0; k <= L; k++) if (re.test(val.slice(k))) return { s: val.slice(0, k) }; }
      return { s: val };
    }
    if ((mm = /^(\/\/?)((?:\\.|[^/])*)(?:\/([\s\S]*))?$/.exec(rest))) {
      let pat = mm[2], anchor = '';
      if (pat[0] === '#' || pat[0] === '%') { anchor = pat[0]; pat = pat.slice(1); }
      const src = globSrc(this.expandPat(pat), false); const rep = this.expandStr(mm[3] || '');
      const re = new RegExp((anchor === '#' ? '^' : '') + '(?:' + src + ')' + (anchor === '%' ? '$' : ''), mm[1] === '//' ? 'g' : '');
      return { s: val.replace(re, () => rep) };
    }
    if ((mm = /^:([^:]*)(?::([\s\S]*))?$/.exec(rest))) {
      const chars = [...val]; let off = arithEval(this.expandStr(mm[1]), this); if (off < 0) off = Math.max(0, chars.length + off);
      let len = mm[2] !== undefined ? arithEval(this.expandStr(mm[2]), this) : chars.length - off; if (len < 0) len = Math.max(0, chars.length - off + len);
      return { s: chars.slice(off, off + len).join('') };
    }
    if (rest === '^^') return { s: val.toUpperCase() };
    if (rest === ',,') return { s: val.toLowerCase() };
    if (rest === '^') return { s: val.charAt(0).toUpperCase() + val.slice(1) };
    if (rest === ',') return { s: val.charAt(0).toLowerCase() + val.slice(1) };
    throw new ShErr(`\${${c}}: bad substitution`);
  }
  expandStr(raw) { return this.segs(raw, false).map(s => s.t === 'at' ? s.list.join(' ') : s.s).join(''); }
  expandDq(raw) { return this.segs(raw, true).map(s => s.t === 'at' ? s.list.join(' ') : s.s).join(''); }
  expandPat(raw) { return this.segs(raw, false).map(s => s.t === 'at' ? escGlob(s.list.join(' ')) : s.q ? escGlob(s.s) : s.s).join(''); }
  expandWord(raw) { const res = []; for (const p of braceExpand(raw)) res.push(...this.fieldsOf(this.segs(p, false))); return res; }
  expandOne(raw, what) { const f = this.expandWord(raw); if (f.length !== 1) throw new ShErr(`${raw}: ambiguous redirect`); return f[0]; }
  fieldsOf(segs) {
    const fields = []; let cur = null; const ifs = this.ifs();
    const ws = [...ifs].filter(c => ' \t\n'.includes(c)).join(''), nws = [...ifs].filter(c => !' \t\n'.includes(c)).join('');
    const splitRe = nws ? new RegExp(`[${reEsc(ws)}]*[${reEsc(nws)}][${reEsc(ws)}]*|[${reEsc(ws) || '\\s'}]+`) : ws ? new RegExp(`[${reEsc(ws)}]+`) : null;
    const ensure = () => cur || (cur = { s: '', pat: '', g: false, forced: false });
    const end = () => { if (cur) fields.push(cur); cur = null; };
    for (const sg of segs) {
      if (sg.t === 'at') { sg.list.forEach((v, j) => { if (j) end(); const c = ensure(); c.s += v; c.pat += escGlob(v); c.forced = true; }); continue; }
      if (sg.q) { const c = ensure(); c.s += sg.s; c.pat += escGlob(sg.s); c.forced = true; continue; }
      if (sg.t === 'lit' || !splitRe) { const c = ensure(); c.s += sg.s; c.pat += sg.s; if (hasGlob(sg.s)) c.g = true; continue; }
      const parts = sg.s.split(splitRe);
      parts.forEach((pc, k) => {
        if (k) end();
        if (pc !== '') { const c = ensure(); c.s += pc; c.pat += pc; if (hasGlob(pc)) c.g = true; }
        else if (nws && k > 0 && k < parts.length - 1) ensure().forced = true;
      });
    }
    end();
    const out = [];
    for (const f of fields) {
      if (f.s === '' && !f.forced) continue;
      if (f.g) { const m = this.glob(f.pat); if (m.length) { out.push(...m); continue; } }
      out.push(f.g ? unescGlob(f.pat) : f.s);
    }
    return out;
  }
  glob(pat) {
    const dirOnly = pat.endsWith('/'); if (dirOnly) pat = pat.replace(/\/+$/, '');
    const abs = pat.startsWith('/'); const comps = pat.split('/').filter(Boolean);
    let res = [abs ? '/' : ''];
    const join = (b, nm) => b === '' ? nm : b === '/' ? '/' + nm : b + '/' + nm;
    for (const comp of comps) {
      const nx = [];
      for (const base of res) {
        const dabs = base === '' ? this.cwd : normPath(base, this.cwd);
        if (!hasGlob(comp)) { const cand = join(base, unescGlob(comp)); if (this.fs.get(normPath(cand, this.cwd))) nx.push(cand); continue; }
        const nd = this.fs.get(dabs); if (!nd || nd.type !== 'dir') continue;
        const re = globRe(comp, true);
        for (const nm of this.fs.list(dabs)) { if (nm[0] === '.' && comp[0] !== '.') continue; if (re.test(nm)) nx.push(join(base, nm)); }
      }
      res = nx;
    }
    if (dirOnly) res = res.filter(p => { const nd = this.fs.get(normPath(p, this.cwd)); return nd && nd.type === 'dir'; }).map(p => p + '/');
    return res.filter(x => x !== '' && x !== '/').sort(cmpC);
  }
  cmdSub(src) {
    const sink = new Sink(); const save = this.saveState();
    const io = { in: this.io ? this.io.in : new Reader(''), out: sink, err: this.io ? this.io.err : new NullSink() };
    let st;
    try { st = this.runSrc(src, io); } catch (e) { if (e instanceof ExitSh) st = e.code; else throw e; } finally { this.restoreState(save); }
    this.subStatus = st;
    return sink.text().replace(/\n+$/, '');
  }
  arith(expr) { return arithEval(this.expandDq(expr), this); }
  saveState() { return { vars: new Map(this.vars), exported: new Set(this.exported), funcs: new Map(this.funcs), cwd: this.cwd, pos: this.pos.slice(), status: this.status, locals: this.locals }; }
  restoreState(s) { this.vars = s.vars; this.exported = s.exported; this.funcs = s.funcs; this.cwd = s.cwd; this.pos = s.pos; this.status = s.status; this.locals = s.locals; }
  /* --- exécution --- */
  runSrc(src, io) {
    let ast;
    try { ast = parseSh(src); }
    catch (e) {
      if (e instanceof ShSyntax) { io.err.write(`${this.isScript ? this.name + ': line ' + e.line : 'bash: line ' + e.line}: ${e.message}\n`); return 2; }
      throw e;
    }
    return this.execList(ast, io);
  }
  execList(l, io) { let st = 0; for (const it of l.items) { st = this.execAndOr(it.ao, io); if (it.bg) { this.lastBg = this.pid + 100; st = 0; this.status = 0; } } return st; }
  execAndOr(a, io) {
    let st = this.execPipe(a.first, io);
    for (const r of a.rest) if ((r.op === '&&') === (st === 0)) st = this.execPipe(r.p, io);
    return st;
  }
  execPipe(p, io) {
    let st;
    if (p.cmds.length === 1) st = this.execCmd(p.cmds[0], io);
    else {
      let input = io.in;
      for (let i = 0; i < p.cmds.length; i++) {
        const last = i === p.cmds.length - 1; const sink = last ? io.out : new Sink();
        const save = this.saveState();
        try { st = this.execCmd(p.cmds[i], { in: input, out: sink, err: io.err }); }
        catch (e) { if (e instanceof ExitSh) st = e.code; else if (e instanceof BreakSig || e instanceof ContSig || e instanceof RetSig) st = 0; else throw e; }
        finally { this.restoreState(save); }
        if (!last) input = new Reader(sink.text());
      }
    }
    if (p.neg) st = st === 0 ? 1 : 0;
    this.status = st; return st;
  }
  execCmd(c, io) {
    this.tick();
    if (c.k === 'func') { this.funcs.set(c.name, c.body); return 0; }
    if (c.k === 'simple') return this.execSimple(c, io);
    this.line = c.line;
    let io2;
    try { io2 = this.applyRedirs(c.redirs, io); } catch (e) { if (e instanceof ShErr) { io.err.write(`${this.ep()}: ${e.message}\n`); return 1; } throw e; }
    if (!io2) return 1;
    try { return this.execCompound(c, io2); }
    catch (e) { if (e instanceof ShErr) { io2.err.write(`${this.ep()}: ${e.message}\n`); return 1; } throw e; }
  }
  execCompound(c, io) {
    switch (c.k) {
      case 'if': {
        for (const cl of c.clauses) if (this.execList(cl.cond, io) === 0) return this.execList(cl.body, io);
        return c.els ? this.execList(c.els, io) : 0;
      }
      case 'while': {
        let st = 0; this.loopDepth++;
        try {
          for (;;) {
            this.tick();
            const cs = this.execList(c.cond, io);
            if ((cs === 0) === c.until) break;
            try { st = this.execList(c.body, io); }
            catch (e) { if (e instanceof BreakSig) { if (e.n > 1) { e.n--; throw e; } break; } if (e instanceof ContSig) { if (e.n > 1) { e.n--; throw e; } continue; } throw e; }
          }
        } finally { this.loopDepth--; }
        return st;
      }
      case 'for': {
        const words = c.words ? c.words.flatMap(w => this.expandWord(w)) : this.pos.slice();
        let st = 0; this.loopDepth++;
        try {
          for (const w of words) {
            this.tick(); this.setVar(c.name, w);
            try { st = this.execList(c.body, io); }
            catch (e) { if (e instanceof BreakSig) { if (e.n > 1) { e.n--; throw e; } break; } if (e instanceof ContSig) { if (e.n > 1) { e.n--; throw e; } continue; } throw e; }
          }
        } finally { this.loopDepth--; }
        return st;
      }
      case 'cfor': {
        let st = 0; this.loopDepth++;
        try {
          if (c.init.trim()) this.arith(c.init);
          for (;;) {
            this.tick();
            if (c.cond.trim() && this.arith(c.cond) === 0) break;
            try { st = this.execList(c.body, io); }
            catch (e) { if (e instanceof BreakSig) { if (e.n > 1) { e.n--; throw e; } break; } if (e instanceof ContSig) { if (e.n > 1) { e.n--; throw e; } } else throw e; }
            if (c.step.trim()) this.arith(c.step);
          }
        } finally { this.loopDepth--; }
        return st;
      }
      case 'case': {
        const w = this.expandStr(c.word);
        for (const it of c.items) for (const p of it.pats) if (globMatch(this.expandPat(p), w)) return this.execList(it.body, io);
        return 0;
      }
      case 'group': return this.execList(c.body, io);
      case 'sub': {
        const save = this.saveState(); let st;
        try { st = this.execList(c.body, io); } catch (e) { if (e instanceof ExitSh) st = e.code; else throw e; } finally { this.restoreState(save); }
        return st;
      }
      case 'arith': return this.arith(c.expr) !== 0 ? 0 : 1;
      case 'dbr': return this.dbrEval(c.items) ? 0 : 1;
    }
    return 0;
  }
  execSimple(c, io) {
    this.line = c.line; this.io = io; this.subStatus = null;
    let argv;
    try { argv = []; for (const w of c.words) argv.push(...this.expandWord(w)); }
    catch (e) { if (e instanceof ShErr) { io.err.write(`${this.ep()}: ${e.message}\n`); return 1; } throw e; }
    const assignVal = a => { let v = this.expandStr(a.raw); if (a.raw.startsWith('~')) v = v; if (a.append) v = this.getVar(a.name) + v; return v; };
    if (!argv.length) {
      try {
        for (const a of c.assigns) this.setVar(a.name, assignVal(a));
        if (c.redirs.length) { const r = this.applyRedirs(c.redirs, io); if (!r) return 1; }
      } catch (e) { if (e instanceof ShErr) { io.err.write(`${this.ep()}: ${e.message}\n`); return 1; } throw e; }
      return this.subStatus ?? 0;
    }
    let io2;
    try { io2 = this.applyRedirs(c.redirs, io); } catch (e) { if (e instanceof ShErr) { io.err.write(`${this.ep()}: ${e.message}\n`); return 1; } throw e; }
    if (!io2) return 1;
    const saved = [];
    try {
      for (const a of c.assigns) { saved.push([a.name, this.vars.has(a.name) ? this.vars.get(a.name) : undefined, this.exported.has(a.name)]); this.vars.set(a.name, assignVal(a)); this.exported.add(a.name); }
      return this.invoke(argv, io2);
    } catch (e) {
      if (e instanceof ShErr) { io2.err.write(`${this.ep()}: ${e.message}\n`); return 1; }
      throw e;
    } finally {
      for (const [k, v, ex] of saved.reverse()) { if (v === undefined) this.vars.delete(k); else this.vars.set(k, v); if (!ex) this.exported.delete(k); }
    }
  }
  invoke(argv, io) {
    const name = argv[0];
    if (this.funcs.has(name)) return this.callFunc(name, argv.slice(1), io);
    if (Object.prototype.hasOwnProperty.call(BUILTINS, name)) return BUILTINS[name].call(this, argv, io);
    return this.external(argv, io);
  }
  callFunc(name, args, io) {
    if (this.funcDepth > 150) throw new Fatal(`${name}: maximum function nesting level exceeded (récursion infinie ?)`);
    const savePos = this.pos; this.pos = args; const frame = new Map(); this.locals.push(frame); this.funcDepth++;
    let st;
    try { st = this.execCmd(this.funcs.get(name), io); }
    catch (e) { if (e instanceof RetSig) st = e.code; else throw e; }
    finally {
      this.funcDepth--; this.locals.pop(); this.pos = savePos;
      for (const [k, v] of frame) { if (v === undefined) this.vars.delete(k); else this.vars.set(k, v); }
    }
    return st;
  }
  applyRedirs(redirs, io) {
    if (!redirs || !redirs.length) return io;
    const n = { in: io.in, out: io.out, err: io.err };
    for (const r of redirs) {
      const fd = r.fd ?? (r.op[0] === '<' ? 0 : 1);
      switch (r.op) {
        case '>': case '>|': case '>>': case '&>': case '&>>': {
          const t = this.expandOne(r.target); const p = normPath(t, this.cwd);
          const sink = this.fileSink(p, r.op.endsWith('>>'));
          if (typeof sink === 'string') { io.err.write(`${this.ep()}: ${t}: ${sink}\n`); return null; }
          if (r.op[0] === '&') { n.out = sink; n.err = sink; } else if (fd === 1) n.out = sink; else if (fd === 2) n.err = sink; else if (fd === 0) n.in = new Reader('');
          break;
        }
        case '<': {
          const t = this.expandOne(r.target); const p = normPath(t, this.cwd); const nd = this.fs.get(p);
          if (!nd) { io.err.write(`${this.ep()}: ${t}: No such file or directory\n`); return null; }
          if (nd.type === 'dir') { io.err.write(`${this.ep()}: ${t}: Is a directory\n`); return null; }
          if (!(nd.mode & 0o400)) { io.err.write(`${this.ep()}: ${t}: Permission denied\n`); return null; }
          n.in = new Reader(nd.data); break;
        }
        case '>&': case '<&': {
          const t = this.expandOne(r.target);
          if (t === '1') { if (fd === 2) n.err = n.out; }
          else if (t === '2') { if (fd === 1) n.out = n.err; }
          else if (t === '-') { if (fd === 1) n.out = new NullSink(); else if (fd === 2) n.err = new NullSink(); }
          else if (r.op === '>&' && !/^\d+$/.test(t)) { const sink = this.fileSink(normPath(t, this.cwd), false); if (typeof sink === 'string') { io.err.write(`${this.ep()}: ${t}: ${sink}\n`); return null; } n.out = sink; n.err = sink; }
          else if (t !== '0') { io.err.write(`${this.ep()}: ${t}: Bad file descriptor\n`); return null; }
          break;
        }
        case '<<': case '<<-': n.in = new Reader(r.quoted ? r.body || '' : this.expandHeredoc(r.body || '')); break;
        case '<<<': n.in = new Reader(this.expandStr(r.target) + '\n'); break;
        case '<>': break;
      }
    }
    return n;
  }
  expandHeredoc(body) {
    // dans un here-document : $, ` et \ sont actifs, les guillemets restent tels quels
    let out = ''; let i = 0;
    while (i < body.length) {
      const c = body[i];
      if (c === '\\' && '$`\\'.includes(body[i + 1] || '')) { out += body[i + 1]; i += 2; continue; }
      if (c === '$' || c === '`') {
        let e = i + 1;
        if (c === '`') e = endBq(body, i + 1);
        else if (body[i + 1] === '(') e = endParen(body, i + 2);
        else if (body[i + 1] === '{') e = endBrace(body, i + 2);
        else { while (e < body.length && /\w/.test(body[e])) e++; if (e === i + 1 && /[#?$!@*0-9]/.test(body[e] || '')) e++; }
        out += this.expandDq(body.slice(i, e)); i = e; continue;
      }
      out += c; i++;
    }
    return out;
  }
  fileSink(p, append) {
    const nd = this.fs.get(p);
    if (nd && nd.special === 'null') return new NullSink();
    if (nd && nd.type === 'dir') return 'Is a directory';
    const par = this.fs.get(dirOf(p)); if (!par || par.type !== 'dir') return 'No such file or directory';
    if (nd && !(nd.mode & 0o200)) return 'Permission denied';
    if (!append || !nd) { const e = this.fs.write(p, '', false); if (e) return e; }
    const fs = this.fs;
    return { write(s) { if (s) fs.write(p, s, true); } };
  }
  /* --- commandes externes --- */
  external(argv, io) {
    const name = argv[0];
    if (name.includes('/')) {
      const p = normPath(name, this.cwd); const nd = this.fs.get(p);
      const prog = this.programs[name] || this.programs[p] || this.programs[baseOf(name)];
      if (!nd && prog) return this.runProgram(prog, argv, io);
      if (!nd) {
        const bn = baseOf(name);
        if ((name.startsWith('/bin/') || name.startsWith('/usr/bin/')) && CMDS[bn]) return CMDS[bn].call(this, [bn, ...argv.slice(1)], io);
        io.err.write(`${this.ep()}: ${name}: No such file or directory\n`); return 127;
      }
      if (nd.type === 'dir') { io.err.write(`${this.ep()}: ${name}: Is a directory\n`); return 126; }
      if (!(nd.mode & 0o100)) { io.err.write(`${this.ep()}: ${name}: Permission denied\n`); return 126; }
      if (prog) return this.runProgram(prog, argv, io);
      return this.execFile(p, name, argv, io);
    }
    if (this.programs[name] && this.programs[name].inPath) return this.runProgram(this.programs[name], argv, io);
    if (CMDS[name]) return CMDS[name].call(this, argv, io);
    io.err.write(`${this.ep()}: ${name}: command not found\n`); return 127;
  }
  execFile(p, name, argv, io) {
    const nd = this.fs.get(p); const data = nd.data;
    if (data.startsWith(EXE)) { let info; try { info = JSON.parse(data.slice(EXE.length)); } catch (e) { info = null; } if (info) return this.runCUnits(info, argv, io); }
    if (data.startsWith(OBJ)) { io.err.write(`${this.ep()}: ${name}: cannot execute binary file: Exec format error\n`); return 126; }
    if (data.startsWith('#!')) {
      const interp = data.slice(2, data.indexOf('\n') < 0 ? undefined : data.indexOf('\n')).trim();
      const ok = /^(\/usr)?\/bin\/(ba)?sh\b/.test(interp) || /^\/usr\/bin\/env\s+(ba)?sh\b/.test(interp);
      if (!ok) { io.err.write(`${this.ep()}: ${name}: ${interp.split(/\s+/)[0]}: bad interpreter: No such file or directory\n`); return 126; }
    }
    return this.runScript(data, name, argv.slice(1), io);
  }
  runScript(src, name, args, io) {
    const ch = this.child({ name, isScript: true, args });
    try { return ch.runSrc(src, io); }
    catch (e) { if (e instanceof ExitSh) return e.code; if (e instanceof RetSig) return e.code; if (e instanceof BreakSig || e instanceof ContSig) return 0; throw e; }
  }
  runProgram(prog, argv, io) {
    if (typeof prog === 'function') { const r = prog.call(this, argv, io, this) || {}; if (r.out) io.out.write(r.out); if (r.err) io.err.write(r.err); return r.code | 0; }
    if (prog.c || prog.units) return this.runCUnits(prog.units ? prog : { units: [{ name: argv[0], text: prog.c }], headers: prog.headers }, argv, io);
    if (prog.sh) return this.runScript(prog.sh, argv[0], argv.slice(1), io);
    return 0;
  }
  runCUnits(info, argv, io) {
    const files = this.fs.filesFor(this.cwd); const before = { ...files };
    const r = CI.run(info.units, { headers: info.headers, separate: info.units.length > 1, args: argv.slice(1), argv0: argv[0], stdin: io.in.all(), files, onExec: this.execHook(), execExists: this.execExistsHook() });
    if (r.compileError) { io.err.write(`${argv[0]}: erreur : ${r.compileError.message}\n`); return 1; }
    if (r.out) io.out.write(r.out);
    if (r.err) io.err.write(r.err);
    this.fs.syncFrom(r.files, this.cwd, before);
    if (r.error) { io.err.write(`${argv[0]} : ${r.error.message} (${r.error.file}, ligne ${r.error.lineNo})\n${r.error.message.startsWith('Erreur de segmentation') ? 'Erreur de segmentation (core dumped)\n' : ''}`); return r.code ?? 139; }
    return r.code ?? 0;
  }
  execExistsHook() { return path => this.resolveExec(path) !== null; }
  resolveExec(path) {
    const BINS = ['echo', 'printf', 'test', '[', 'true', 'false', 'pwd', 'kill', 'sleep'];
    if (!path.includes('/')) return (CMDS[path] || BINS.includes(path)) ? path : (this.programs[path] ? path : null);
    const p = normPath(path, this.cwd); const nd = this.fs.get(p);
    if (nd && nd.type === 'file') return path;
    const bn = baseOf(path);
    if ((path.startsWith('/bin/') || path.startsWith('/usr/bin/')) && (CMDS[bn] || BINS.includes(bn) || this.programs[bn])) return path;
    if (this.programs[path]) return path;
    return null;
  }
  execHook() {
    return (path, argv, ctx) => {
      const fs = this.fs; fs.syncFrom(ctx.files, this.cwd);
      const sh = this.child({});
      const out = new Sink(), err = new Sink();
      const a = argv.length ? argv.slice() : [path];
      a[0] = /^\/(usr\/)?bin\/[^/]+$/.test(path) ? baseOf(path) : path;
      let code;
      try { code = sh.invoke(a, { in: new Reader(ctx.stdin), out, err }); }
      catch (e) { if (e instanceof ExitSh) code = e.code; else throw e; }
      return { out: out.text(), err: err.text(), code, files: fs.filesFor(this.cwd) };
    };
  }
  readArg(name, cmd, io) {
    if (name === '-') return io.in.all();
    const p = normPath(name, this.cwd); const nd = this.fs.get(p);
    if (!nd) { io.err.write(`${cmd}: ${name}: No such file or directory\n`); return null; }
    if (nd.type === 'dir') { io.err.write(`${cmd}: ${name}: Is a directory\n`); return null; }
    if (!(nd.mode & 0o400)) { io.err.write(`${cmd}: ${name}: Permission denied\n`); return null; }
    if (nd.data.startsWith(EXE) || nd.data.startsWith(OBJ)) return '\x7fELF\x02\x01\x01\x00(binaire)\n';
    return nd.data;
  }
  /* --- [[ ]] --- */
  dbrEval(items) {
    let p = 0; const n = items.length;
    const W = it => it && it.w !== undefined;
    const or = () => { let v = and(); while (items[p] && items[p].op === '||') { p++; const w = and(); v = v || w; } return v; };
    const and = () => { let v = not(); while (items[p] && items[p].op === '&&') { p++; const w = not(); v = v && w; } return v; };
    const not = () => { if (W(items[p]) && items[p].w === '!') { p++; return !not(); } return prim(); };
    const prim = () => {
      const it = items[p];
      if (!it) throw new ShErr("syntax error in conditional expression");
      if (it.op === '(') { p++; const v = or(); if (!items[p] || items[p].op !== ')') throw new ShErr("syntax error in conditional expression: unexpected token"); p++; return v; }
      const nx = items[p + 1];
      const binop = nx && (nx.op === '<' || nx.op === '>' ? nx.op : (W(nx) && ['==', '=', '!=', '=~', '-eq', '-ne', '-lt', '-le', '-gt', '-ge', '-nt', '-ot'].includes(nx.w) ? nx.w : null));
      if (W(it) && binop && items[p + 2] && W(items[p + 2])) {
        const l = this.expandStr(it.w), rraw = items[p + 2].w; p += 3;
        switch (binop) {
          case '==': case '=': return globMatch(this.expandPat(rraw), l);
          case '!=': return !globMatch(this.expandPat(rraw), l);
          case '=~': { const re = new RegExp(posixRe(this.expandStr(rraw), true, 'bash')); const m = re.exec(l); this.vars.set('BASH_REMATCH', m ? m[0] : ''); return !!m; }
          case '<': return l < this.expandStr(rraw);
          case '>': return l > this.expandStr(rraw);
          case '-nt': case '-ot': { const a = this.fs.get(normPath(l, this.cwd)), b = this.fs.get(normPath(this.expandStr(rraw), this.cwd)); if (!a || !b) return binop === '-nt' ? !!a : !!b; return binop === '-nt' ? a.mtime > b.mtime : a.mtime < b.mtime; }
          default: { const x = arithEval(l, this), y = arithEval(this.expandStr(rraw), this); return { '-eq': x === y, '-ne': x !== y, '-lt': x < y, '-le': x <= y, '-gt': x > y, '-ge': x >= y }[binop]; }
        }
      }
      if (W(it) && /^-[efdrwxszn]$/.test(it.w) && W(nx)) { p += 2; return unaryTest(this, it.w, this.expandStr(nx.w)); }
      if (W(it)) { p++; return this.expandStr(it.w) !== ''; }
      throw new ShErr(`syntax error in conditional expression: unexpected token \`${it.op}'`);
    };
    const v = or(); if (p < n) throw new ShErr('syntax error in conditional expression');
    return v;
  }
}
function unaryTest(sh, op, a) {
  if (op === '-z') return a === ''; if (op === '-n') return a !== '';
  const nd = sh.fs.get(normPath(a, sh.cwd));
  switch (op) {
    case '-e': case '-a': return !!nd; case '-f': return !!nd && nd.type === 'file'; case '-d': return !!nd && nd.type === 'dir';
    case '-r': return !!nd && !!(nd.mode & 0o400); case '-w': return !!nd && !!(nd.mode & 0o200); case '-x': return !!nd && !!(nd.mode & 0o100);
    case '-s': return !!nd && nd.type === 'file' && nd.data.length > 0; case '-L': case '-h': case '-p': case '-S': case '-b': case '-c': return false;
    case '-t': return false;
  }
  return false;
}
class TestErr extends Error {}
function testEval(args, sh) {
  const U = new Set(['-e', '-f', '-d', '-r', '-w', '-x', '-s', '-z', '-n', '-L', '-h', '-p', '-S', '-b', '-c', '-t']);
  const B = new Set(['=', '==', '!=', '<', '>', '-eq', '-ne', '-lt', '-le', '-gt', '-ge', '-nt', '-ot', '-ef']);
  const n = args.length; let p = 0;
  if (n === 0) return false;
  const int = s => { if (!/^\s*[+-]?\d+\s*$/.test(s)) throw new TestErr(`${s}: integer expression expected`); return parseInt(s, 10); };
  const bin = (l, op, r) => {
    switch (op) {
      case '=': case '==': return l === r; case '!=': return l !== r; case '<': return l < r; case '>': return l > r;
      case '-eq': return int(l) === int(r); case '-ne': return int(l) !== int(r); case '-lt': return int(l) < int(r);
      case '-le': return int(l) <= int(r); case '-gt': return int(l) > int(r); case '-ge': return int(l) >= int(r);
      case '-nt': case '-ot': case '-ef': { const a = sh.fs.get(normPath(l, sh.cwd)), b = sh.fs.get(normPath(r, sh.cwd)); if (op === '-ef') return !!a && a === b; if (!a || !b) return op === '-nt' ? !!a : !!b; return op === '-nt' ? a.mtime > b.mtime : a.mtime < b.mtime; }
    }
  };
  const or = () => { let v = and(); while (args[p] === '-o') { p++; const w = and(); v = v || w; } return v; };
  const and = () => { let v = not(); while (args[p] === '-a') { p++; const w = not(); v = v && w; } return v; };
  const not = () => { if (args[p] === '!' && p + 1 < n) { p++; return !not(); } return prim(); };
  const prim = () => {
    if (p >= n) throw new TestErr('argument expected');
    const a = args[p], rem = n - p;
    if (a === '(' && rem >= 3) { const save = p; p++; const v = or(); if (args[p] === ')') { p++; return v; } p = save; }
    if (rem >= 3 && B.has(args[p + 1])) { p += 3; return bin(a, args[p - 2], args[p - 1]); }
    if (U.has(a) && rem >= 2) { p += 2; return unaryTest(sh, a, args[p - 1]); }
    if (rem >= 2 && a[0] === '-' && a.length > 1 && !B.has(args[p + 1]) && args[p + 1] !== '-a' && args[p + 1] !== '-o') throw new TestErr(`${a}: unary operator expected`);
    if (rem === 2 && !['-a', '-o'].includes(args[p + 1])) throw new TestErr(`${args[p + 1]}: binary operator expected`);
    p++; return a !== '';
  };
  const v = or();
  if (p < n) throw new TestErr('too many arguments');
  return v;
}

/* ---------- utilitaires pour les commandes ---------- */
function getopt(argv, flags, withArg, longs = {}) {
  const o = {}, args = []; let bad = null;
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--') { args.push(...argv.slice(i + 1)); break; }
    if (a.startsWith('--') && a.length > 2) {
      const eq = a.indexOf('='); const k = eq < 0 ? a.slice(2) : a.slice(2, eq); const v = eq < 0 ? undefined : a.slice(eq + 1);
      const L = longs[k]; if (!L) { bad = { long: a }; break; }
      if (L.arg) { o[L.f] = v !== undefined ? v : argv[++i]; if (o[L.f] === undefined) { bad = { missing: L.f }; break; } } else o[L.f] = (o[L.f] || 0) + 1;
      continue;
    }
    if (a.length > 1 && a[0] === '-') {
      for (let k = 1; k < a.length; k++) {
        const f = a[k];
        if (withArg.includes(f)) { const v = a.slice(k + 1) || argv[++i]; if (v === undefined) { bad = { missing: f }; break; } (o[f + '*'] = o[f + '*'] || []).push(v); o[f] = v; break; }
        if (flags.includes(f)) { o[f] = (o[f] || 0) + 1; continue; }
        bad = { opt: f }; break;
      }
      if (bad) break; continue;
    }
    args.push(a);
  }
  return { o, args, bad };
}
function badOpt(cmd, bad, io, code = 1) {
  if (bad.missing) io.err.write(`${cmd}: option requires an argument -- '${bad.missing}'\n`);
  else if (bad.long) io.err.write(`${cmd}: unrecognized option '${bad.long}'\n`);
  else io.err.write(`${cmd}: invalid option -- '${bad.opt}'\n`);
  io.err.write(`Try '${cmd} --help' for more information.\n`);
  return code;
}
const splitLines = s => { if (s === '') return []; const a = s.split('\n'); if (a[a.length - 1] === '') a.pop(); return a; };
const joinLines = a => a.length ? a.join('\n') + '\n' : '';
function inputs(sh, files, cmd, io) { const list = files.length ? files : ['-']; const res = []; let st = 0; for (const f of list) { const d = sh.readArg(f, cmd, io); if (d === null) { st = 1; continue; } res.push({ name: f, data: d }); } return { res, st }; }
const FR_DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], FR_DAYS_S = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const FR_MON = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], FR_MON_S = ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const EN_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function strftime(fmt, ms) {
  const d = new Date(ms + TZ); const p2 = v => String(v).padStart(2, '0');
  const Y = d.getUTCFullYear(), M = d.getUTCMonth(), D = d.getUTCDate(), h = d.getUTCHours(), mi = d.getUTCMinutes(), s = d.getUTCSeconds(), wd = d.getUTCDay();
  return fmt.replace(/%([-_0^#]?)([a-zA-Z%+])/g, (all, fl, c) => {
    let r;
    switch (c) {
      case 'Y': r = String(Y); break; case 'y': r = p2(Y % 100); break; case 'C': r = p2(Math.floor(Y / 100)); break;
      case 'm': r = p2(M + 1); break; case 'd': r = p2(D); break; case 'e': r = String(D).padStart(2, ' '); break;
      case 'H': r = p2(h); break; case 'I': r = p2((h % 12) || 12); break; case 'M': r = p2(mi); break; case 'S': r = p2(s); break;
      case 'F': r = `${Y}-${p2(M + 1)}-${p2(D)}`; break; case 'T': r = `${p2(h)}:${p2(mi)}:${p2(s)}`; break; case 'R': r = `${p2(h)}:${p2(mi)}`; break;
      case 'D': r = `${p2(M + 1)}/${p2(D)}/${p2(Y % 100)}`; break;
      case 'A': r = FR_DAYS[wd]; break; case 'a': r = FR_DAYS_S[wd]; break; case 'B': r = FR_MON[M]; break; case 'b': case 'h': r = FR_MON_S[M]; break;
      case 'j': r = String(Math.floor((Date.UTC(Y, M, D) - Date.UTC(Y, 0, 1)) / 86400000) + 1).padStart(3, '0'); break;
      case 'u': r = String(wd || 7); break; case 'w': r = String(wd); break; case 's': r = String(Math.floor(ms / 1000)); break;
      case 'N': r = '000000000'; break; case 'Z': r = 'CET'; break; case 'z': r = '+0100'; break; case 'p': r = h < 12 ? 'AM' : 'PM'; break;
      case 'n': r = '\n'; break; case 't': r = '\t'; break; case '%': r = '%'; break;
      case 'c': r = `${FR_DAYS_S[wd]} ${D} ${FR_MON_S[M]} ${Y} ${p2(h)}:${p2(mi)}:${p2(s)}`; break;
      case 'x': r = `${p2(D)}/${p2(M + 1)}/${Y}`; break; case 'X': r = `${p2(h)}:${p2(mi)}:${p2(s)}`; break;
      case 'V': { const t = new Date(Date.UTC(Y, M, D)); const dn = (wd + 6) % 7; t.setUTCDate(t.getUTCDate() - dn + 3); const fy = new Date(Date.UTC(t.getUTCFullYear(), 0, 4)); r = p2(1 + Math.round(((t - fy) / 86400000 - 3 + ((fy.getUTCDay() + 6) % 7)) / 7)); break; }
      default: return all;
    }
    if (fl === '-') r = r.replace(/^[0 ]+(?=.)/, ''); else if (fl === '^') r = r.toUpperCase();
    return r;
  });
}
function parseDate(s, now) {
  s = s.trim().toLowerCase();
  if (s === 'now' || s === 'today' || s === "aujourd'hui") return now;
  if (s === 'yesterday') return now - 86400000; if (s === 'tomorrow') return now + 86400000;
  let m = /^(\d+)\s+(day|days|week|weeks|hour|hours|minute|minutes|month|months|year|years)\s+ago$/.exec(s);
  if (m) { const k = { day: 864e5, week: 6048e5, hour: 36e5, minute: 6e4, month: 2592e6, year: 31536e6 }[m[2].replace(/s$/, '')]; return now - (+m[1]) * k; }
  m = /^(\d{4})-(\d{2})-(\d{2})(?:[ t](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(s);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)) - TZ;
  m = /^@(\d+)$/.exec(s); if (m) return +m[1] * 1000;
  return null;
}
function fmtNum(v, flags, width, prec, conv) {
  let s;
  if (conv === 'd' || conv === 'i') { s = String(Math.abs(Math.trunc(v))); if (prec !== undefined) s = s.padStart(+prec, '0'); s = (v < 0 ? '-' : flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : '') + s; }
  else if (conv === 'u') s = String(Math.trunc(v) >>> 0);
  else if (conv === 'x' || conv === 'X') { s = (Math.trunc(v) >>> 0).toString(16); if (conv === 'X') s = s.toUpperCase(); if (flags.includes('#') && v) s = (conv === 'x' ? '0x' : '0X') + s; }
  else if (conv === 'o') { s = (Math.trunc(v) >>> 0).toString(8); if (flags.includes('#')) s = '0' + s; }
  else if (conv === 'f' || conv === 'F') { s = v.toFixed(prec === undefined ? 6 : +prec); if (v >= 0 && flags.includes('+')) s = '+' + s; }
  else if (conv === 'e' || conv === 'E') { s = v.toExponential(prec === undefined ? 6 : +prec).replace(/e([+-])(\d)$/, 'e$10$2'); if (conv === 'E') s = s.toUpperCase(); }
  else { s = String(Number(v.toPrecision(prec === undefined ? 6 : Math.max(1, +prec)))); }
  return pad(s, flags, width, true);
}
function pad(s, flags, width, numeric) {
  const w = +width || 0; if ([...s].length >= w) return s;
  const n = w - [...s].length;
  if (flags.includes('-')) return s + ' '.repeat(n);
  if (flags.includes('0') && numeric) { const sign = /^[+\- ]/.test(s) ? s[0] : ''; return sign + '0'.repeat(n) + s.slice(sign.length); }
  return ' '.repeat(n) + s;
}

/* ---------- commandes internes du shell ---------- */
const BUILTINS = {
  echo(argv, io) {
    let i = 1, nl = true, esc = false;
    while (i < argv.length && /^-[neE]+$/.test(argv[i])) { for (const f of argv[i].slice(1)) { if (f === 'n') nl = false; else if (f === 'e') esc = true; else esc = false; } i++; }
    let s = argv.slice(i).join(' ');
    if (esc) { const r = echoEsc(s); s = r.s; if (r.stop) nl = false; }
    io.out.write(s + (nl ? '\n' : '')); return 0;
  },
  printf(argv, io) {
    let i = 1, varName = null;
    if (argv[1] === '-v') { varName = argv[2]; i = 3; }
    if (argv[i] === '--') i++;
    if (i >= argv.length) { io.err.write(`${this.ep()}: printf: usage: printf [-v var] format [arguments]\n`); return 2; }
    const fmt = argv[i++], args = argv.slice(i); let ai = 0, out = '', st = 0;
    const next = () => ai < args.length ? args[ai++] : null;
    const num = (a, isFloat) => {
      if (a === null || a === '') return 0;
      if (/^['"]./.test(a)) return a.codePointAt(1);
      const t = a.trim();
      if (isFloat) { const v = Number(t.replace(',', '.')); if (!Number.isNaN(v)) return v; }
      if (/^[+-]?\d+$/.test(t)) return parseInt(t, 10);
      if (/^[+-]?0x[0-9a-f]+$/i.test(t)) return parseInt(t, 16);
      io.err.write(`${this.ep()}: printf: ${a}: invalid number\n`); st = 1; const m = /^[+-]?\d+/.exec(t); return m ? parseInt(m[0], 10) : 0;
    };
    for (let pass = 0; pass < 10000; pass++) {
      const start = ai; let stop = false;
      for (let k = 0; k < fmt.length && !stop; k++) {
        const c = fmt[k];
        if (c === '\\') { const r = escAt(fmt, k); out += r.s; k = r.end - 1; if (r.stop) stop = true; continue; }
        if (c !== '%') { out += c; continue; }
        if (fmt[k + 1] === '%') { out += '%'; k++; continue; }
        const m = /^%([-+ #0]*)(\*|\d+)?(?:\.(\*|\d*))?([diouxXfFeEgGcsbq])/.exec(fmt.slice(k));
        if (!m) { io.err.write(`${this.ep()}: printf: \`${fmt[k + 1] || ''}': invalid format character\n`); st = 1; stop = true; break; }
        k += m[0].length - 1;
        let [, flags, width, prec, conv] = m;
        if (width === '*') width = String(num(next())); if (prec === '*') prec = String(num(next())); if (prec === '') prec = '0';
        const a = next();
        switch (conv) {
          case 's': { let v = a ?? ''; if (prec !== undefined) v = [...v].slice(0, +prec).join(''); out += pad(v, flags, width); break; }
          case 'b': { const r = echoEsc(a ?? ''); out += pad(r.s, flags, width); if (r.stop) stop = true; break; }
          case 'c': out += pad((a ?? '').slice(0, 1), flags, width); break;
          case 'q': out += pad(/^[\w.\/-]+$/.test(a ?? '') ? a : "'" + (a ?? '').replace(/'/g, "'\\''") + "'", flags, width); break;
          default: out += fmtNum(num(a, 'fFeEgG'.includes(conv)), flags, width, prec, conv);
        }
      }
      if (stop || ai === start || ai >= args.length) break;
    }
    if (varName) this.setVar(varName, out); else io.out.write(out);
    return st;
  },
  read(argv, io) {
    let i = 1, raw = false, prompt = null, delim = '\n', nchars = null;
    while (i < argv.length && argv[i].startsWith('-') && argv[i].length > 1) {
      const o = argv[i++];
      for (let k = 1; k < o.length; k++) {
        const f = o[k];
        if (f === 'r') raw = true; else if (f === 's' || f === 'e') {}
        else if (f === 'p') { prompt = o.slice(k + 1) || argv[i++] || ''; break; }
        else if (f === 'n' || f === 'N') { nchars = +(o.slice(k + 1) || argv[i++]); break; }
        else if (f === 'd') { delim = (o.slice(k + 1) || argv[i++] || '')[0] || '\0'; break; }
        else if (f === 't' || f === 'u') { if (!o.slice(k + 1)) i++; break; }
        else { io.err.write(`${this.ep()}: read: -${f}: invalid option\nread: usage: read [-ers] [-a array] [-d delim] [-i text] [-n nchars] [-N nchars] [-p prompt] [-t timeout] [-u fd] [name ...]\n`); return 2; }
      }
    }
    const names = argv.slice(i); if (!names.length) names.push('REPLY');
    if (prompt !== null) io.err.write(prompt);
    const rd = io.in; let line = '', eof = true; const prot = [];
    for (;;) {
      const ch = rd.getc ? rd.getc() : null; if (ch === null) break;
      if (!raw && ch === '\\') { const nx = rd.getc(); if (nx === null) break; if (nx === '\n') continue; prot.push(line.length); line += nx; continue; }
      if (ch === delim) { eof = false; break; }
      line += ch; if (nchars !== null && line.length >= nchars) { eof = false; break; }
    }
    if (eof && line === '') { for (const nm of names) this.setVar(nm, ''); return 1; }
    const ifs = this.ifs(); const ws = [...ifs].filter(c => ' \t\n'.includes(c)), nws = [...ifs].filter(c => !' \t\n'.includes(c));
    const isW = c => ws.includes(c), isN = c => nws.includes(c);
    let p = 0; const L = line.length; const skipW = () => { while (p < L && isW(line[p])) p++; };
    skipW();
    names.forEach((nm, k) => {
      if (k === names.length - 1) {
        let rest = line.slice(p); let e = rest.length; while (e > 0 && isW(rest[e - 1])) e--; rest = rest.slice(0, e);
        if (nws.length && rest.length && isN(rest[rest.length - 1]) && names.length > 1) { const inner = rest.slice(0, -1); if (![...inner].some(isN)) rest = inner; }
        this.setVar(nm, rest); return;
      }
      const s = p; while (p < L && !isW(line[p]) && !isN(line[p])) p++;
      this.setVar(nm, line.slice(s, p)); skipW(); if (p < L && isN(line[p])) { p++; skipW(); }
    });
    return eof ? 1 : 0;
  },
  cd(argv, io) {
    if (argv.length > 2) { io.err.write(`${this.ep()}: cd: too many arguments\n`); return 1; }
    let t = argv[1];
    if (t === undefined || t === '') t = this.getVar('HOME');
    else if (t === '-') { t = this.vars.get('OLDPWD') || this.cwd; io.out.write(t + '\n'); }
    const p = normPath(t, this.cwd); const nd = this.fs.get(p);
    if (!nd) { io.err.write(`${this.ep()}: cd: ${argv[1]}: No such file or directory\n`); return 1; }
    if (nd.type !== 'dir') { io.err.write(`${this.ep()}: cd: ${argv[1]}: Not a directory\n`); return 1; }
    if (!(nd.mode & 0o100)) { io.err.write(`${this.ep()}: cd: ${argv[1]}: Permission denied\n`); return 1; }
    this.vars.set('OLDPWD', this.cwd); this.cwd = p; this.vars.set('PWD', p); return 0;
  },
  pwd(argv, io) { io.out.write(this.cwd + '\n'); return 0; },
  exit(argv, io) {
    let c = this.status;
    if (argv[1] !== undefined) { if (!/^[+-]?\d+$/.test(argv[1])) { io.err.write(`${this.ep()}: exit: ${argv[1]}: numeric argument required\n`); c = 2; } else c = parseInt(argv[1], 10); }
    throw new ExitSh(((c % 256) + 256) % 256);
  },
  return(argv, io) {
    if (!this.funcDepth && !this.sourcing) { io.err.write(`${this.ep()}: return: can only \`return' from a function or sourced script\n`); return 1; }
    let c = this.status; if (argv[1] !== undefined) { if (!/^[+-]?\d+$/.test(argv[1])) { io.err.write(`${this.ep()}: return: ${argv[1]}: numeric argument required\n`); c = 2; } else c = parseInt(argv[1], 10); }
    throw new RetSig(((c % 256) + 256) % 256);
  },
  break(argv, io) { if (!this.loopDepth) { io.err.write(`${this.ep()}: break: only meaningful in a \`for', \`while', or \`until' loop\n`); return 0; } throw new BreakSig(+(argv[1] || 1)); },
  continue(argv, io) { if (!this.loopDepth) { io.err.write(`${this.ep()}: continue: only meaningful in a \`for', \`while', or \`until' loop\n`); return 0; } throw new ContSig(+(argv[1] || 1)); },
  shift(argv, io) { const n = argv[1] === undefined ? 1 : +argv[1]; if (!(n >= 0) || n > this.pos.length) return 1; this.pos = this.pos.slice(n); return 0; },
  local(argv, io) {
    if (!this.locals.length) { io.err.write(`${this.ep()}: local: can only be used in a function\n`); return 1; }
    const fr = this.locals[this.locals.length - 1];
    for (const a of argv.slice(1)) {
      if (a.startsWith('-')) continue;
      const m = /^([A-Za-z_]\w*)(?:=([\s\S]*))?$/.exec(a); if (!m) { io.err.write(`${this.ep()}: local: \`${a}': not a valid identifier\n`); return 1; }
      if (!fr.has(m[1])) fr.set(m[1], this.vars.has(m[1]) ? this.vars.get(m[1]) : undefined);
      this.vars.set(m[1], m[2] ?? (fr.get(m[1]) !== undefined && this.vars.has(m[1]) ? '' : ''));
    }
    return 0;
  },
  export(argv, io) {
    const args = argv.slice(1).filter(a => a !== '-p' && a !== '-n');
    if (!args.length) { for (const k of [...this.exported].sort(cmpC)) if (this.vars.has(k)) io.out.write(`declare -x ${k}="${this.vars.get(k)}"\n`); return 0; }
    for (const a of args) { const m = /^([A-Za-z_]\w*)(?:=([\s\S]*))?$/.exec(a); if (!m) { io.err.write(`${this.ep()}: export: \`${a}': not a valid identifier\n`); return 1; } if (m[2] !== undefined) this.setVar(m[1], m[2]); this.exported.add(m[1]); }
    return 0;
  },
  unset(argv, io) { let fn = false; for (const a of argv.slice(1)) { if (a === '-f') { fn = true; continue; } if (a === '-v') continue; if (fn) this.funcs.delete(a); else { this.vars.delete(a); this.exported.delete(a); } } return 0; },
  set(argv, io) {
    const i = argv.indexOf('--');
    if (i >= 0) { this.pos = argv.slice(i + 1); return 0; }
    if (argv.length === 1) { for (const k of [...this.vars.keys()].sort(cmpC)) io.out.write(`${k}=${this.vars.get(k)}\n`); return 0; }
    const rest = argv.slice(1).filter(a => !/^[-+][a-zA-Z]+$/.test(a) && a !== '-o' && a !== '+o' && !['errexit', 'nounset', 'xtrace', 'pipefail'].includes(a));
    if (rest.length) this.pos = rest;
    return 0;
  },
  true() { return 0; }, false() { return 1; }, ':'() { return 0; },
  test(argv, io) { try { return testEval(argv.slice(1), this) ? 0 : 1; } catch (e) { if (e instanceof TestErr) { io.err.write(`${this.ep()}: test: ${e.message}\n`); return 2; } throw e; } },
  '['(argv, io) {
    if (argv[argv.length - 1] !== ']') { io.err.write(`${this.ep()}: [: missing \`]'\n`); return 2; }
    try { return testEval(argv.slice(1, -1), this) ? 0 : 1; } catch (e) { if (e instanceof TestErr) { io.err.write(`${this.ep()}: [: ${e.message}\n`); return 2; } throw e; }
  },
  source(argv, io) {
    if (!argv[1]) { io.err.write(`${this.ep()}: source: filename argument required\n`); return 2; }
    const p = normPath(argv[1], this.cwd); const nd = this.fs.get(p);
    if (!nd || nd.type !== 'file') { io.err.write(`${this.ep()}: ${argv[1]}: No such file or directory\n`); return 1; }
    const savePos = this.pos; if (argv.length > 2) this.pos = argv.slice(2); this.sourcing++;
    try { return this.runSrc(nd.data, io); } catch (e) { if (e instanceof RetSig) return e.code; throw e; } finally { this.sourcing--; if (argv.length > 2) this.pos = savePos; }
  },
  let(argv, io) { let v = 0; for (const a of argv.slice(1)) v = arithEval(a, this); return v !== 0 ? 0 : 1; },
  eval(argv, io) { return this.runSrc(argv.slice(1).join(' '), io); },
  declare(argv, io) {
    let exp = false;
    for (const a of argv.slice(1)) {
      if (/^[-+][a-zA-Z]+$/.test(a)) { if (a.includes('x')) exp = true; continue; }
      const m = /^([A-Za-z_]\w*)(?:=([\s\S]*))?$/.exec(a); if (!m) continue;
      if (m[2] !== undefined) this.setVar(m[1], m[2]); else if (!this.vars.has(m[1])) this.setVar(m[1], '');
      if (exp) this.exported.add(m[1]);
      if (this.locals.length) { const fr = this.locals[this.locals.length - 1]; if (!fr.has(m[1])) fr.set(m[1], undefined); }
    }
    return 0;
  },
  readonly(argv, io) { this.readonly = this.readonly || new Set(); for (const a of argv.slice(1)) { const m = /^([A-Za-z_]\w*)(?:=([\s\S]*))?$/.exec(a); if (!m) continue; if (m[2] !== undefined) this.vars.set(m[1], m[2]); this.readonly.add(m[1]); } return 0; },
  type(argv, io) {
    let st = 0;
    for (const a of argv.slice(1)) {
      if (this.funcs.has(a)) io.out.write(`${a} is a function\n`);
      else if (BUILTINS[a]) io.out.write(`${a} is a shell builtin\n`);
      else if (CMDS[a]) io.out.write(`${a} is /usr/bin/${a}\n`);
      else { io.err.write(`${this.ep()}: type: ${a}: not found\n`); st = 1; }
    }
    return st;
  },
  exec(argv, io) { if (argv.length < 2) return 0; const st = this.invoke(argv.slice(1), io); throw new ExitSh(st); },
  alias() { return 0; }, unalias() { return 0; }, trap() { return 0; }, wait() { return 0; }, umask(argv, io) { if (argv.length === 1) io.out.write('0022\n'); return 0; },
  hash() { return 0; }, shopt() { return 0; }, ulimit(argv, io) { io.out.write('unlimited\n'); return 0; },
  history(argv, io) { return 0; },
  jobs() { return 0; },
  getopts(argv, io) {
    const optstr = argv[1], vname = argv[2]; if (!optstr || !vname) { io.err.write(`${this.ep()}: getopts: usage: getopts optstring name [arg ...]\n`); return 2; }
    const args = argv.length > 3 ? argv.slice(3) : this.pos;
    let ind = parseInt(this.getVar('OPTIND') || '1', 10) || 1; let sub = this._optsub || 1;
    const a = args[ind - 1];
    if (a === undefined || a === '--' || a[0] !== '-' || a === '-') { if (a === '--') this.setVar('OPTIND', String(ind + 1)); this.setVar(vname, '?'); this._optsub = 1; return 1; }
    const c = a[sub]; let nextSub = sub + 1;
    const k = optstr.indexOf(c);
    const adv = () => { if (nextSub >= a.length) { this.setVar('OPTIND', String(ind + 1)); this._optsub = 1; } else this._optsub = nextSub; };
    if (k < 0 || c === ':') { this.setVar(vname, '?'); io.err.write(`${this.name}: illegal option -- ${c}\n`); adv(); return 0; }
    this.setVar(vname, c);
    if (optstr[k + 1] === ':') {
      if (nextSub < a.length) { this.setVar('OPTARG', a.slice(nextSub)); this.setVar('OPTIND', String(ind + 1)); this._optsub = 1; return 0; }
      const v = args[ind]; if (v === undefined) { this.setVar(vname, '?'); io.err.write(`${this.name}: option requires an argument -- ${c}\n`); this.setVar('OPTIND', String(ind + 1)); this._optsub = 1; return 0; }
      this.setVar('OPTARG', v); this.setVar('OPTIND', String(ind + 2)); this._optsub = 1; return 0;
    }
    adv(); return 0;
  },
};
BUILTINS['.'] = BUILTINS.source; BUILTINS.typeset = BUILTINS.declare;

/* ---------- grep ---------- */
function grepMain(argv, io) {
  const sh = this; const o = { pats: [] }; const files = []; let i = 1, noMore = false;
  const need = (f, v) => { if (v === undefined) { io.err.write(`grep: option requires an argument -- '${f}'\nUsage: grep [OPTION]... PATTERNS [FILE]...\nTry 'grep --help' for more information.\n`); return false; } return true; };
  const LONG = { 'ignore-case': 'i', 'invert-match': 'v', count: 'c', 'line-number': 'n', 'word-regexp': 'w', 'line-regexp': 'x', 'only-matching': 'o', 'files-with-matches': 'l', 'files-without-match': 'L', 'no-filename': 'h', 'with-filename': 'H', quiet: 'q', silent: 'q', 'extended-regexp': 'E', 'fixed-strings': 'F', 'basic-regexp': 'G', recursive: 'r', 'no-messages': 's' };
  const LONGA = { 'after-context': 'A', 'before-context': 'B', context: 'C', 'max-count': 'm', regexp: 'e', file: 'f' };
  const nonOpt = [];
  for (; i < argv.length; i++) {
    const a = argv[i];
    if (noMore || a === '-' || !a.startsWith('-')) { nonOpt.push(a); continue; }
    if (a === '--') { noMore = true; continue; }
    if (a.startsWith('--')) {
      const eq = a.indexOf('='); const k = eq < 0 ? a.slice(2) : a.slice(2, eq); const v = eq < 0 ? undefined : a.slice(eq + 1);
      if (k === 'color' || k === 'colour') continue;
      if (LONG[k]) { o[LONG[k]] = true; continue; }
      if (LONGA[k]) { const val = v !== undefined ? v : argv[++i]; if (!need(k, val)) return 2; if (LONGA[k] === 'e') o.pats.push(val); else o[LONGA[k]] = val; continue; }
      io.err.write(`grep: unrecognized option '${a}'\nUsage: grep [OPTION]... PATTERNS [FILE]...\nTry 'grep --help' for more information.\n`); return 2;
    }
    for (let k = 1; k < a.length; k++) {
      const f = a[k];
      if ('ivcnwxolLhHqEFGrRsI'.includes(f)) { o[f === 'R' ? 'r' : f] = true; continue; }
      if (/[0-9]/.test(f)) { let j = k; while (j < a.length && /[0-9]/.test(a[j])) j++; o.C = a.slice(k, j); k = j - 1; continue; }
      if ('ABCmef'.includes(f)) { const v = a.slice(k + 1) || argv[++i]; if (!need(f, v)) return 2; if (f === 'e') o.pats.push(v); else o[f] = v; break; }
      io.err.write(`grep: invalid option -- '${f}'\nUsage: grep [OPTION]... PATTERNS [FILE]...\nTry 'grep --help' for more information.\n`); return 2;
    }
  }
  if (!o.pats.length) { if (!nonOpt.length) { io.err.write("Usage: grep [OPTION]... PATTERNS [FILE]...\nTry 'grep --help' for more information.\n"); return 2; } o.pats.push(nonOpt.shift()); }
  files.push(...nonOpt);
  const pats = o.pats.flatMap(p => p.split('\n'));
  let reSrc;
  try { reSrc = pats.map(p => o.F ? reEsc(p) : posixRe(p, !!o.E, 'grep')).map(s => `(?:${s})`).join('|'); }
  catch (e) { if (e instanceof ShErr) { io.err.write(e.message + '\n'); return 2; } throw e; }
  if (o.w) reSrc = `(?<![${WCH}])(?:${reSrc})(?![${WCH}])`;
  if (o.x) reSrc = `^(?:${reSrc})$`;
  const reG = new RegExp(reSrc, 'g' + (o.i ? 'i' : '')); const re1 = new RegExp(reSrc, o.i ? 'i' : '');
  const A = +(o.A ?? o.C ?? 0), B = +(o.B ?? o.C ?? 0), maxC = o.m !== undefined ? +o.m : Infinity;
  let list = files.length ? files : ['-'];
  if (o.r) { const ex = []; for (const f of (files.length ? files : ['.'])) { const p = normPath(f, sh.cwd); const nd = sh.fs.get(p); if (nd && nd.type === 'dir') { for (const k of sh.fs.tree(p)) if (sh.fs.get(k).type === 'file') ex.push((f === '.' ? '' : f.replace(/\/$/, '') + '/') + k.slice(p.length + 1)); } else ex.push(f); } list = ex.length ? ex : list; }
  const multi = o.H || (list.length > 1 && !o.h) || (o.r && !o.h);
  let any = false, err = false; let out = '';
  for (const f of list) {
    let data;
    if (f === '-') data = io.in.all();
    else {
      const p = normPath(f, sh.cwd); const nd = sh.fs.get(p);
      if (!nd) { if (!o.s) io.err.write(`grep: ${f}: No such file or directory\n`); err = true; continue; }
      if (nd.type === 'dir') { if (!o.s) io.err.write(`grep: ${f}: Is a directory\n`); err = true; continue; }
      data = nd.data;
      if (data.startsWith(EXE) || data.startsWith(OBJ)) { if (re1.test(data)) { out += `grep: ${f}: binary file matches\n`; any = true; } continue; }
    }
    const name = f === '-' ? '(standard input)' : f;
    const lines = splitLines(data); let count = 0, lastPrinted = -1, afterLeft = 0; const fileOut = [];
    for (let li = 0; li < lines.length; li++) {
      const ln = lines[li]; re1.lastIndex = 0;
      const m = re1.test(ln) !== !!o.v;
      if (m && count < maxC) {
        count++; any = true;
        if (o.q || o.l || o.L || o.c) { if (o.q && !o.c) break; continue; }
        if (B || A) { const from = Math.max(lastPrinted + 1, li - B); if (lastPrinted >= 0 && from > lastPrinted + 1) fileOut.push('--'); for (let k = from; k < li; k++) fileOut.push((multi ? name + '-' : '') + (o.n ? (k + 1) + '-' : '') + lines[k]); }
        const pre = (multi ? name + ':' : '') + (o.n ? (li + 1) + ':' : '');
        if (o.o) { if (!o.v) { reG.lastIndex = 0; let mm; while ((mm = reG.exec(ln))) { if (mm[0] === '') { reG.lastIndex++; continue; } fileOut.push(pre + mm[0]); } } }
        else fileOut.push(pre + ln);
        lastPrinted = li; afterLeft = A;
      } else if (afterLeft > 0 && !(o.q || o.l || o.L || o.c)) {
        if (count >= maxC && m) { afterLeft = 0; continue; }
        fileOut.push((multi ? name + '-' : '') + (o.n ? (li + 1) + '-' : '') + ln); lastPrinted = li; afterLeft--;
      }
      if (count >= maxC && afterLeft === 0) break;
    }
    if (o.q) { if (any) break; continue; }
    if (o.l) { if (count) out += name + '\n'; continue; }
    if (o.L) { if (!count) out += name + '\n'; continue; }
    if (o.c) { out += (multi ? name + ':' : '') + count + '\n'; continue; }
    if (fileOut.length) { if ((A || B) && out && !out.endsWith('--\n') && lastPrinted >= 0) out += '--\n'; out += fileOut.join('\n') + '\n'; }
  }
  io.out.write(out);
  if (o.L) return out ? 0 : 1;
  if (err && !(o.q && any)) return 2;
  return any ? 0 : 1;
}

/* ---------- sed (simplifié) ---------- */
function sedMain(argv, io) {
  const sh = this; let quiet = false, ere = false, inplace = false; const scripts = [], files = [];
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-n' || a === '--quiet' || a === '--silent') quiet = true;
    else if (a === '-E' || a === '-r' || a === '--regexp-extended') ere = true;
    else if (a === '-i' || a.startsWith('-i')) inplace = true;
    else if (a === '-e') scripts.push(argv[++i] ?? '');
    else if (/^-[nEr]+$/.test(a)) { if (a.includes('n')) quiet = true; if (/[Er]/.test(a)) ere = true; }
    else if (a.startsWith('-') && a !== '-') { io.err.write(`sed: invalid option -- '${a[1]}'\n`); return 1; }
    else if (!scripts.length) scripts.push(a); else files.push(a);
  }
  if (!scripts.length) { io.err.write('Usage: sed [OPTION]... {script-only-if-no-other-script} [input-file]...\n'); return 1; }
  const src = scripts.join('\n'); const cmds = []; let i = 0;
  const err = m => { throw new ShErr(`sed: -e expression #1, char ${i}: ${m}`); };
  const skipWs = () => { while (i < src.length && /[ \t]/.test(src[i])) i++; };
  const readRe = d => { let s = ''; while (i < src.length && src[i] !== d) { if (src[i] === '\\' && src[i + 1] === d) { s += d; i += 2; continue; } if (src[i] === '\\') { s += src[i] + (src[i + 1] ?? ''); i += 2; continue; } s += src[i++]; } if (src[i] !== d) err(`unterminated \`s' command`); i++; return s; };
  const addr = () => {
    skipWs();
    if (/\d/.test(src[i] || '')) { let s = ''; while (/\d/.test(src[i] || '')) s += src[i++]; return { n: +s }; }
    if (src[i] === '$') { i++; return { last: true }; }
    if (src[i] === '/') { i++; const r = readRe('/'); let fl = ''; if (src[i] === 'I') { fl = 'i'; i++; } return { re: new RegExp(posixRe(r, ere, 'sed'), fl) }; }
    return null;
  };
  try {
    while (i < src.length) {
      skipWs(); if (src[i] === ';' || src[i] === '\n') { i++; continue; }
      const a1 = addr(); let a2 = null; if (a1 && src[i] === ',') { i++; a2 = addr(); if (!a2) err('unexpected `,\''); }
      skipWs(); let neg = false; if (src[i] === '!') { neg = true; i++; skipWs(); }
      const c = src[i++];
      const cmd = { a1, a2, neg, c, active: false };
      if (c === 's') {
        const d = src[i++]; const re = readRe(d); const rep = readRe(d); let flags = '';
        while (i < src.length && /[gpiI0-9w]/.test(src[i])) flags += src[i++];
        cmd.re = new RegExp(posixRe(re, ere, 'sed'), (flags.includes('g') ? 'g' : '') + (/[iI]/.test(flags) ? 'i' : '')); cmd.rep = rep; cmd.p = flags.includes('p'); cmd.nth = +(flags.match(/\d+/) || [0])[0];
      } else if (c === 'y') { const d = src[i++]; cmd.from = readRe(d); cmd.to = readRe(d); }
      else if (c === 'a' || c === 'i' || c === 'c') { if (src[i] === '\\') i++; if (src[i] === '\n') i++; skipWs(); let t = ''; while (i < src.length && src[i] !== '\n') t += src[i++]; cmd.text = t; }
      else if (!'pdqP='.includes(c)) err(`unknown command: \`${c}'`);
      cmds.push(cmd); skipWs();
      if (src[i] === '}') i++;
    }
  } catch (e) { if (e instanceof ShErr) { io.err.write(e.message + '\n'); return 1; } throw e; }
  const process = (data) => {
    const lines = splitLines(data); let out = '';
    for (const c of cmds) c.active = false;
    for (let li = 0; li < lines.length; li++) {
      let ps = lines[li]; const isLast = li === lines.length - 1; let del = false, quit = false; let after = '';
      const hit = a => a.n !== undefined ? li + 1 === a.n : a.last ? isLast : a.re.test(ps);
      for (const c of cmds) {
        let sel = true;
        if (c.a1 && !c.a2) sel = hit(c.a1);
        else if (c.a1 && c.a2) { if (c.active) { sel = true; if (c.a2.n !== undefined ? li + 1 >= c.a2.n : hit(c.a2)) c.active = false; } else if (hit(c.a1)) { sel = true; c.active = !(c.a2.n !== undefined && li + 1 >= c.a2.n); } else sel = false; }
        if (c.neg) sel = !sel;
        if (!sel) continue;
        if (c.c === 's') {
          let k = 0; const rep = (m, ...g) => { k++; if (c.nth && k !== c.nth) return m; return c.rep.replace(/\\([0-9&n\\])|&/g, (x, d) => x === '&' ? m : d === '&' ? '&' : d === 'n' ? '\n' : d === '\\' ? '\\' : (g[+d - 1] ?? '')); };
          const before = ps; ps = c.nth ? ps.replace(new RegExp(c.re.source, c.re.flags.includes('g') ? c.re.flags : c.re.flags + 'g'), rep) : ps.replace(c.re, rep);
          if (c.p && ps !== before) out += ps + '\n';
        } else if (c.c === 'y') { ps = [...ps].map(ch => { const j = c.from.indexOf(ch); return j >= 0 ? c.to[j] : ch; }).join(''); }
        else if (c.c === 'p') out += ps + '\n';
        else if (c.c === 'P') out += ps.split('\n')[0] + '\n';
        else if (c.c === '=') out += (li + 1) + '\n';
        else if (c.c === 'd') { del = true; break; }
        else if (c.c === 'q') { quit = true; break; }
        else if (c.c === 'a') after += c.text + '\n';
        else if (c.c === 'i') out += c.text + '\n';
        else if (c.c === 'c') { out += c.text + '\n'; del = true; break; }
      }
      if (!del && !quiet) out += ps + '\n';
      out += after;
      if (quit) break;
    }
    return out;
  };
  let st = 0;
  if (inplace) { for (const f of files) { const d = sh.readArg(f, 'sed', io); if (d === null) { st = 2; continue; } sh.fs.write(normPath(f, sh.cwd), process(d), false); } return st; }
  const { res, st: s2 } = inputs(sh, files, 'sed', io);
  io.out.write(process(res.map(r => r.data).join(''))); return s2 ? 2 : 0;
}

/* ---------- make ---------- */
class MakeErr extends Error {}
function splitArgs(s) { const out = []; let d = 0, cur = ''; for (const c of s) { if (c === '(' || c === '{') d++; if (c === ')' || c === '}') d--; if (c === ',' && d === 0) { out.push(cur); cur = ''; continue; } cur += c; } out.push(cur); return out; }
const words = s => s.split(/\s+/).filter(Boolean);
function matchPct(pat, w) { const k = pat.indexOf('%'); if (k < 0) return pat === w ? '' : null; const a = pat.slice(0, k), b = pat.slice(k + 1); if (w.length >= a.length + b.length && w.startsWith(a) && w.endsWith(b)) return w.slice(a.length, w.length - b.length); return null; }
function patsubst(pat, rep, w) { const st = matchPct(pat, w); if (st === null) return w; return rep.includes('%') ? rep.replace('%', st) : rep; }
class Make {
  constructor(sh, io, name, o) {
    this.sh = sh; this.io = io; this.name = name || 'Makefile'; this.o = o; this.vars = new Map(); this.rules = new Map(); this.patterns = []; this.phony = new Set(); this.defaultGoal = null; this.done = new Map(); this.cmds = 0;
    const def = { CC: 'cc', CXX: 'g++', RM: 'rm -f', MAKE: 'make', SHELL: '/bin/sh', CFLAGS: '', CPPFLAGS: '', LDFLAGS: '', LDLIBS: '', TARGET_ARCH: '', OUTPUT_OPTION: '-o $@', 'COMPILE.c': '$(CC) $(CFLAGS) $(CPPFLAGS) $(TARGET_ARCH) -c', 'LINK.o': '$(CC) $(LDFLAGS) $(TARGET_ARCH)' };
    for (const [k, v] of Object.entries(def)) this.vars.set(k, { v, rec: true });
    for (const k of sh.exported) if (sh.vars.has(k) && !this.vars.has(k)) this.vars.set(k, { v: sh.vars.get(k), rec: false });
    this.builtin = [{ target: '%.o', prereqs: ['%.c'], recipe: [{ text: '$(COMPILE.c) $(OUTPUT_OPTION) $<', line: 0 }], line: 0 }];
  }
  exists(t) { return !!this.sh.fs.get(normPath(t, this.sh.cwd)); }
  mtime(t) { const nd = this.sh.fs.get(normPath(t, this.sh.cwd)); return nd ? nd.mtime : null; }
  assign(name, op, value) {
    name = this.expand(name).trim(); const ex = this.vars.get(name);
    if (op === '=') this.vars.set(name, { v: value, rec: true });
    else if (op === ':=' || op === '::=' || op === ':::=') this.vars.set(name, { v: this.expand(value), rec: false });
    else if (op === '+=') { if (ex) this.vars.set(name, { v: (ex.v ? ex.v + ' ' : '') + (ex.rec ? value : this.expand(value)), rec: ex.rec }); else this.vars.set(name, { v: value, rec: true }); }
    else if (op === '?=') { if (!ex) this.vars.set(name, { v: value, rec: true }); }
    else if (op === '!=') this.vars.set(name, { v: this.shellOut(this.expand(value)), rec: false });
  }
  shellOut(cmd) { const sink = new Sink(); this.sh.child({}).runSrc(cmd, { in: new Reader(''), out: sink, err: this.io.err }); return sink.text().replace(/\n+$/, '').replace(/\n/g, ' '); }
  parse(text) {
    const raw = text.split('\n'); let cur = null;
    for (let li = 0; li < raw.length; li++) {
      let line = raw[li].replace(/\r$/, ''); const lineNo = li + 1;
      while (line.endsWith('\\') && li + 1 < raw.length) { li++; line = line.slice(0, -1) + (line.startsWith('\t') ? '\\\n' : ' ') + raw[li].replace(/\r$/, '').replace(/^\s+/, ''); }
      if (line.startsWith('\t')) {
        if (cur) { cur.recipe.push({ text: line.slice(1).replace(/\\\n/g, ' '), line: lineNo }); continue; }
        if (line.trim() === '' || line.trim().startsWith('#')) continue;
        throw new MakeErr(`${this.name}:${lineNo}: *** recipe commences before first target.  Stop.`);
      }
      const nc = line.replace(/(^|[^\\])#.*$/, '$1');
      if (nc.trim() === '') continue;
      const m = /^\s*(?:override\s+|export\s+)?([^\s:#=+?!]+)\s*(:{1,3}=|\+=|\?=|!=|=)\s*(.*)$/.exec(nc);
      if (m) { cur = null; this.assign(m[1], m[2], m[3]); continue; }
      if (/^\s*(-?include|sinclude|vpath|export|unexport)\b/.test(nc)) { cur = null; continue; }
      if (/^\s*(ifeq|ifneq|ifdef|ifndef|else|endif|define|endef)\b/.test(nc)) throw new MakeErr(`${this.name}:${lineNo}: *** les conditionnelles (ifeq, ifdef...) ne sont pas gérées par ce simulateur.  Stop.`);
      const ci = this.ruleColon(nc);
      if (ci >= 0) {
        const tgt = this.expand(nc.slice(0, ci)).trim(); let rest = nc.slice(ci + 1); if (rest[0] === ':') rest = rest.slice(1);
        let inline = null; const si = rest.indexOf(';'); if (si >= 0) { inline = rest.slice(si + 1).trim(); rest = rest.slice(0, si); }
        if (/^\s*[A-Za-z_]\w*\s*(:?=|\+=|\?=)/.test(rest)) { cur = null; continue; }
        const targets = words(tgt), prereqs = words(this.expand(rest));
        if (!targets.length) throw new MakeErr(`${this.name}:${lineNo}: *** missing target pattern.  Stop.`);
        cur = this.addRule(targets, prereqs, lineNo);
        if (inline) cur.recipe.push({ text: inline, line: lineNo });
        continue;
      }
      const lead = /^( +)/.exec(line);
      if (lead && lead[1].length === 8) throw new MakeErr(`${this.name}:${lineNo}: *** missing separator (did you mean TAB instead of 8 spaces?).  Stop.`);
      throw new MakeErr(`${this.name}:${lineNo}: *** missing separator.  Stop.`);
    }
    for (const r of this.rules.values()) {
      const withR = r.groups.filter(g => g.recipe.length);
      if (withR.length > 1) { const a = withR[withR.length - 2], b = withR[withR.length - 1]; this.io.err.write(`${this.name}:${b.line}: warning: overriding recipe for target '${r.name}'\n${this.name}:${a.line}: warning: ignoring old recipe for target '${r.name}'\n`); }
      r.recipe = withR.length ? withR[withR.length - 1].recipe : null;
    }
  }
  ruleColon(s) { let d = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '$' && (s[i + 1] === '(' || s[i + 1] === '{')) { d++; i++; continue; } if ((c === ')' || c === '}') && d) { d--; continue; } if (c === ':' && d === 0 && s[i + 1] !== '=') return i; } return -1; }
  addRule(targets, prereqs, line) {
    const group = { prereqs, recipe: [], line };
    for (const t of targets) {
      if (t === '.PHONY') { prereqs.forEach(p => this.phony.add(p)); continue; }
      const sm = /^\.([A-Za-z0-9]+)\.([A-Za-z0-9]+)$/.exec(t);
      if (sm && !prereqs.length) { this.patterns.unshift({ target: '%.' + sm[2], prereqs: ['%.' + sm[1]], recipe: group.recipe, line }); continue; }
      if (/^\.[A-Z_]+$/.test(t)) continue;
      if (t.includes('%')) { this.patterns.unshift({ target: t, prereqs, recipe: group.recipe, line }); continue; }
      let r = this.rules.get(t);
      if (!r) { r = { name: t, prereqs: [], groups: [], line }; this.rules.set(t, r); }
      r.prereqs.push(...prereqs); r.groups.push(group);
      if (!this.defaultGoal) this.defaultGoal = t;
    }
    return group;
  }
  expand(s, auto, depth = 0) {
    if (depth > 40) throw new MakeErr(`${this.name}: *** Recursive variable references itself (eventually).  Stop.`);
    let out = '';
    for (let i = 0; i < s.length; i++) {
      const c = s[i]; if (c !== '$') { out += c; continue; }
      const d = s[i + 1]; if (d === undefined) break;
      if (d === '$') { out += '$'; i++; continue; }
      if (d === '(' || d === '{') {
        const close = d === '(' ? ')' : '}'; let dep = 1, j = i + 2;
        for (; j < s.length; j++) { if (s[j] === d) dep++; else if (s[j] === close && --dep === 0) break; }
        if (j >= s.length) throw new MakeErr(`${this.name}: *** unterminated variable reference.  Stop.`);
        out += this.ref(s.slice(i + 2, j), auto, depth); i = j; continue;
      }
      out += this.ref(d, auto, depth); i++;
    }
    return out;
  }
  ref(inner, auto, depth) {
    const fm = /^(wildcard|patsubst|subst|notdir|dir|basename|suffix|addprefix|addsuffix|filter|filter-out|sort|strip|words|word|firstword|lastword|shell|foreach|join|abspath|realpath|info|warning|error|if|or|and)\s([\s\S]*)$/.exec(inner);
    if (fm) return this.func(fm[1], fm[2], auto, depth);
    const sm = /^([^:=]+):([^=]*)=(.*)$/.exec(inner);
    if (sm) { const val = this.ref(this.expand(sm[1], auto, depth + 1), auto, depth + 1); const from = this.expand(sm[2], auto, depth + 1), to = this.expand(sm[3], auto, depth + 1); return words(val).map(w => from.includes('%') ? patsubst(from, to, w) : (w.endsWith(from) ? w.slice(0, w.length - from.length) + to : w)).join(' '); }
    const name = this.expand(inner, auto, depth + 1);
    if (auto) {
      if (Object.prototype.hasOwnProperty.call(auto, name)) return auto[name];
      const dm = /^([@<^?*+])([DF])$/.exec(name);
      if (dm) return words(auto[dm[1]] || '').map(w => dm[2] === 'D' ? (w.includes('/') ? dirOf(w) : '.') : baseOf(w)).join(' ');
    }
    const v = this.vars.get(name); if (!v) return '';
    return v.rec ? this.expand(v.v, auto, depth + 1) : v.v;
  }
  func(fn, argstr, auto, depth) {
    const raw = splitArgs(argstr); const A = k => this.expand(raw[k] ?? '', auto, depth + 1);
    switch (fn) {
      case 'wildcard': return words(A(0)).flatMap(p => hasGlob(p) ? this.sh.glob(p) : (this.exists(p) ? [p] : [])).join(' ');
      case 'patsubst': { const p = A(0).trim(), r = A(1).trim(); return words(A(2)).map(w => patsubst(p, r, w)).join(' '); }
      case 'subst': return A(2).split(A(0)).join(A(1));
      case 'notdir': return words(A(0)).map(baseOf).join(' ');
      case 'dir': return words(A(0)).map(w => w.includes('/') ? w.slice(0, w.lastIndexOf('/') + 1) : './').join(' ');
      case 'basename': return words(A(0)).map(w => w.replace(/\.[^./]*$/, '')).join(' ');
      case 'suffix': return words(A(0)).map(w => (/\.[^./]*$/.exec(w) || [''])[0]).filter(Boolean).join(' ');
      case 'addprefix': return words(A(1)).map(w => A(0).trim() + w).join(' ');
      case 'addsuffix': return words(A(1)).map(w => w + A(0).trim()).join(' ');
      case 'filter': { const ps = words(A(0)); return words(A(1)).filter(w => ps.some(p => matchPct(p, w) !== null)).join(' '); }
      case 'filter-out': { const ps = words(A(0)); return words(A(1)).filter(w => !ps.some(p => matchPct(p, w) !== null)).join(' '); }
      case 'sort': return [...new Set(words(A(0)))].sort(cmpC).join(' ');
      case 'strip': return words(A(0)).join(' ');
      case 'words': return String(words(A(0)).length);
      case 'word': return words(A(1))[+A(0) - 1] || '';
      case 'firstword': return words(A(0))[0] || '';
      case 'lastword': { const w = words(A(0)); return w[w.length - 1] || ''; }
      case 'join': { const a = words(A(0)), b = words(A(1)); return Array.from({ length: Math.max(a.length, b.length) }, (_, k) => (a[k] || '') + (b[k] || '')).join(' '); }
      case 'abspath': case 'realpath': return words(A(0)).map(w => normPath(w, this.sh.cwd)).join(' ');
      case 'shell': return this.shellOut(A(0));
      case 'foreach': { const v = A(0).trim(); const old = this.vars.get(v); const res = words(A(1)).map(w => { this.vars.set(v, { v: w, rec: false }); return this.expand(raw[2] ?? '', auto, depth + 1); }); if (old) this.vars.set(v, old); else this.vars.delete(v); return res.join(' '); }
      case 'if': return A(0).trim() ? A(1) : A(2);
      case 'or': for (let k = 0; k < raw.length; k++) { const v = A(k).trim(); if (v) return v; } return '';
      case 'and': { let v = ''; for (let k = 0; k < raw.length; k++) { v = A(k).trim(); if (!v) return ''; } return v; }
      case 'info': this.io.out.write(A(0) + '\n'); return '';
      case 'warning': this.io.err.write(`${this.name}: ${A(0)}\n`); return '';
      case 'error': throw new MakeErr(`${this.name}: *** ${A(0)}.  Stop.`);
    }
    return '';
  }
  resolve(t) {
    const ex = this.rules.get(t);
    let prereqs = ex ? ex.prereqs.slice() : [], recipe = ex && ex.recipe, stem = '', found = !!ex;
    if (!recipe || !recipe.length) {
      for (const p of [...this.patterns, ...this.builtin]) {
        const st = matchPct(p.target, t); if (st === null) continue;
        const pre = p.prereqs.map(x => x.replace('%', st));
        if (pre.every(x => this.exists(x) || this.rules.has(x))) { prereqs = pre.concat(prereqs); recipe = p.recipe; stem = st; found = true; break; }
      }
    }
    return found ? { prereqs, recipe: recipe || [], stem } : null;
  }
  build(t, parent, stack) {
    if (this.done.has(t)) return this.done.get(t);
    if (stack.includes(t)) { this.io.err.write(`make: Circular ${stack[stack.length - 1]} <- ${t} dependency dropped.\n`); return { changed: false }; }
    this.sh.tick();
    const r = this.resolve(t);
    if (!r) {
      if (this.exists(t)) { const res = { changed: false }; this.done.set(t, res); return res; }
      throw new MakeErr(`make: *** No rule to make target '${t}'${parent ? `, needed by '${parent}'` : ''}.  Stop.`);
    }
    let anyChanged = false; const newer = []; const tm = this.mtime(t);
    for (const p of [...new Set(r.prereqs)]) {
      const pr = this.build(p, t, stack.concat(t));
      if (pr.changed || this.phony.has(p)) anyChanged = true;
      const pm = this.mtime(p); if (pm === null || tm === null || pm > tm) newer.push(p);
    }
    const phony = this.phony.has(t);
    const need = this.o.always || phony || tm === null || anyChanged || newer.length > 0;
    let changed = false;
    if (need && r.recipe.length) { this.runRecipe(t, r, newer); changed = true; }
    else if (need) changed = tm === null || anyChanged;
    const res = { changed }; this.done.set(t, res); return res;
  }
  runRecipe(t, r, newer) {
    const uniq = [...new Set(r.prereqs)];
    const auto = { '@': t, '<': r.prereqs[0] || '', '^': uniq.join(' '), '+': r.prereqs.join(' '), '?': newer.join(' '), '*': r.stem };
    for (const ln of r.recipe) {
      let cmd = this.expand(ln.text, auto); let silent = this.o.silent, ignore = false;
      for (;;) { const c = cmd[0]; if (c === '@') silent = true; else if (c === '-') ignore = true; else if (c === '+' || c === ' ' || c === '\t') {} else break; cmd = cmd.slice(1); }
      if (!cmd.trim()) continue;
      if (!silent || this.o.dry) this.io.out.write(cmd + '\n');
      this.cmds++;
      if (this.o.dry) continue;
      let st;
      try { st = this.sh.child({ name: '/bin/sh' }).runSrc(cmd, { in: new Reader(''), out: this.io.out, err: this.io.err }); }
      catch (e) { if (e instanceof ExitSh) st = e.code; else throw e; }
      if (st !== 0) {
        const loc = `${this.name}:${ln.line}: ${t}`;
        if (ignore) { this.io.err.write(`make: [${loc}] Error ${st} (ignored)\n`); continue; }
        throw new MakeErr(`make: *** [${loc}] Error ${st}`);
      }
    }
  }
  goal(t) {
    const before = this.cmds;
    this.build(t, null, []);
    if (this.cmds === before) {
      const r = this.resolve(t);
      if (r && r.recipe.length && !this.phony.has(t)) this.io.out.write(`make: '${t}' is up to date.\n`);
      else this.io.out.write(`make: Nothing to be done for '${t}'.\n`);
    }
  }
}
function makeMain(argv, io) {
  const sh = this; let file = null; const o = { dry: false, silent: false, always: false }; const goals = [], cmdVars = []; let dir = null;
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-f' || a === '--file' || a === '--makefile') file = argv[++i];
    else if (a.startsWith('-f') && a.length > 2) file = a.slice(2);
    else if (a === '-n' || a === '--dry-run' || a === '--just-print') o.dry = true;
    else if (a === '-s' || a === '--silent' || a === '--quiet') o.silent = true;
    else if (a === '-B' || a === '--always-make') o.always = true;
    else if (a === '-C') dir = argv[++i];
    else if (/^-j\d*$/.test(a) || a === '-k' || a === '-w' || a === '--no-print-directory') {}
    else if (/^[A-Za-z_][\w.]*=/.test(a)) cmdVars.push(a);
    else if (a.startsWith('-')) { io.err.write(`make: invalid option -- '${a.slice(1)}'\n`); return 2; }
    else goals.push(a);
  }
  const saveCwd = sh.cwd; if (dir) sh.cwd = normPath(dir, sh.cwd);
  try {
    const cands = file ? [file] : ['GNUmakefile', 'makefile', 'Makefile']; let name = null, text = null;
    for (const c of cands) { const nd = sh.fs.get(normPath(c, sh.cwd)); if (nd && nd.type === 'file') { name = c; text = nd.data; break; } }
    if (file && text === null) { io.err.write(`make: ${file}: No such file or directory\nmake: *** No rule to make target '${file}'.  Stop.\n`); return 2; }
    const M = new Make(sh, io, name, o);
    try {
      if (text !== null) M.parse(text);
      for (const v of cmdVars) { const k = v.indexOf('='); M.vars.set(v.slice(0, k), { v: v.slice(k + 1), rec: false }); }
      if (!goals.length) {
        if (!M.defaultGoal) { io.err.write(text === null ? 'make: *** No targets specified and no makefile found.  Stop.\n' : 'make: *** No targets.  Stop.\n'); return 2; }
        goals.push(M.defaultGoal);
      }
      for (const g of goals) M.goal(g);
      return 0;
    } catch (e) { if (e instanceof MakeErr) { io.err.write(e.message + '\n'); return 2; } throw e; }
  } finally { sh.cwd = saveCwd; }
}

/* ---------- gcc ---------- */
function headersIn(sh) { const h = {}; for (const nm of sh.fs.list(sh.cwd)) { const nd = sh.fs.get(normPath(nm, sh.cwd)); if (nd.type === 'file' && nm.endsWith('.h')) h[nm] = nd.data; } return h; }
function gccMain(argv, io) {
  const sh = this; let out = null, compileOnly = false; const inputs = []; const cmd = baseOf(argv[0]);
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-o') { out = argv[++i]; if (out === undefined) { io.err.write(`${cmd}: error: missing filename after '-o'\n`); return 1; } }
    else if (a === '-c') compileOnly = true;
    else if (a.startsWith('-o')) out = a.slice(2);
    else if (a.startsWith('-')) {
      if (/^-(W[\w=-]*|O[0-3s]?|g\d?|std=\w+|I.*|l\w+|L.*|D.*|U.*|pedantic(-errors)?|ansi|m\w+|f[\w-]+|pthread|static|shared|fPIC|E|S|v|w|Werror)$/.test(a)) continue;
      io.err.write(`${cmd}: error: unrecognized command-line option '${a}'\n`); return 1;
    } else inputs.push(a);
  }
  if (!inputs.length) { io.err.write(`${cmd}: fatal error: no input files\ncompilation terminated.\n`); return 1; }
  if (compileOnly && out && inputs.length > 1) { io.err.write(`${cmd}: fatal error: cannot specify '-o' with '-c', '-S' or '-E' with multiple files\ncompilation terminated.\n`); return 1; }
  const headers = headersIn(sh); const units = []; let bad = false;
  for (const f of inputs) {
    const nd = sh.fs.get(normPath(f, sh.cwd));
    if (!nd || nd.type !== 'file') { io.err.write(`${cmd}: error: ${f}: No such file or directory\n`); bad = true; continue; }
    if (f.endsWith('.c')) {
      try { CI.compile([{ name: f, text: nd.data }], { headers, strict: true }); }
      catch (e) {
        if (e instanceof CI.CError) { io.err.write(e.message.startsWith('fatal error') ? `${e.file}:${e.lineNo}:10: ${e.message}\ncompilation terminated.\n` : `${e.file}:${e.lineNo}: erreur: ${e.message}\n`); return 1; }
        throw e;
      }
      units.push({ name: f, text: nd.data });
    } else if (f.endsWith('.o')) {
      if (!nd.data.startsWith(OBJ)) { io.err.write(`/usr/bin/ld:${f}: file format not recognized; treating as linker script\n/usr/bin/ld:${f}:1: syntax error\ncollect2: error: ld returned 1 exit status\n`); return 1; }
      const info = JSON.parse(nd.data.slice(OBJ.length)); units.push(...info.units);
    } else if (f.endsWith('.h')) continue;
    else { io.err.write(`/usr/bin/ld:${f}: file format not recognized; treating as linker script\ncollect2: error: ld returned 1 exit status\n`); return 1; }
  }
  if (bad) { if (!units.length) io.err.write(`${cmd}: fatal error: no input files\ncompilation terminated.\n`); return 1; }
  if (compileOnly) {
    for (const u of units) { const o = out || baseOf(u.name).replace(/\.c$/, '.o'); const e = sh.fs.write(normPath(o, sh.cwd), OBJ + JSON.stringify({ units: [u], headers }), false); if (e) { io.err.write(`${cmd}: fatal error: ${o}: ${e}\n`); return 1; } }
    return 0;
  }
  let prog;
  try { prog = CI.compile(units, { headers, separate: true }); }
  catch (e) { if (e instanceof CI.CError) { io.err.write(`${e.file}:${e.lineNo}: erreur: ${e.message}\n`); return 1; } throw e; }
  const defs = new Map(); for (const d of prog.decls) if (d.k === 'fdef') defs.set(d.name, (defs.get(d.name) || 0) + 1);
  for (const [k, n] of defs) if (n > 1) { io.err.write(`/usr/bin/ld: multiple definition of \`${k}'\ncollect2: error: ld returned 1 exit status\n`); return 1; }
  if (!defs.has('main')) { io.err.write("/usr/bin/ld: /usr/lib/x86_64-linux-gnu/crt1.o: in function `_start':\n(.text+0x1b): undefined reference to `main'\ncollect2: error: ld returned 1 exit status\n"); return 1; }
  const exe = out || 'a.out'; const p = normPath(exe, sh.cwd);
  const e = sh.fs.write(p, EXE + JSON.stringify({ units, headers }), false); if (e) { io.err.write(`/usr/bin/ld: cannot open output file ${exe}: ${e}\ncollect2: error: ld returned 1 exit status\n`); return 1; }
  sh.fs.get(p).mode = 0o755;
  return 0;
}

/* ---------- commandes simulées ---------- */
function fileList(sh, p, prefix) { const res = []; const nd = sh.fs.get(p); res.push({ p, rel: prefix, nd }); if (nd.type === 'dir') for (const nm of sh.fs.list(p)) res.push(...fileList(sh, p === '/' ? '/' + nm : p + '/' + nm, prefix.replace(/\/$/, '') + '/' + nm)); return res; }
function lsDate(ms) { const d = new Date(ms + TZ); const old = Math.abs(T0 - ms) > 182 * 86400000; return `${EN_MON[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2)} ${old ? ' ' + d.getUTCFullYear() : String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0')}`; }
function chmodApply(mode, spec) {
  if (/^[0-7]{1,4}$/.test(spec)) return parseInt(spec, 8) & 0o7777;
  for (const part of spec.split(',')) {
    const m = /^([ugoa]*)([-+=])([rwxX]*)$/.exec(part); if (!m) return null;
    const who = m[1] || 'a'; let bits = 0; for (const c of m[3]) bits |= c === 'r' ? 4 : c === 'w' ? 2 : 1;
    let mask = 0; for (const w of who) { if (w === 'u' || w === 'a') mask |= bits << 6; if (w === 'g' || w === 'a') mask |= bits << 3; if (w === 'o' || w === 'a') mask |= bits; }
    let clear = 0; for (const w of who) { if (w === 'u' || w === 'a') clear |= 7 << 6; if (w === 'g' || w === 'a') clear |= 7 << 3; if (w === 'o' || w === 'a') clear |= 7; }
    if (m[2] === '+') mode |= mask; else if (m[2] === '-') mode &= ~mask; else mode = (mode & ~clear) | mask;
  }
  return mode;
}
const TAR = 'SIMTAR1\n';
const CMDS = {
  cat(argv, io) {
    const { o, args, bad } = getopt(argv, 'nbEAsTve', ''); if (bad) return badOpt('cat', bad, io);
    let st = 0, n = 0;
    for (const f of (args.length ? args : ['-'])) {
      const d = this.readArg(f, 'cat', io); if (d === null) { st = 1; continue; }
      if (o.n || o.b || o.E || o.A || o.e) { const ls = d.split('\n'); const last = ls.pop(); const outL = ls.map(l => ((o.n || o.b) && !(o.b && l === '') ? String(++n).padStart(6) + '\t' : '') + l + (o.E || o.A || o.e ? '$' : '')); io.out.write(outL.join('\n') + (ls.length ? '\n' : '') + (last ? ((o.n ? String(++n).padStart(6) + '\t' : '') + last) : '')); }
      else io.out.write(d);
    }
    return st;
  },
  grep: grepMain, egrep(argv, io) { return grepMain.call(this, [argv[0], '-E', ...argv.slice(1)], io); }, fgrep(argv, io) { return grepMain.call(this, [argv[0], '-F', ...argv.slice(1)], io); },
  sed: sedMain, make: makeMain, gcc: gccMain, cc: gccMain,
  wc(argv, io) {
    const { o, args, bad } = getopt(argv, 'lwcmL', '', { lines: { f: 'l' }, words: { f: 'w' }, bytes: { f: 'c' }, chars: { f: 'm' } }); if (bad) return badOpt('wc', bad, io);
    let sel = ['l', 'w', 'm', 'c'].filter(k => o[k]); if (!sel.length) sel = ['l', 'w', 'c'];
    const list = args.length ? args : ['-']; const rows = []; let st = 0; let regTotal = 0, nonReg = false;
    for (const f of list) {
      const d = this.readArg(f, 'wc', io); if (d === null) { st = 1; continue; }
      if (f === '-') nonReg = true; else regTotal += u8len(d);
      rows.push({ name: f === '-' ? '' : f, l: (d.match(/\n/g) || []).length, w: (d.match(/\S+/g) || []).length, c: u8len(d), m: [...d].length });
    }
    let width = 1;
    if (!(list.length === 1 && sel.length === 1)) { width = String(regTotal).length; if (nonReg) width = Math.max(width, 7); }
    if (rows.length > 1) { const t = { name: 'total', l: 0, w: 0, c: 0, m: 0 }; for (const r of rows) for (const k of 'lwcm') t[k] += r[k]; rows.push(t); }
    for (const r of rows) io.out.write(sel.map(k => String(r[k]).padStart(width)).join(' ') + (r.name ? ' ' + r.name : '') + '\n');
    return st;
  },
  head(argv, io) { return headTail.call(this, argv, io, true); },
  tail(argv, io) { return headTail.call(this, argv, io, false); },
  sort(argv, io) {
    const { o, args, bad } = getopt(argv, 'nrufbsdhVcMR', 'tko', { numeric: { f: 'n' }, reverse: { f: 'r' }, unique: { f: 'u' }, 'ignore-case': { f: 'f' }, 'field-separator': { f: 't', arg: true }, key: { f: 'k', arg: true } }); if (bad) return badOpt('sort', bad, io, 2);
    const { res, st } = inputs(this, args, 'sort', io); if (st && !res.length) return 2;
    let lines = splitLines(res.map(r => r.data.endsWith('\n') || !r.data ? r.data : r.data + '\n').join(''));
    const keys = (o['k*'] || []).map(k => { const m = /^(\d+)(?:\.(\d+))?([a-zA-Z]*)(?:,(\d+)(?:\.(\d+))?([a-zA-Z]*))?$/.exec(k); if (!m) return null; return { f1: +m[1], f2: m[4] ? +m[4] : null, opts: (m[3] || '') + (m[6] || '') }; });
    if (keys.some(k => !k)) { io.err.write(`sort: invalid field specification '${o.k}'\n`); return 2; }
    if (o.t !== undefined && o.t.length !== 1) { io.err.write('sort: multi-character tab \'' + o.t + "'\n"); return 2; }
    const fields = l => o.t !== undefined ? l.split(o.t) : (l.match(/\s*\S+/g) || ['']);
    const keyOf = (l, k) => { const fs = fields(l); const s = k.f1 - 1, e = k.f2 ? k.f2 : fs.length; let v = fs.slice(s, e).join(o.t !== undefined ? o.t : ''); if (o.b || k.opts.includes('b')) v = v.replace(/^\s+/, ''); return v; };
    const numOf = s => { const m = /^\s*([+-]?\d*\.?\d+(?:e[+-]?\d+)?|[+-]?\d+)/i.exec(s); return m ? parseFloat(m[1]) : 0; };
    const cmpStr = (a, b, fold) => { if (fold) { a = a.toUpperCase(); b = b.toUpperCase(); } return cmpC(a, b); };
    const cmpKey = (a, b, num, fold) => num ? (numOf(a) - numOf(b)) || 0 : cmpStr(a, b, fold);
    const cmp = (a, b) => {
      if (keys.length) { for (const k of keys) { const num = o.n || k.opts.includes('n'); const rev = k.opts.includes('r'); let c = cmpKey(keyOf(a, k), keyOf(b, k), num, o.f || k.opts.includes('f')); if (rev) c = -c; if (c) return c; } }
      else { const c = cmpKey(a, b, o.n, o.f); if (c) return c; }
      if (o.s || o.u) return 0;
      return cmpC(a, b);
    };
    lines = lines.map((l, i) => [l, i]).sort((x, y) => { const c = cmp(x[0], y[0]); return (o.r ? -c : c) || x[1] - y[1]; }).map(x => x[0]);
    if (o.u) { const u = []; for (const l of lines) if (!u.length || cmp(u[u.length - 1], l) !== 0) u.push(l); lines = u; }
    const text = joinLines(lines);
    if (o.o) { this.fs.write(normPath(o.o, this.cwd), text, false); return st ? 2 : 0; }
    io.out.write(text); return st ? 2 : 0;
  },
  uniq(argv, io) {
    const { o, args, bad } = getopt(argv, 'cdiuD', 'fs'); if (bad) return badOpt('uniq', bad, io);
    const d = args[0] && args[0] !== '-' ? this.readArg(args[0], 'uniq', io) : io.in.all(); if (d === null) return 1;
    const lines = splitLines(d); const out = []; let i = 0;
    const eq = (a, b) => o.i ? a.toLowerCase() === b.toLowerCase() : a === b;
    while (i < lines.length) { let j = i + 1; while (j < lines.length && eq(lines[j], lines[i])) j++; const n = j - i; if ((!o.d || n > 1) && (!o.u || n === 1)) out.push((o.c ? String(n).padStart(7) + ' ' : '') + lines[i]); i = j; }
    const text = joinLines(out);
    if (args[1]) this.fs.write(normPath(args[1], this.cwd), text, false); else io.out.write(text);
    return 0;
  },
  cut(argv, io) {
    const { o, args, bad } = getopt(argv, 's', 'dfcb', { delimiter: { f: 'd', arg: true }, fields: { f: 'f', arg: true }, characters: { f: 'c', arg: true }, bytes: { f: 'b', arg: true }, 'only-delimited': { f: 's' } }); if (bad) return badOpt('cut', bad, io);
    const spec = o.f ?? o.c ?? o.b;
    if (spec === undefined) { io.err.write("cut: you must specify a list of bytes, characters, or fields\nTry 'cut --help' for more information.\n"); return 1; }
    const d = o.d ?? '\t'; if (o.d !== undefined && [...o.d].length !== 1) { io.err.write("cut: the delimiter must be a single character\nTry 'cut --help' for more information.\n"); return 1; }
    const ranges = [];
    for (const part of spec.split(',')) { const m = /^(\d*)(-?)(\d*)$/.exec(part); if (!m || (!m[1] && !m[3])) { io.err.write(`cut: invalid field range\nTry 'cut --help' for more information.\n`); return 1; } const a = m[1] ? +m[1] : 1, b = m[2] ? (m[3] ? +m[3] : Infinity) : a; if (a < 1) { io.err.write("cut: fields and positions are numbered from 1\nTry 'cut --help' for more information.\n"); return 1; } ranges.push([a, b]); }
    const sel = k => ranges.some(([a, b]) => k >= a && k <= b);
    const { res, st } = inputs(this, args, 'cut', io); const out = [];
    for (const l of splitLines(res.map(r => r.data).join(''))) {
      if (o.f !== undefined) { if (!l.includes(d)) { if (!o.s) out.push(l); continue; } out.push(l.split(d).filter((_, k) => sel(k + 1)).join(d)); }
      else out.push([...l].filter((_, k) => sel(k + 1)).join(''));
    }
    io.out.write(joinLines(out)); return st;
  },
  tr(argv, io) {
    const { o, args, bad } = getopt(argv, 'dscC', ''); if (bad) return badOpt('tr', bad, io);
    if (!args.length || (!o.d && !o.s && args.length < 2)) { io.err.write(`tr: missing operand${args.length ? ` after '${args[0]}'\nTwo strings must be given when translating.` : ''}\nTry 'tr --help' for more information.\n`); return 1; }
    const expandSet = s => {
      const out = []; let i = 0;
      while (i < s.length) {
        if (s[i] === '[' && s[i + 1] === ':') { const e = s.indexOf(':]', i); const nm = s.slice(i + 2, e); const cls = { lower: 'abcdefghijklmnopqrstuvwxyz', upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', digit: '0123456789', space: ' \t\n\r\f\v', blank: ' \t', punct: '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~' }; let v = cls[nm]; if (nm === 'alpha') v = cls.upper + cls.lower; if (nm === 'alnum') v = cls.digit + cls.upper + cls.lower; if (v === undefined) throw new ShErr(`tr: invalid character class '${nm}'`); out.push(...v); i = e + 2; continue; }
        let c = s[i];
        if (c === '\\') { const r = escAt(s, i); c = r.s.length === 1 ? r.s : s[i + 1]; i = r.end; } else i++;
        if (s[i] === '-' && i + 1 < s.length) { let e = s[i + 1]; let ni = i + 2; if (e === '\\') { const r = escAt(s, i + 1); e = r.s; ni = r.end; } if (e.charCodeAt(0) < c.charCodeAt(0)) throw new ShErr(`tr: range-endpoints of '${c}-${e}' are in reverse collating sequence order`); for (let k = c.charCodeAt(0); k <= e.charCodeAt(0); k++) out.push(String.fromCharCode(k)); i = ni; continue; }
        out.push(c);
      }
      return out;
    };
    let s1, s2;
    try { s1 = expandSet(args[0]); s2 = args[1] !== undefined ? expandSet(args[1]) : null; } catch (e) { if (e instanceof ShErr) { io.err.write(e.message + '\n'); return 1; } throw e; }
    const inS1 = c => s1.includes(c) !== !!(o.c || o.C);
    let d = io.in.all(); let out = '';
    if (o.d) { for (const c of d) if (!inS1(c)) out += c; d = out; out = ''; if (o.s && s2) { let prev = null; for (const c of d) { if (c === prev && s2.includes(c)) continue; out += c; prev = c; } } else out = d; io.out.write(out); return 0; }
    if (s2) { const map = new Map(); s1.forEach((c, k) => map.set(c, s2[Math.min(k, s2.length - 1)])); for (const c of d) out += (o.c || o.C) ? (s1.includes(c) ? c : s2[s2.length - 1]) : (map.has(c) ? map.get(c) : c); }
    else out = d;
    if (o.s) { const sq = s2 || s1; let r = '', prev = null; for (const c of out) { if (c === prev && sq.includes(c)) continue; r += c; prev = c; } out = r; }
    io.out.write(out); return 0;
  },
  seq(argv, io) {
    let sep = '\n', eqw = false, fmt = null; const nums = [];
    for (let i = 1; i < argv.length; i++) { const a = argv[i]; if (a === '-s') sep = argv[++i] ?? ''; else if (a.startsWith('-s') && a.length > 2) sep = a.slice(2); else if (a === '-w') eqw = true; else if (a === '-f') fmt = argv[++i]; else nums.push(a); }
    if (!nums.length) { io.err.write("seq: missing operand\nTry 'seq --help' for more information.\n"); return 1; }
    if (nums.length > 3) { io.err.write(`seq: extra operand '${nums[3]}'\nTry 'seq --help' for more information.\n`); return 1; }
    for (const n of nums) if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(n)) { io.err.write(`seq: invalid floating point argument: '${n}'\nTry 'seq --help' for more information.\n`); return 1; }
    const v = nums.map(Number); const [first, inc, last] = v.length === 1 ? [1, 1, v[0]] : v.length === 2 ? [v[0], 1, v[1]] : v;
    if (inc === 0) { io.err.write("seq: invalid Zero increment value: '0'\nTry 'seq --help' for more information.\n"); return 1; }
    const dec = Math.max(...nums.map(n => (n.split('.')[1] || '').length));
    const out = []; for (let x = first, k = 0; inc > 0 ? x <= last + 1e-9 : x >= last - 1e-9; k++, x = first + k * inc) { if (out.length > 100000) break; out.push(dec ? x.toFixed(dec) : String(Math.round(x))); }
    if (eqw) { const w = Math.max(...out.map(s => s.length)); for (let k = 0; k < out.length; k++) out[k] = out[k].padStart(w, '0'); }
    if (out.length) io.out.write(out.join(sep) + '\n');
    return 0;
  },
  ls(argv, io) {
    const { o, args, bad } = getopt(argv, 'laA1RtrdhFSiG', '', { all: { f: 'a' }, 'almost-all': { f: 'A' }, color: { f: 'G' } }); if (bad) return badOpt('ls', bad, io, 2);
    const targets = args.length ? args : ['.']; const files = [], dirs = []; let st = 0;
    for (const t of targets) { const p = normPath(t, this.cwd); const nd = this.fs.get(p); if (!nd) { io.err.write(`ls: cannot access '${t}': No such file or directory\n`); st = 2; continue; } if (nd.type === 'dir' && !o.d) dirs.push({ name: t, p, nd }); else files.push({ name: t, p, nd }); }
    const sortE = arr => { arr.sort((a, b) => o.t ? (b.nd.mtime - a.nd.mtime) || cmpC(a.name, b.name) : o.S ? (b.nd.data || '').length - (a.nd.data || '').length || cmpC(a.name, b.name) : cmpC(a.name, b.name)); if (o.r) arr.reverse(); return arr; };
    const suffix = e => o.F ? (e.nd.type === 'dir' ? '/' : (e.nd.mode & 0o111) ? '*' : '') : '';
    const size = e => e.nd.type === 'dir' ? 4096 : u8len(e.nd.data);
    const longLines = list => { const ws = Math.max(1, ...list.map(e => String(size(e)).length)); const wl = Math.max(1, ...list.map(e => String(e.nd.type === 'dir' ? 2 : 1).length)); return list.map(e => `${modeStr(e.nd)} ${String(e.nd.type === 'dir' ? 2 : 1).padStart(wl)} alice alice ${String(size(e)).padStart(ws)} ${lsDate(e.nd.mtime)} ${e.name}${suffix(e)}`); };
    const show = list => o.l ? longLines(list) : list.map(e => e.name + suffix(e));
    let out = [];
    sortE(files); if (files.length) out.push(...show(files));
    sortE(dirs);
    const listDir = (d, header) => {
      let ents = this.fs.list(d.p).filter(nm => o.a || o.A || nm[0] !== '.').map(nm => ({ name: nm, p: d.p === '/' ? '/' + nm : d.p + '/' + nm, nd: this.fs.get(d.p === '/' ? '/' + nm : d.p + '/' + nm) }));
      if (o.a) ents = [{ name: '.', p: d.p, nd: d.nd }, { name: '..', p: dirOf(d.p), nd: this.fs.get(dirOf(d.p)) }, ...ents];
      sortE(ents);
      if (header) { if (out.length) out.push(''); out.push(d.name + ':'); }
      if (o.l) out.push('total ' + ents.reduce((s, e) => s + (e.nd.type === 'dir' ? 4 : Math.ceil(u8len(e.nd.data) / 4096) * 4), 0));
      out.push(...show(ents));
      if (o.R) for (const e of ents) if (e.nd.type === 'dir' && e.name !== '.' && e.name !== '..') listDir({ name: (d.name === '.' && !header ? '.' : d.name).replace(/\/$/, '') + '/' + e.name, p: e.p, nd: e.nd }, true);
    };
    dirs.forEach(d => listDir(d, files.length > 0 || dirs.length > 1 || targets.length > 1 || !!o.R));
    if (out.length) io.out.write(out.join('\n') + '\n');
    return st;
  },
  mkdir(argv, io) {
    const { o, args, bad } = getopt(argv, 'pv', 'm'); if (bad) return badOpt('mkdir', bad, io);
    if (!args.length) { io.err.write("mkdir: missing operand\nTry 'mkdir --help' for more information.\n"); return 1; }
    let st = 0;
    for (const a of args) {
      const p = normPath(a, this.cwd); const nd = this.fs.get(p);
      if (o.p) { if (nd && nd.type !== 'dir') { io.err.write(`mkdir: cannot create directory '${a}': File exists\n`); st = 1; continue; } const e = this.fs.mkdirp(p); if (e) { io.err.write(`mkdir: cannot create directory '${a}': ${e}\n`); st = 1; } else if (o.v && !nd) io.out.write(`mkdir: created directory '${a}'\n`); continue; }
      if (nd) { io.err.write(`mkdir: cannot create directory '${a}': File exists\n`); st = 1; continue; }
      const par = this.fs.get(dirOf(p)); if (!par || par.type !== 'dir') { io.err.write(`mkdir: cannot create directory '${a}': No such file or directory\n`); st = 1; continue; }
      this.fs.n.set(p, { type: 'dir', mode: o.m ? parseInt(o.m, 8) : 0o755, mtime: this.fs.tick() }); if (o.v) io.out.write(`mkdir: created directory '${a}'\n`);
    }
    return st;
  },
  rmdir(argv, io) {
    const { args } = getopt(argv, 'pv', ''); let st = 0;
    if (!args.length) { io.err.write("rmdir: missing operand\nTry 'rmdir --help' for more information.\n"); return 1; }
    for (const a of args) { const p = normPath(a, this.cwd); const nd = this.fs.get(p); if (!nd) { io.err.write(`rmdir: failed to remove '${a}': No such file or directory\n`); st = 1; continue; } if (nd.type !== 'dir') { io.err.write(`rmdir: failed to remove '${a}': Not a directory\n`); st = 1; continue; } if (this.fs.list(p).length) { io.err.write(`rmdir: failed to remove '${a}': Directory not empty\n`); st = 1; continue; } this.fs.remove(p); }
    return st;
  },
  rm(argv, io) {
    const { o, args, bad } = getopt(argv, 'rRfivd', '', { recursive: { f: 'r' }, force: { f: 'f' } }); if (bad) return badOpt('rm', bad, io);
    if (!args.length) { if (o.f) return 0; io.err.write("rm: missing operand\nTry 'rm --help' for more information.\n"); return 1; }
    let st = 0;
    for (const a of args) {
      const p = normPath(a, this.cwd); const nd = this.fs.get(p);
      if (!nd) { if (!o.f) { io.err.write(`rm: cannot remove '${a}': No such file or directory\n`); st = 1; } continue; }
      if (nd.type === 'dir' && !(o.r || o.R)) { if (o.d && !this.fs.list(p).length) { this.fs.remove(p); continue; } io.err.write(`rm: cannot remove '${a}': Is a directory\n`); st = 1; continue; }
      if (p === '/' || p === HOME) { io.err.write(`rm: it is dangerous to operate recursively on '${a}'\nrm: use --no-preserve-root to override this failsafe\n`); st = 1; continue; }
      if (o.v) { if (nd.type === 'dir') for (const k of this.fs.tree(p).reverse()) io.out.write(`removed '${a.replace(/\/$/, '')}/${k.slice(p.length + 1)}'\n`); io.out.write(nd.type === 'dir' ? `removed directory '${a}'\n` : `removed '${a}'\n`); }
      this.fs.remove(p);
    }
    return st;
  },
  touch(argv, io) {
    const { args } = getopt(argv, 'acm', 'dtr'); let st = 0;
    if (!args.length) { io.err.write("touch: missing file operand\nTry 'touch --help' for more information.\n"); return 1; }
    for (const a of args) { const p = normPath(a, this.cwd); const nd = this.fs.get(p); if (nd) { nd.mtime = this.fs.tick(); continue; } const e = this.fs.write(p, '', false); if (e) { io.err.write(`touch: cannot touch '${a}': ${e}\n`); st = 1; } }
    return st;
  },
  mv(argv, io) {
    const { o, args } = getopt(argv, 'fivnu', 't');
    if (args.length < 2) { io.err.write(args.length ? `mv: missing destination file operand after '${args[0]}'\nTry 'mv --help' for more information.\n` : "mv: missing file operand\nTry 'mv --help' for more information.\n"); return 1; }
    const dest = args.pop(); const dp = normPath(dest, this.cwd); const dnd = this.fs.get(dp); let st = 0;
    if (args.length > 1 && (!dnd || dnd.type !== 'dir')) { io.err.write(`mv: target '${dest}' is not a directory\n`); return 1; }
    for (const a of args) {
      const p = normPath(a, this.cwd); const nd = this.fs.get(p);
      if (!nd) { io.err.write(`mv: cannot stat '${a}': No such file or directory\n`); st = 1; continue; }
      const target = dnd && dnd.type === 'dir' ? (dp === '/' ? '' : dp) + '/' + baseOf(p) : dp;
      if (target === p) { io.err.write(`mv: '${a}' and '${dest}' are the same file\n`); st = 1; continue; }
      if (nd.type === 'dir' && (target + '/').startsWith(p + '/')) { io.err.write(`mv: cannot move '${a}' to a subdirectory of itself, '${dest}/${baseOf(p)}'\n`); st = 1; continue; }
      const par = this.fs.get(dirOf(target)); if (!par || par.type !== 'dir') { io.err.write(`mv: cannot move '${a}' to '${dest}': No such file or directory\n`); st = 1; continue; }
      const tn = this.fs.get(target); if (tn && tn.type === 'dir' && nd.type !== 'dir') { io.err.write(`mv: cannot overwrite directory '${target}' with non-directory\n`); st = 1; continue; }
      if (o.n && tn) continue;
      const moved = this.fs.tree(p).concat([p]).map(k => [k, this.fs.get(k)]);
      this.fs.remove(target); this.fs.remove(p);
      for (const [k, v] of moved) this.fs.n.set(target + k.slice(p.length), v);
      if (o.v) io.out.write(`renamed '${a}' -> '${target === dp ? dest : dest.replace(/\/$/, '') + '/' + baseOf(p)}'\n`);
    }
    return st;
  },
  cp(argv, io) {
    const { o, args } = getopt(argv, 'rRfivpanu', 't');
    if (args.length < 2) { io.err.write(args.length ? `cp: missing destination file operand after '${args[0]}'\nTry 'cp --help' for more information.\n` : "cp: missing file operand\nTry 'cp --help' for more information.\n"); return 1; }
    const dest = args.pop(); const dp = normPath(dest, this.cwd); const dnd = this.fs.get(dp); let st = 0;
    if (args.length > 1 && (!dnd || dnd.type !== 'dir')) { io.err.write(`cp: target '${dest}' is not a directory\n`); return 1; }
    for (const a of args) {
      const p = normPath(a, this.cwd); const nd = this.fs.get(p);
      if (!nd) { io.err.write(`cp: cannot stat '${a}': No such file or directory\n`); st = 1; continue; }
      if (nd.type === 'dir' && !(o.r || o.R || o.a)) { io.err.write(`cp: -r not specified; omitting directory '${a}'\n`); st = 1; continue; }
      const target = dnd && dnd.type === 'dir' ? (dp === '/' ? '' : dp) + '/' + baseOf(p) : dp;
      if (nd.type === 'dir' && (target + '/').startsWith(p + '/')) { io.err.write(`cp: cannot copy a directory, '${a}', into itself, '${target === dp ? dest : dest.replace(/\/$/, '') + '/' + baseOf(p)}'\n`); st = 1; if (!this.fs.get(target)) this.fs.n.set(target, { type: 'dir', mode: 0o755, mtime: this.fs.tick() }); continue; }
      const par = this.fs.get(dirOf(target)); if (!par || par.type !== 'dir') { io.err.write(`cp: cannot create regular file '${dest}': No such file or directory\n`); st = 1; continue; }
      const items = [[p, nd], ...this.fs.tree(p).filter(k => !(k + '/').startsWith(target + '/')).map(k => [k, this.fs.get(k)])];
      for (const [k, v] of items) { const t = target + k.slice(p.length); const ex = this.fs.get(t); if (ex && ex.type === 'dir' && v.type === 'dir') continue; if (ex && ex.type === 'dir') { io.err.write(`cp: cannot overwrite directory '${t}' with non-directory\n`); st = 1; continue; } this.fs.n.set(t, { ...v, mtime: o.p || o.a ? v.mtime : this.fs.tick() }); if (o.v) io.out.write(`'${a}${k.slice(p.length)}' -> '${t.startsWith(this.cwd + '/') ? t.slice(this.cwd.length + 1) : t}'\n`); }
    }
    return st;
  },
  chmod(argv, io) {
    let i = 1, rec = false; const rest = [];
    for (; i < argv.length; i++) { if (argv[i] === '-R' || argv[i] === '--recursive') rec = true; else if (argv[i] === '-v' || argv[i] === '-c' || argv[i] === '-f') {} else rest.push(argv[i]); }
    if (rest.length < 2) { io.err.write(rest.length ? `chmod: missing operand after '${rest[0]}'\nTry 'chmod --help' for more information.\n` : "chmod: missing operand\nTry 'chmod --help' for more information.\n"); return 1; }
    const spec = rest.shift(); let st = 0;
    if (chmodApply(0o644, spec) === null) { io.err.write(`chmod: invalid mode: '${spec}'\nTry 'chmod --help' for more information.\n`); return 1; }
    for (const a of rest) { const p = normPath(a, this.cwd); const nd = this.fs.get(p); if (!nd) { io.err.write(`chmod: cannot access '${a}': No such file or directory\n`); st = 1; continue; } for (const k of rec ? [p, ...this.fs.tree(p)] : [p]) { const x = this.fs.get(k); x.mode = chmodApply(x.mode, spec); } }
    return st;
  },
  date(argv, io) {
    let ms = this.fs.now, fmt = null, i = 1;
    for (; i < argv.length; i++) {
      const a = argv[i];
      if (a.startsWith('+')) fmt = a.slice(1);
      else if (a === '-r' || a === '--reference') { const f = argv[++i]; const nd = f && this.fs.get(normPath(f, this.cwd)); if (!nd) { io.err.write(`date: ${f}: No such file or directory\n`); return 1; } ms = nd.mtime; }
      else if (a === '-d' || a === '--date') { const s = argv[++i] ?? ''; const v = parseDate(s, this.fs.now); if (v === null) { io.err.write(`date: invalid date '${s}'\n`); return 1; } ms = v; }
      else if (a.startsWith('--date=')) { const v = parseDate(a.slice(7), this.fs.now); if (v === null) { io.err.write(`date: invalid date '${a.slice(7)}'\n`); return 1; } ms = v; }
      else if (a === '-u' || a === '-R' || a === '-I') {}
      else { io.err.write(`date: invalid date '${a}'\n`); return 1; }
    }
    io.out.write(strftime(fmt ?? '%a %-d %b %Y %H:%M:%S %Z', ms) + '\n'); return 0;
  },
  stat(argv, io) {
    let fmt = null; const files = []; for (let i = 1; i < argv.length; i++) { if (argv[i] === '-c' || argv[i] === '--format') fmt = argv[++i]; else if (argv[i].startsWith('--format=')) fmt = argv[i].slice(9); else if (argv[i].startsWith('-c')) fmt = argv[i].slice(2); else files.push(argv[i]); }
    if (!files.length) { io.err.write("stat: missing operand\nTry 'stat --help' for more information.\n"); return 1; }
    let st = 0;
    for (const f of files) {
      const nd = this.fs.get(normPath(f, this.cwd)); if (!nd) { io.err.write(`stat: cannot statx '${f}': No such file or directory\n`); st = 1; continue; }
      const size = nd.type === 'dir' ? 4096 : u8len(nd.data); const y = strftime('%Y-%m-%d %H:%M:%S', nd.mtime) + '.000000000 +0100';
      if (fmt !== null) io.out.write(fmt.replace(/%([nsyYaAUGF%])/g, (_, c) => ({ n: f, s: String(size), y, Y: String(Math.floor(nd.mtime / 1000)), a: (nd.mode & 0o7777).toString(8), A: modeStr(nd), U: 'alice', G: 'alice', F: nd.type === 'dir' ? 'directory' : size ? 'regular file' : 'regular empty file', '%': '%' })[c]) + '\n');
      else io.out.write(`  File: ${f}\n  Size: ${size}\tBlocks: ${Math.ceil(size / 512)}\tIO Block: 4096\t${nd.type === 'dir' ? 'directory' : 'regular file'}\nAccess: (0${(nd.mode & 0o777).toString(8)}/${modeStr(nd)})  Uid: ( 1000/   alice)   Gid: ( 1000/   alice)\nModify: ${y}\n`);
    }
    return st;
  },
  tar(argv, io) {
    const a = argv.slice(); if (a[1] && /^[a-zA-Z]+$/.test(a[1])) a[1] = '-' + a[1];
    const { o, args, bad } = getopt(a, 'cxtvzjJpkO', 'fC', { create: { f: 'c' }, extract: { f: 'x' }, list: { f: 't' }, verbose: { f: 'v' }, gzip: { f: 'z' }, file: { f: 'f', arg: true }, directory: { f: 'C', arg: true } });
    if (bad) return badOpt('tar', bad, io, 2);
    const modes = ['c', 'x', 't'].filter(k => o[k]);
    if (modes.length !== 1) { io.err.write(modes.length ? "tar: You may not specify more than one '-Acdtrux', '--delete' or  '--test-label' option\n" : "tar: You must specify one of the '-Acdtrux', '--delete' or '--test-label' options\n"); io.err.write("Try 'tar --help' or 'tar --usage' for more information.\n"); return 2; }
    const base = o.C ? normPath(o.C, this.cwd) : this.cwd;
    if (o.c) {
      if (!args.length) { io.err.write("tar: Cowardly refusing to create an empty archive\nTry 'tar --help' or 'tar --usage' for more information.\n"); return 2; }
      const entries = []; let errs = false, warned = false;
      for (const f of args) {
        const p = normPath(f, base); const nd = this.fs.get(p);
        if (!nd) { io.err.write(`tar: ${f}: Cannot stat: No such file or directory\n`); errs = true; continue; }
        let name = f; if (name.startsWith('/')) { if (!warned) { io.err.write("tar: Removing leading `/' from member names\n"); warned = true; } name = name.replace(/^\/+/, ''); }
        for (const e of fileList(this, p, name.replace(/\/+$/, '') || '.')) {
          if (o.f && normPath(o.f, this.cwd) === e.p) continue;
          const nm = e.nd.type === 'dir' ? e.rel + '/' : e.rel;
          entries.push({ name: nm, type: e.nd.type, data: e.nd.data, mode: e.nd.mode, mtime: e.nd.mtime });
          if (o.v) io.out.write(nm + '\n');
        }
      }
      const data = TAR + JSON.stringify(entries);
      if (o.f && o.f !== '-') { const e = this.fs.write(normPath(o.f, this.cwd), data, false); if (e) { io.err.write(`tar: ${o.f}: Cannot open: ${e}\ntar: Error is not recoverable: exiting now\n`); return 2; } }
      else io.out.write(data);
      if (errs) { io.err.write('tar: Exiting with failure status due to previous errors\n'); return 2; }
      return 0;
    }
    let data;
    if (o.f && o.f !== '-') { const nd = this.fs.get(normPath(o.f, this.cwd)); if (!nd) { io.err.write(`tar: ${o.f}: Cannot open: No such file or directory\ntar: Error is not recoverable: exiting now\n`); return 2; } data = nd.data; } else data = io.in.all();
    if (!data.startsWith(TAR)) { io.err.write('tar: This does not look like a tar archive\ntar: Exiting with failure status due to previous errors\n'); return 2; }
    const entries = JSON.parse(data.slice(TAR.length));
    for (const e of entries) {
      if (args.length && !args.some(x => e.name === x || e.name.startsWith(x.replace(/\/$/, '') + '/'))) continue;
      if (o.t) { io.out.write(o.v ? `${modeStr(e)} alice/alice ${String(e.type === 'dir' ? 0 : u8len(e.data)).padStart(6)} ${strftime('%Y-%m-%d %H:%M', e.mtime)} ${e.name}\n` : e.name + '\n'); continue; }
      if (o.v) io.out.write(e.name + '\n');
      const p = normPath(e.name, base);
      if (e.type === 'dir') this.fs.mkdirp(p); else { this.fs.mkdirp(dirOf(p)); this.fs.n.set(p, { type: 'file', data: e.data, mode: e.mode, mtime: e.mtime }); }
    }
    return 0;
  },
  basename(argv, io) {
    const args = argv.slice(1).filter(a => a !== '-a'); let suf = null; const si = args.indexOf('-s'); if (si >= 0) { suf = args[si + 1]; args.splice(si, 2); }
    if (!args.length) { io.err.write("basename: missing operand\nTry 'basename --help' for more information.\n"); return 1; }
    if (suf === null && args.length === 2) { suf = args.pop(); }
    for (const a of args) { let b = baseOf(a); if (suf && b !== suf && b.endsWith(suf)) b = b.slice(0, -suf.length); io.out.write(b + '\n'); }
    return 0;
  },
  dirname(argv, io) { if (argv.length < 2) { io.err.write("dirname: missing operand\nTry 'dirname --help' for more information.\n"); return 1; } for (const a of argv.slice(1)) { const s = a.replace(/\/+$/, ''); const i = s.lastIndexOf('/'); io.out.write((i < 0 ? '.' : i === 0 ? '/' : s.slice(0, i)) + '\n'); } return 0; },
  expr(argv, io) {
    const t = argv.slice(1); let p = 0;
    const isInt = s => /^[+-]?\d+$/.test(s);
    const err = m => { throw new ShErr('expr: ' + m); };
    const or = () => { let a = and(); while (t[p] === '|') { p++; const b = and(); a = (a !== '' && a !== '0') ? a : (b !== '' && b !== '0' ? b : '0'); } return a; };
    const and = () => { let a = cmp(); while (t[p] === '&') { p++; const b = cmp(); a = (a !== '' && a !== '0' && b !== '' && b !== '0') ? a : '0'; } return a; };
    const cmp = () => { let a = add(); while (['=', '!=', '<', '<=', '>', '>=', '=='].includes(t[p])) { const op = t[p++]; const b = add(); const c = isInt(a) && isInt(b) ? (+a) - (+b) : cmpC(a, b); a = String(+({ '=': c === 0, '==': c === 0, '!=': c !== 0, '<': c < 0, '<=': c <= 0, '>': c > 0, '>=': c >= 0 })[op]); } return a; };
    const add = () => { let a = mul(); while (t[p] === '+' || t[p] === '-') { const op = t[p++]; const b = mul(); if (!isInt(a) || !isInt(b)) err('non-integer argument'); a = String(op === '+' ? +a + +b : +a - +b); } return a; };
    const mul = () => { let a = colon(); while (t[p] === '*' || t[p] === '/' || t[p] === '%') { const op = t[p++]; const b = colon(); if (!isInt(a) || !isInt(b)) err('non-integer argument'); if ((op === '/' || op === '%') && +b === 0) err('division by zero'); a = String(op === '*' ? +a * +b : op === '/' ? Math.trunc(+a / +b) : +a % +b); } return a; };
    const colon = () => { let a = prim(); while (t[p] === ':') { p++; const r = prim(); const m = new RegExp('^(?:' + posixRe(r, false, 'expr') + ')').exec(a); a = m ? (m[1] !== undefined ? m[1] : String(m[0].length)) : (/\\\(/.test(r) ? '' : '0'); } return a; };
    const prim = () => {
      const x = t[p++]; if (x === undefined) err('syntax error: missing argument after ' + (t[p - 2] ?? ''));
      if (x === '(') { const v = or(); if (t[p++] !== ')') err("syntax error: expecting ')'"); return v; }
      if (x === 'length') return String([...(t[p++] ?? '')].length);
      if (x === 'substr') { const s = t[p++] ?? '', a = +t[p++], b = +t[p++]; return [...s].slice(a - 1, a - 1 + b).join(''); }
      if (x === 'index') { const s = t[p++] ?? '', cs = t[p++] ?? ''; let k = 0; for (let j = 0; j < s.length; j++) if (cs.includes(s[j])) { k = j + 1; break; } return String(k); }
      if (x === 'match') { const s = t[p++] ?? '', r = t[p++] ?? ''; const m = new RegExp('^(?:' + posixRe(r, false, 'expr') + ')').exec(s); return m ? (m[1] ?? String(m[0].length)) : '0'; }
      return x;
    };
    try {
      if (!t.length) { io.err.write("expr: missing operand\nTry 'expr --help' for more information.\n"); return 2; }
      const v = or(); if (p < t.length) err(`syntax error: unexpected argument '${t[p]}'`);
      io.out.write(v + '\n'); return (v === '' || v === '0') ? 1 : 0;
    } catch (e) { if (e instanceof ShErr) { io.err.write(e.message + '\n'); return 2; } throw e; }
  },
  find(argv, io) {
    let i = 1; const starts = [];
    while (i < argv.length && !/^[-!(]/.test(argv[i])) starts.push(argv[i++]);
    if (!starts.length) starts.push('.');
    const expr = argv.slice(i); const groups = [[]]; let maxD = Infinity, minD = 0, act = null; let st = 0;
    for (let k = 0; k < expr.length; k++) {
      const a = expr[k]; const g = groups[groups.length - 1];
      if (a === '-o' || a === '-or') { groups.push([]); continue; }
      if (a === '-a' || a === '-and') continue;
      let neg = false; let b = a; if (b === '!' || b === '-not') { neg = true; b = expr[++k]; }
      const v = expr[k + 1];
      switch (b) {
        case '-name': case '-iname': { const re = new RegExp('^' + globSrc(v ?? '', false) + '$', b === '-iname' ? 'i' : ''); g.push({ neg, f: e => re.test(baseOf(e.rel)) }); k++; break; }
        case '-type': g.push({ neg, f: e => (v === 'd' ? e.nd.type === 'dir' : v === 'f' ? e.nd.type === 'file' : false) }); k++; break;
        case '-maxdepth': maxD = +v; k++; break;
        case '-mindepth': minD = +v; k++; break;
        case '-newer': { const nd = this.fs.get(normPath(v, this.cwd)); if (!nd) { io.err.write(`find: '${v}': No such file or directory\n`); return 1; } g.push({ neg, f: e => e.nd.mtime > nd.mtime }); k++; break; }
        case '-empty': g.push({ neg, f: e => e.nd.type === 'dir' ? !this.fs.list(e.p).length : !e.nd.data }); break;
        case '-print': break;
        case '-delete': act = { del: true }; break;
        case '-exec': case '-ok': { const cmd = []; k++; while (k < expr.length && expr[k] !== ';' && expr[k] !== '+') cmd.push(expr[k++]); if (k >= expr.length) { io.err.write("find: missing argument to `-exec'\n"); return 1; } act = { exec: cmd, plus: expr[k] === '+' }; break; }
        default: io.err.write(`find: unknown predicate \`${b}'\n`); return 1;
      }
    }
    const test = e => groups.some(g => g.every(t => t.f(e) !== t.neg));
    const hits = [];
    for (const s of starts) {
      const p = normPath(s, this.cwd); const nd = this.fs.get(p);
      if (!nd) { io.err.write(`find: '${s}': No such file or directory\n`); st = 1; continue; }
      const walk = (pp, rel, depth) => { const n = this.fs.get(pp); const e = { p: pp, rel, nd: n }; if (depth >= minD && depth <= maxD && test(e)) hits.push(e); if (n.type === 'dir' && depth < maxD) for (const nm of this.fs.list(pp)) walk(pp === '/' ? '/' + nm : pp + '/' + nm, rel.replace(/\/$/, '') + '/' + nm, depth + 1); };
      walk(p, s, 0);
    }
    if (!act) { if (hits.length) io.out.write(hits.map(e => e.rel).join('\n') + '\n'); return st; }
    if (act.del) { for (const e of hits.reverse()) this.fs.remove(e.p); return st; }
    if (act.plus) { const cmd = act.exec.flatMap(x => x === '{}' ? hits.map(e => e.rel) : [x]); if (hits.length) this.invoke(cmd, io); return st; }
    for (const e of hits) { const cmd = act.exec.map(x => x.split('{}').join(e.rel)); this.invoke(cmd, io); }
    return st;
  },
  whoami(argv, io) { io.out.write('alice\n'); return 0; },
  hostname(argv, io) { io.out.write('pc-alice\n'); return 0; },
  id(argv, io) { io.out.write(argv.includes('-u') ? '1000\n' : argv.includes('-un') ? 'alice\n' : 'uid=1000(alice) gid=1000(alice) groupes=1000(alice),27(sudo)\n'); return 0; },
  uname(argv, io) { io.out.write(argv.includes('-a') ? 'Linux pc-alice 6.8.0-49-generic #49-Ubuntu SMP x86_64 GNU/Linux\n' : argv.includes('-r') ? '6.8.0-49-generic\n' : argv.includes('-m') ? 'x86_64\n' : 'Linux\n'); return 0; },
  sleep(argv, io) { const s = parseFloat(argv[1]); if (Number.isNaN(s)) { io.err.write(argv[1] === undefined ? "sleep: missing operand\nTry 'sleep --help' for more information.\n" : `sleep: invalid time interval '${argv[1]}'\nTry 'sleep --help' for more information.\n`); return 1; } this.fs.now += s * 1000; return 0; },
  tee(argv, io) { const app = argv.includes('-a'); const fl = argv.slice(1).filter(a => a !== '-a'); const d = io.in.all(); let st = 0; for (const f of fl) { const e = this.fs.write(normPath(f, this.cwd), d, app); if (e) { io.err.write(`tee: ${f}: ${e}\n`); st = 1; } } io.out.write(d); return st; },
  diff(argv, io) {
    const fl = argv.slice(1).filter(a => !a.startsWith('-')); if (fl.length !== 2) { io.err.write(`diff: missing operand after '${fl[0] || 'diff'}'\ndiff: Try 'diff --help' for more information.\n`); return 2; }
    const A = this.readArg(fl[0], 'diff', io), B = this.readArg(fl[1], 'diff', io); if (A === null || B === null) return 2;
    if (A === B) return 0;
    const a = splitLines(A), b = splitLines(B); const n = a.length, m = b.length; const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const hunks = []; let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && a[i] === b[j]) { i++; j++; continue; }
      const si = i, sj = j;
      while ((i < n || j < m) && !(i < n && j < m && a[i] === b[j])) { if (j >= m || (i < n && L[i + 1][j] >= L[i][j + 1])) i++; else j++; }
      hunks.push([si, i, sj, j]);
    }
    const rng = (s, e) => e - s === 1 ? String(s + 1) : `${s + 1},${e}`;
    let out = '';
    for (const [s1, e1, s2, e2] of hunks) {
      if (e1 === s1) out += `${s1}a${rng(s2, e2)}\n` + b.slice(s2, e2).map(x => '> ' + x).join('\n') + '\n';
      else if (e2 === s2) out += `${rng(s1, e1)}d${s2}\n` + a.slice(s1, e1).map(x => '< ' + x).join('\n') + '\n';
      else out += `${rng(s1, e1)}c${rng(s2, e2)}\n` + a.slice(s1, e1).map(x => '< ' + x).join('\n') + '\n---\n' + b.slice(s2, e2).map(x => '> ' + x).join('\n') + '\n';
    }
    io.out.write(out); return 1;
  },
  env(argv, io) { if (argv.length > 1) { const sh = this.child({}); let k = 1; while (k < argv.length && /^\w+=/.test(argv[k])) { const e = argv[k].indexOf('='); sh.vars.set(argv[k].slice(0, e), argv[k].slice(e + 1)); sh.exported.add(argv[k].slice(0, e)); k++; } if (k < argv.length) return sh.invoke(argv.slice(k), io); } for (const k of this.exported) if (this.vars.has(k)) io.out.write(`${k}=${k === 'PWD' ? this.cwd : this.vars.get(k)}\n`); return 0; },
  printenv(argv, io) { if (argv.length > 1) { let st = 0; for (const a of argv.slice(1)) { if (this.exported.has(a) && this.vars.has(a)) io.out.write(this.vars.get(a) + '\n'); else st = 1; } return st; } return CMDS.env.call(this, ['env'], io); },
  which(argv, io) { let st = 0; for (const a of argv.slice(1)) { if (a.startsWith('-')) continue; if (a === 'bash' || a === 'sh') io.out.write(`/usr/bin/${a}\n`); else if (CMDS[a] || ['echo', 'printf', 'test', '[', 'true', 'false', 'pwd', 'kill'].includes(a)) io.out.write(`/usr/bin/${a}\n`); else if (this.programs[a] && this.programs[a].inPath) io.out.write(`/usr/local/bin/${a}\n`); else st = 1; } return st; },
  true() { return 0; }, false() { return 1; },
  clear() { return 0; },
  man(argv, io) { if (!argv[1]) { io.err.write('Quelle page de manuel voulez-vous ?\n'); return 1; } io.out.write(`(Simulateur) La page « man ${argv[1]} » n'est pas disponible ici : essaie « man ${argv[1]} » dans ton vrai terminal, ou « ${argv[1]} --help ».\n`); return 0; },
  more(argv, io) { return CMDS.cat.call(this, ['cat', ...argv.slice(1).filter(a => !a.startsWith('-'))], io); },
  less(argv, io) { return CMDS.cat.call(this, ['cat', ...argv.slice(1).filter(a => !a.startsWith('-'))], io); },
  rev(argv, io) { const { res, st } = inputs(this, argv.slice(1), 'rev', io); io.out.write(joinLines(splitLines(res.map(r => r.data).join('')).map(l => [...l].reverse().join('')))); return st; },
  nl(argv, io) { const { res, st } = inputs(this, argv.slice(1), 'nl', io); let n = 0; io.out.write(joinLines(splitLines(res.map(r => r.data).join('')).map(l => l === '' ? '' : String(++n).padStart(6) + '\t' + l))); return st; },
  ps(argv, io) {
    const full = argv.some(a => /^-?[ef]+$/.test(a) || a === 'aux');
    if (full) io.out.write('UID          PID    PPID  C STIME TTY          TIME CMD\nroot           1       0  0 09:12 ?        00:00:02 /sbin/init\nalice       4321    4300  0 14:02 pts/0    00:00:00 bash\nalice       4400    4321  0 14:30 pts/0    00:00:00 ps ' + argv.slice(1).join(' ') + '\n');
    else io.out.write('    PID TTY          TIME CMD\n   4321 pts/0    00:00:00 bash\n   4400 pts/0    00:00:00 ps\n');
    return 0;
  },
  kill(argv, io) {
    const args = argv.slice(1); if (args[0] === '-l') { io.out.write(' 1) SIGHUP\t 2) SIGINT\t 3) SIGQUIT\t 9) SIGKILL\t15) SIGTERM\t19) SIGSTOP\n'); return 0; }
    const pids = args.filter(a => !a.startsWith('-')); if (!pids.length) { io.err.write(`${this.ep()}: kill: usage: kill [-s sigspec | -n signum | -sigspec] pid | jobspec ... or kill -l [sigspec]\n`); return 2; }
    let st = 0; for (const p of pids) { if (!/^\d+$/.test(p)) { io.err.write(`${this.ep()}: kill: ${p}: arguments must be process or job IDs\n`); st = 1; continue; } if (+p !== 4321 && +p !== 1) { io.err.write(`${this.ep()}: kill: (${p}) - No such process\n`); st = 1; } else if (+p === 1) { io.err.write(`${this.ep()}: kill: (1) - Operation not permitted\n`); st = 1; } }
    return st;
  },
  file(argv, io) { for (const f of argv.slice(1)) { const nd = this.fs.get(normPath(f, this.cwd)); if (!nd) { io.out.write(`${f}: cannot open \`${f}' (No such file or directory)\n`); continue; } const d = nd.data || ''; io.out.write(`${f}: ${nd.type === 'dir' ? 'directory' : d.startsWith(EXE) ? 'ELF 64-bit LSB pie executable, x86-64' : d.startsWith(OBJ) ? 'ELF 64-bit LSB relocatable, x86-64' : d.startsWith(TAR) ? 'gzip compressed data' : d.startsWith('#!') ? 'Bourne-Again shell script, UTF-8 text executable' : !d ? 'empty' : /[^\x00-\x7f]/.test(d) ? 'UTF-8 Unicode text' : f.endsWith('.c') || f.endsWith('.h') ? 'C source, ASCII text' : 'ASCII text'}\n`); } return 0; },
  bash(argv, io) { return shRun.call(this, argv, io); },
  sh(argv, io) { return shRun.call(this, argv, io); },
  ln(argv, io) { const fl = argv.slice(1).filter(a => !a.startsWith('-')); if (fl.length < 2) { io.err.write("ln: missing file operand\n"); return 1; } const src = this.fs.get(normPath(fl[0], this.cwd)); if (!src) { io.err.write(`ln: failed to access '${fl[0]}': No such file or directory\n`); return 1; } this.fs.n.set(normPath(fl[1], this.cwd), src); return 0; },
  yes(argv, io) { const w = argv.slice(1).join(' ') || 'y'; io.out.write((w + '\n').repeat(200)); return 0; },
  history(argv, io) { return 0; },
  python(argv, io) { io.err.write(`${this.ep()}: ${argv[0]}: command not found\n`); return 127; },
};
CMDS.python3 = CMDS.python; CMDS.py = CMDS.python;
function shRun(argv, io) {
  if (argv[1] === '-c') { const ch = this.child({ name: argv[3] || argv[0], args: argv.slice(4) }); try { return ch.runSrc(argv[2] ?? '', io); } catch (e) { if (e instanceof ExitSh) return e.code; throw e; } }
  const f = argv.slice(1).find(a => !a.startsWith('-'));
  if (!f) { const src = io.in.all(); const ch = this.child({ name: argv[0] }); try { return ch.runSrc(src, io); } catch (e) { if (e instanceof ExitSh) return e.code; throw e; } }
  const p = normPath(f, this.cwd); const nd = this.fs.get(p);
  if (!nd) { io.err.write(`${argv[0]}: ${f}: No such file or directory\n`); return 127; }
  if (nd.type === 'dir') { io.err.write(`${argv[0]}: ${f}: Is a directory\n`); return 126; }
  return this.runScript(nd.data, f, argv.slice(argv.indexOf(f) + 1), io);
}
function headTail(argv, io, head) {
  const cmd = head ? 'head' : 'tail';
  const a = argv.map((x, i) => { const prev = argv[i - 1]; if (i === 0 || prev === '-n' || prev === '-c' || prev === '--lines' || prev === '--bytes') return x; return /^-\d+$/.test(x) ? '-n' + x.slice(1) : (!head && /^\+\d+$/.test(x) ? '-n' + x : x); });
  const { o, args, bad } = getopt(a, 'qvf', 'nc', { lines: { f: 'n', arg: true }, bytes: { f: 'c', arg: true } }); if (bad) return badOpt(cmd, bad, io);
  const spec = o.n ?? '10';
  if (!/^[+-]?\d+$/.test(spec)) { io.err.write(`${cmd}: invalid number of lines: '${spec}'\n`); return 1; }
  const list = args.length ? args : ['-']; let st = 0, first = true;
  for (const f of list) {
    const d = this.readArg(f, cmd, io); if (d === null) { st = 1; continue; }
    if ((list.length > 1 && !o.q) || o.v) { io.out.write((first ? '' : '\n') + `==> ${f === '-' ? 'standard input' : f} <==\n`); }
    first = false;
    if (o.c !== undefined) { const n = +o.c; io.out.write(head ? d.slice(0, n) : d.slice(-n)); continue; }
    const ls = d.split('\n'); const trail = ls[ls.length - 1] === ''; if (trail) ls.pop();
    let sel;
    if (head) sel = spec.startsWith('-') ? ls.slice(0, Math.max(0, ls.length - +spec.slice(1))) : ls.slice(0, +spec.replace('+', ''));
    else sel = spec.startsWith('+') ? ls.slice(Math.max(0, +spec.slice(1) - 1)) : (+spec.replace('-', '') === 0 ? [] : ls.slice(-(+spec.replace('-', ''))));
    if (!sel.length) continue;
    const isEnd = head ? sel.length === ls.length : true;
    io.out.write(sel.join('\n') + (isEnd && !trail ? '' : '\n'));
  }
  return st;
}

/* ---------- interface publique ---------- */
function runShell(src, opts = {}) {
  const fs = opts.fs instanceof VFS ? opts.fs : new VFS(opts.files || {}, opts.cwd || CWD0);
  const log = [];
  const sh = new Shell(fs, { cwd: opts.cwd, args: opts.args, programs: opts.programs, name: opts.name, isScript: !!opts.isScript, maxSteps: opts.maxSteps });
  const io = { in: new Reader(opts.stdin || ''), out: new TermSink(log, 1), err: new TermSink(log, 2) };
  let code;
  try { code = sh.runSrc(src, io); }
  catch (e) {
    if (e instanceof ExitSh) code = e.code;
    else if (e instanceof RetSig) code = e.code;
    else if (e instanceof BreakSig || e instanceof ContSig) code = 0;
    else if (e instanceof Fatal) { log.push([2, `bash: ${e.message}\n`]); code = 124; }
    else if (e instanceof RangeError) { log.push([2, 'bash: récursion trop profonde\n']); code = 124; }
    else throw e;
  }
  return { out: log.filter(x => x[0] === 1).map(x => x[1]).join(''), err: log.filter(x => x[0] === 2).map(x => x[1]).join(''), term: log, code, fs, sh };
}
/* Exécute un programme C ; les exec() vers des commandes système passent par le terminal simulé. */
function runC(src, opts = {}) {
  const fs = opts.fs instanceof VFS ? opts.fs : new VFS(opts.files || {}, opts.cwd || CWD0);
  const sh = new Shell(fs, { programs: opts.shellPrograms || {} });
  const files = fs.filesFor(sh.cwd);
  const r = CI.run(src, { ...opts, files, onExec: sh.execHook(), execExists: sh.execExistsHook() });
  if (!r.compileError) fs.syncFrom(r.files, sh.cwd, files);
  r.fs = fs;
  return r;
}

const makeExe = (text, name = 'programme.c', headers = {}) => EXE + JSON.stringify({ units: [{ name, text }], headers });
const API = { VFS, Shell, runShell, runC, normPath, makeExe, parseSh, globMatch, posixRe, strftime, T0, CWD0, HOME, CMDS, BUILTINS };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
G.ShellSim = API;
})(typeof window !== 'undefined' ? window : globalThis);
