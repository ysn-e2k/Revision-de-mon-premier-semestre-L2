/* Analyse du langage Java : lexèmes puis arbre syntaxique.
   Les messages reprennent ceux de javac, avec une explication en français. */
(function (G) {
'use strict';
class CErr extends Error { constructor(msg, line, fr) { super(msg); this.line = line; this.fr = fr || ''; } }
const KW = new Set('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null'.split(' '));
const PRIM = new Set(['int', 'long', 'double', 'float', 'boolean', 'char', 'byte', 'short']);
const MODS = new Set(['public', 'private', 'protected', 'static', 'final', 'abstract', 'native', 'synchronized', 'transient', 'volatile', 'strictfp', 'default']);
const OPS = ['>>>=', '<<=', '>>=', '...', '->', '::', '++', '--', '&&', '||', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '&=', '|=', '^=', '%=', '<<'];
const ID0 = /[A-Za-z_$ª-￿]/, IDC = /[\w$ª-￿]/;

function lex(src, line0) {
  const T = []; let i = 0, l = line0 || 1; const n = src.length; const push = (t, v, x) => T.push(Object.assign({ t, v, l, p: i }, x));
  const esc = (s, j, q) => { const c = s[j + 1]; const m = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', s: ' ', '0': '\0', "'": "'", '"': '"', '\\': '\\' }; if (c === 'u') { const h = /^\\u+([\da-fA-F]{4})/.exec(s.slice(j)); if (h) return [String.fromCharCode(parseInt(h[1], 16)), h[0].length]; } const o = /^\\([0-3]?[0-7]{1,2})/.exec(s.slice(j)); if (o) return [String.fromCharCode(parseInt(o[1], 8)), o[0].length]; if (m[c] !== undefined) return [m[c], 2]; throw new CErr('illegal escape character', l, `\\${c || ''} n'existe pas : les échappements sont \\n \\t \\" \\' \\\\`); };
  while (i < n) {
    const c = src[i];
    if (c === '\n') { l++; i++; continue; } if (c === ' ' || c === '\t' || c === '\r' || c === ' ' || c === '\f' || c === '﻿') { i++; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { const k = src.indexOf('*/', i + 2); if (k < 0) throw new CErr('unclosed comment', l, 'un commentaire /* n\'est pas refermé par */'); for (let j = i; j < k; j++) if (src[j] === '\n') l++; i = k + 2; continue; }
    if (ID0.test(c) && !/[‘’“”«»]/.test(c)) { let j = i + 1; while (j < n && IDC.test(src[j]) && !/[‘’“”«»]/.test(src[j])) j++; const w = src.slice(i, j); push(KW.has(w) ? 'kw' : 'id', w); i = j; continue; }
    if (/\d/.test(c) || (c === '.' && /\d/.test(src[i + 1] || ''))) {
      let m = /^(0[xX][\da-fA-F_]+|0[bB][01_]+)([lL])?/.exec(src.slice(i));
      if (m) { const b = BigInt(m[1].replace(/_/g, '')); push('num', m[2] ? BigInt.asIntN(64, b) : Number(BigInt.asIntN(32, b)), { ty: m[2] ? 'long' : 'int' }); i += m[0].length; continue; }
      m = /^(\d[\d_]*)?(\.\d[\d_]*|\.(?![.\w]))?([eE][+-]?\d+)?([lLfFdD])?/.exec(src.slice(i)); let t = m[0].replace(/_/g, ''); const suf = (m[4] || '').toLowerCase();
      if (m[2] !== undefined || m[3] || suf === 'f' || suf === 'd') push('num', suf === 'f' ? Math.fround(parseFloat(t)) : parseFloat(t), { ty: suf === 'f' ? 'float' : 'double' });
      else { if (suf) t = t.slice(0, -1); const b = /^0\d/.test(t) ? BigInt('0o' + t.slice(1)) : BigInt(t); if (suf === 'l') push('num', b, { ty: 'long', big: b > 9223372036854775807n }); else { if (b > 2147483648n) throw new CErr('integer number too large', l, `${t} dépasse la capacité d'un int (2 147 483 647) : ajoute L à la fin pour en faire un long`); push('num', Number(b), { ty: 'int', big: b === 2147483648n }); } }
      i += m[0].length; if (i < n && ID0.test(src[i])) throw new CErr('<identifier> expected', l, 'un nom ne peut pas commencer par un chiffre'); continue;
    }
    if (c === '"') {
      if (src.startsWith('"""', i)) { const k = src.indexOf('"""', i + 3); if (k < 0) throw new CErr('unclosed text block', l, 'il manque """ à la fin du texte'); const raw = src.slice(src.indexOf('\n', i) + 1, k).split('\n'), ind = Math.min(...raw.filter((x, q) => x.trim() || q === raw.length - 1).map(x => /^ */.exec(x)[0].length)); const s = raw.map(x => x.slice(ind).replace(/[ \t]+$/, '')).join('\n'); let o = ''; for (let j = 0; j < s.length;) { if (s[j] === '\\') { if (s[j + 1] === '\n') { j += 2; continue; } const [v, q] = esc(s, j); o += v; j += q; } else o += s[j++]; } push('str', o); for (let j = i; j < k; j++) if (src[j] === '\n') l++; i = k + 3; continue; }
      let j = i + 1, v = ''; while (j < n && src[j] !== '"' && src[j] !== '\n') { if (src[j] === '\\') { const [x, k] = esc(src, j); v += x; j += k; } else v += src[j++]; } if (src[j] !== '"') throw new CErr('unclosed string literal', l, 'une chaîne commencée par " n\'est pas refermée sur la même ligne'); push('str', v); i = j + 1; continue;
    }
    if (c === "'") { if (src[i + 1] === "'") throw new CErr('empty character literal', l, '\'\' est vide : un char contient exactement un caractère'); let v, j = i + 1; if (src[j] === '\\') { const [x, k] = esc(src, j); v = x; j += k; } else v = src[j++]; if (src[j] !== "'") throw new CErr('unclosed character literal', l, 'les apostrophes \' \' ne contiennent qu\'un seul caractère : pour un texte, utilise des guillemets " "'); push('chr', v.charCodeAt(0)); i = j + 1; continue; }
    if (/[‘’“”«»]/.test(c)) throw new CErr(`illegal character: '${c}'`, l, `« ${c} » n'est pas un guillemet de programmation : utilise " (copier-coller depuis un document ?)`);
    const o = OPS.find(x => src.startsWith(x, i)); if (o && o[0] !== '>') { push('op', o); i += o.length; continue; } if (o === '>=') { push('op', o); i += 2; continue; }
    if ('+-*/%=<>!.,;:?()[]{}&|^~@'.includes(c)) { push('op', c); i++; continue; }
    throw new CErr(`illegal character: '${c}'`, l, `le caractère « ${c} » n'a rien à faire ici`);
  }
  push('eof', ''); return T;
}

const BIN = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, '<<': 8, '>>': 8, '>>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
const ASG = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=', '>>>=']);
class Parser {
  constructor(src, line0, lib) { this.T = lex(src, line0); this.p = 0; this.lib = lib; }
  get k() { return this.T[this.p]; }
  look(o) { return this.T[Math.min(this.p + o, this.T.length - 1)]; }
  is(v, o = 0) { const t = this.look(o); return (t.t === 'op' || t.t === 'kw') && t.v === v; }
  isId(v, o = 0) { const t = this.look(o); return t.t === 'id' && (v === undefined || t.v === v); }
  op(v) { if (this.is(v)) { this.p++; return true; } return false; }
  prev() { return this.T[Math.max(0, this.p - 1)]; }
  err(msg, line, fr) { if (this.k.t === 'eof' && !/unclosed|expected$/.test(msg)) throw new CErr('reached end of file while parsing', this.prev().l, 'le fichier se termine trop tôt : il manque sûrement une accolade }'); throw new CErr(msg, line || this.k.l, fr); }
  txt(t = this.k) { return t.t === 'eof' ? 'la fin du fichier' : t.t === 'str' ? `"${t.v}"` : t.t === 'chr' ? `'${String.fromCharCode(t.v)}'` : `« ${t.v} »`; }
  need(v, fr, m) {
    if (this.op(v)) return; if (this.k.t === 'eof') throw new CErr('reached end of file while parsing', this.prev().l, v === '}' ? 'il manque une accolade fermante } quelque part (compte-les !)' : `le fichier se termine alors qu'on attend « ${v} »`);
    throw new CErr(m || `'${v}' expected`, v === ';' || v === ')' || v === ']' ? this.prev().l : this.k.l, fr || (v === ';' ? `il manque un point-virgule ; à la fin de la ligne ${this.prev().l}` : v === ')' ? `il manque une parenthèse fermante ) (trouvé ${this.txt()})` : `on attend « ${v} » mais on trouve ${this.txt()}`));
  }
  ident(what) { const t = this.k; if (t.t === 'id') { this.p++; return t.v; } if (t.t === 'kw' && this.lib && t.v === 'default') { this.p++; return t.v; } this.err('<identifier> expected', t.t === 'kw' ? t.l : t.l, t.t === 'kw' ? `« ${t.v} » est un mot réservé de Java, il ne peut pas servir de nom` : `on attend ${what || 'un nom'} mais on trouve ${this.txt()}`); }
  /* ----- types ----- */
  qname() { let n = this.ident('un nom de classe'); while (this.is('.') && this.look(1).t === 'id') { this.p++; n += '.' + this.ident(); } return n; }
  type(noArr) {
    while (this.is('@')) this.annot(); const l = this.k.l; let t;
    if (this.k.t === 'kw' && (PRIM.has(this.k.v) || this.k.v === 'void')) { t = { k: 'ty', n: this.k.v, l, d: 0 }; this.p++; }
    else { let n = this.ident('un type'), a; if (this.is('<')) a = this.targs(); while (this.is('.') && this.look(1).t === 'id') { this.p++; n += '.' + this.ident(); if (this.is('<')) a = this.targs(); } t = { k: 'ty', n, a, l, d: 0 }; }
    if (!noArr) while (this.is('[') && this.is(']', 1)) { this.p += 2; t.d++; } return t;
  }
  targs() {
    this.need('<'); const a = []; if (this.op('>')) return a;
    do { if (this.op('?')) { const w = { k: 'wild', b: null, l: this.k.l }; if (this.op('extends')) { w.b = 'extends'; w.t = this.type(); } else if (this.op('super')) { w.b = 'super'; w.t = this.type(); } a.push(w); } else a.push(this.type()); } while (this.op(',')); this.need('>', 'il manque > pour fermer la liste des types'); return a;
  }
  tparams() { const r = []; if (!this.op('<')) return r; do { const n = this.ident('un nom de type'); const b = []; if (this.op('extends')) do b.push(this.type()); while (this.op('&')); r.push({ n, b }); } while (this.op(',')); this.need('>'); return r; }
  /* saute un type à partir de la position p, sans erreur ; -1 si ce n'en est pas un */
  skipType(p) {
    const T = this.T; if (T[p].t === 'kw' && PRIM.has(T[p].v)) p++; else { for (;;) { if (T[p].t !== 'id') return -1; p++; if (T[p].t === 'op' && T[p].v === '<') { p = this.skipArgs(p); if (p < 0) return -1; } if (T[p].t === 'op' && T[p].v === '.' && T[p + 1].t === 'id') { p++; continue; } break; } }
    while (T[p].v === '[' && T[p].t === 'op' && T[p + 1].v === ']') p += 2; return p;
  }
  skipArgs(p) { const T = this.T; p++; if (T[p].t === 'op' && T[p].v === '>') return p + 1; for (;;) { if (T[p].t === 'op' && T[p].v === '?') { p++; if (T[p].v === 'extends' || T[p].v === 'super') { p = this.skipType(p + 1); if (p < 0) return -1; } } else { p = this.skipType(p); if (p < 0) return -1; } if (T[p].t !== 'op') return -1; if (T[p].v === ',') { p++; continue; } if (T[p].v === '>') return p + 1; return -1; } }
  /* ----- déclarations ----- */
  annot() { this.need('@'); const n = this.qname(); if (this.is('(')) { let d = 0; do { if (this.is('(')) d++; if (this.is(')')) d--; this.p++; } while (d > 0 && this.k.t !== 'eof'); } return n; }
  mods() {
    const m = new Set(); m.l = this.k.l; m.an = [];
    for (;;) { if (this.is('@') && !this.is('interface', 1)) { m.an.push(this.annot()); continue; } const t = this.k; if (t.t === 'kw' && MODS.has(t.v)) { if (t.v === 'default' && (this.is(':', 1) || this.is('->', 1))) break; if (t.v === 'synchronized' && this.is('(', 1)) break; if (m.has(t.v)) this.err('repeated modifier', t.l, `« ${t.v} » est écrit deux fois`); m.add(t.v); this.p++; continue; } if (t.t === 'id' && (t.v === 'sealed') && this.look(1).t === 'kw') { this.p++; continue; } break; }
    const v = ['public', 'private', 'protected'].filter(x => m.has(x)); if (v.length > 1) this.err('illegal combination of modifiers: ' + v.join(' and '), m.l, 'une seule visibilité à la fois : public, protected ou private'); if (m.has('abstract') && m.has('final')) this.err('illegal combination of modifiers: abstract and final', m.l, 'abstract demande à être complété par une fille, final interdit les filles : les deux s\'excluent'); return m;
  }
  isTypeStart() { return this.is('class') || this.is('interface') || this.is('enum') || (this.is('@') && this.is('interface', 1)) || (this.isId('record') && this.look(1).t === 'id' && (this.is('(', 2) || this.is('<', 2))); }
  unit() {
    const u = { pkg: '', imports: [], types: [] }; const s0 = this.p; if (this.is('@')) { this.mods(); if (!this.is('package')) this.p = s0; }
    if (this.op('package')) { u.pkg = this.qname(); this.need(';'); }
    for (;;) { if (this.op(';')) continue; if (!this.is('import')) break; const l = this.k.l; this.p++; const st = this.op('static'); let n = this.ident('un nom de paquetage'), all = false; while (this.op('.')) { if (this.op('*')) { all = true; break; } n += '.' + this.ident(); } this.need(';'); u.imports.push({ n, all, st, l }); }
    while (this.k.t !== 'eof') {
      if (this.op(';')) continue; const m = this.mods(); if (this.isTypeStart()) { u.types.push(this.typeDecl(m)); continue; }
      if (this.is('import')) this.err('class, interface, enum, or record expected', 0, 'les import se placent tout en haut, avant les classes'); if (this.is('}')) this.err('class, interface, enum, or record expected', 0, 'il y a une accolade } en trop (ou une classe fermée trop tôt)');
      this.err('class, interface, enum, or record expected', 0, 'en Java, tout le code est dans une classe : ' + this.txt() + ' est en dehors de toute classe');
    }
    return u;
  }
  typeDecl(mods) {
    const l = this.k.l; let kind; if (this.op('@')) { this.p++; kind = 'annotation'; } else { kind = this.k.v; this.p++; }
    const c = { k: 'class', kind, mods, l, name: this.ident('le nom de la classe'), tps: this.tparams(), ext: null, imps: [], fields: [], meths: [], ctors: [], inits: [], types: [], consts: [] };
    if (kind === 'record') { c.comps = this.params(); }
    if (this.op('extends')) { if (kind === 'interface') do c.imps.push(this.type()); while (this.op(',')); else { c.ext = this.type(); if (this.is(',')) this.err("'{' expected", 0, 'une classe n\'a qu\'une seule mère : pas d\'héritage multiple en Java (utilise des interfaces)'); } }
    if (this.op('implements')) do c.imps.push(this.type()); while (this.op(',')); if (this.isId('permits')) { this.p++; do this.type(); while (this.op(',')); }
    if (this.is('(')) this.err("'{' expected", 0, 'une classe n\'a pas de parenthèses : class Nom { ... }'); this.body(c); return c;
  }
  body(c) {
    this.need('{', `le corps de la classe ${c.name} commence par une accolade {`);
    if (c.kind === 'enum') { while (this.k.t === 'id' || this.is('@')) { while (this.is('@')) this.annot(); const l = this.k.l, n = this.ident(); const a = this.is('(') ? this.args() : []; let b = null; if (this.is('{')) { b = { k: 'class', kind: 'class', mods: new Set(), l, name: '', tps: [], ext: null, imps: [], fields: [], meths: [], ctors: [], inits: [], types: [], consts: [] }; this.body(b); } c.consts.push({ n, a, b, l }); if (!this.op(',')) break; } if (!this.is('}')) this.need(';', 'après la liste des valeurs de l\'enum, il faut un point-virgule ;'); }
    while (!this.is('}')) { if (this.k.t === 'eof') throw new CErr('reached end of file while parsing', this.prev().l, `il manque l'accolade } qui ferme la classe ${c.name} (ouverte ligne ${c.l})`); if (this.op(';')) continue; this.member(c); } c.el = this.k.l; this.p++;
  }
  member(c) {
    const l = this.k.l; if (this.is('{')) { c.inits.push({ b: this.block(), st: false, l }); return; } if (this.is('static') && this.is('{', 1)) { this.p++; c.inits.push({ b: this.block(), st: true, l }); return; }
    const m = this.mods(); if (this.isTypeStart()) { c.types.push(this.typeDecl(m)); return; }
    const tps = this.is('<') ? this.tparams() : [];
    if (this.k.t === 'id' && this.is('(', 1)) { const n = this.k.v; if (n !== c.name) this.err('invalid method declaration; return type required', this.k.l, `${n}(...) n'a pas de type de retour : écris void ${n}(...) si elle ne renvoie rien${c.name ? ` (seul un constructeur n'en a pas, et il porte le nom de la classe : ${c.name})` : ''}`); this.p++; const f = { n: '<init>', mods: m, tps, ps: this.params(), l, thr: this.thr() }; if (this.lib && this.op(';')) f.b = null; else f.b = this.block(); c.ctors.push(f); return; }
    if (this.k.t === 'id' && this.is('{', 1) && c.kind === 'record' && this.k.v === c.name) { this.p++; c.compact = this.block(); return; }
    if (this.k.t === 'kw' && !PRIM.has(this.k.v) && this.k.v !== 'void') this.err('illegal start of type', 0, `l'instruction « ${this.k.v} » doit être dans une méthode, pas directement dans la classe`);
    if (this.k.t !== 'id' && this.k.t !== 'kw') this.err('illegal start of type', 0, `${this.txt()} n'est pas à sa place : dans une classe on déclare des attributs et des méthodes`);
    const ty = this.type(); if (this.is('(') || this.is('.') || this.is('=') || (this.k.t === 'op' && ASG.has(this.k.v))) this.err('<identifier> expected', 0, this.is('(') ? 'un appel de méthode doit être placé dans une méthode, pas directement dans la classe' : 'une instruction doit être placée dans une méthode, pas directement dans la classe'); const nl = this.k.l, n = this.ident('le nom de l\'attribut ou de la méthode');
    if (this.is('(')) {
      const f = { n, mods: m, tps, ty, ps: this.params(), l: nl }; while (this.op('[')) { this.need(']'); ty.d++; } f.thr = this.thr();
      if (this.is('{')) f.b = this.block(); else { if (this.is('=') || this.is('throw')) this.err("'{' or ';' expected"); if (!this.is(';')) this.err("'{' or ';' expected", this.prev().l, `le corps de ${n}() doit être entre accolades { }`); this.p++; f.b = null; } f.el = this.prev().l; c.meths.push(f); return;
    }
    let first = true; do { const nn = first ? n : this.ident(); first = false; const t = Object.assign({}, ty); while (this.op('[')) { this.need(']'); t.d++; } const f = { mods: m, ty: t, n: nn, l: nl, init: null }; if (this.op('=')) f.init = this.is('{') ? this.arrlit() : this.expr(); c.fields.push(f); c.inits.push({ f, st: m.has('static'), l: nl }); } while (this.op(',')); this.need(';');
  }
  thr() { const r = []; if (this.op('throws')) do r.push(this.type()); while (this.op(',')); return r; }
  params() {
    this.need('('); const ps = []; if (this.op(')')) return ps;
    do { const m = this.mods(); const l = this.k.l; if (this.k.t === 'id' && (this.is(',', 1) || this.is(')', 1))) this.err('<identifier> expected', l, `chaque paramètre s'écrit type nom : il manque le type (ou le nom) de « ${this.k.v} »`); const ty = this.type(); let va = false; if (this.op('...')) { va = true; ty.d++; } const n = this.is('this') ? (this.p++, 'this') : this.ident('le nom du paramètre'); while (this.op('[')) { this.need(']'); ty.d++; } ps.push({ ty, n, l, fin: m.has('final'), va }); } while (this.op(',')); this.need(')', 'il manque une virgule entre deux paramètres, ou la parenthèse )'); return ps;
  }
  /* ----- instructions ----- */
  block() { const l = this.k.l; this.need('{'); const b = []; while (!this.is('}')) { if (this.k.t === 'eof') throw new CErr('reached end of file while parsing', this.prev().l, `il manque l'accolade } qui ferme le bloc ouvert ligne ${l}`); b.push(this.stmt()); } const el = this.k.l; this.p++; return { k: 'block', b, l, el }; }
  isDecl() { if (this.k.t === 'kw' && PRIM.has(this.k.v)) return !this.is('.', 1) && !(this.is('[', 1) && this.is(']', 2) && this.is('.', 3)); if (this.k.t !== 'id') return false; const p = this.skipType(this.p); return p > 0 && this.T[p].t === 'id' && this.T[p].v !== 'instanceof'; }
  locals(m) {
    const l = this.k.l, ty = this.type(), vs = []; if (this.k.t !== 'id') this.err('not a statement', l, `après le type on attend un nom de variable, pas ${this.txt()}`);
    do { const vl = this.k.l, n = this.ident('le nom de la variable'); const t = Object.assign({}, ty); while (this.is('[') && this.is(']', 1)) { this.p += 2; t.d++; } vs.push({ n, ty: t, l: vl, init: this.op('=') ? (this.is('{') ? this.arrlit() : this.expr()) : null }); } while (this.op(',')); return { k: 'local', vs, fin: m && m.has('final'), l };
  }
  paren(w) { this.need('(', `la condition de ${w} doit être entre parenthèses`); const e = this.expr(); this.need(')'); return e; }
  body1(w) { if (this.isDecl() || this.is('final')) this.err('variable declaration not allowed here', 0, `pour déclarer une variable sous ${w}, il faut des accolades { }`); return this.stmt(); }
  stmt() {
    const t = this.k, l = t.l; if (t.t === 'op') { if (t.v === '{') return this.block(); if (t.v === ';') { this.p++; return { k: 'empty', l }; } }
    if (t.t === 'id' && this.is(':', 1)) { this.p += 2; return { k: 'label', n: t.v, b: this.stmt(), l }; }
    if (t.t === 'id' && t.v === 'yield' && !this.is('=', 1) && !this.is('.', 1) && !this.is('(', 1)) { this.p++; const e = this.expr(); this.need(';'); return { k: 'yield', e, l }; }
    if (t.t === 'kw') switch (t.v) {
      case 'if': { this.p++; const c = this.paren('if'); if (this.is('then')) this.p++; const a = this.body1('if'); let b = null; if (this.op('else')) b = this.body1('else'); return { k: 'if', c, a, b, l }; }
      case 'while': { this.p++; const c = this.paren('while'); return { k: 'while', c, b: this.body1('while'), l }; }
      case 'do': { this.p++; const b = this.body1('do'); if (!this.is('while')) this.err("'while' expected", 0, 'do { ... } se termine par while (condition);'); this.p++; const c = this.paren('while'); this.need(';'); return { k: 'do', b, c, l }; }
      case 'for': {
        this.p++; this.need('('); const s = this.p; const m = this.mods(); if (this.isDecl()) { const p = this.skipType(this.p); if (this.T[p + 1].v === ':' && this.T[p + 1].t === 'op') { const ty = this.type(), n = this.ident(); this.p++; const e = this.expr(); this.need(')'); return { k: 'each', ty, n, e, fin: m.has('final'), b: this.body1('for'), l }; } } else this.p = s;
        let i = []; if (!this.is(';')) { if (this.isDecl() || m.size) i = [this.locals(m)]; else do i.push({ k: 'expr', e: this.expr(), l }); while (this.op(',')); } this.need(';', 'for a trois parties séparées par des points-virgules : for (départ; condition; pas)'); const c = this.is(';') ? null : this.expr(); this.need(';', 'for a trois parties séparées par des points-virgules : for (départ; condition; pas)'); const u = []; if (!this.is(')')) do u.push(this.expr()); while (this.op(',')); this.need(')'); return { k: 'for', i, c, u, b: this.body1('for'), l };
      }
      case 'return': { this.p++; const e = this.is(';') ? null : this.expr(); this.need(';'); return { k: 'return', e, l }; } case 'break': case 'continue': { this.p++; const n = this.k.t === 'id' ? this.ident() : null; this.need(';'); return { k: t.v, n, l }; }
      case 'throw': { this.p++; const e = this.expr(); this.need(';'); return { k: 'throw', e, l }; }
      case 'switch': { const s = this.swit(); if (this.is('.')) break; return Object.assign(s, { k: 'switch' }); }
      case 'try': {
        this.p++; const rs = []; if (this.op('(')) { while (!this.is(')')) { const m = this.mods(); if (this.isDecl()) { const ty = this.type(), n = this.ident(); this.need('='); rs.push({ ty, n, e: this.expr(), l: this.k.l }); } else rs.push({ e: this.expr(), l: this.k.l }); if (!this.op(';')) break; } this.need(')'); }
        const b = this.block(), cs = []; let f = null; while (this.is('catch')) { const cl = this.k.l; this.p++; this.need('(', 'catch doit préciser l\'exception attrapée : catch (Exception e)'); this.mods(); const ts = [this.type()]; while (this.op('|')) ts.push(this.type()); const n = this.ident('le nom de l\'exception : catch (Exception e)'); this.need(')'); cs.push({ ts, n, b: this.block(), l: cl }); } if (this.op('finally')) f = this.block(); if (!cs.length && !f && !rs.length) this.err("'try' without 'catch', 'finally' or resource declarations", l, 'un try doit être suivi d\'un catch (ou d\'un finally)'); return { k: 'try', rs, b, cs, f, l };
      }
      case 'synchronized': { this.p++; const e = this.paren('synchronized'); return { k: 'sync', e, b: this.block(), l }; } case 'assert': { this.p++; const c = this.expr(); let m = null; if (this.op(':')) m = this.expr(); this.need(';'); return { k: 'assert', c, m, l }; }
      case 'else': this.err("illegal start of type".replace('type', 'expression') && "'else' without 'if'", l, 'ce else ne suit aucun if (un ; de trop après le if, ou des accolades mal placées ?)'); case 'catch': this.err("'catch' without 'try'", l, 'ce catch ne suit aucun try'); case 'finally': this.err("'finally' without 'try'", l); case 'case': case 'default': this.err(`orphaned ${t.v}`, l, `« ${t.v} » doit être dans un switch`); case 'import': this.err('illegal start of expression', l, 'les import se placent tout en haut du fichier');
      case 'public': case 'private': case 'protected': this.err('illegal start of expression', l, `« ${t.v} » est interdit dans une méthode : les variables locales n'ont pas de visibilité (ou il manque une accolade } avant, et la méthode précédente n'est pas fermée)`);
      case 'static': this.err('illegal start of expression', l, 'static est interdit dans une méthode (il manque peut-être une accolade } avant)');
    }
    if (this.isTypeStart() || ((this.is('final') || this.is('abstract')) && this.is('class', 1))) { const m = this.mods(); return { k: 'lclass', c: this.typeDecl(m), l }; }
    if (this.is('final') || this.is('@')) { const m = this.mods(); if (this.isTypeStart()) return { k: 'lclass', c: this.typeDecl(m), l }; const d = this.locals(m); this.need(';'); return d; }
    if (this.isDecl()) { const d = this.locals(null); if (this.is('(')) this.err("';' expected", this.prev().l, 'on ne peut pas déclarer une méthode à l\'intérieur d\'une autre : il manque peut-être une accolade } avant'); this.need(';'); return d; }
    if (t.t === 'kw' && t.v === 'void') this.err('illegal start of expression', l, 'on ne peut pas déclarer une méthode à l\'intérieur d\'une autre : il manque peut-être une accolade } avant');
    const e = this.expr(); if (!['as', 'pre', 'post', 'call', 'new', 'sw'].includes(e.k)) this.err('not a statement', l, e.k === 'bin' && e.o === '==' ? '== compare : pour affecter, c\'est un seul =' : this.k.t === 'id' || this.k.t === 'str' ? `cette ligne n'a pas de sens pour Java : ${this.txt(t)} suivi de ${this.txt()} (guillemets, virgule ou + oubliés ?)` : 'cette expression ne fait rien toute seule (il manque une affectation = ou des parenthèses d\'appel ?)'); this.need(';'); return { k: 'expr', e, l };
  }
  swit() {
    const l = this.k.l; this.p++; const e = this.paren('switch'); this.need('{'); const cs = [];
    while (!this.op('}')) {
      if (this.k.t === 'eof') this.need('}'); const cl = this.k.l, g = { v: [], def: false, b: [], l: cl }; if (this.op('default')) g.def = true; else if (this.op('case')) { do { if (this.op('default')) { g.def = true; continue; } if (this.is('null')) { this.p++; g.v.push({ k: 'lit', t: 'null', v: null, l: cl }); continue; } g.v.push(this.tern()); } while (this.op(',')); } else this.err('case, default, or \'}\' expected', 0, 'dans un switch on attend case valeur: ou default:');
      if (this.op('->')) { g.arrow = true; if (this.is('{')) g.b = [this.block()]; else if (this.is('throw')) g.b = [this.stmt()]; else { const x = this.expr(); this.need(';'); g.b = [{ k: 'yieldx', e: x, l: cl }]; } } else { this.need(':', 'il manque deux-points : après case', ': or -> expected'); while (!this.is('case') && !this.is('default') && !this.is('}')) { if (this.k.t === 'eof') this.need('}'); g.b.push(this.stmt()); } } cs.push(g);
    } return { e, cs, l };
  }
  /* ----- expressions ----- */
  args() { this.need('('); const a = []; if (this.op(')')) return a; do { if (this.is(')') || this.is(',')) this.err('illegal start of expression', 0, 'il manque une valeur entre les virgules'); a.push(this.expr()); } while (this.op(',')); this.need(')', this.k.t === 'id' || this.k.t === 'str' || this.k.t === 'num' ? `il manque une virgule (ou un +) avant ${this.txt()}` : undefined, "')' or ',' expected"); return a; }
  arrlit() { const l = this.k.l; this.need('{'); const it = []; while (!this.is('}')) { it.push(this.is('{') ? this.arrlit() : this.expr()); if (!this.op(',')) break; } this.need('}', 'il manque une virgule entre deux valeurs, ou l\'accolade } du tableau'); return { k: 'arrlit', it, l }; }
  isLambda() { if (this.k.t === 'id' && this.is('->', 1)) return true; if (!this.is('(')) return false; let d = 0, p = this.p; for (; p < this.T.length; p++) { const t = this.T[p]; if (t.t !== 'op') continue; if (t.v === '(') d++; else if (t.v === ')') { if (--d === 0) break; } } return !!this.T[p + 1] && this.T[p + 1].t === 'op' && this.T[p + 1].v === '->'; }
  expr() {
    if (this.isLambda()) { const l = this.k.l, ps = []; if (this.k.t === 'id') ps.push({ n: this.ident(), ty: null, l }); else { this.need('('); if (!this.is(')')) do { this.mods(); const pl = this.k.l; if (this.k.t === 'id' && (this.is(',', 1) || this.is(')', 1))) ps.push({ n: this.ident(), ty: null, l: pl }); else { const ty = this.type(); ps.push({ ty, n: this.ident(), l: pl }); } } while (this.op(',')); this.need(')'); } this.need('->'); const b = this.is('{') ? this.block() : this.expr(); return { k: 'lam', ps, b, l }; }
    const l = this.tern(), t = this.k; let o = t.t === 'op' ? t.v : ''; let n = 1; if (o === '>') { if (this.is('>=', 1) && this.look(1).p === t.p + 1) { o = '>>='; n = 2; } else if (this.is('>', 1) && this.is('>=', 2) && this.look(2).p === t.p + 2) { o = '>>>='; n = 3; } }
    if (ASG.has(o)) { if (!['name', 'field', 'idx'].includes(l.k)) this.err('unexpected type', t.l, l.k === 'call' ? 'on ne peut pas affecter une valeur au résultat d\'une méthode (pour comparer : ==)' : 'à gauche de = il faut une variable, un attribut ou une case de tableau'); this.p += n; return { k: 'as', o: o.slice(0, -1), t: l, e: this.is('{') && o === '=' ? this.err('illegal start of expression', 0, 'la forme { ... } ne marche qu\'à la déclaration : ici écris new int[] { ... }') : this.expr(), l: t.l }; } return l;
  }
  tern() { const c = this.bin(1); if (this.is('?')) { const l = this.k.l; this.p++; const a = this.isLambda() ? this.expr() : this.tern(); this.need(':', 'il manque le : de l\'opérateur condition ? valeur1 : valeur2'); const b = this.isLambda() ? this.expr() : this.tern(); return { k: 'cond', c, a, b, l }; } return c; }
  bin(min) {
    let l = this.unary();
    for (;;) {
      const t = this.k; if (t.t === 'kw' && t.v === 'instanceof' && min <= 7) { this.p++; this.op('final'); const ty = this.type(); let v = null; if (this.k.t === 'id') v = this.ident(); l = { k: 'inst', e: l, ty, v, l: t.l }; continue; }
      if (t.t !== 'op') break; let o = t.v, n = 1; if (o === '>' && this.is('>', 1) && this.look(1).p === t.p + 1) { o = '>>'; n = 2; if (this.is('>', 2) && this.look(2).p === t.p + 2) { o = '>>>'; n = 3; } if (this.is('>=', n) && this.look(n).p === t.p + n) break; } else if (o === '>' && this.is('>=', 1) && this.look(1).p === t.p + 1) break; const b = BIN[o]; if (!b || b < min) break; this.p += n; const r = this.bin(b + 1); l = { k: 'bin', o, l, r, ln: t.l, l0: l.l };
    } return l;
  }
  unary() {
    const t = this.k, l = t.l;
    if (t.t === 'op') {
      if (t.v === '++' || t.v === '--') { this.p++; const e = this.unary(); if (!['name', 'field', 'idx'].includes(e.k)) this.err('unexpected type', l, `${t.v} s'applique à une variable`); return { k: 'pre', o: t.v[0], e, l }; }
      if (t.v === '+' || t.v === '-' || t.v === '!' || t.v === '~') { this.p++; if (t.v === '-' && this.k.t === 'num' && this.k.big) { const x = this.k; this.p++; return this.post({ k: 'lit', t: x.ty, v: x.ty === 'int' ? -2147483648 : -9223372036854775808n, l }); } return { k: 'un', o: t.v, e: this.unary(), l }; }
      if (t.v === '(') {
        const n = this.look(1); let p = this.skipType(this.p + 1); if (p > 0) { while (this.T[p].t === 'op' && this.T[p].v === '&') p = this.skipType(p + 1); if (this.T[p].t === 'op' && this.T[p].v === ')') { const a = this.T[p + 1], prim = n.t === 'kw' && PRIM.has(n.v) && this.T[p - 1].v !== ']'; if (prim || a.t === 'id' || a.t === 'str' || a.t === 'num' || a.t === 'chr' || (a.t === 'kw' && ['this', 'super', 'new', 'true', 'false', 'null', 'switch'].includes(a.v)) || PRIM.has(a.v) || (a.t === 'op' && (a.v === '(' || a.v === '!' || a.v === '~'))) { this.p++; const ty = this.type(); while (this.op('&')) this.type(); this.need(')'); return { k: 'cast', ty, e: this.isLambda() ? this.expr() : this.unary(), l }; } } }
      }
    } return this.post(this.prim());
  }
  post(e) {
    for (;;) {
      const t = this.k, l = t.l; if (t.t !== 'op') break;
      if (t.v === '.') { this.p++; if (this.is('<')) this.targs(); if (this.is('new')) { const x = this.prim(); x.outer = e; e = x; continue; } if (this.is('class')) { this.p++; e = { k: 'cls', ty: { k: 'ty', n: this.path(e), d: 0, l }, l }; continue; } if (this.is('this')) { this.p++; e = { k: 'this', q: this.path(e), l }; continue; } if (this.is('super')) { this.p++; e = { k: 'super', q: this.path(e), l }; continue; } const n = this.ident('un nom d\'attribut ou de méthode après le point'); e = this.is('(') ? { k: 'call', o: e, n, a: this.args(), l } : { k: 'field', o: e, n, l }; continue; }
      if (t.v === '[') { this.p++; if (this.is(']')) { let d = 1; this.p++; while (this.op('[')) { this.need(']'); d++; } if (this.op('.') && this.op('class')) { e = { k: 'cls', ty: { k: 'ty', n: this.path(e), d, l }, l }; continue; } if (this.op('::')) { this.p++; e = { k: 'mref', ty: { k: 'ty', n: this.path(e), d, l }, n: 'new', l }; continue; } this.err('illegal start of expression', l, 'les crochets vides [ ] servent à déclarer un tableau : ici il faut un indice'); } const i = this.expr(); this.need(']', 'il manque un crochet ]'); e = { k: 'idx', a: e, i, l }; continue; }
      if (t.v === '++' || t.v === '--') { if (!['name', 'field', 'idx'].includes(e.k)) this.err('unexpected type', l, `${t.v} s'applique à une variable`); this.p++; e = { k: 'post', o: t.v[0], e, l }; continue; } if (t.v === '::') { this.p++; const n = this.op('new') ? 'new' : this.ident(); e = { k: 'mref', o: e, n, l }; continue; }
      if (t.v === '<' && (e.k === 'name' || e.k === 'field')) { const p = this.skipArgs(this.p); if (p > 0 && this.T[p].t === 'op' && this.T[p].v === '::') { const a = this.targs(); this.need('::'); const n = this.op('new') ? 'new' : this.ident(); e = { k: 'mref', ty: { k: 'ty', n: this.path(e), a, d: 0, l }, n, l }; continue; } } break;
    } return e;
  }
  path(e) { return e.k === 'name' ? e.n : e.k === 'field' ? this.path(e.o) + '.' + e.n : this.err('<identifier> expected', e.l); }
  prim() {
    const t = this.k, l = t.l; this.p++;
    switch (t.t) {
      case 'num': if (t.big) { this.p--; this.err('integer number too large', l, 'ce nombre dépasse la capacité du type'); } return { k: 'lit', t: t.ty, v: t.v, l }; case 'str': return { k: 'lit', t: 'str', v: t.v, l }; case 'chr': return { k: 'lit', t: 'char', v: t.v, l };
      case 'id': if (this.is('(')) return { k: 'call', o: null, n: t.v, a: this.args(), l }; return { k: 'name', n: t.v, l };
      case 'op': if (t.v === '(') { const e = this.expr(); this.need(')'); return e.k === 'bin' || e.k === 'lit' ? Object.assign({}, e, { par: true }) : { k: 'par', e, l }; } break;
      case 'kw':
        switch (t.v) {
          case 'true': case 'false': return { k: 'lit', t: 'boolean', v: t.v === 'true', l }; case 'null': return { k: 'lit', t: 'null', v: null, l };
          case 'this': if (this.is('(')) return { k: 'call', o: null, n: 'this', a: this.args(), l }; return { k: 'this', l }; case 'super': if (this.is('(')) return { k: 'call', o: null, n: 'super', a: this.args(), l }; if (!this.is('.') && !this.is('::')) this.err("'.' expected", l, 'super s\'utilise avec un point (super.methode()) ou comme premier appel du constructeur (super(...))'); return { k: 'super', l };
          case 'switch': { this.p--; return Object.assign(this.swit(), { k: 'sw' }); }
          case 'new': {
            const ty = this.type(true); if (this.is('[')) { const dims = []; let ex = 0; while (this.is('[')) { this.p++; if (this.op(']')) ex++; else { if (ex) this.err("']' expected", l); dims.push(this.expr()); this.need(']'); } } if (this.is('{')) { if (dims.length) this.err('array creation with both dimension expression and initialization is illegal', l, 'avec { ... } on ne donne pas la taille : new int[] { 1, 2 }'); const a = this.arrlit(); return { k: 'newarr', ty, dims, ex, init: a, l }; } if (!dims.length) this.err('array dimension missing', l, 'il faut donner la taille du tableau : new int[10]'); return { k: 'newarr', ty, dims, ex, l }; }
            if (!this.is('(')) this.err("'(' or '[' expected", this.prev().l, `après new ${ty.n} il faut des parenthèses : new ${ty.n}()`); const a = this.args(); let body = null; if (this.is('{')) { body = { k: 'class', kind: 'class', mods: new Set(), l, name: '', tps: [], ext: null, imps: [], fields: [], meths: [], ctors: [], inits: [], types: [], consts: [], anon: true }; this.body(body); } return { k: 'new', ty, a, body, l };
          }
        }
        if (PRIM.has(t.v) || t.v === 'void') { this.p--; const ty = this.type(); if (this.op('.') && this.op('class')) return { k: 'cls', ty, l }; if (this.op('::') && this.op('new')) return { k: 'mref', ty, n: 'new', l }; if (this.k.t === 'id') this.err('variable declaration not allowed here', l, 'une déclaration ne peut pas se trouver ici'); this.err("'.class' expected", l, `« ${t.v} » est un type : il ne s'écrit que dans une déclaration (à l'appel d'une méthode, on donne juste les valeurs)`); }
    }
    this.p--; if (t.t === 'eof') this.err('reached end of file while parsing'); this.err('illegal start of expression', l, t.v === ')' ? 'il manque une valeur avant la parenthèse )' : t.v === ';' ? 'il manque une valeur avant le point-virgule' : t.v === '=' || t.v === '==' ? 'il manque quelque chose avant le signe égal' : t.v === '}' ? 'l\'expression n\'est pas terminée' : `${this.txt(t)} ne peut pas se trouver ici`);
  }
}
const API = { CErr, Parser, lex, PRIM };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
G.JavaParse = API;
})(typeof window !== 'undefined' ? window : globalThis);
