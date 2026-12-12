/* Mini interpréteur C (sous-ensemble du C99) pour l'entraînement.
   - mémoire octet par octet (pile, tas, zone statique), détection des fuites,
     des pointeurs NULL, des accès après free, des débordements de malloc ;
   - processus simulés : fork (par ré-exécution déterministe), wait, pipe,
     read/write, exec, sleep/time virtuels ; fichiers virtuels. */
(function (G) {
'use strict';

class CError extends Error { constructor(kind, msg, line) { super(msg); this.kind = kind; this.line = line; } }
class Block { constructor(reason, line) { this.reason = reason; this.line = line; } }
class ExitSig { constructor(code) { this.code = code; } }
class ExecSig { constructor(path, argv) { this.path = path; this.argv = argv; } }
const cerr = (m, l) => { throw new CError('compile', m, l); };
const rerr = (m, l) => { throw new CError('runtime', m, l); };

/* ---------- utilitaires ---------- */
const enc = new TextEncoder(), dec = new TextDecoder();
const utf8 = s => enc.encode(s);
const unutf8 = b => dec.decode(b instanceof Uint8Array ? b : new Uint8Array(b));
const isD = c => c >= '0' && c <= '9';
const isId0 = c => (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === '_';
const isId = c => isId0(c) || isD(c);
const isHex = c => isD(c) || (c >= 'a' && c <= 'f') || (c >= 'A' && c <= 'F');
const alignUp = (x, a) => Math.ceil(x / a) * a;

/* ---------- types ---------- */
const mkInt = (name, size, signed) => ({ k: 'int', name, size, align: size, signed });
const TY = {
  void: { k: 'void', name: 'void', size: 1, align: 1 },
  char: mkInt('char', 1, true), uchar: mkInt('unsigned char', 1, false),
  short: mkInt('short', 2, true), ushort: mkInt('unsigned short', 2, false),
  int: mkInt('int', 4, true), uint: mkInt('unsigned int', 4, false),
  long: mkInt('long', 8, true), ulong: mkInt('unsigned long', 8, false),
  float: { k: 'float', name: 'float', size: 4, align: 4 },
  double: { k: 'float', name: 'double', size: 8, align: 8 },
};
const PC = new WeakMap();
function ptr(t) { let p = PC.get(t); if (!p) { p = { k: 'ptr', to: t, size: 8, align: 8 }; PC.set(t, p); } return p; }
function arr(t, n) { return { k: 'arr', of: t, n, size: n == null ? 0 : t.size * n, align: t.align || 1 }; }
function fnT(ret, params, variadic, unspecified) { return { k: 'func', ret, params, variadic, unspecified, size: 1, align: 1 }; }
function typeStr(t) {
  if (!t) return '?';
  switch (t.k) {
    case 'int': case 'float': case 'void': return t.name;
    case 'ptr': return t.to.k === 'func' ? typeStr(t.to.ret) + ' (*)(...)' : typeStr(t.to) + '*';
    case 'arr': return typeStr(t.of) + '[' + (t.n == null ? '' : t.n) + ']';
    case 'struct': return (t.union ? 'union ' : 'struct ') + (t.tag || '(anonyme)');
    case 'func': return 'fonction ' + typeStr(t.ret) + '(...)';
  }
  return '?';
}
const FILE_T = { k: 'struct', tag: '_IO_FILE', fields: [{ name: '_fd', type: TY.int, offset: 0 }], size: 16, align: 8 };
const BUILTIN_TYPEDEFS = {
  size_t: TY.ulong, ssize_t: TY.long, pid_t: TY.int, mode_t: TY.uint, time_t: TY.long, off_t: TY.long,
  FILE: FILE_T, uint8_t: TY.uchar, int8_t: TY.char, int16_t: TY.short, uint16_t: TY.ushort,
  int32_t: TY.int, uint32_t: TY.uint, int64_t: TY.long, uint64_t: TY.ulong, clock_t: TY.long,
};
const PREDEF = {
  NULL: '((void*)0)', EOF: '(-1)', EXIT_SUCCESS: '0', EXIT_FAILURE: '1', true: '1', false: '0', bool: '_Bool',
  RAND_MAX: '2147483647', INT_MAX: '2147483647', INT_MIN: '(-2147483647-1)', CHAR_MAX: '127',
  O_RDONLY: '0', O_WRONLY: '1', O_RDWR: '2', O_CREAT: '64', O_TRUNC: '512', O_APPEND: '1024', O_EXCL: '128',
  S_IRWXU: '448', S_IRUSR: '256', S_IWUSR: '128', S_IXUSR: '64', S_IRWXG: '56', S_IRGRP: '32', S_IWGRP: '16',
  S_IXGRP: '8', S_IRWXO: '7', S_IROTH: '4', S_IWOTH: '2', S_IXOTH: '1',
  STDIN_FILENO: '0', STDOUT_FILENO: '1', STDERR_FILENO: '2', WNOHANG: '1', SEEK_SET: '0', SEEK_CUR: '1', SEEK_END: '2',
  SIGINT: '2', SIGKILL: '9', SIGTERM: '15', SIGCHLD: '17', SIG_IGN: '((void*)1)', SIG_DFL: '((void*)0)',
};
const PREDEF_FN = { WEXITSTATUS: [['s'], '(((s) >> 8) & 255)'], WIFEXITED: [['s'], '(((s) & 127) == 0)'], WIFSIGNALED: [['s'], '(((s) & 127) != 0)'], WTERMSIG: [['s'], '((s) & 127)'] };

/* ---------- lexer ---------- */
const KW = new Set('auto break case char const continue default do double else enum extern float for goto if inline int long register return short signed sizeof static struct switch typedef union unsigned void volatile while _Bool'.split(' '));
const TYPE_KW = new Set('void char short int long float double signed unsigned struct union enum const volatile static extern typedef register inline _Bool auto'.split(' '));
const P3 = ['...', '<<=', '>>='];
const P2 = ['->', '++', '--', '<<', '>>', '<=', '>=', '==', '!=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '##'];
const ESC = { n: 10, t: 9, r: 13, '0': 0, '\\': 92, "'": 39, '"': 34, a: 7, b: 8, f: 12, v: 11, '?': 63 };

const LBASE = 100000;
function lex(src, bolStart = true, fileIdx = 0) {
  const toks = []; let i = 0, line = fileIdx * LBASE + 1, bol = bolStart; const n = src.length;
  const esc = () => { // après le '\'
    const c = src[i];
    if (c === 'x') { i++; let h = ''; while (isHex(src[i])) h += src[i++]; return parseInt(h || '0', 16) & 255; }
    if (c >= '0' && c <= '7') { let o = ''; while (o.length < 3 && src[i] >= '0' && src[i] <= '7') o += src[i++]; return parseInt(o, 8) & 255; }
    i++; if (c in ESC) return ESC[c];
    return c.charCodeAt(0);
  };
  while (i < n) {
    const c = src[i];
    if (c === '\n') { line++; i++; bol = true; continue; }
    if (c === ' ' || c === '\t' || c === '\r' || c === '\f' || c === '\v') { i++; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') {
      const st = line; i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; }
      if (i >= n) cerr('commentaire /* jamais fermé', st);
      i += 2; continue;
    }
    if (c === '#' && bol) {
      const st = line; let text = '';
      while (i < n && src[i] !== '\n') {
        if (src[i] === '\\' && src[i + 1] === '\n') { i += 2; line++; continue; }
        if (src[i] === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; break; }
        if (src[i] === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; } i += 2; text += ' '; continue; }
        text += src[i++];
      }
      toks.push({ t: 'pp', v: text, line: st }); continue;
    }
    bol = false;
    if (isId0(c)) {
      let j = i + 1; while (j < n && isId(src[j])) j++;
      const w = src.slice(i, j); toks.push({ t: KW.has(w) ? 'kw' : 'id', v: w, line }); i = j; continue;
    }
    if (isD(c) || (c === '.' && isD(src[i + 1]))) {
      let j = i, fl = false, hex = false;
      if (c === '0' && (src[i + 1] === 'x' || src[i + 1] === 'X')) { hex = true; j = i + 2; while (isHex(src[j])) j++; }
      else {
        while (isD(src[j])) j++;
        if (src[j] === '.') { fl = true; j++; while (isD(src[j])) j++; }
        if (src[j] === 'e' || src[j] === 'E') { fl = true; j++; if (src[j] === '+' || src[j] === '-') j++; while (isD(src[j])) j++; }
      }
      const text = src.slice(i, j); let suf = '';
      while ('uUlLfF'.includes(src[j]) && j < n) suf += src[j++];
      if (isId(src[j] || ' ')) cerr(`nombre mal formé « ${src.slice(i, j + 1)} »`, line);
      const ls = suf.toLowerCase();
      if (fl || (!hex && ls.includes('f'))) toks.push({ t: 'num', v: parseFloat(text), ty: ls.includes('f') ? 'float' : 'double', line });
      else {
        const v = hex ? parseInt(text, 16) : (text.length > 1 && text[0] === '0' ? parseInt(text, 8) : parseInt(text, 10));
        let ty = 'int';
        if (ls.includes('l')) ty = ls.includes('u') ? 'ulong' : 'long';
        else if (ls.includes('u')) ty = v > 0xffffffff ? 'ulong' : 'uint';
        else if (v > 0x7fffffff) ty = hex && v <= 0xffffffff ? 'uint' : 'long';
        toks.push({ t: 'num', v, ty, line });
      }
      i = j; continue;
    }
    if (c === '"') {
      const st = line; i++; const bytes = [];
      while (i < n && src[i] !== '"') {
        if (src[i] === '\n') cerr('chaîne de caractères non fermée (il manque un ")', st);
        if (src[i] === '\\') { i++; if (src[i] === '\n') { i++; line++; continue; } bytes.push(esc()); }
        else { const cp = src.codePointAt(i); const s = String.fromCodePoint(cp); for (const b of utf8(s)) bytes.push(b); i += s.length; }
      }
      if (i >= n) cerr('chaîne de caractères non fermée (il manque un ")', st);
      i++; toks.push({ t: 'str', v: bytes, line: st }); continue;
    }
    if (c === "'") {
      i++; let v;
      if (src[i] === '\\') { i++; v = esc(); }
      else { const cp = src.codePointAt(i); const s = String.fromCodePoint(cp); const b = utf8(s); v = b.length === 1 ? b[0] : (b[0] << 24) >> 24; i += s.length; }
      if (src[i] !== "'") cerr("caractère littéral mal fermé (il manque un ')", line);
      i++; toks.push({ t: 'chr', v: v > 127 ? v - 256 : v, line }); continue;
    }
    const s3 = src.substr(i, 3), s2 = src.substr(i, 2);
    if (P3.includes(s3)) { toks.push({ t: 'op', v: s3, line }); i += 3; continue; }
    if (P2.includes(s2)) { toks.push({ t: 'op', v: s2, line }); i += 2; continue; }
    if ('+-*/%=<>!&|^~?:;,.()[]{}#'.includes(c)) { toks.push({ t: 'op', v: c, line }); i++; continue; }
    cerr(`caractère inattendu « ${c} »`, line);
  }
  toks.push({ t: 'eof', v: '', line });
  return toks;
}

/* ---------- préprocesseur ---------- */
function preprocess(toks, headers, files, strict) {
  const macros = new Map(); const includes = new Set();
  for (const [k, v] of Object.entries(PREDEF)) macros.set(k, { params: null, body: lex(v, false).slice(0, -1) });
  for (const [k, [ps, v]] of Object.entries(PREDEF_FN)) macros.set(k, { params: ps, body: lex(v, false).slice(0, -1) });
  const out = [], stack = [];
  const active = () => stack.every(s => s.on);
  const ppCond = (txt, line) => {
    let t = txt.replace(/defined\s*\(\s*(\w+)\s*\)|defined\s+(\w+)/g, (_, a, b) => macros.has(a || b) ? '1' : '0');
    const tk = expand(lex(t, false).slice(0, -1), macros).map(x => x.t === 'id' ? { t: 'num', v: 0, ty: 'int', line } : x);
    tk.push({ t: 'eof', v: '', line });
    const p = new Parser(tk); return !!p.constEval(p.parseCond());
  };
  const procToks = (list, depth) => { for (const tk of list) procTok(tk, depth); };
  const procTok = (tk, depth) => {
    if (tk.t !== 'pp') { if (active()) out.push(tk); return; }
    const m = /^#\s*([A-Za-z_]*)\s*([\s\S]*)$/.exec(tk.v); const dir = m[1], rest = m[2].trim();
    if (dir === 'ifdef' || dir === 'ifndef') { const nm = rest.split(/\s+/)[0]; if (!nm) cerr(`#${dir} sans nom de macro`, tk.line); const c = dir === 'ifdef' ? macros.has(nm) : !macros.has(nm); stack.push({ on: c, done: c }); return; }
    if (dir === 'if') { const c = active() ? ppCond(rest, tk.line) : false; stack.push({ on: c, done: c }); return; }
    if (dir === 'elif') { const top = stack[stack.length - 1]; if (!top) cerr('#elif sans #if', tk.line); if (top.done) top.on = false; else { top.on = ppCond(rest, tk.line); top.done = top.on; } return; }
    if (dir === 'else') { const top = stack[stack.length - 1]; if (!top) cerr('#else sans #if', tk.line); top.on = !top.done; top.done = true; return; }
    if (dir === 'endif') { if (!stack.length) cerr('#endif sans #if/#ifndef correspondant', tk.line); stack.pop(); return; }
    if (!active()) return;
    if (dir === 'define') {
      const dm = /^([A-Za-z_]\w*)(\(([^)]*)\))?\s*([\s\S]*)$/.exec(rest);
      if (!dm) cerr('#define mal formé', tk.line);
      const body = lex(dm[4], false).slice(0, -1).map(b => ({ ...b, line: tk.line }));
      macros.set(dm[1], { params: dm[2] ? dm[3].split(',').map(s => s.trim()).filter(Boolean) : null, body });
    } else if (dir === 'undef') macros.delete(rest.split(/\s+/)[0]);
    else if (dir === 'include') {
      const im = /^([<"])([^>"]+)[>"]/.exec(rest); if (!im) cerr('#include mal formé : écris #include <stdio.h> ou #include "fichier.h"', tk.line);
      const name = im[2]; const hs = headers ? (headers[name] ?? headers[name.split('/').pop()]) : undefined;
      if (im[1] === '"' && hs != null) {
        if (depth > 12) cerr(`inclusions imbriquées trop profondes en incluant ${name} (inclusion récursive ? pense aux gardes #ifndef)`, tk.line);
        const idx = files.push(name) - 1; procToks(lex(hs, true, idx).slice(0, -1), depth + 1);
      } else if (im[1] === '"' && strict) cerr(`fatal error: ${name}: No such file or directory`, tk.line);
      else includes.add(name);
    }
    else if (dir === 'error') cerr('#error ' + rest, tk.line);
    else if (dir === 'pragma' || dir === '' || dir === 'line' || dir === 'warning') { /* ignoré */ }
    else cerr(`directive inconnue #${dir}`, tk.line);
  };
  procToks(toks, 0);
  if (stack.length) cerr('#if/#ifndef sans #endif correspondant', toks.length ? toks[toks.length - 1].line : 0);
  const res = expand(out, macros);
  res.includes = includes;
  return res;
}
function expand(toks, macros, hide = new Set(), depth = 0) {
  if (depth > 60) cerr('macros récursives', toks[0] && toks[0].line);
  const out = [];
  for (let i = 0; i < toks.length; i++) {
    const tk = toks[i];
    if (tk.t === 'id' && macros.has(tk.v) && !hide.has(tk.v)) {
      const mac = macros.get(tk.v); const h = new Set(hide); h.add(tk.v);
      if (mac.params) {
        const nx = toks[i + 1];
        if (!nx || nx.t !== 'op' || nx.v !== '(') { out.push(tk); continue; }
        let j = i + 2, d = 0, args = [[]];
        for (; j < toks.length; j++) {
          const t = toks[j];
          if (t.t === 'op' && t.v === '(') d++;
          else if (t.t === 'op' && t.v === ')') { if (d === 0) break; d--; }
          else if (t.t === 'op' && t.v === ',' && d === 0) { args.push([]); continue; }
          args[args.length - 1].push(t);
        }
        if (j >= toks.length) cerr(`appel de la macro ${tk.v} non fermé`, tk.line);
        const body = [];
        for (const b of mac.body) { const pi = b.t === 'id' ? mac.params.indexOf(b.v) : -1; if (pi >= 0) body.push(...expand(args[pi] || [], macros, hide, depth + 1)); else body.push(b); }
        out.push(...expand(body.map(b => ({ ...b, line: tk.line })), macros, h, depth + 1));
        i = j;
      } else out.push(...expand(mac.body.map(b => ({ ...b, line: tk.line })), macros, h, depth + 1));
    } else out.push(tk);
  }
  return out;
}

/* ---------- parseur ---------- */
const BINPREC = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=']);
const tokStr = t => t.t === 'eof' ? 'fin du fichier' : t.t === 'str' ? '"..."' : String(t.v);

class Parser {
  constructor(toks) {
    this.toks = toks; this.p = 0; this.typedefs = new Map(Object.entries(BUILTIN_TYPEDEFS));
    this.tags = new Map(); this.enums = new Map(); this.decls = [];
  }
  get cur() { return this.toks[this.p]; }
  peek(o = 0) { return this.toks[Math.min(this.p + o, this.toks.length - 1)]; }
  next() { const t = this.toks[this.p]; if (t.t !== 'eof') this.p++; return t; }
  is(v, o = 0) { const t = this.peek(o); return (t.t === 'op' || t.t === 'kw') && t.v === v; }
  accept(v) { return this.is(v) ? this.next() : null; }
  expect(v, ctx) { if (this.is(v)) return this.next(); const t = this.cur; cerr(`« ${v} » attendu${ctx ? ' ' + ctx : ''} mais trouvé « ${tokStr(t)} »`, t.line); }
  expectSemi() { if (this.accept(';')) return; const pv = this.toks[this.p - 1]; cerr(`« ; » manquant${pv ? ' après « ' + tokStr(pv) + ' »' : ''}`, pv ? pv.line : this.cur.line); }
  isTypeStart(o = 0) { const t = this.peek(o); if (t.t === 'kw') return TYPE_KW.has(t.v); return t.t === 'id' && this.typedefs.has(t.v); }

  parseSpecifiers() {
    let storage = null, base = null, sign = null, short = false, longs = 0, prim = null, any = false; const line = this.cur.line;
    for (;;) {
      const t = this.cur;
      if (t.t === 'kw') {
        const v = t.v;
        if (v === 'typedef' || v === 'extern' || v === 'static') { storage = v; this.p++; any = true; continue; }
        if (v === 'auto' || v === 'register' || v === 'const' || v === 'volatile' || v === 'inline') { this.p++; any = true; continue; }
        if (v === 'signed' || v === 'unsigned') { sign = v; this.p++; any = true; continue; }
        if (v === 'short') { short = true; this.p++; any = true; continue; }
        if (v === 'long') { longs++; this.p++; any = true; continue; }
        if (v === 'void' || v === 'char' || v === 'int' || v === 'float' || v === 'double' || v === '_Bool') { prim = v; this.p++; any = true; continue; }
        if (v === 'struct' || v === 'union') { this.p++; base = this.parseStruct(v === 'union'); any = true; continue; }
        if (v === 'enum') { this.p++; base = this.parseEnum(); any = true; continue; }
        break;
      }
      if (t.t === 'id' && this.typedefs.has(t.v) && !base && !prim && !sign && !short && !longs) { base = this.typedefs.get(t.v); this.p++; any = true; continue; }
      break;
    }
    if (!any) return null;
    let type = base;
    if (!type) {
      if (prim === 'void') type = TY.void;
      else if (prim === 'char') type = sign === 'unsigned' ? TY.uchar : TY.char;
      else if (prim === 'double') type = TY.double;
      else if (prim === 'float') type = TY.float;
      else if (prim === '_Bool') type = TY.uchar;
      else if (short) type = sign === 'unsigned' ? TY.ushort : TY.short;
      else if (longs) type = sign === 'unsigned' ? TY.ulong : TY.long;
      else type = sign === 'unsigned' ? TY.uint : TY.int;
    }
    return { type, storage, line };
  }
  parseStruct(isUnion) {
    let tag = null; const line = this.cur.line;
    if (this.cur.t === 'id') tag = this.next().v;
    const key = (isUnion ? 'u:' : 's:') + tag;
    let st = tag ? this.tags.get(key) : null;
    if (!this.is('{')) {
      if (!tag) cerr('struct sans nom et sans corps', line);
      if (!st) { st = { k: 'struct', tag, union: isUnion, fields: null, size: 0, align: 1 }; this.tags.set(key, st); }
      return st;
    }
    this.next();
    const prev = st && st.fields ? st : null;
    if (prev) st = { k: 'struct', tag, union: isUnion, fields: null, size: 0, align: 1 };
    if (!st) { st = { k: 'struct', tag, union: isUnion, fields: null, size: 0, align: 1 }; if (tag) this.tags.set(key, st); }
    const fields = [];
    while (!this.accept('}')) {
      if (this.cur.t === 'eof') cerr(`« } » manquante à la fin de struct ${tag || ''}`, line);
      const sp = this.parseSpecifiers();
      if (!sp) cerr(`type attendu pour un champ de struct ${tag || ''} mais trouvé « ${tokStr(this.cur)} »`, this.cur.line);
      if (this.accept(';')) continue;
      do {
        const d = this.parseDeclarator(false); const ft = d.apply(sp.type);
        if (ft.k === 'struct' && !ft.fields) cerr(`le champ « ${d.name} » a un type struct incomplet (utilise un pointeur)`, d.line);
        if (fields.some(f => f.name === d.name)) cerr(`champ « ${d.name} » en double`, d.line);
        fields.push({ name: d.name, type: ft });
      } while (this.accept(','));
      this.expectSemi();
    }
    let off = 0, al = 1;
    for (const f of fields) {
      const a = f.type.align || 1;
      if (isUnion) { f.offset = 0; off = Math.max(off, f.type.size); } else { off = alignUp(off, a); f.offset = off; off += f.type.size; }
      al = Math.max(al, a);
    }
    st.fields = fields; st.align = al; st.size = alignUp(Math.max(off, 1), al);
    if (prev) {
      const same = prev.size === st.size && prev.fields.length === fields.length && prev.fields.every((f, i) => f.name === fields[i].name && f.offset === fields[i].offset && f.type.size === fields[i].type.size);
      if (!same || !this.multiUnit) cerr(`struct ${tag} est définie deux fois (oubli des gardes #ifndef dans le .h ?)`, line);
      return prev;
    }
    return st;
  }
  parseEnum() {
    if (this.cur.t === 'id') this.next();
    if (this.accept('{')) {
      let v = 0;
      while (!this.accept('}')) {
        const nt = this.next(); if (nt.t !== 'id') cerr(`nom de constante attendu dans l'enum mais trouvé « ${tokStr(nt)} »`, nt.line);
        if (this.accept('=')) v = this.constEval(this.parseCond());
        this.enums.set(nt.v, v); v++;
        if (!this.accept(',')) { this.expect('}', 'à la fin de l\'enum'); break; }
      }
    }
    return TY.int;
  }
  isGroupParen() {
    const t = this.peek(1);
    if (t.t === 'op' && (t.v === '*' || t.v === '(')) return true;
    return t.t === 'id' && !this.typedefs.has(t.v);
  }
  parseDeclarator(abstract) {
    const line = this.cur.line;
    let np = 0; while (this.is('*')) { this.next(); np++; while (this.is('const') || this.is('volatile')) this.next(); }
    let name = null, inner = null;
    if (this.is('(') && this.isGroupParen()) { this.next(); inner = this.parseDeclarator(abstract); this.expect(')'); }
    else if (this.cur.t === 'id') name = this.next().v;
    else if (!abstract) cerr(`nom de variable attendu mais trouvé « ${tokStr(this.cur)} »`, this.cur.line);
    const suf = [];
    for (;;) {
      if (this.is('[')) {
        this.next(); let n = null, nexpr = null;
        if (!this.is(']')) { const e = this.parseAssign(); try { n = this.constEval(e); } catch (er) { if (er instanceof CError) nexpr = e; else throw er; } }
        this.expect(']'); suf.push({ k: 'arr', n, nexpr });
      } else if (this.is('(')) { this.next(); suf.push({ k: 'fn', ...this.parseParams() }); }
      else break;
    }
    const fsuf = suf.find(s => s.k === 'fn');
    return {
      name: inner ? inner.name : name, line,
      params: inner ? inner.params : (fsuf ? fsuf.params : null),
      apply(base) {
        let t = base; for (let i = 0; i < np; i++) t = ptr(t);
        for (let i = suf.length - 1; i >= 0; i--) {
          const s = suf[i];
          if (s.k === 'arr') { t = arr(t, s.n); if (s.nexpr) t.nexpr = s.nexpr; }
          else t = fnT(t, s.params.map(p => p.type), s.variadic, s.unspecified);
        }
        return inner ? inner.apply(t) : t;
      },
    };
  }
  parseParams() {
    if (this.accept(')')) return { params: [], unspecified: true, variadic: false };
    if (this.is('void') && this.is(')', 1)) { this.next(); this.next(); return { params: [], unspecified: false, variadic: false }; }
    const params = []; let variadic = false;
    for (;;) {
      if (this.accept('...')) { variadic = true; this.expect(')'); break; }
      const sp = this.parseSpecifiers();
      if (!sp) cerr(`type de paramètre attendu mais trouvé « ${tokStr(this.cur)} »`, this.cur.line);
      const d = this.parseDeclarator(true); let t = d.apply(sp.type);
      if (t.k === 'arr') t = ptr(t.of); else if (t.k === 'func') t = ptr(t);
      params.push({ name: d.name, type: t, line: d.line });
      if (this.accept(',')) continue;
      this.expect(')', 'pour fermer la liste des paramètres'); break;
    }
    return { params, unspecified: false, variadic };
  }
  parseTypeName() { const sp = this.parseSpecifiers(); if (!sp) cerr('type attendu', this.cur.line); return this.parseDeclarator(true).apply(sp.type); }
  fixArr(t, init) {
    if (t.k === 'arr' && t.n == null && !t.nexpr && init) {
      if (init.k === 'list') return arr(t.of, init.items.length);
      if (init.k === 'str') return arr(t.of, init.v.length + 1);
    }
    return t;
  }
  parseProgram() {
    while (this.cur.t !== 'eof') {
      if (this.accept(';')) continue;
      const sp = this.parseSpecifiers();
      if (!sp) cerr(`déclaration ou fonction attendue mais trouvé « ${tokStr(this.cur)} »`, this.cur.line);
      if (this.accept(';')) continue;
      for (;;) {
        const d = this.parseDeclarator(false); let t = d.apply(sp.type);
        if (sp.storage === 'typedef') this.typedefs.set(d.name, t);
        else if (t.k === 'func') {
          if (this.is('{')) {
            for (const p of d.params || []) if (!p.name) cerr('paramètre sans nom dans la définition de ' + d.name, d.line);
            const body = this.parseBlock();
            this.decls.push({ k: 'fdef', name: d.name, type: t, params: d.params || [], body, line: d.line });
            break;
          }
          this.decls.push({ k: 'proto', name: d.name, type: t, line: d.line });
        } else {
          let init = null; if (this.accept('=')) init = this.parseInit();
          t = this.fixArr(t, init);
          this.decls.push({ k: 'gvar', name: d.name, type: t, init, storage: sp.storage, line: d.line });
        }
        if (this.accept(',')) continue;
        this.expectSemi(); break;
      }
    }
    return { decls: this.decls };
  }
  parseInit() {
    if (this.is('{')) {
      const line = this.next().line; const items = [];
      while (!this.accept('}')) {
        let field = null;
        if (this.is('.') && this.peek(1).t === 'id') { this.next(); field = this.next().v; this.expect('='); }
        items.push({ field, v: this.parseInit() });
        if (!this.accept(',')) { this.expect('}', 'à la fin de la liste d\'initialisation'); break; }
      }
      return { k: 'list', items, line };
    }
    return this.parseAssign();
  }
  parseBlock() {
    const line = this.expect('{').line; const items = [];
    while (!this.is('}')) { if (this.cur.t === 'eof') cerr('« } » manquante : un bloc { ouvert ici n\'est jamais fermé', line); items.push(this.parseItem()); }
    const end = this.next().line;
    return { k: 'block', items, line, end };
  }
  parseItem() { return this.isTypeStart() ? this.parseLocalDecl() : this.parseStmt(); }
  parseLocalDecl() {
    const sp = this.parseSpecifiers(); const line = sp.line; const vars = [];
    if (this.accept(';')) return { k: 'empty', line };
    for (;;) {
      const d = this.parseDeclarator(false); let t = d.apply(sp.type);
      if (sp.storage === 'typedef') this.typedefs.set(d.name, t);
      else if (t.k !== 'func') {
        let init = null; if (this.accept('=')) init = this.parseInit();
        t = this.fixArr(t, init);
        vars.push({ name: d.name, type: t, init, line: d.line, isStatic: sp.storage === 'static', isExtern: sp.storage === 'extern' });
      }
      if (this.accept(',')) continue;
      this.expectSemi(); break;
    }
    return { k: 'decl', vars, line };
  }
  parseStmt() {
    const t = this.cur, line = t.line;
    if (t.t === 'op' && t.v === '{') return this.parseBlock();
    if (t.t === 'op' && t.v === ';') { this.next(); return { k: 'empty', line }; }
    if (t.t === 'kw') {
      switch (t.v) {
        case 'if': { this.next(); this.expect('(', 'après if'); const c = this.parseExpr(); this.expect(')', 'après la condition du if'); const a = this.parseStmt(); let b = null; if (this.accept('else')) b = this.parseStmt(); return { k: 'if', c, a, b, line }; }
        case 'while': { this.next(); this.expect('(', 'après while'); const c = this.parseExpr(); this.expect(')', 'après la condition du while'); return { k: 'while', c, body: this.parseStmt(), line }; }
        case 'do': { this.next(); const body = this.parseStmt(); this.expect('while', 'après le corps du do'); this.expect('('); const c = this.parseExpr(); this.expect(')'); this.expectSemi(); return { k: 'do', c, body, line }; }
        case 'for': {
          this.next(); this.expect('(', 'après for'); let init = null;
          if (this.isTypeStart()) init = this.parseLocalDecl();
          else { if (!this.is(';')) init = { k: 'expr', e: this.parseExpr(), line }; this.expect(';', 'dans le for'); }
          const c = this.is(';') ? null : this.parseExpr(); this.expect(';', 'dans le for');
          const step = this.is(')') ? null : this.parseExpr(); this.expect(')', 'pour fermer le for');
          return { k: 'for', init, c, step, body: this.parseStmt(), line };
        }
        case 'switch': { this.next(); this.expect('('); const e = this.parseExpr(); this.expect(')'); return { k: 'switch', e, body: this.parseStmt(), line }; }
        case 'case': { this.next(); const e = this.parseCond(); this.expect(':', 'après case'); return { k: 'case', e, line }; }
        case 'default': { this.next(); this.expect(':', 'après default'); return { k: 'default', line }; }
        case 'break': this.next(); this.expectSemi(); return { k: 'break', line };
        case 'continue': this.next(); this.expectSemi(); return { k: 'continue', line };
        case 'return': { this.next(); const e = this.is(';') ? null : this.parseExpr(); this.expectSemi(); return { k: 'return', e, line }; }
        case 'goto': cerr('goto n\'est pas pris en charge (et on évite de l\'utiliser !)', line);
        case 'else': cerr('« else » sans « if » (vérifie tes accolades et tes ;)', line);
      }
    }
    if (t.t === 'id' && this.is(':', 1)) cerr('les étiquettes (label:) ne sont pas prises en charge', line);
    const e = this.parseExpr(); this.expectSemi();
    return { k: 'expr', e, line };
  }
  parseExpr() { let e = this.parseAssign(); while (this.is(',')) { const line = this.next().line; e = { k: 'comma', a: e, b: this.parseAssign(), line }; } return e; }
  parseAssign() {
    const lhs = this.parseCond(); const t = this.cur;
    if (t.t === 'op' && ASSIGN.has(t.v)) { this.next(); return { k: 'assign', op: t.v, a: lhs, b: this.parseAssign(), line: t.line }; }
    return lhs;
  }
  parseCond() {
    const c = this.parseBin(1);
    if (this.is('?')) { const line = this.next().line; const a = this.parseExpr(); this.expect(':', 'dans l\'opérateur ? :'); const b = this.parseCond(); return { k: 'cond', c, a, b, line }; }
    return c;
  }
  parseBin(min) {
    let a = this.parseCast();
    for (;;) {
      const t = this.cur; const pr = t.t === 'op' ? BINPREC[t.v] : undefined;
      if (!pr || pr < min) return a;
      this.next(); const b = this.parseBin(pr + 1);
      a = { k: 'bin', op: t.v, a, b, line: t.line };
    }
  }
  parseCast() {
    if (this.is('(') && this.isTypeStart(1)) {
      const line = this.next().line; const ty = this.parseTypeName(); this.expect(')', 'pour fermer la conversion de type');
      if (this.is('{')) cerr('les littéraux composés ne sont pas pris en charge', line);
      return { k: 'cast', ty, a: this.parseCast(), line };
    }
    return this.parseUnary();
  }
  parseUnary() {
    const t = this.cur;
    if (t.t === 'op') {
      if (t.v === '++' || t.v === '--') { this.next(); return { k: 'pre', op: t.v, a: this.parseUnary(), line: t.line }; }
      if (t.v.length === 1 && '&*+-!~'.includes(t.v)) { this.next(); return { k: 'un', op: t.v, a: this.parseCast(), line: t.line }; }
    }
    if (t.t === 'kw' && t.v === 'sizeof') {
      this.next();
      if (this.is('(') && this.isTypeStart(1)) { this.next(); const ty = this.parseTypeName(); this.expect(')'); return { k: 'sizeof_t', ty, line: t.line }; }
      return { k: 'sizeof_e', a: this.parseUnary(), line: t.line };
    }
    return this.parsePostfix();
  }
  parsePostfix() {
    let e = this.parsePrimary();
    for (;;) {
      const t = this.cur; if (t.t !== 'op') break;
      if (t.v === '[') { this.next(); const i = this.parseExpr(); this.expect(']'); e = { k: 'idx', a: e, i, line: t.line }; }
      else if (t.v === '(') {
        this.next(); const args = [];
        if (!this.is(')')) { do { args.push(this.parseAssign()); } while (this.accept(',')); }
        this.expect(')', 'pour fermer l\'appel de fonction'); e = { k: 'call', f: e, args, line: t.line };
      } else if (t.v === '.' || t.v === '->') {
        this.next(); const n = this.next(); if (n.t !== 'id') cerr(`nom de champ attendu après « ${t.v} »`, t.line);
        e = { k: 'mem', a: e, name: n.v, arrow: t.v === '->', line: t.line };
      } else if (t.v === '++' || t.v === '--') { this.next(); e = { k: 'post', op: t.v, a: e, line: t.line }; }
      else break;
    }
    return e;
  }
  parsePrimary() {
    const t = this.next();
    if (t.t === 'num') return { k: 'num', v: t.v, ty: TY[t.ty], line: t.line };
    if (t.t === 'chr') return { k: 'num', v: t.v, ty: TY.int, line: t.line };
    if (t.t === 'str') { let b = t.v.slice(); while (this.cur.t === 'str') b = b.concat(this.next().v); return { k: 'str', v: b, line: t.line }; }
    if (t.t === 'id') { if (this.enums.has(t.v)) return { k: 'num', v: this.enums.get(t.v), ty: TY.int, line: t.line }; return { k: 'id', name: t.v, line: t.line }; }
    if (t.t === 'op' && t.v === '(') { const e = this.parseExpr(); this.expect(')', 'pour fermer la parenthèse'); return e; }
    if (t.t !== 'eof') this.p--;
    cerr(`expression attendue mais trouvé « ${tokStr(t)} »`, t.line);
  }
  constEval(e) {
    switch (e.k) {
      case 'num': return e.v;
      case 'un': { const v = this.constEval(e.a); if (e.op === '-') return -v; if (e.op === '+') return v; if (e.op === '~') return ~v; if (e.op === '!') return v ? 0 : 1; break; }
      case 'bin': {
        const a = this.constEval(e.a), b = this.constEval(e.b);
        switch (e.op) {
          case '+': return a + b; case '-': return a - b; case '*': return a * b;
          case '/': if (!b) cerr('division par zéro', e.line); return Math.trunc(a / b);
          case '%': if (!b) cerr('modulo par zéro', e.line); return a % b;
          case '<<': return a << b; case '>>': return a >> b; case '&': return a & b; case '|': return a | b; case '^': return a ^ b;
          case '==': return +(a === b); case '!=': return +(a !== b); case '<': return +(a < b); case '>': return +(a > b);
          case '<=': return +(a <= b); case '>=': return +(a >= b); case '&&': return +(a && b); case '||': return +(a || b);
        }
        break;
      }
      case 'cond': return this.constEval(e.c) ? this.constEval(e.a) : this.constEval(e.b);
      case 'cast': return this.constEval(e.a);
      case 'sizeof_t': return e.ty.size;
      case 'sizeof_e': if (e.a.k === 'str') return e.a.v.length + 1; break;
    }
    throw new CError('compile', 'expression non constante', e.line);
  }
}

/* ---------- machine ---------- */
const MEM = 8 << 20, STATIC0 = 0x1000, HEAP0 = 1 << 20, HEAP1 = 6 << 20, STACKLIM = HEAP1;
const FN0 = 0x100;
const NORM = 0, BRK = 1, CONT = 2, RET = 3;
const I = v => ({ t: TY.int, v }), L = v => ({ t: TY.long, v }), VOID = { t: TY.void, v: 0 };
const promote = t => (t.k === 'int' && t.size < 4) ? TY.int : t;
function wrap(v, t) {
  if (t.size === 4) return t.signed ? v | 0 : v >>> 0;
  if (t.size === 1) return t.signed ? (v << 24) >> 24 : v & 255;
  if (t.size === 2) return t.signed ? (v << 16) >> 16 : v & 0xffff;
  if (Number.isSafeInteger(v)) return t.signed ? v : (v < 0 ? v + 18446744073709551616 : v);
  const b = BigInt(Math.trunc(v));
  return Number(t.signed ? BigInt.asIntN(64, b) : BigInt.asUintN(64, b));
}
function arith(a, b) {
  if (a.k === 'float' || b.k === 'float') return (a.k === 'float' && b.k === 'float' && a.size === 4 && b.size === 4) ? TY.float : TY.double;
  const pa = promote(a), pb = promote(b);
  if (pa.size === 8 || pb.size === 8) return ((pa.size === 8 && !pa.signed) || (pb.size === 8 && !pb.signed)) ? TY.ulong : TY.long;
  return (!pa.signed || !pb.signed) ? TY.uint : TY.int;
}
const CMPS = { '==': (a, b) => a === b, '!=': (a, b) => a !== b, '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b };
const HEADERS = {
  'stdio.h': 'printf fprintf sprintf snprintf puts putchar fputs fputc putc perror scanf fscanf sscanf getchar fgetc getc fgets fopen fclose feof fflush',
  'stdlib.h': 'malloc calloc realloc free atoi atol atof abs labs rand srand exit abort getenv setenv unsetenv system strtol',
  'string.h': 'strlen strcmp strncmp strcpy strncpy strcat strncat strdup strchr strrchr strstr memcpy memmove memset memcmp',
  'unistd.h': 'fork pipe read write close getpid getppid execl execlp execle execv execvp execve sleep usleep dup dup2 getcwd chdir',
  'sys/wait.h': 'wait waitpid', 'fcntl.h': 'open creat', 'time.h': 'time', 'ctype.h': 'toupper tolower isalpha isdigit isalnum isspace isupper islower ispunct isprint',
  'math.h': 'sqrt pow fabs floor ceil', 'signal.h': 'kill signal',
};
const FN_HEADER = {};
for (const [h, l] of Object.entries(HEADERS)) for (const f of l.split(' ')) FN_HEADER[f] = h;

class Machine {
  constructor(prog, rs, opts) {
    this.prog = prog; this.rs = rs; this.opts = opts || {};
    this.buf = new ArrayBuffer(MEM); this.dv = new DataView(this.buf); this.u8 = new Uint8Array(this.buf);
    this.hs = new Uint8Array(HEAP1 - HEAP0);
    this.staticTop = STATIC0; this.heapTop = HEAP0; this.sp = MEM;
    this.blocks = new Map(); this.globals = new Map(); this.funcs = new Map(); this.ftab = [];
    this.strCache = new Map(); this.statics = new Map(); this.streams = new Map();
    this.steps = 0; this.maxSteps = this.opts.maxSteps || 4e6; this.depth = 0; this.ret = null; this.line = 0;
    this.scope = null; this.rand = 1; this.warn = rs.warnings;
  }
  /* --- mémoire --- */
  salloc(size, align = 8) { this.staticTop = alignUp(this.staticTop, align || 1); const a = this.staticTop; this.staticTop += Math.max(size, 1); if (this.staticTop > HEAP0) rerr('mémoire statique épuisée', this.line); return a; }
  alloca(size, align, line, fill = true) {
    this.sp = Math.floor((this.sp - size) / (align || 1)) * (align || 1);
    if (this.sp < STACKLIM) rerr('dépassement de pile (stack overflow) : récursion trop profonde ou tableau local trop grand', line);
    if (fill) this.u8.fill(0xBE, this.sp, this.sp + size);
    return this.sp;
  }
  malloc(size, line) {
    if (!Number.isFinite(size) || size < 0 || size > 4e6) rerr(`malloc : taille demandée invalide (${size})`, line);
    if (size === 0) size = 1;
    const a = alignUp(this.heapTop, 16); if (a + size + 16 > HEAP1) return 0;
    this.heapTop = a + size + 16;
    this.hs.fill(1, a - HEAP0, a - HEAP0 + size); this.u8.fill(0xBE, a, a + size);
    this.blocks.set(a, { size, line, freed: false }); return a;
  }
  free(a, line) {
    if (a === 0) return;
    const b = this.blocks.get(a);
    if (!b) rerr(a >= HEAP0 && a < HEAP1 ? 'free : cette adresse est au milieu d\'une zone, pas son début' : 'free : cette adresse n\'a pas été obtenue avec malloc', line);
    if (b.freed) rerr('free appelé deux fois sur la même zone (double free)', line);
    b.freed = true; this.hs.fill(2, a - HEAP0, a - HEAP0 + b.size);
  }
  check(a, n, line) {
    if (n <= 0) return;
    if (a >= HEAP0 && a + n <= HEAP1) {
      const s1 = this.hs[a - HEAP0], s2 = this.hs[a + n - 1 - HEAP0];
      if (s1 === 1 && s2 === 1) return;
      if (s1 === 2 || s2 === 2) rerr('accès à une zone mémoire déjà libérée par free (pointeur pendant)', line);
      rerr('débordement : accès en dehors de la zone allouée par malloc (taille trop petite ou indice trop grand ?)', line);
    }
    if (a >= this.sp && a + n <= MEM) return;
    if (a >= STATIC0 && a + n <= this.staticTop) return;
    if (a >= STACKLIM && a < this.sp) rerr('accès à une variable locale d\'une fonction déjà terminée (adresse locale retournée ?)', line);
    if (a >= 0 && a < STATIC0) rerr('Erreur de segmentation : déréférencement du pointeur NULL', line);
    rerr(`Erreur de segmentation : adresse invalide 0x${Math.floor(a).toString(16)} (pointeur non initialisé ?)`, line);
  }
  load(t, a, line) {
    const dv = this.dv;
    switch (t.k) {
      case 'int':
        this.check(a, t.size, line);
        switch (t.size) {
          case 1: return t.signed ? dv.getInt8(a) : dv.getUint8(a);
          case 2: return t.signed ? dv.getInt16(a, true) : dv.getUint16(a, true);
          case 4: return t.signed ? dv.getInt32(a, true) : dv.getUint32(a, true);
          default: return Number(t.signed ? dv.getBigInt64(a, true) : dv.getBigUint64(a, true));
        }
      case 'float': this.check(a, t.size, line); return t.size === 4 ? dv.getFloat32(a, true) : dv.getFloat64(a, true);
      case 'ptr': this.check(a, 8, line); return dv.getUint32(a, true) + dv.getUint32(a + 4, true) * 4294967296;
    }
    rerr(`impossible de lire une valeur de type ${typeStr(t)}`, line);
  }
  store(t, a, v, line) {
    const dv = this.dv;
    switch (t.k) {
      case 'int':
        this.check(a, t.size, line);
        switch (t.size) {
          case 1: dv.setUint8(a, v & 255); return;
          case 2: dv.setUint16(a, v & 0xffff, true); return;
          case 4: dv.setUint32(a, v >>> 0, true); return;
          default: dv.setBigInt64(a, BigInt.asIntN(64, BigInt(Math.trunc(v))), true); return;
        }
      case 'float': this.check(a, t.size, line); if (t.size === 4) dv.setFloat32(a, v, true); else dv.setFloat64(a, v, true); return;
      case 'ptr': this.check(a, 8, line); dv.setUint32(a, (v % 4294967296) >>> 0, true); dv.setUint32(a + 4, Math.floor(v / 4294967296) >>> 0, true); return;
    }
    rerr(`impossible d'écrire une valeur de type ${typeStr(t)}`, line);
  }
  bytes(a, n, line) { this.check(a, n, line); return this.u8.slice(a, a + n); }
  bytesZ(a, line, what = 'chaîne') {
    if (a === 0) rerr(`${what} : pointeur NULL utilisé comme chaîne de caractères`, line);
    const out = []; let i = a;
    for (;;) { this.check(i, 1, line); const b = this.u8[i]; if (b === 0) break; out.push(b); i++; if (out.length > 1e6) rerr('chaîne sans \\0 final', line); }
    return out;
  }
  cstr(a, line) { return unutf8(this.bytesZ(a, line)); }
  putBytes(a, b, line) { this.check(a, b.length, line); this.u8.set(b, a); }
  memmove(d, s, n, line) { this.check(d, n, line); this.check(s, n, line); this.u8.copyWithin(d, s, s + n); }
  sz(t, line) {
    if (t.k === 'void' || t.k === 'func') return 1;
    if (t.k === 'struct' && !t.fields) rerr(`taille inconnue : struct ${t.tag} n'est pas définie (incomplète)`, line);
    return t.size;
  }
  newStr(s) { const b = typeof s === 'string' ? utf8(s) : s; const a = this.salloc(b.length + 1, 1); this.u8.set(b, a); return a; }
  /* --- valeurs --- */
  conv(val, to, line) {
    const from = val.t; let v = val.v;
    switch (to.k) {
      case 'int': if (from.k === 'struct') rerr(`conversion impossible d'une structure en ${typeStr(to)}`, line); if (from.k === 'float') v = Math.trunc(v); return { t: to, v: wrap(v, to) };
      case 'float': if (from.k === 'struct' || from.k === 'ptr') rerr(`conversion impossible de ${typeStr(from)} en ${typeStr(to)}`, line); return { t: to, v: to.size === 4 ? Math.fround(v) : v };
      case 'ptr': if (from.k === 'float' || from.k === 'struct') rerr(`conversion impossible de ${typeStr(from)} en pointeur`, line); return { t: to, v };
      case 'struct': if (from !== to) rerr(`types incompatibles : ${typeStr(from)} au lieu de ${typeStr(to)}`, line); return val;
      case 'void': return VOID;
    }
    return { t: to, v };
  }
  rv(lv, line) {
    const t = lv.t;
    if (t.k === 'arr') return { t: ptr(t.of), v: lv.a };
    if (t.k === 'struct') return { t, v: lv.a };
    if (t.k === 'func') return { t: ptr(t), v: lv.a };
    return { t, v: this.load(t, lv.a, line) };
  }
  truthy(v, line) { if (v.t.k === 'struct') rerr('une structure ne peut pas servir de condition', line); return v.v !== 0; }
  lookup(name, line) {
    for (let s = this.scope; s; s = s.parent) { const v = s.vars.get(name); if (v) return v; }
    const g = this.globals.get(name);
    if (g) { if (g.a == null) rerr(`référence indéfinie vers « ${name} » : variable déclarée extern mais définie nulle part`, line); return g; }
    return null;
  }
  fnByName(name) {
    let f = this.funcs.get(name);
    if (f) return f;
    if (BUILTINS[name]) { f = this.newFn(name, fnT(TY.int, [], true, false)); f.builtin = BUILTINS[name]; return f; }
    return null;
  }
  newFn(name, type) { const f = { name, type, decl: null, addr: FN0 + this.ftab.length * 8 }; this.ftab.push(f); this.funcs.set(name, f); return f; }
  lval(e) {
    switch (e.k) {
      case 'id': {
        const v = this.lookup(e.name, e.line); if (v) return v;
        const f = this.fnByName(e.name); if (f) return { t: f.type, a: f.addr };
        rerr(`« ${e.name} » n'est pas déclaré (variable ou fonction inconnue)`, e.line);
      }
      case 'un':
        if (e.op === '*') {
          const p = this.ev(e.a);
          if (p.t.k !== 'ptr') rerr(`on ne peut pas déréférencer (*) une valeur de type ${typeStr(p.t)}`, e.line);
          if (p.t.to.k === 'void') rerr('déréférencement d\'un void* : convertis-le d\'abord dans le bon type de pointeur', e.line);
          if (p.v === 0) rerr('Erreur de segmentation : déréférencement (*) du pointeur NULL', e.line);
          return { t: p.t.to, a: p.v };
        }
        break;
      case 'idx': {
        let p = this.ev(e.a), i = this.ev(e.i);
        if (p.t.k !== 'ptr') [p, i] = [i, p];
        if (p.t.k !== 'ptr') rerr('l\'opérateur [] s\'utilise sur un tableau ou un pointeur', e.line);
        if (i.t.k !== 'int') rerr('l\'indice d\'un tableau doit être un entier', e.line);
        if (p.v === 0) rerr('Erreur de segmentation : accès [ ] sur un pointeur NULL', e.line);
        return { t: p.t.to, a: p.v + i.v * this.sz(p.t.to, e.line) };
      }
      case 'mem': {
        let st, a;
        if (e.arrow) {
          const p = this.ev(e.a);
          if (p.t.k !== 'ptr' || p.t.to.k !== 'struct') rerr(`« -> » s'utilise sur un pointeur vers une structure (ici : ${typeStr(p.t)})${p.t.k === 'struct' ? '. Pour une structure (pas un pointeur), utilise « . »' : ''}`, e.line);
          st = p.t.to; a = p.v;
          if (a === 0) rerr(`Erreur de segmentation : « ->${e.name} » sur un pointeur NULL`, e.line);
        } else {
          const s = (e.a.k === 'call' || e.a.k === 'cond' || e.a.k === 'assign' || e.a.k === 'comma') ? (() => { const v = this.ev(e.a); return { t: v.t, a: v.v }; })() : this.lval(e.a);
          if (s.t.k !== 'struct') rerr(`« . » s'utilise sur une structure (ici : ${typeStr(s.t)})${s.t.k === 'ptr' ? '. Pour un pointeur vers une structure, utilise « -> »' : ''}`, e.line);
          st = s.t; a = s.a;
        }
        if (!st.fields) rerr(`struct ${st.tag} est incomplète (pas définie)`, e.line);
        const f = st.fields.find(x => x.name === e.name);
        if (!f) rerr(`la structure ${st.tag || ''} n'a pas de champ « ${e.name} » (champs : ${st.fields.map(x => x.name).join(', ')})`, e.line);
        return { t: f.type, a: a + f.offset };
      }
      case 'str': return { t: arr(TY.char, e.v.length + 1), a: this.strAddr(e) };
    }
    rerr('cette expression ne désigne pas une case mémoire modifiable (lvalue attendue)', e.line);
  }
  strAddr(e) { let a = this.strCache.get(e); if (a === undefined) { a = this.newStr(Uint8Array.from(e.v)); this.strCache.set(e, a); } return a; }
  ev(e) {
    if (++this.steps > this.maxSteps) rerr('temps d\'exécution dépassé : boucle infinie ?', e.line);
    switch (e.k) {
      case 'num': return { t: e.ty, v: e.v };
      case 'str': return { t: ptr(TY.char), v: this.strAddr(e) };
      case 'id': {
        const v = this.lookup(e.name, e.line); if (v) return this.rv(v, e.line);
        const f = this.fnByName(e.name); if (f) return { t: ptr(f.type), v: f.addr };
        rerr(`« ${e.name} » n'est pas déclaré (variable ou fonction inconnue)`, e.line);
      }
      case 'idx': case 'mem': return this.rv(this.lval(e), e.line);
      case 'un': return this.evUn(e);
      case 'pre': case 'post': return this.evInc(e);
      case 'bin': {
        if (e.op === '&&') { if (!this.truthy(this.ev(e.a), e.line)) return I(0); return I(this.truthy(this.ev(e.b), e.line) ? 1 : 0); }
        if (e.op === '||') { if (this.truthy(this.ev(e.a), e.line)) return I(1); return I(this.truthy(this.ev(e.b), e.line) ? 1 : 0); }
        return this.binop(e.op, this.ev(e.a), this.ev(e.b), e.line);
      }
      case 'assign': {
        const lv = this.lval(e.a);
        if (lv.t.k === 'arr') rerr('on ne peut pas affecter un tableau entier avec = (utilise une boucle, strcpy ou memcpy)', e.line);
        if (lv.t.k === 'func') rerr('on ne peut pas affecter une fonction', e.line);
        const val = e.op === '=' ? this.ev(e.b) : this.binop(e.op.slice(0, -1), this.rv(lv, e.line), this.ev(e.b), e.line);
        return this.assignTo(lv, val, e.line);
      }
      case 'cond': return this.truthy(this.ev(e.c), e.line) ? this.ev(e.a) : this.ev(e.b);
      case 'comma': this.ev(e.a); return this.ev(e.b);
      case 'cast': return this.conv(this.ev(e.a), e.ty, e.line);
      case 'sizeof_t': return { t: TY.ulong, v: this.sz(e.ty, e.line) };
      case 'sizeof_e': return { t: TY.ulong, v: this.sz(this.typeOf(e.a), e.line) };
      case 'call': return this.evCall(e);
    }
    rerr('expression non prise en charge', e.line);
  }
  assignTo(lv, val, line) {
    if (lv.t.k === 'struct') {
      if (val.t !== lv.t) rerr(`affectation impossible : ${typeStr(val.t)} dans une variable de type ${typeStr(lv.t)}`, line);
      this.memmove(lv.a, val.v, lv.t.size, line); return { t: lv.t, v: lv.a };
    }
    if (val.t.k === 'struct') rerr(`affectation impossible : une structure (${typeStr(val.t)}) dans une variable de type ${typeStr(lv.t)}`, line);
    if (val.t.k === 'void') rerr('affectation d\'une valeur void (la fonction appelée ne retourne rien)', line);
    const c = this.conv(val, lv.t, line); this.store(lv.t, lv.a, c.v, line); return c;
  }
  evUn(e) {
    switch (e.op) {
      case '*': { const lv = this.lval(e); return this.rv(lv, e.line); }
      case '&': {
        if (e.a.k === 'un' && e.a.op === '*') { const p = this.ev(e.a.a); return p; }
        const lv = this.lval(e.a); return { t: ptr(lv.t), v: lv.a };
      }
      case '-': case '+': {
        const v = this.ev(e.a); if (v.t.k !== 'int' && v.t.k !== 'float') rerr(`opérateur ${e.op} impossible sur ${typeStr(v.t)}`, e.line);
        const t = promote(v.t); return { t, v: e.op === '+' ? v.v : (t.k === 'float' ? -v.v : wrap(-v.v, t)) };
      }
      case '!': return I(this.truthy(this.ev(e.a), e.line) ? 0 : 1);
      case '~': { const v = this.ev(e.a); if (v.t.k !== 'int') rerr('~ s\'utilise sur un entier', e.line); const t = promote(v.t); return { t, v: wrap(~v.v, t) }; }
    }
  }
  evInc(e) {
    const lv = this.lval(e.a); const cur = this.rv(lv, e.line); const d = e.op === '++' ? 1 : -1; let nv;
    if (cur.t.k === 'ptr') nv = { t: cur.t, v: cur.v + d * this.sz(cur.t.to, e.line) };
    else if (cur.t.k === 'int') nv = { t: cur.t, v: wrap(cur.v + d, cur.t) };
    else if (cur.t.k === 'float') nv = { t: cur.t, v: cur.v + d };
    else rerr(`${e.op} impossible sur ${typeStr(cur.t)}`, e.line);
    this.store(lv.t, lv.a, nv.v, e.line);
    return e.k === 'pre' ? nv : cur;
  }
  binop(op, a, b, line) {
    const ap = a.t.k === 'ptr', bp = b.t.k === 'ptr';
    if (ap || bp) {
      if (op === '+') {
        if (ap && bp) rerr('on ne peut pas additionner deux pointeurs', line);
        const p = ap ? a : b, i = ap ? b : a; if (i.t.k !== 'int') rerr('pointeur + valeur non entière', line);
        return { t: p.t, v: p.v + i.v * this.sz(p.t.to, line) };
      }
      if (op === '-') {
        if (ap && bp) return L((a.v - b.v) / this.sz(a.t.to, line));
        if (ap && b.t.k === 'int') return { t: a.t, v: a.v - b.v * this.sz(a.t.to, line) };
        rerr('soustraction impossible avec ce pointeur', line);
      }
      if (CMPS[op]) { if ((a.t.k === 'float') || (b.t.k === 'float')) rerr('comparaison d\'un pointeur et d\'un réel', line); return I(CMPS[op](a.v, b.v) ? 1 : 0); }
      rerr(`opérateur « ${op} » impossible sur un pointeur`, line);
    }
    if (a.t.k === 'struct' || b.t.k === 'struct') rerr(`opérateur « ${op} » impossible sur une structure${op === '==' ? ' (compare les champs un par un)' : ''}`, line);
    if (a.t.k === 'void' || b.t.k === 'void') rerr('utilisation d\'une valeur void dans un calcul', line);
    const rt = arith(a.t, b.t);
    const cv = x => rt.k === 'float' ? x.v : wrap(x.v, rt);
    const x = cv(a), y = cv(b);
    const N = v => ({ t: rt, v: rt.k === 'float' ? (rt.size === 4 ? Math.fround(v) : v) : wrap(v, rt) });
    switch (op) {
      case '+': return N(x + y);
      case '-': return N(x - y);
      case '*': return N(rt.k === 'int' && rt.size === 4 ? Math.imul(x, y) : x * y);
      case '/': if (rt.k === 'int') { if (y === 0) rerr('division par zéro', line); return N(Math.trunc(x / y)); } return N(x / y);
      case '%': if (rt.k !== 'int') rerr('% s\'utilise uniquement sur des entiers', line); if (y === 0) rerr('modulo par zéro', line); return N(x % y);
      case '<<': { const t = promote(a.t); return { t, v: wrap(t.size === 8 ? x * 2 ** y : x << y, t) }; }
      case '>>': { const t = promote(a.t); return { t, v: t.size === 8 ? Math.floor(x / 2 ** y) : (t.signed ? x >> y : x >>> y) }; }
      case '&': return N(x & y); case '|': return N(x | y); case '^': return N(x ^ y);
    }
    if (CMPS[op]) return I(CMPS[op](x, y) ? 1 : 0);
    rerr(`opérateur ${op} inconnu`, line);
  }
  typeOf(e) {
    const dk = t => t.k === 'arr' ? ptr(t.of) : t.k === 'func' ? ptr(t) : t;
    switch (e.k) {
      case 'num': return e.ty;
      case 'str': return arr(TY.char, e.v.length + 1);
      case 'id': { const v = this.lookup(e.name, e.line); if (v) return v.t; const f = this.fnByName(e.name); if (f) return f.type; rerr(`« ${e.name} » n'est pas déclaré`, e.line); }
      case 'un': {
        if (e.op === '*') { const t = this.typeOf(e.a); const r = t.k === 'arr' ? t.of : t.k === 'ptr' ? t.to : null; if (!r) rerr('sizeof(*x) : x n\'est pas un pointeur', e.line); return r; }
        if (e.op === '&') return ptr(this.typeOf(e.a));
        if (e.op === '!') return TY.int;
        return promote(this.typeOf(e.a));
      }
      case 'idx': { const t = this.typeOf(e.a); if (t.k === 'arr') return t.of; if (t.k === 'ptr') return t.to; const u = this.typeOf(e.i); return u.k === 'arr' ? u.of : u.to; }
      case 'mem': {
        let t = this.typeOf(e.a); if (e.arrow) t = t.k === 'ptr' ? t.to : t.k === 'arr' ? t.of : null;
        const f = t && t.fields && t.fields.find(x => x.name === e.name); if (!f) rerr(`champ « ${e.name} » inconnu`, e.line); return f.type;
      }
      case 'cast': return e.ty;
      case 'call': { const ft = e.f.k === 'id' && !this.lookup(e.f.name) ? (this.fnByName(e.f.name) || {}).type : dk(this.typeOf(e.f)).to; return ft && ft.ret ? ft.ret : TY.int; }
      case 'assign': case 'pre': case 'post': return this.typeOf(e.a);
      case 'cond': return this.typeOf(e.a);
      case 'comma': return this.typeOf(e.b);
      case 'sizeof_t': case 'sizeof_e': return TY.ulong;
      case 'bin': {
        if (CMPS[e.op] || e.op === '&&' || e.op === '||') return TY.int;
        const a = dk(this.typeOf(e.a)), b = dk(this.typeOf(e.b));
        if (a.k === 'ptr' && b.k === 'ptr') return TY.long;
        if (a.k === 'ptr') return a; if (b.k === 'ptr') return b;
        return arith(a, b);
      }
    }
    return TY.int;
  }
  evCall(e) {
    let f;
    if (e.f.k === 'id' && !this.lookup(e.f.name)) {
      f = this.fnByName(e.f.name);
      if (!f) rerr(`fonction « ${e.f.name} » inconnue (pas déclarée, ou faute de frappe ?)`, e.line);
    } else {
      const v = this.ev(e.f);
      if (v.t.k !== 'ptr' || v.t.to.k !== 'func') rerr(`on appelle comme une fonction quelque chose de type ${typeStr(v.t)}`, e.line);
      if (v.v === 0) rerr('appel d\'un pointeur de fonction NULL', e.line);
      f = (v.v - FN0) % 8 === 0 ? this.ftab[(v.v - FN0) / 8] : null;
      if (!f) rerr('appel via un pointeur de fonction invalide', e.line);
    }
    const args = e.args.map(a => this.ev(a));
    if (f.builtin) {
      const h = FN_HEADER[f.name];
      if (h && this.prog.includes && !this.prog.includes.has(h) && !this.warn.has(f.name)) this.warn.set(f.name, `${f.name} est utilisée sans #include <${h}> (gcc afficherait un avertissement « implicit declaration »)`);
      return f.builtin.call(this, args, e.line, e);
    }
    return this.callUser(f, args, e.line);
  }
  callUser(f, args, line) {
    const d = f.decl;
    if (!d) rerr(`référence indéfinie vers « ${f.name} » : la fonction est déclarée mais jamais écrite`, line);
    const ft = d.type;
    if (!ft.unspecified && !ft.variadic && args.length !== d.params.length) rerr(`« ${d.name} » attend ${d.params.length} argument(s) mais en reçoit ${args.length}`, line);
    if (++this.depth > 2500) rerr('trop d\'appels imbriqués : récursion infinie ? (vérifie le cas d\'arrêt)', line);
    const saveScope = this.scope, saveSp = this.sp;
    this.scope = { vars: new Map(), parent: null };
    for (let i = 0; i < d.params.length; i++) {
      const p = d.params[i]; const a = this.alloca(p.type.size, p.type.align, d.line);
      if (i < args.length) {
        if (args[i].t.k === 'void') rerr(`argument ${i + 1} de « ${d.name} » : valeur void`, line);
        if (p.type.k === 'struct' && args[i].t !== p.type) rerr(`argument ${i + 1} de « ${d.name} » : ${typeStr(p.type)} attendu, ${typeStr(args[i].t)} reçu`, line);
        if (p.type.k === 'ptr' && args[i].t.k === 'struct') rerr(`argument ${i + 1} de « ${d.name} » : pointeur attendu mais structure reçue (oublié le & ?)`, line);
        if ((p.type.k === 'int' || p.type.k === 'float') && args[i].t.k === 'struct') rerr(`argument ${i + 1} de « ${d.name} » : ${typeStr(p.type)} attendu mais structure reçue`, line);
        this.assignTo({ t: p.type, a }, args[i], line);
      }
      this.scope.vars.set(p.name, { t: p.type, a });
    }
    this.ret = null;
    const sig = this.execItems(d.body.items);
    const rv = sig === RET ? this.ret : null; this.ret = null;
    this.scope = saveScope;
    const rt = ft.ret; let res;
    if (rt.k === 'void') res = VOID;
    else if (!rv) { if (d.name === 'main') res = I(0); else rerr(`la fonction « ${d.name} » se termine sans return alors qu'elle doit retourner un ${typeStr(rt)}`, d.body.end || d.line); }
    else if (rt.k === 'struct') {
      if (rv.t !== rt) rerr(`return : ${typeStr(rt)} attendu`, d.line);
      this.sp = saveSp; const a = this.alloca(rt.size, rt.align, line, false);
      this.u8.copyWithin(a, rv.v, rv.v + rt.size); this.depth--; return { t: rt, v: a };
    } else {
      if (rv.t.k === 'struct') rerr(`« ${d.name} » retourne une structure alors que son type de retour est ${typeStr(rt)}`, d.line);
      res = this.conv(rv, rt, line);
    }
    this.sp = saveSp; this.depth--;
    return res;
  }
  /* --- instructions --- */
  exec(s) {
    if (++this.steps > this.maxSteps) rerr('temps d\'exécution dépassé : boucle infinie ?', s.line);
    this.line = s.line;
    switch (s.k) {
      case 'expr': this.ev(s.e); return NORM;
      case 'decl': for (const v of s.vars) this.declare(v); return NORM;
      case 'block': { const sc = this.scope, sp = this.sp; this.scope = { vars: new Map(), parent: sc }; const r = this.execItems(s.items); this.scope = sc; this.sp = sp; return r; }
      case 'if': return this.truthy(this.ev(s.c), s.line) ? this.exec(s.a) : (s.b ? this.exec(s.b) : NORM);
      case 'while': while (this.truthy(this.ev(s.c), s.line)) { const r = this.exec(s.body); if (r === BRK) break; if (r === RET) return RET; } return NORM;
      case 'do': do { const r = this.exec(s.body); if (r === BRK) break; if (r === RET) return RET; } while (this.truthy(this.ev(s.c), s.line)); return NORM;
      case 'for': {
        const sc = this.scope, sp = this.sp; this.scope = { vars: new Map(), parent: sc };
        if (s.init) this.exec(s.init);
        let out = NORM;
        for (;;) {
          if (s.c && !this.truthy(this.ev(s.c), s.line)) break;
          const r = this.exec(s.body); if (r === BRK) break; if (r === RET) { out = RET; break; }
          if (s.step) this.ev(s.step);
        }
        this.scope = sc; this.sp = sp; return out;
      }
      case 'switch': {
        const v = this.ev(s.e); const items = s.body.k === 'block' ? s.body.items : [s.body];
        let start = -1, def = -1;
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (it.k === 'case' && start < 0) { if (this.ev(it.e).v === v.v) start = i; }
          else if (it.k === 'default') def = i;
        }
        if (start < 0) start = def;
        if (start < 0) return NORM;
        const sc = this.scope, sp = this.sp; this.scope = { vars: new Map(), parent: sc }; let out = NORM;
        for (let i = start; i < items.length; i++) { const r = this.exec(items[i]); if (r === BRK) break; if (r !== NORM) { out = r; break; } }
        this.scope = sc; this.sp = sp; return out;
      }
      case 'case': case 'default': case 'empty': return NORM;
      case 'break': return BRK;
      case 'continue': return CONT;
      case 'return': this.ret = s.e ? this.ev(s.e) : null; return RET;
    }
    rerr('instruction non prise en charge', s.line);
  }
  execItems(items) { for (const it of items) { const r = this.exec(it); if (r !== NORM) return r; } return NORM; }
  declare(v) {
    if (v.isExtern) { const g = this.globals.get(v.name); if (g) this.scope.vars.set(v.name, g); return; }
    if (v.isStatic) {
      let g = this.statics.get(v);
      if (!g) { g = { t: v.type, a: this.salloc(v.type.size, v.type.align) }; this.statics.set(v, g); if (v.init) this.initObj(g.t, g.a, v.init, v.line); }
      this.scope.vars.set(v.name, g); return;
    }
    let t = v.type;
    if (t.k === 'arr' && t.nexpr) { const n = this.ev(t.nexpr).v; if (!(n > 0)) rerr(`taille de tableau invalide (${n})`, v.line); t = arr(t.of, n); }
    if (t.k === 'arr' && t.n == null) rerr(`taille du tableau « ${v.name} » inconnue`, v.line);
    if (t.k === 'struct' && !t.fields) rerr(`« ${v.name} » : struct ${t.tag} n'est pas définie (type incomplet)`, v.line);
    if (t.k === 'void') rerr(`« ${v.name} » ne peut pas être de type void`, v.line);
    const a = this.alloca(t.size, t.align, v.line);
    this.scope.vars.set(v.name, { t, a });
    if (v.init) this.initObj(t, a, v.init, v.line);
  }
  initObj(t, a, init, line) {
    if (init.k === 'list') {
      this.u8.fill(0, a, a + t.size);
      if (t.k === 'arr') {
        let i = 0;
        for (const it of init.items) { if (i >= t.n) rerr('trop de valeurs dans l\'initialisation du tableau', line); this.initObj(t.of, a + i * t.of.size, it.v, line); i++; }
      } else if (t.k === 'struct') {
        let fi = 0;
        for (const it of init.items) {
          if (it.field) { fi = t.fields.findIndex(x => x.name === it.field); if (fi < 0) rerr(`champ « ${it.field} » inconnu`, line); }
          const f = t.fields[fi++]; if (!f) rerr('trop de valeurs dans l\'initialisation de la structure', line);
          this.initObj(f.type, a + f.offset, it.v, line);
        }
      } else if (init.items.length) this.initObj(t, a, init.items[0].v, line);
      return;
    }
    if (init.k === 'str' && t.k === 'arr' && t.of.size === 1) {
      if (init.v.length > t.n) rerr(`chaîne trop longue pour le tableau de ${t.n} cases`, line);
      this.u8.fill(0, a, a + t.size); this.u8.set(init.v, a); return;
    }
    if (t.k === 'arr') rerr('initialisation d\'un tableau : utilise des accolades { ... }', line);
    this.assignTo({ t, a }, this.ev(init), line);
  }
  /* --- démarrage --- */
  boot() {
    const fileObj = fd => { const a = this.salloc(16, 8); this.dv.setInt32(a, fd, true); this.streams.set(a, { fd, eof: false }); return a; };
    const g = (name, t, v) => { const a = this.salloc(t.size, t.align); this.store(t, a, v, 0); this.globals.set(name, { t, a, defined: true, builtin: true }); };
    g('stdin', ptr(FILE_T), fileObj(0)); g('stdout', ptr(FILE_T), fileObj(1)); g('stderr', ptr(FILE_T), fileObj(2));
    g('errno', TY.int, 0);
    // environnement
    const env = this.rs.env; const cap = Object.keys(env).length + 64;
    const ea = this.salloc(cap * 8, 8);
    Object.entries(env).forEach(([k, v], i) => this.store(ptr(TY.char), ea + i * 8, this.newStr(k + '=' + v), 0));
    this.envCap = cap; g('environ', ptr(ptr(TY.char)), ea);
    for (const d of this.prog.decls) {
      if (d.k === 'fdef') {
        const ex = this.funcs.get(d.name);
        if (ex && ex.decl) rerr(`la fonction « ${d.name} » est définie deux fois`, d.line);
        const f = ex || this.newFn(d.name, d.type); f.decl = d; f.type = d.type; f.builtin = null;
      } else if (d.k === 'proto' && !this.funcs.has(d.name) && !BUILTINS[d.name]) this.newFn(d.name, d.type);
    }
    for (const d of this.prog.decls) {
      if (d.k !== 'gvar') continue;
      const ex = this.globals.get(d.name);
      if (d.storage === 'extern' && !d.init) { if (!ex) this.globals.set(d.name, { t: d.type, a: null }); continue; }
      if (ex && ex.a != null) {
        if (ex.builtin) continue;
        if (d.init && ex.hasInit) rerr(`définition multiple de « ${d.name} »`, d.line);
        if (!d.init) continue;
      }
      let t = d.type;
      if (t.k === 'arr' && t.n == null) { if (ex && ex.t.k === 'arr' && ex.t.n != null) t = ex.t; else rerr(`taille du tableau « ${d.name} » inconnue`, d.line); }
      if (t.k === 'arr' && t.nexpr) rerr(`la taille du tableau global « ${d.name} » doit être une constante`, d.line);
      if (t.k === 'struct' && !t.fields) rerr(`« ${d.name} » : struct ${t.tag} n'est pas définie`, d.line);
      const a = (ex && ex.a != null) ? ex.a : this.salloc(t.size, t.align);
      this.globals.set(d.name, { t, a, defined: true, hasInit: !!d.init });
      if (d.init) this.initObj(t, a, d.init, d.line);
    }
  }
  runMain(argv) {
    const f = this.funcs.get('main');
    if (!f || !f.decl) rerr('référence indéfinie vers « main » : il faut une fonction int main(...)', 0);
    const cp = ptr(ptr(TY.char));
    const aa = this.salloc((argv.length + 1) * 8, 8);
    argv.forEach((s, i) => this.store(ptr(TY.char), aa + i * 8, this.newStr(String(s)), 0));
    this.store(ptr(TY.char), aa + argv.length * 8, 0, 0);
    const n = f.decl.params.length; const args = [];
    if (n >= 1) args.push(I(argv.length));
    if (n >= 2) args.push({ t: cp, v: aa });
    if (n >= 3) args.push({ t: cp, v: this.load(cp, this.globals.get('environ').a, 0) });
    const r = this.callUser(f, args, f.decl.line);
    return r.v | 0;
  }
  /* --- aides pour les fonctions de bibliothèque --- */
  ptrArg(a, line, fn, i = 1) { if (!a || (a.t.k !== 'ptr' && !(a.t.k === 'int' && a.v === 0))) rerr(`${fn} : l'argument ${i} doit être un pointeur${a ? ' (reçu : ' + typeStr(a.t) + ')' : ''}`, line); return a.v; }
  stream(a, line, fn) {
    const p = this.ptrArg(a, line, fn);
    if (p === 0) rerr(`${fn} : FILE* NULL (le fichier n'a pas pu être ouvert ? teste le retour de fopen)`, line);
    const s = this.streams.get(p); if (!s) rerr(`${fn} : ce pointeur n'est pas un FILE* ouvert`, line);
    if (s.closed) rerr(`${fn} : fichier déjà fermé par fclose`, line);
    return s;
  }
  out(fd, bytes, line) { return this.rs.write(this, fd, bytes, line); }
  format(fmt, args, line, fn) {
    const out = []; let ai = 0, i = 0;
    const push = s => { for (const b of utf8(s)) out.push(b); };
    const nx = c => { if (ai >= args.length) rerr(`${fn} : il manque une valeur pour %${c}`, line); return args[ai++]; };
    const intOf = (a, c) => { if (a.t.k === 'float') rerr(`${fn} : %${c} attend un entier mais reçoit un ${a.t.name} (utilise %f)`, line); if (a.t.k === 'struct') rerr(`${fn} : %${c} reçoit une structure`, line); return a.v; };
    while (i < fmt.length) {
      const c = fmt[i];
      if (c !== 37) { out.push(c); i++; continue; }
      i++;
      let flags = ''; while (i < fmt.length && '-+ 0#'.includes(String.fromCharCode(fmt[i]))) flags += String.fromCharCode(fmt[i++]);
      let width = 0; if (fmt[i] === 42) { width = nx('*').v; i++; } else while (fmt[i] >= 48 && fmt[i] <= 57) width = width * 10 + fmt[i++] - 48;
      let prec = null; if (fmt[i] === 46) { i++; prec = 0; if (fmt[i] === 42) { prec = nx('*').v; i++; } else while (fmt[i] >= 48 && fmt[i] <= 57) prec = prec * 10 + fmt[i++] - 48; }
      let len = ''; while (i < fmt.length && 'hlLqjzt'.includes(String.fromCharCode(fmt[i]))) len += String.fromCharCode(fmt[i++]);
      const conv = String.fromCharCode(fmt[i++] || 0);
      let body = null, bytes = null, numeric = false;
      switch (conv) {
        case '%': out.push(37); continue;
        case 'd': case 'i': {
          let v = intOf(nx(conv), conv);
          v = len === 'hh' ? (v << 24) >> 24 : len === 'h' ? (v << 16) >> 16 : (len.includes('l') || len === 'z' || len === 'j' || len === 't') ? v : (v | 0);
          let s = String(Math.abs(v)); if (prec !== null) s = s.padStart(prec, '0');
          body = (v < 0 ? '-' : flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : '') + s; numeric = true; break;
        }
        case 'u': case 'x': case 'X': case 'o': {
          let v = intOf(nx(conv), conv);
          if (len === 'hh') v &= 255; else if (len === 'h') v &= 0xffff; else if (len.includes('l') || len === 'z') { if (v < 0) v += 18446744073709551616; } else v = v >>> 0;
          let s = conv === 'u' ? String(v) : v.toString(conv === 'o' ? 8 : 16); if (conv === 'X') s = s.toUpperCase();
          if (prec !== null) s = s.padStart(prec, '0');
          if (flags.includes('#') && v !== 0) s = (conv === 'o' ? '0' : conv === 'x' ? '0x' : '0X') + s;
          body = s; numeric = true; break;
        }
        case 'c': { const a = nx('c'); bytes = [intOf(a, 'c') & 255]; break; }
        case 's': {
          const a = nx('s');
          if (a.t.k !== 'ptr' && !(a.t.k === 'int' && a.v === 0)) rerr(`${fn} : %s attend une chaîne (char*) mais reçoit un ${typeStr(a.t)}`, line);
          bytes = a.v === 0 ? Array.from(utf8('(null)')) : this.bytesZ(a.v, line, fn);
          if (prec !== null) bytes = bytes.slice(0, prec); break;
        }
        case 'p': { const a = nx('p'); body = a.v === 0 ? '(nil)' : '0x' + Math.floor(a.v).toString(16); break; }
        case 'f': case 'F': case 'e': case 'E': case 'g': case 'G': {
          const a = nx(conv); if (a.t.k === 'ptr' || a.t.k === 'struct') rerr(`${fn} : %${conv} attend un réel`, line);
          if (a.t.k === 'int') rerr(`${fn} : %${conv} attend un réel (double) mais reçoit un entier : convertis avec (double)`, line);
          const v = a.v, p = prec === null ? 6 : prec; let s;
          if (!Number.isFinite(v)) s = Number.isNaN(v) ? 'nan' : (v < 0 ? '-inf' : 'inf');
          else if (conv === 'f' || conv === 'F') s = v.toFixed(p);
          else if (conv === 'e' || conv === 'E') s = v.toExponential(p).replace(/e([+-])(\d)$/, 'e$10$2');
          else { s = String(Number(v.toPrecision(p || 1))); if (s.includes('e')) s = s.replace(/e([+-])(\d)$/, 'e$10$2'); }
          if (conv === 'E' || conv === 'G') s = s.toUpperCase();
          if (v >= 0 && flags.includes('+')) s = '+' + s;
          body = s; numeric = true; break;
        }
        case 'n': nx('n'); continue;
        default: rerr(`${fn} : format %${conv} non reconnu`, line);
      }
      if (bytes === null) bytes = Array.from(utf8(body));
      if (bytes.length < width) {
        const padN = width - bytes.length;
        if (flags.includes('-')) bytes = bytes.concat(Array(padN).fill(32));
        else if (flags.includes('0') && numeric) { const sign = (bytes[0] === 45 || bytes[0] === 43) ? [bytes.shift()] : []; bytes = sign.concat(Array(padN).fill(48), bytes); }
        else bytes = Array(padN).fill(32).concat(bytes);
      }
      for (const b of bytes) out.push(b);
    }
    return out;
  }
  scan(rd, fmt, args, line, fn) {
    let ai = 0, count = 0, i = 0;
    const isSp = b => b === 32 || (b >= 9 && b <= 13);
    const nx = () => { if (ai >= args.length) rerr(`${fn} : il manque une adresse de variable`, line); const a = args[ai++]; if (a.t.k !== 'ptr') rerr(`${fn} : il faut donner l'ADRESSE de la variable (oubli du & ?)`, line); return a.v; };
    while (i < fmt.length) {
      const c = fmt[i];
      if (isSp(c)) { while (isSp(rd.peek())) rd.get(); i++; continue; }
      if (c !== 37) { if (rd.peek() === c) { rd.get(); i++; continue; } break; }
      i++; let sup = false; if (fmt[i] === 42) { sup = true; i++; }
      let width = 0; while (fmt[i] >= 48 && fmt[i] <= 57) width = width * 10 + fmt[i++] - 48;
      let len = ''; while (i < fmt.length && 'hlLqjz'.includes(String.fromCharCode(fmt[i]))) len += String.fromCharCode(fmt[i++]);
      const conv = String.fromCharCode(fmt[i++] || 0);
      if (conv === '%') { while (isSp(rd.peek())) rd.get(); if (rd.peek() === 37) { rd.get(); continue; } break; }
      if (conv !== 'c' && conv !== '[') while (isSp(rd.peek())) rd.get();
      if (rd.peek() === -1) return count === 0 ? -1 : count;
      const max = width || Infinity;
      if ('diuxo'.includes(conv)) {
        let s = ''; if (rd.peek() === 45 || rd.peek() === 43) s += String.fromCharCode(rd.get());
        const base = conv === 'x' ? 16 : conv === 'o' ? 8 : 10;
        const ok = b => base === 16 ? isHex(String.fromCharCode(b)) : (b >= 48 && b < 48 + Math.min(base, 10));
        while (s.length < max && rd.peek() !== -1 && ok(rd.peek())) s += String.fromCharCode(rd.get());
        if (!/[0-9a-fA-F]/.test(s)) break;
        const v = parseInt(s, base);
        if (!sup) { const p = nx(); const t = len === 'hh' ? TY.char : len === 'h' ? TY.short : len.includes('l') ? TY.long : TY.int; this.store(t, p, v, line); count++; }
      } else if ('feEgG'.includes(conv)) {
        let s = ''; while (s.length < max && rd.peek() !== -1 && /[0-9.eE+\-]/.test(String.fromCharCode(rd.peek()))) s += String.fromCharCode(rd.get());
        const v = parseFloat(s); if (Number.isNaN(v)) break;
        if (!sup) { const p = nx(); this.store(len.includes('l') ? TY.double : TY.float, p, v, line); count++; }
      } else if (conv === 's') {
        const b = []; while (b.length < max && rd.peek() !== -1 && !isSp(rd.peek())) b.push(rd.get());
        if (!sup) { const p = nx(); this.putBytes(p, b.concat([0]), line); count++; }
      } else if (conv === 'c') {
        const n = width || 1; const b = []; while (b.length < n && rd.peek() !== -1) b.push(rd.get());
        if (!sup) { const p = nx(); this.putBytes(p, b, line); count++; }
      } else if (conv === '[') {
        let neg = false; if (fmt[i] === 94) { neg = true; i++; }
        const set = []; if (fmt[i] === 93) set.push(fmt[i++]);
        while (i < fmt.length && fmt[i] !== 93) { if (fmt[i + 1] === 45 && fmt[i + 2] !== 93 && i + 2 < fmt.length) { for (let x = fmt[i]; x <= fmt[i + 2]; x++) set.push(x); i += 3; } else set.push(fmt[i++]); }
        i++;
        const b = []; while (b.length < max && rd.peek() !== -1 && (set.includes(rd.peek()) !== neg)) b.push(rd.get());
        if (!b.length) break;
        if (!sup) { const p = nx(); this.putBytes(p, b.concat([0]), line); count++; }
      } else rerr(`${fn} : format %${conv} non pris en charge`, line);
    }
    return count;
  }
  fdReader(fd, line) {
    const self = this; let buf = null;
    return {
      line,
      peek() { if (buf === null) { const r = self.rs.read(self, fd, 1, this.line); buf = r.length ? r[0] : -1; } return buf; },
      get() { const b = this.peek(); buf = null; return b; },
    };
  }
}

/* ---------- bibliothèque standard simulée ---------- */
const CP = () => ptr(TY.char), VP = () => ptr(TY.void);
const P = (v, t) => ({ t: t || VP(), v });
function readVec(m, a, line, fn) {
  const out = []; if (a === 0) rerr(`${fn} : le tableau d'arguments est NULL`, line);
  for (let i = 0; ; i++) { const p = m.load(CP(), a + i * 8, line); if (p === 0) break; out.push(m.cstr(p, line)); if (i > 200) rerr(`${fn} : le tableau d'arguments doit se terminer par NULL`, line); }
  return out;
}
function readList(m, args, line, fn) {
  const out = [];
  for (const a of args) { if (a.v === 0) return out; out.push(m.cstr(a.v, line)); }
  rerr(`${fn} : la liste d'arguments doit se terminer par NULL`, line);
}
const ctype = f => function (a) { const c = a[0].v; return I(c >= 0 && c < 128 && f(String.fromCharCode(c)) ? 1 : 0); };
const BUILTINS = {
  printf(a, l) { const o = this.format(this.bytesZ(this.ptrArg(a[0], l, 'printf'), l, 'printf'), a.slice(1), l, 'printf'); this.out(1, o, l); return I(o.length); },
  fprintf(a, l) { const s = this.stream(a[0], l, 'fprintf'); const o = this.format(this.bytesZ(this.ptrArg(a[1], l, 'fprintf', 2), l), a.slice(2), l, 'fprintf'); this.out(s.fd, o, l); return I(o.length); },
  dprintf(a, l) { const o = this.format(this.bytesZ(this.ptrArg(a[1], l, 'dprintf', 2), l), a.slice(2), l, 'dprintf'); this.out(a[0].v, o, l); return I(o.length); },
  sprintf(a, l) { const d = this.ptrArg(a[0], l, 'sprintf'); const o = this.format(this.bytesZ(this.ptrArg(a[1], l, 'sprintf', 2), l), a.slice(2), l, 'sprintf'); this.putBytes(d, o.concat([0]), l); return I(o.length); },
  snprintf(a, l) { const d = this.ptrArg(a[0], l, 'snprintf'); const n = a[1].v; const o = this.format(this.bytesZ(this.ptrArg(a[2], l, 'snprintf', 3), l), a.slice(3), l, 'snprintf'); if (n > 0) this.putBytes(d, o.slice(0, n - 1).concat([0]), l); return I(o.length); },
  puts(a, l) { const b = this.bytesZ(this.ptrArg(a[0], l, 'puts'), l, 'puts'); this.out(1, b.concat([10]), l); return I(b.length + 1); },
  putchar(a, l) { this.out(1, [a[0].v & 255], l); return I(a[0].v & 255); },
  fputs(a, l) { const s = this.stream(a[1], l, 'fputs'); this.out(s.fd, this.bytesZ(this.ptrArg(a[0], l, 'fputs'), l), l); return I(1); },
  fputc(a, l) { const s = this.stream(a[1], l, 'fputc'); this.out(s.fd, [a[0].v & 255], l); return I(a[0].v & 255); },
  putc(a, l) { return BUILTINS.fputc.call(this, a, l); },
  fflush() { return I(0); },
  perror(a, l) { const s = a[0] && a[0].v ? this.cstr(a[0].v, l) : ''; this.out(2, Array.from(utf8((s ? s + ': ' : '') + (this.rs.errmsg || 'Success') + '\n')), l); return VOID; },
  scanf(a, l) { return I(this.scan(this.rs.stdinReader(this, l), this.bytesZ(this.ptrArg(a[0], l, 'scanf'), l), a.slice(1), l, 'scanf')); },
  fscanf(a, l) { const s = this.stream(a[0], l, 'fscanf'); const r = this.scan(this.fdReader2(s, l), this.bytesZ(this.ptrArg(a[1], l, 'fscanf', 2), l), a.slice(2), l, 'fscanf'); if (r === -1) s.eof = true; return I(r); },
  sscanf(a, l) { const src = this.bytesZ(this.ptrArg(a[0], l, 'sscanf'), l); let k = 0; const rd = { peek: () => k < src.length ? src[k] : -1, get: () => k < src.length ? src[k++] : -1 }; return I(this.scan(rd, this.bytesZ(this.ptrArg(a[1], l, 'sscanf', 2), l), a.slice(2), l, 'sscanf')); },
  getchar(a, l) { return I(this.rs.stdinReader(this, l).get()); },
  fgetc(a, l) { const s = this.stream(a[0], l, 'fgetc'); const b = this.fdReader2(s, l).get(); if (b === -1) s.eof = true; return I(b); },
  getc(a, l) { return BUILTINS.fgetc.call(this, a, l); },
  ungetc(a, l) { const s = this.stream(a[1], l, 'ungetc'); s.back = a[0].v; return I(a[0].v); },
  fgets(a, l) {
    const d = this.ptrArg(a[0], l, 'fgets'); const n = a[1].v; const s = this.stream(a[2], l, 'fgets');
    const rd = this.fdReader2(s, l); const b = [];
    while (b.length < n - 1) { const c = rd.get(); if (c === -1) { s.eof = true; break; } b.push(c); if (c === 10) break; }
    if (!b.length) return P(0, CP());
    this.putBytes(d, b.concat([0]), l); return P(d, CP());
  },
  feof(a, l) { return I(this.stream(a[0], l, 'feof').eof ? 1 : 0); },
  fopen(a, l) {
    const name = this.cstr(this.ptrArg(a[0], l, 'fopen'), l), mode = this.cstr(this.ptrArg(a[1], l, 'fopen', 2), l);
    const fl = mode[0] === 'r' ? (mode.includes('+') ? 2 : 0) : mode[0] === 'w' ? 1 | 64 | 512 : mode[0] === 'a' ? 1 | 64 | 1024 : -1;
    if (fl < 0) rerr(`fopen : mode « ${mode} » invalide (utilise "r", "w" ou "a")`, l);
    const fd = this.rs.open(name, fl, l); if (fd < 0) return P(0, ptr(FILE_T));
    const fa = this.salloc(16, 8); this.dv.setInt32(fa, fd, true); this.streams.set(fa, { fd, eof: false, name }); return P(fa, ptr(FILE_T));
  },
  fclose(a, l) { const s = this.stream(a[0], l, 'fclose'); s.closed = true; this.rs.close(s.fd); return I(0); },
  malloc(a, l) { return P(this.malloc(a[0].v, l)); },
  calloc(a, l) { const n = a[0].v * a[1].v; const p = this.malloc(n, l); if (p) this.u8.fill(0, p, p + Math.max(n, 1)); return P(p); },
  realloc(a, l) { const old = a[0].v, n = a[1].v; const p = this.malloc(n, l); if (old) { const b = this.blocks.get(old); if (!b || b.freed) rerr('realloc : pointeur invalide', l); this.u8.copyWithin(p, old, old + Math.min(b.size, n)); this.free(old, l); } return P(p); },
  free(a, l) { this.free(this.ptrArg(a[0], l, 'free'), l); return VOID; },
  strlen(a, l) { return { t: TY.ulong, v: this.bytesZ(this.ptrArg(a[0], l, 'strlen'), l, 'strlen').length }; },
  strcmp(a, l) { const x = this.bytesZ(this.ptrArg(a[0], l, 'strcmp'), l, 'strcmp'), y = this.bytesZ(this.ptrArg(a[1], l, 'strcmp', 2), l, 'strcmp'); for (let i = 0; ; i++) { const p = i < x.length ? x[i] : 0, q = i < y.length ? y[i] : 0; if (p !== q) return I(p - q); if (!p) return I(0); } },
  strncmp(a, l) { const x = this.bytesZ(a[0].v, l, 'strncmp'), y = this.bytesZ(a[1].v, l, 'strncmp'), n = a[2].v; for (let i = 0; i < n; i++) { const p = i < x.length ? x[i] : 0, q = i < y.length ? y[i] : 0; if (p !== q) return I(p - q); if (!p) return I(0); } return I(0); },
  strcpy(a, l) { const d = this.ptrArg(a[0], l, 'strcpy'); this.putBytes(d, this.bytesZ(this.ptrArg(a[1], l, 'strcpy', 2), l, 'strcpy').concat([0]), l); return P(d, CP()); },
  strncpy(a, l) { const d = a[0].v, n = a[2].v; const s = this.bytesZ(a[1].v, l, 'strncpy').slice(0, n); while (s.length < n) s.push(0); this.putBytes(d, s, l); return P(d, CP()); },
  strcat(a, l) { const d = this.ptrArg(a[0], l, 'strcat'); const x = this.bytesZ(d, l, 'strcat'); this.putBytes(d + x.length, this.bytesZ(a[1].v, l, 'strcat').concat([0]), l); return P(d, CP()); },
  strncat(a, l) { const d = a[0].v; const x = this.bytesZ(d, l); this.putBytes(d + x.length, this.bytesZ(a[1].v, l).slice(0, a[2].v).concat([0]), l); return P(d, CP()); },
  strdup(a, l) { const s = this.bytesZ(this.ptrArg(a[0], l, 'strdup'), l, 'strdup'); const p = this.malloc(s.length + 1, l); this.putBytes(p, s.concat([0]), l); return P(p, CP()); },
  strchr(a, l) { const p = a[0].v, s = this.bytesZ(p, l, 'strchr'), c = a[1].v & 255; const i = c === 0 ? s.length : s.indexOf(c); return P(i < 0 ? 0 : p + i, CP()); },
  strrchr(a, l) { const p = a[0].v, s = this.bytesZ(p, l, 'strrchr'), c = a[1].v & 255; const i = c === 0 ? s.length : s.lastIndexOf(c); return P(i < 0 ? 0 : p + i, CP()); },
  strstr(a, l) { const p = a[0].v; const s = this.cstr(p, l), t = this.cstr(a[1].v, l); const i = s.indexOf(t); return P(i < 0 ? 0 : p + utf8(s.slice(0, i)).length, CP()); },
  memcpy(a, l) { this.memmove(a[0].v, a[1].v, a[2].v, l); return P(a[0].v); },
  memmove(a, l) { this.memmove(a[0].v, a[1].v, a[2].v, l); return P(a[0].v); },
  memset(a, l) { this.check(a[0].v, a[2].v, l); this.u8.fill(a[1].v & 255, a[0].v, a[0].v + a[2].v); return P(a[0].v); },
  memcmp(a, l) { const x = this.bytes(a[0].v, a[2].v, l), y = this.bytes(a[1].v, a[2].v, l); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return I(x[i] - y[i]); return I(0); },
  atoi(a, l) { const m = /^\s*([+-]?\d+)/.exec(this.cstr(this.ptrArg(a[0], l, 'atoi'), l)); return I(m ? parseInt(m[1], 10) | 0 : 0); },
  atol(a, l) { const m = /^\s*([+-]?\d+)/.exec(this.cstr(a[0].v, l)); return L(m ? parseInt(m[1], 10) : 0); },
  strtol(a, l) { const s = this.cstr(a[0].v, l); const base = a[2] ? a[2].v || 10 : 10; const m = /^\s*[+-]?[0-9a-fA-F]+/.exec(s); const v = m ? parseInt(m[0], base) : 0; if (a[1] && a[1].v) this.store(CP(), a[1].v, a[0].v + (m ? m[0].length : 0), l); return L(Number.isNaN(v) ? 0 : v); },
  atof(a, l) { const v = parseFloat(this.cstr(a[0].v, l)); return { t: TY.double, v: Number.isNaN(v) ? 0 : v }; },
  abs(a) { return I(Math.abs(a[0].v) | 0); }, labs(a) { return L(Math.abs(a[0].v)); },
  rand() { this.rand = (Math.imul(this.rand, 1103515245) + 12345) & 0x7fffffff; return I(this.rand); },
  srand(a) { this.rand = a[0].v >>> 0; return VOID; },
  exit(a) { throw new ExitSig(a.length ? a[0].v | 0 : 0); },
  abort(a, l) { this.out(2, Array.from(utf8('Abandon (core dumped)\n')), l); throw new ExitSig(134); },
  toupper(a) { const c = a[0].v; return I(c >= 97 && c <= 122 ? c - 32 : c); },
  tolower(a) { const c = a[0].v; return I(c >= 65 && c <= 90 ? c + 32 : c); },
  isalpha: ctype(c => /[A-Za-z]/.test(c)), isdigit: ctype(c => /[0-9]/.test(c)), isalnum: ctype(c => /[A-Za-z0-9]/.test(c)),
  isspace: ctype(c => /[ \t\n\r\f\v]/.test(c)), isupper: ctype(c => /[A-Z]/.test(c)), islower: ctype(c => /[a-z]/.test(c)),
  ispunct: ctype(c => /[!-\/:-@\[-`{-~]/.test(c)), isprint: ctype(c => c >= ' ' && c <= '~'),
  sqrt(a) { return { t: TY.double, v: Math.sqrt(a[0].v) }; }, pow(a) { return { t: TY.double, v: Math.pow(a[0].v, a[1].v) }; },
  fabs(a) { return { t: TY.double, v: Math.abs(a[0].v) }; }, floor(a) { return { t: TY.double, v: Math.floor(a[0].v) }; }, ceil(a) { return { t: TY.double, v: Math.ceil(a[0].v) }; },
  /* système */
  getpid() { return I(this.rs.pid()); },
  getppid() { return I(this.rs.ppid()); },
  fork(a, l) { return I(this.rs.fork(this, l)); },
  pipe(a, l) { const p = this.ptrArg(a[0], l, 'pipe'); const [r, w] = this.rs.pipe(this, l); this.store(TY.int, p, r, l); this.store(TY.int, p + 4, w, l); return I(0); },
  read(a, l) { const fd = a[0].v, buf = this.ptrArg(a[1], l, 'read', 2), n = a[2].v; this.check(buf, n, l); const b = this.rs.read(this, fd, n, l); if (b === -1) return L(-1); this.u8.set(b, buf); return L(b.length); },
  write(a, l) { const fd = a[0].v, buf = this.ptrArg(a[1], l, 'write', 2), n = a[2].v; const b = Array.from(this.bytes(buf, n, l)); return L(this.out(fd, b, l)); },
  close(a, l) { return I(this.rs.close(a[0].v)); },
  dup(a) { return I(this.rs.dup(a[0].v, -1)); },
  dup2(a) { return I(this.rs.dup(a[0].v, a[1].v)); },
  open(a, l) { return I(this.rs.open(this.cstr(this.ptrArg(a[0], l, 'open'), l), a[1] ? a[1].v : 0, l)); },
  creat(a, l) { return I(this.rs.open(this.cstr(this.ptrArg(a[0], l, 'creat'), l), 1 | 64 | 512, l)); },
  wait(a, l) { return I(this.rs.wait(this, -1, a[0] ? a[0].v : 0, false, l)); },
  waitpid(a, l) { return I(this.rs.wait(this, a[0].v, a[1] ? a[1].v : 0, a[2] ? (a[2].v & 1) === 1 : false, l)); },
  sleep(a) { this.rs.clock += Math.max(0, a[0].v); return I(0); },
  usleep(a) { this.rs.clock += Math.max(0, a[0].v) / 1e6; return I(0); },
  time(a, l) { const t = 1767225600 + Math.floor(this.rs.clock); if (a[0] && a[0].v) this.store(TY.long, a[0].v, t, l); return L(t); },
  execl(a, l) { return this.rs.exec(this, this.cstr(this.ptrArg(a[0], l, 'execl'), l), readList(this, a.slice(1), l, 'execl'), l, 'execl'); },
  execlp(a, l) { return this.rs.exec(this, this.cstr(this.ptrArg(a[0], l, 'execlp'), l), readList(this, a.slice(1), l, 'execlp'), l, 'execlp'); },
  execle(a, l) { return this.rs.exec(this, this.cstr(this.ptrArg(a[0], l, 'execle'), l), readList(this, a.slice(1), l, 'execle'), l, 'execle'); },
  execv(a, l) { return this.rs.exec(this, this.cstr(this.ptrArg(a[0], l, 'execv'), l), readVec(this, this.ptrArg(a[1], l, 'execv', 2), l, 'execv'), l, 'execv'); },
  execvp(a, l) { return this.rs.exec(this, this.cstr(this.ptrArg(a[0], l, 'execvp'), l), readVec(this, this.ptrArg(a[1], l, 'execvp', 2), l, 'execvp'), l, 'execvp'); },
  execve(a, l) { return this.rs.exec(this, this.cstr(this.ptrArg(a[0], l, 'execve'), l), readVec(this, this.ptrArg(a[1], l, 'execve', 2), l, 'execve'), l, 'execve'); },
  system(a, l) { this.rs.event({ type: 'system', cmd: this.cstr(a[0].v, l) }); return I(0); },
  kill(a) { this.rs.event({ type: 'kill', pid: a[0].v, sig: a[1].v }); return I(0); },
  signal() { return P(0); },
  getenv(a, l) {
    const name = this.cstr(this.ptrArg(a[0], l, 'getenv'), l); const env = this.load(ptr(CP()), this.globals.get('environ').a, l);
    for (let i = 0; ; i++) { const p = this.load(CP(), env + i * 8, l); if (!p) return P(0, CP()); const s = this.bytesZ(p, l); const eq = s.indexOf(61); if (eq >= 0 && unutf8(s.slice(0, eq)) === name) return P(p + eq + 1, CP()); }
  },
  setenv(a, l) {
    const name = this.cstr(a[0].v, l), val = this.cstr(a[1].v, l), over = a[2] ? a[2].v : 1;
    const env = this.load(ptr(CP()), this.globals.get('environ').a, l); let i = 0;
    for (; ; i++) { const p = this.load(CP(), env + i * 8, l); if (!p) break; const s = this.cstr(p, l); if (s.split('=')[0] === name) { if (over) this.store(CP(), env + i * 8, this.newStr(name + '=' + val), l); return I(0); } }
    if (i + 1 >= this.envCap) return I(-1);
    this.store(CP(), env + i * 8, this.newStr(name + '=' + val), l); this.store(CP(), env + (i + 1) * 8, 0, l); return I(0);
  },
  getcwd(a, l) { const s = this.rs.cwd; if (a[1] && s.length + 1 > a[1].v) return P(0, CP()); this.putBytes(a[0].v, Array.from(utf8(s)).concat([0]), l); return P(a[0].v, CP()); },
  chdir(a, l) { const s = this.cstr(a[0].v, l); this.rs.cwd = s.startsWith('/') ? s : this.rs.cwd + '/' + s; return I(0); },
};
Machine.prototype.fdReader2 = function (s, l) {
  const self = this;
  return {
    peek() { if (s.back !== undefined) return s.back; const r = self.rs.read(self, s.fd, 1, l, true); if (!r.length) return -1; s.back = r[0]; return s.back; },
    get() { const b = this.peek(); s.back = undefined; return b; },
  };
};

/* ---------- processus simulés ---------- */
class RunState {
  constructor(sim, p) {
    this.sim = sim; this.p = p; this.env = { ...sim.env };
    this.fds = new Map([[0, { kind: 'std', n: 0 }], [1, { kind: 'std', n: 1 }], [2, { kind: 'std', n: 2 }]]);
    for (const [fd, key] of sim.extFds) this.fds.set(fd, { kind: 'pipe', key, end: 'r' });
    this.out = []; this.err = []; this.events = []; this.log = [];
    this.clock = 0; this.forkCount = 0; this.children = []; this.reaped = new Set(); this.persona = 'R';
    this.pipeCount = new Map(); this.cursors = new Map(); this.stdinPos = 0; this.errmsg = null;
    this.cwd = sim.cwd; this.warnings = sim.warnings; this.seq = 0; this.fpos = new Map(); this.lam = 0; this.stdinRd = null;
  }
  get live() { return this.forkCount >= this.p.path.length; }
  event(ev) { if (this.live) this.events.push({ ...ev, clock: this.clock }); }
  pid() { return this.sim.byKey.get(this.persona).pid; }
  ppid() { return this.sim.byKey.get(this.persona).ppid; }
  stdinReader(m, l) { if (!m.stdinRd) m.stdinRd = m.fdReader(0, l); m.stdinRd.line = l; return m.stdinRd; }
  lowFd() { let fd = 0; while (this.fds.has(fd)) fd++; return fd; }
  write(m, fd, bytes, line) {
    const f = this.fds.get(fd);
    if (!f) { this.errmsg = 'Bad file descriptor'; return -1; }
    if (f.kind === 'std') {
      if (f.n === 0) { this.errmsg = 'Bad file descriptor'; return -1; }
      this.lam++;
      if (this.live) { (f.n === 1 ? this.out : this.err).push(...bytes); this.log.push({ clock: this.clock, lam: this.lam, seq: this.seq++, fd: f.n, bytes }); }
      return bytes.length;
    }
    if (f.kind === 'pipe') {
      if (f.end !== 'w') { this.errmsg = 'Bad file descriptor'; return -1; }
      this.lam++;
      if (this.live) {
        const pp = this.sim.pipes.get(f.key); let w = pp.writes.get(this.p.key); if (!w) { w = []; pp.writes.set(this.p.key, w); }
        w.push({ bytes, lam: this.lam, clock: this.clock }); this.event({ type: 'write', fd, n: bytes.length, pipe: f.key });
      }
      return bytes.length;
    }
    if (f.kind === 'file') {
      if ((f.flags & 3) === 0) { this.errmsg = 'Bad file descriptor'; return -1; }
      const data = this.sim.files.get(f.name) || [];
      if (this.live) { if (f.flags & 1024) f.pos = data.length; const nd = data.slice(0, f.pos).concat(bytes, data.slice(f.pos + bytes.length)); this.sim.files.set(f.name, nd); }
      f.pos += bytes.length; return bytes.length;
    }
    return -1;
  }
  read(m, fd, n, line) {
    const f = this.fds.get(fd);
    if (!f) { this.errmsg = 'Bad file descriptor'; return -1; }
    if (f.kind === 'std') {
      if (f.n !== 0) { this.errmsg = 'Bad file descriptor'; return -1; }
      const d = this.sim.stdin; if (this.stdinPos >= d.length) return [];
      let e = this.stdinPos; while (e < d.length && e - this.stdinPos < n) { e++; if (d[e - 1] === 10 && n > 1) break; }
      const r = Array.from(d.slice(this.stdinPos, e)); this.stdinPos = e; return r;
    }
    if (f.kind === 'file') { const d = this.sim.files.get(f.name) || []; const r = d.slice(f.pos, f.pos + n); f.pos += r.length; return r; }
    if (f.kind === 'pipe') {
      if (f.end !== 'r') { this.errmsg = 'Bad file descriptor'; return -1; }
      const pd = this.sim.pipeData(f.key), data = pd.bytes; const cur = this.cursors.get(f.key) || 0;
      if (cur < data.length) {
        const r = data.slice(cur, cur + n); this.cursors.set(f.key, cur + r.length);
        let ml = 0, mc = 0; for (let k = cur; k < cur + r.length; k++) { if (pd.lams[k] > ml) ml = pd.lams[k]; if (pd.clocks[k] > mc) mc = pd.clocks[k]; }
        this.lam = Math.max(this.lam, ml) + 1; this.clock = Math.max(this.clock, mc);
        if (this.live) this.event({ type: 'read', fd, n: r.length, pipe: f.key }); return r;
      }
      const others = this.sim.procs.filter(q => q !== this.p && !q.final && (q.runs === 0 || (q.writeEnds && q.writeEnds.has(f.key))));
      if (others.length) throw new Block(`read() attend des données dans le tube (fd ${fd})`, line);
      if (this.writeEnds().has(f.key)) throw new Block(`read() attend sur un tube vide alors que ce processus garde lui-même l'extrémité d'écriture ouverte : pense à fermer (close) l'extrémité inutile`, line);
      return [];
    }
    return -1;
  }
  writeEnds() { const s = new Set(); for (const f of this.fds.values()) if (f.kind === 'pipe' && f.end === 'w') s.add(f.key); return s; }
  pipe(m, line) {
    const n = (this.pipeCount.get(this.persona) || 0) + 1; this.pipeCount.set(this.persona, n);
    const key = this.persona + '#' + n;
    if (!this.sim.pipes.has(key)) this.sim.pipes.set(key, { key, writes: new Map() });
    const r = this.lowFd(); this.fds.set(r, { kind: 'pipe', key, end: 'r' });
    const w = this.lowFd(); this.fds.set(w, { kind: 'pipe', key, end: 'w' });
    this.event({ type: 'pipe', fds: [r, w] });
    return [r, w];
  }
  close(fd) { if (!this.fds.has(fd)) { this.errmsg = 'Bad file descriptor'; return -1; } this.fds.delete(fd); this.event({ type: 'close', fd }); return 0; }
  dup(o, n) { const f = this.fds.get(o); if (!f) { this.errmsg = 'Bad file descriptor'; return -1; } if (n < 0) n = this.lowFd(); this.fds.set(n, { ...f }); this.event({ type: 'dup2', from: o, to: n }); return n; }
  open(name, flags, line) {
    name = name.replace(/^\.\//, '');
    const ex = this.sim.files.has(name);
    if (!ex && !(flags & 64)) { this.errmsg = 'No such file or directory'; return -1; }
    if ((!ex || (flags & 512)) && this.live && (flags & 3)) this.sim.files.set(name, []);
    else if (!ex && this.live) this.sim.files.set(name, []);
    const fd = this.lowFd(); this.fds.set(fd, { kind: 'file', name, pos: 0, flags }); return fd;
  }
  fork(m, line) {
    const p = this.p, i = this.forkCount++; this.lam++;
    if (i < p.path.length) {
      if (p.path[i] === 'C') { this.persona = p.path.slice(0, i + 1).join(''); this.children = []; this.reaped = new Set(); return 0; }
      const c = this.sim.byKey.get(p.path.slice(0, i).concat('C').join(''));
      if (c) this.children.push(c.pid);
      return c ? c.pid : -1;
    }
    if (this.sim.procs.length >= 40) rerr('trop de processus créés (fork dans une boucle sans fin ? le fils doit sortir de la boucle avec break ou exit)', line);
    const cpath = p.path.concat(Array(i - p.path.length).fill('P'), ['C']); const key = cpath.join('');
    const c = this.sim.byKey.get(key) || this.sim.newProc(cpath, p.pid, this.clock);
    this.children.push(c.pid); this.event({ type: 'fork', pid: c.pid });
    return c.pid;
  }
  wait(m, target, statusAddr, nohang, line) {
    const cands = this.children.filter(pid => !this.reaped.has(pid) && (target <= 0 || pid === target));
    if (!cands.length) { this.errmsg = 'No child processes'; return -1; }
    const fin = cands.map(pid => this.sim.byPid(pid)).filter(c => c.final).sort((a, b) => a.endClock - b.endClock || a.pid - b.pid)[0];
    if (!fin) { if (nohang) return 0; throw new Block('wait() attend la fin d\'un processus fils', line); }
    this.reaped.add(fin.pid); this.clock = Math.max(this.clock, fin.endClock); this.lam = Math.max(this.lam, fin.endLam) + 1;
    if (statusAddr) m.store(TY.int, statusAddr, fin.status === 'erreur' ? 11 : ((fin.code & 255) << 8), line);
    this.event({ type: 'wait', pid: fin.pid, code: fin.code });
    return fin.pid;
  }
  exec(m, path, argv, line, fn) {
    if (!path) rerr(`${fn} : chemin du programme vide`, line);
    const o = this.sim.opts;
    if (o.onExec && !this.sim.program(path) && !(o.execExists && o.execExists(path, fn))) { this.errmsg = 'No such file or directory'; this.event({ type: 'exec-echec', fn, path }); return I(-1); }
    this.event({ type: 'exec', fn, path, argv });
    throw new ExecSig(path, argv);
  }
}
class Proc {
  constructor(path, pid, ppid, birth) { Object.assign(this, { path, key: path.join('') || 'R', pid, ppid, birth, final: false, status: 'nouveau', runs: 0, code: null, endClock: 0, sig: null, writeEnds: null }); }
}
class Sim {
  constructor(prog, opts) {
    this.prog = prog; this.opts = opts; this.procs = []; this.byKey = new Map(); this.pipes = new Map(); this.nextPid = 4200;
    this.files = new Map(); for (const [k, v] of Object.entries(opts.files || {})) this.files.set(k, Array.from(utf8(v)));
    this.env = Object.assign({ HOME: '/home/alice', USER: 'alice', PATH: '/usr/local/bin:/usr/bin:/bin', PWD: '/home/alice/archi_sys', SHELL: '/usr/bin/bash', LANG: 'fr_FR.UTF-8' }, opts.env || {});
    this.cwd = '/home/alice/archi_sys'; this.stdin = utf8(opts.stdin || ''); this.warnings = new Map(); this.progs = new Map();
    this.extFds = [];
    for (const [fd, data] of Object.entries(opts.fds || {})) { const key = 'EXT#' + fd; this.pipes.set(key, { key, writes: new Map([['EXT', [{ bytes: Array.isArray(data) ? data : Array.from(utf8(data)), lam: 0, clock: 0 }]]]) }); this.extFds.push([+fd, key]); }
  }
  newProc(path, ppid, birth) { const p = new Proc(path, this.nextPid++, ppid, birth); this.procs.push(p); this.byKey.set(p.key, p); return p; }
  byPid(pid) { return this.procs.find(p => p.pid === pid); }
  pipeData(key) {
    const pp = this.pipes.get(key); const bytes = [], lams = [], clocks = [];
    const add = ch => { for (const b of ch.bytes) { bytes.push(b); lams.push(ch.lam); clocks.push(ch.clock); } };
    const ext = pp.writes.get('EXT'); if (ext) ext.forEach(add);
    for (const q of this.procs) { const w = pp.writes.get(q.key); if (w) w.forEach(add); }
    return { bytes, lams, clocks };
  }
  program(path) {
    const k = path.replace(/^\.\//, '');
    const src = (this.opts.programs || {})[k] ?? (this.opts.programs || {})['./' + k];
    if (src == null) return null;
    if (!this.progs.has(k)) this.progs.set(k, compile(src, { headers: this.opts.headers, name: k }));
    return this.progs.get(k);
  }
  run() {
    this.newProc([], 1, 0);
    for (let round = 0; round < 60; round++) {
      let progress = false;
      for (const p of this.procs.slice()) { if (p.final) continue; const before = p.sig; this.execProc(p); if (p.final || p.sig !== before) progress = true; }
      if (this.procs.every(p => p.final)) break;
      if (!progress) {
        for (const p of this.procs) if (!p.final) { p.final = true; p.status = 'bloqué'; p.error = locate(new CError('runtime', 'interblocage : ' + p.blockReason, p.blockLine), (p.m && p.m.prog.files) || []); }
        break;
      }
    }
    return this.summary();
  }
  execProc(p) {
    p.runs++;
    for (const pp of this.pipes.values()) pp.writes.delete(p.key);
    const rs = new RunState(this, p); p.rs = rs;
    let prog = this.prog, argv = [this.opts.argv0 || './programme.exe', ...(this.opts.args || [])], steps = 0, m = null;
    for (;;) {
      m = new Machine(prog, rs, this.opts); p.m = m;
      try { m.boot(); const code = m.runMain(argv); this.finish(p, rs, 'terminé', code); }
      catch (e) {
        if (e instanceof ExecSig) {
          const np = this.program(e.path);
          steps += m.steps;
          if (np) { prog = np; argv = e.argv; continue; }
          p.execPath = e.path; p.execArgv = e.argv;
          if (this.opts.onExec && rs.live) {
            let input = '';
            const f0 = rs.fds.get(0);
            if (f0 && f0.kind === 'std') { input = unutf8(this.stdin.slice(rs.stdinPos)); }
            else if (f0) { const all = []; try { for (;;) { const b = rs.read(m, 0, 65536, m.line); if (b === -1 || !b.length) break; all.push(...b); } } catch (be) { if (!(be instanceof Block)) throw be; p.status = 'bloqué'; p.blockReason = `${e.argv[0] || e.path} attend la fin des données de son entrée standard : ` + be.reason + ' (une extrémité d\'écriture du tube est-elle restée ouverte ?)'; p.blockLine = m.line; p.writeEnds = rs.writeEnds(); break; } input = unutf8(all); }
            const files = {}; for (const [k, v] of this.files) files[k] = unutf8(v);
            const res = this.opts.onExec(e.path, e.argv, { files, stdin: input, env: rs.env, cwd: rs.cwd });
            if (res) {
              if (res.out) rs.write(m, 1, Array.from(utf8(res.out)), m.line);
              if (res.err) rs.write(m, 2, Array.from(utf8(res.err)), m.line);
              if (res.files) { this.files.clear(); for (const [k, v] of Object.entries(res.files)) this.files.set(k, Array.from(utf8(v))); }
              this.finish(p, rs, 'terminé', res.code | 0); p.execRan = true; break;
            }
          }
          this.finish(p, rs, 'exec', 0);
        } else if (e instanceof ExitSig) this.finish(p, rs, 'terminé', e.code);
        else if (e instanceof Block) { p.status = 'bloqué'; p.blockReason = e.reason; p.blockLine = e.line; p.writeEnds = rs.writeEnds(); }
        else if (e instanceof CError) { this.finish(p, rs, 'erreur', 139); p.error = locate(e, prog.files || []); }
        else if (e instanceof RangeError) { this.finish(p, rs, 'erreur', 139); p.error = locate(new CError('runtime', 'récursion trop profonde (dépassement de pile) : vérifie le cas d\'arrêt', m.line), prog.files || []); }
        else throw e;
      }
      break;
    }
    steps += m.steps;
    p.sig = p.status + ':' + steps + ':' + rs.events.length + ':' + rs.out.length;
  }
  finish(p, rs, status, code) {
    p.final = true; p.status = status; p.code = code; p.endClock = rs.clock; p.endLam = rs.lam; p.writeEnds = new Set();
    if (p.m && status === 'terminé') p.leaks = [...p.m.blocks].filter(([, b]) => !b.freed).map(([a, b]) => ({ addr: a, size: b.size, line: b.line }));
  }
  summary() {
    const procs = this.procs.map(p => ({
      pid: p.pid, ppid: p.ppid, key: p.key, status: p.status, code: p.code, error: p.error || null,
      out: unutf8(p.rs ? p.rs.out : []), err: unutf8(p.rs ? p.rs.err : []), events: p.rs ? p.rs.events : [],
      leaks: p.leaks || [], execPath: p.execPath || null, execArgv: p.execArgv || null, execRan: !!p.execRan,
    }));
    const logs = [];
    this.procs.forEach((p, i) => { if (p.rs) for (const e of p.rs.log) logs.push({ ...e, i }); });
    logs.sort((a, b) => a.clock - b.clock || a.lam - b.lam || a.i - b.i || a.seq - b.seq);
    const join = fd => unutf8(logs.filter(e => e.fd === fd).flatMap(e => e.bytes));
    const root = procs[0];
    const files = {}; for (const [k, v] of this.files) files[k] = unutf8(v);
    return { procs, root, out: join(1), err: join(2), code: root.code, error: procs.map(p => p.error).filter(Boolean).sort((a, b) => (/wait\(\)/.test(String(a.msg || a.message)) ? 1 : 0) - (/wait\(\)/.test(String(b.msg || b.message)) ? 1 : 0))[0] || null, leaks: root.leaks, files, warnings: [...this.warnings.values()], progFiles: this.prog.files || [] };
  }
}

function locate(e, files) {
  if (e.file === undefined) { const l = e.line || 0; e.file = files[Math.floor(l / LBASE)] || files[0] || ''; e.lineNo = l % LBASE; }
  return e;
}
function compile(src, opts = {}) {
  const parts = typeof src === 'string' ? [{ name: opts.name || 'programme.c', text: src }] : src;
  const files = [];
  try {
    let toks = []; const includes = new Set();
    const lexPart = p => { const idx = files.push(p.name) - 1; return lex(p.text, true, idx).slice(0, -1); };
    if (opts.separate) {
      for (const p of parts) { const t = preprocess(lexPart(p), opts.headers || null, files, opts.strict); t.includes.forEach(x => includes.add(x)); toks = toks.concat(t); }
    } else {
      let raw = []; for (const p of parts) raw = raw.concat(lexPart(p));
      const t = preprocess(raw, opts.headers || null, files, opts.strict); t.includes.forEach(x => includes.add(x)); toks = t;
    }
    const last = toks.length ? toks[toks.length - 1].line : 0;
    toks.push({ t: 'eof', v: '', line: last });
    const ps = new Parser(toks); ps.multiUnit = !!opts.separate;
    const prog = ps.parseProgram();
    prog.includes = includes; prog.files = files;
    return prog;
  } catch (e) { if (e instanceof CError) locate(e, files); throw e; }
}
function run(src, opts = {}) {
  let prog;
  try { prog = compile(src, opts); }
  catch (e) { if (e instanceof CError) return { compileError: e }; throw e; }
  try { return new Sim(prog, opts).run(); }
  catch (e) { if (e instanceof CError) return { compileError: locate(e, prog.files) }; throw e; }
}

const API = { run, compile, CError, typeStr, LBASE };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
G.CInterp = API;
})(typeof window !== 'undefined' ? window : globalThis);
