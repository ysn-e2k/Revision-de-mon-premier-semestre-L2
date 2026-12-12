/* Ce que l'éditeur sait de chaque langage : suggestions, signatures, infobulles, définitions, erreurs.
   Tout part du texte de l'élève, du code fourni par l'exercice et des bibliothèques des simulateurs.
   L'analyse est tolérante : elle doit répondre aussi quand le code n'est pas fini. */
(function (G) {
'use strict';
const S = G.Suggestions;

/* ---------- lecture du texte ---------- */
/* m : texte de même longueur où commentaires et chaînes sont vidés ; z : zone de chaque caractère
   (0 code, 1 chaîne, 2 commentaire, 3 HTML) */
function lire(t, lg) {
  const n = t.length, m = t.split(''), z = new Uint8Array(n), vide = (a, b, v) => { for (let j = a; j < b && j < n; j++) { z[j] = v; if (m[j] !== '\n') m[j] = ' '; } };
  let i = 0, html = lg === 'php';
  while (i < n) {
    if (html) { const p = t.slice(i).search(/<\?(php\b|=)/i), d = p < 0 ? n : i + p; vide(i, d, 3); if (p < 0) break; const l = /^<\?(php|=)/i.exec(t.slice(d))[0].length; vide(d, d + l, 0); i = d + l; html = false; continue; }
    const c = t[i], d = t[i + 1];
    if (lg === 'php' && c === '?' && d === '>') { vide(i, i + 2, 0); m[i] = ';'; i += 2; html = true; continue; }
    if ((c === '/' && d === '/' && lg !== 'sql') || (c === '#' && (lg === 'php' || lg === 'sql') && d !== '[') || (c === '-' && d === '-' && lg === 'sql')) { let f = t.indexOf('\n', i); if (f < 0) f = n; if (lg === 'php') { const g = t.indexOf('?>', i); if (g >= 0 && g < f) f = g; } vide(i, f, 2); i = f; continue; }
    if (c === '/' && d === '*') { let f = t.indexOf('*/', i + 2); f = f < 0 ? n : f + 2; vide(i, f, 2); i = f; continue; }
    if (c === '"' || c === "'") {
      let f = i + 1; const ml = lg === 'php' || lg === 'sql';
      while (f < n && t[f] !== c && (ml || t[f] !== '\n')) f += t[f] === '\\' ? 2 : 1;
      vide(i + 1, f, 1); i = Math.min(f, n); if (t[i] === c) i++; continue;
    }
    i++;
  }
  return { t, m: m.join(''), z };
}
const PAIRE = { '(': ')', '[': ']', '{': '}' }, FERME = { ')': '(', ']': '[', '}': '{' };
function ferme(m, i) { const st = []; for (let j = i; j < m.length; j++) { const c = m[j]; if (PAIRE[c]) st.push(c); else if (FERME[c]) { while (st.length && st[st.length - 1] !== FERME[c]) st.pop(); st.pop(); if (!st.length) return j; } } return m.length; }
function ouvre(m, i) { let d = 0; for (let j = i; j >= 0; j--) { const c = m[j]; if (FERME[c]) d++; else if (PAIRE[c] && --d === 0) return j; } return 0; }
function creux(m) { let d = 0, r = ''; for (const c of m) { if (c === '}') d--; r += d > 0 && c !== '\n' ? ' ' : c; if (c === '{') d++; if (d < 0) d = 0; } return r; }
function coupe(s, sep = ',') { const L = []; let d = 0, a = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if ('([{<'.includes(c)) d++; else if (')]}>'.includes(c)) d--; else if (c === sep && d <= 0) { L.push(s.slice(a, i)); a = i + 1; } } L.push(s.slice(a)); return L.filter(x => x.trim()); }
/* texte visible au curseur : de l'en-tête de la fonction jusqu'à off, blocs refermés vidés */
function portee(m, deb, off) {
  const st = [], o = m.slice(0, off).split('');
  for (let i = deb; i < off; i++) { if (m[i] === '{') st.push(i); else if (m[i] === '}' && st.length) { const p = st.pop(); if (st.length || deb) for (let j = p + 1; j < i; j++) if (o[j] !== '\n') o[j] = ' '; } }
  if (!st.length) return null;
  let h = st[0] - 1; while (h >= deb && !/[;{}]/.test(m[h])) h--;
  return { txt: o.slice(h + 1).join(''), deb: h + 1, corps: st[0] };
}
/* déclarateurs séparés par des virgules, jusqu'au « ; » ; un seul si on est entre parenthèses */
function suite(t, i) { let d = 0; const a = i; for (; i < t.length; i++) { const c = t[i]; if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) { if (--d < 0) return [t.slice(a, i).split(',')[0]]; } else if (c === ';' && d === 0) break; else if (c === ':' && d === 0) break; } return coupe(t.slice(a, i)); }
const RESERVE = new Set('if else for while do switch case return new throw sizeof echo print and or not in instanceof catch foreach elseif function fn include require goto typeof import package extends implements throws default break continue public private protected static final abstract class interface enum void const'.split(' '));
/* début de l'expression qui finit en i (« a.b(c)[2] », « new X() ») */
function recu(m, i) {
  const bl = () => { while (i > 0 && /\s/.test(m[i - 1])) i--; };
  for (;;) {
    bl(); let g = false; while (i > 0 && /[)\]]/.test(m[i - 1])) { i = ouvre(m, i - 1); g = true; bl(); }
    if (g && m[i - 1] === '>') { let d = 0, j = i - 1; for (; j >= 0; j--) { if (m[j] === '>') d++; else if (m[j] === '<' && --d === 0) break; } i = Math.max(j, 0); bl(); }
    if (m[i - 1] === '"' && !g) { i = m.lastIndexOf('"', i - 2); break; }
    const w = /[$\w\\]+$/.exec(m.slice(Math.max(0, i - 80), i)); if (w && !(g && RESERVE.has(w[0]))) i -= w[0].length; else if (!g) break;
    const av = m.slice(0, i).replace(/\s+$/, ''), op = /(\?->|->|::|\.)$/.exec(av); if (op) { i = av.length - op[0].length; continue; }
    const nv = /\bnew$/.exec(av); if (nv) i = av.length - 3; break;
  }
  return i;
}
function segs(e) {
  const L = []; let i = 0; const sp = () => { while (/\s/.test(e[i] || '')) i++; };
  while (i < e.length) {
    sp(); const s = { idx: 0 }; let x;
    if (!L.length && (x = /^new\s+([\w.$\\]+)\s*/.exec(e.slice(i)))) { i += x[0].length; s.neuf = x[1]; if (e[i] === '<') { let d = 0, j = i; for (; j < e.length; j++) { if (e[j] === '<') d++; else if (e[j] === '>' && --d === 0) break; } s.gen = e.slice(i, j + 1); i = j + 1; sp(); } if (e[i] === '(') i = ferme(e, i) + 1; else while (e[i] === '[') { i = ferme(e, i) + 1; s.dim = (s.dim || 0) + 1; sp(); } }
    else if (e[i] === '(') { const f = ferme(e, i); s.par = e.slice(i + 1, f); i = f + 1; }
    else if (e[i] === '"') { s.lit = true; i = e.indexOf('"', i + 1) + 1 || e.length; }
    else if ((x = /^\$?[\w\\]+/.exec(e.slice(i)))) { s.n = x[0]; i += x[0].length; sp(); if (e[i] === '(') { const f = ferme(e, i); s.call = true; s.args = e.slice(i + 1, f); i = f + 1; } }
    else break;
    sp(); while (e[i] === '[') { i = ferme(e, i) + 1; s.idx++; sp(); }
    L.push(s); x = /^(\?->|->|::|\.)/.exec(e.slice(i)); if (!x) break; i += x[0].length;
  }
  return L;
}
/* appel en cours autour du curseur : nom, numéro du paramètre */
function appel(m, off) {
  let d = 0, v = 0;
  for (let i = off - 1; i >= 0; i--) {
    const c = m[i];
    if (FERME[c]) d++;
    else if (PAIRE[c]) { if (d > 0) { d--; continue; } if (c !== '(') return null; let j = i; while (j > 0 && /\s/.test(m[j - 1])) j--; if (m[j - 1] === '>') { let k = j - 1, g = 0; for (; k >= 0; k--) { if (m[k] === '>') g++; else if (m[k] === '<' && --g === 0) break; } if (k > 0 && m[k - 1] !== '-') j = k; } const w = /[$\w\\]+$/.exec(m.slice(Math.max(0, j - 80), j)); if (!w || RESERVE.has(w[0])) return null; return { nom: w[0], deb: j - w[0].length, arg: v }; }
    else if (c === ',' && d === 0) v++; else if (c === ';' && d === 0) return null;
  }
  return null;
}
const mots = (m, dejà) => [...new Set(m.match(/[A-Za-z_À-ÿ][\wÀ-ÿ]{2,}/g) || [])].filter(w => !dejà.has(w));
const nomFn = sig => /^[^(]*?([\w]+)\s*\(/.exec(sig)[1];
const params = sig => { const a = sig.indexOf('('), f = ferme(sig, a); return coupe(sig.slice(a + 1, f)).map(x => x.trim()).filter(x => x !== 'void'); };
const memo = f => { let k = null, v; return (t, ...r) => k === t ? v : (v = f(t, ...r), k = t, v); };

/* Un « item » : { l: nom, g: genre, d: détail, x: explication, i: texte inséré (extrait si s), o: ordre, ... } */

/* ---------- C ---------- */
const C_BASE = new Set('void char short int long float double signed unsigned _Bool'.split(' ')), C_LIBT = new Set(S.C_TY), C_DOC = new Map(S.C_FN.map(x => [nomFn(x[0]), x]));
const tyC = s => { const p = (s.match(/[*\[]/g) || []).length; return { b: s.replace(/\[[^\]]*\]/g, '').replace(/\b(const|static|extern|register|volatile|inline)\b/g, '').replace(/\*/g, ' ').trim().replace(/\s+/g, ' '), p }; };
const tyCs = t => t.b + (t.p ? ' ' + '*'.repeat(t.p) : '');
function analyseC(t) {
  const L = lire(t, 'c'), m = L.m, A = { L, st: new Map(), td: new Map(), fn: new Map(), gl: new Map(), mac: new Map(), en: new Map() };
  for (const x of t.matchAll(/^[ \t]*#[ \t]*define[ \t]+(\w+)(\([^)]*\))?[ \t]*(.*)$/gm)) A.mac.set(x[1], { v: (x[2] || '') + ' ' + x[3].trim(), pos: x.index + x[0].indexOf(x[1]), fn: !!x[2] });
  for (const x of m.matchAll(/\btypedef\s+([\w\s]+?)\s*(\**)\s*(\w+)\s*(?:\[[^\]]*\])?\s*;/g)) A.td.set(x[3], { b: x[1].trim().replace(/\s+/g, ' '), p: x[2].length, pos: x.index + x[0].lastIndexOf(x[3]) });
  let an = 0;
  for (const x of m.matchAll(/\b(typedef\s+)?(struct|union|enum)\s*(\w+)?\s*\{/g)) {
    const o = x.index + x[0].length - 1, f = ferme(m, o), corps = m.slice(o + 1, f), ap = /^\s*([^;{}()=]*)/.exec(m.slice(f + 1))[1];
    const cle = (x[2] === 'enum' ? 'enum ' : x[2] + ' ') + (x[3] || '(anonyme ' + ++an + ')');
    if (x[2] === 'enum') for (const c of coupe(corps)) { const w = /\w+/.exec(c); if (w) A.en.set(w[0], { de: cle, pos: o + 1 + corps.indexOf(c) + w.index }); }
    else { const ch = []; let p = 0; for (const li of creux(corps).split(';')) { const y = /^\s*((?:const\s+|unsigned\s+|signed\s+|long\s+|short\s+)*(?:struct\s+|union\s+|enum\s+)?\w+)([\s\S]*)$/.exec(li); if (y) for (const d of coupe(y[2])) { const w = /(\w+)\s*((?:\[[^\]]*\]\s*)*)$/.exec(d.trim()); if (w) { const ty = tyC(y[1] + ' ' + '*'.repeat((d.match(/\*/g) || []).length) + w[2]); ch.push({ n: w[1], ty, pos: o + 1 + p + li.lastIndexOf(w[1]) }); } } p += li.length + 1; } A.st.set(cle, { ch, pos: x.index + (x[3] ? x[0].lastIndexOf(x[3]) : 0) }); }
    if (x[1]) for (const d of coupe(ap)) { const w = /(\w+)\s*$/.exec(d); if (w) A.td.set(w[1], { b: cle, p: (d.match(/\*/g) || []).length, pos: f + 1 + ap.indexOf(w[1]) }); }
  }
  const pl = creux(m).replace(/^[ \t]*#.*$/gm, s => ' '.repeat(s.length));
  for (const x of pl.matchAll(/((?:\w+[\s*]+)+)(\w+)\s*\(([^(){};]*(?:\([^()]*\)[^(){};]*)*)\)\s*([{;])/g)) {
    const r = x[1].replace(/\b(static|inline|extern)\b/g, '').trim(); if (!r || RESERVE.has(x[2]) || /\b(return|else|typedef)\b/.test(r)) continue;
    const p = x.index + x[1].length, dejà = A.fn.get(x[2]); if (dejà && dejà.def) continue;
    A.fn.set(x[2], { sig: `${r.replace(/\s+/g, ' ')}${/\*$/.test(r) ? '' : ' '}${x[2]}(${x[3].trim().replace(/\s+/g, ' ')})`, ret: tyC(r), ps: x[3], pos: p, def: x[4] === '{', deb: x.index, o: x.index + x[0].length - 1 });
  }
  const gl = pl.replace(/\([^;{}]*\)/g, x => x.replace(/[^\n]/g, ' ')); for (const v of varsC(gl, A)) A.gl.set(v.n, v);
  return A;
}
/* variables déclarées dans un bout de code déjà vidé */
function varsC(t, A, B) {
  const ok = s => /^(struct|union|enum)\s/.test(s) || C_BASE.has(s.split(' ')[0]) || C_LIBT.has(s) || A.td.has(s) || (B && B.td.has(s)), L = [];
  const re = /(^|[;{}(,\n])\s*((?:(?:const|static|unsigned|signed|long|short|register|extern)\s+)*(?:struct\s+\w+|union\s+\w+|enum\s+\w+|\w+))(?=[\s*])/g; let x;
  while ((x = re.exec(t))) {
    const ty = tyC(x[2]).b; if (!ty || !ok(ty)) { re.lastIndex = x.index + 1 + x[1].length; continue; }
    const a = x.index + x[0].length; let p = a;
    for (const d of suite(t, a)) { const w = /^\s*((?:\*|const\s|\s)*)(\w+)\s*((?:\[[^\]]*\]\s*)*)\s*(=|$)/.exec(d); if (w && !RESERVE.has(w[2])) L.push({ n: w[2], ty: { b: ty, p: (w[1].match(/\*/g) || []).length + (w[3].match(/\[/g) || []).length }, pos: t.indexOf(d, p) + d.indexOf(w[2], w[1].length) }); p = Math.max(p, t.indexOf(d, p)); }
  }
  return L;
}
const ctxC = (c, t) => { if (!c.fA) c.fA = analyseC([c.ex.prelude || '', ...Object.values(c.ex.headers || {})].join('\n')); const A = c.ana(t); return { A, F: c.fA, g: (k, n) => A[k].get(n) || c.fA[k].get(n), tous: k => [...c.fA[k], ...[...A[k]].map(([n, v]) => [n, { ...v, moi: true }])] }; };
const locC = (X, off) => { const p = portee(X.A.L.m, 0, off); return p ? varsC(p.txt, X.A, X.F).map(v => ({ ...v, pos: v.pos + p.deb, moi: true })) : []; };
function structC(X, t) { let b = t.b, p = t.p, k = 0; while (X.g('td', b) && k++ < 9) { const d = X.g('td', b); b = d.b; p += d.p; } const s = X.g('st', b); return s ? { ...s, p, n: b } : null; }
function typeC(X, e, off) {
  e = e.trim(); let k = 0; while (/^[*&]/.test(e)) { k += e[0] === '*' ? -1 : 1; e = e.slice(1).trim(); }
  let t = null; for (const s of segs(e)) {
    if (t === null) {
      if (s.par !== undefined) { const c = /^\s*\(\s*([\w\s]+[\s*]*)\)\s*[\w(*&]/.exec(s.par); t = c ? tyC(c[1]) : typeC(X, s.par, off); }
      else if (s.call) { const f = X.g('fn', s.n), d = C_DOC.get(s.n); t = f ? { ...f.ret } : d ? tyC(d[0].slice(0, d[0].indexOf(s.n))) : null; }
      else { const v = locC(X, off).filter(v => v.n === s.n).pop() || X.g('gl', s.n); t = v ? { ...v.ty } : null; }
    } else { const q = structC(X, t), c = q && q.ch.find(c => c.n === s.n); t = c ? { ...c.ty } : null; }
    if (!t) return null; t.p -= s.idx;
  }
  return t ? { b: t.b, p: t.p + k } : null;
}
const docC = d => ({ d: d[0], x: `${d[2]}\n\n\`#include <${d[1]}>\`` });
const LC = {
  comp(c, t, off) {
    const X = ctxC(c, t), { m, z } = X.A.L, li = t.slice(t.lastIndexOf('\n', off - 1) + 1, off); let x;
    if ((x = /^\s*#\s*include\s*([<"])([\w./]*)$/.exec(li))) { const fin = x[1] === '<' ? '>' : '"', suit = t[off] === fin; return { r: x[2].length, L: x[1] === '<' ? S.C_H.map(h => ({ l: h, g: 'File', i: h + (suit ? '' : fin) })) : Object.keys(c.ex.headers || {}).map(h => ({ l: h, g: 'File', i: h + (suit ? '' : fin) })) }; }
    if ((x = /^\s*#\s*(\w*)$/.exec(li))) return { r: x[0].trim().length, L: ['include', 'define', 'ifndef', 'ifdef', 'endif', 'if', 'else', 'undef'].map(n => { const s = S.C_SN.find(s => s[0] === '#' + n); return { l: '#' + n, g: s ? 'Snippet' : 'Keyword', i: s ? s[1] : '#' + n, s: !!s, d: s ? s[2] : '' }; }) };
    if (z[off - 1] && off && t[off - 1] !== '"') return null;
    const mot = /\w*$/.exec(m.slice(0, off))[0], a = off - mot.length, op = /(->|\.)\s*$/.exec(m.slice(0, a));
    if (op && !/\d\.$/.test(m.slice(0, a))) {
      const f = a - op[0].length, d = recu(m, f), ty = typeC(X, m.slice(d, f), off), q = ty && structC(X, ty); if (!q) return { L: [] };
      const fl = op[1] === '.' && q.p === 1; /* comme VS Code : « . » devient « -> » sur un pointeur */
      return { L: q.ch.map((h, i) => ({ l: h.n, g: 'Field', d: tyCs(h.ty), i: h.n, o: 'a' + String(i).padStart(3, '0'), remplace: fl ? { a: f + op[0].indexOf('.'), b: f + op[0].indexOf('.') + 1, t: '->' } : null })) };
    }
    if (/\b(struct|enum|union)\s+$/.test(m.slice(0, a))) return { L: X.tous('st').filter(([n]) => !/anonyme/.test(n)).map(([n]) => ({ l: n.split(' ')[1], g: 'Struct' })) };
    const L = [], vu = new Set(), add = o => { const k = o.l + (o.g === 'Snippet' ? '$' : ''); if (!vu.has(k)) { vu.add(k); L.push(o); } };
    locC(X, off).reverse().forEach(v => v.n !== mot && add({ l: v.n, g: 'Variable', d: tyCs(v.ty), o: 'a' }));
    X.tous('gl').forEach(([n, v]) => n !== mot && add({ l: n, g: 'Variable', d: tyCs(v.ty), o: 'b' }));
    X.tous('fn').forEach(([n, f]) => add({ l: n, g: 'Function', d: f.sig, o: 'b' }));
    X.tous('mac').forEach(([n, v]) => add({ l: n, g: 'Constant', d: `#define ${n} ${v.v}`, o: 'c' })); X.tous('en').forEach(([n, v]) => add({ l: n, g: 'EnumMember', d: v.de, o: 'c' }));
    X.tous('td').forEach(([n, v]) => add({ l: n, g: 'Struct', d: `typedef ${tyCs(v)}`, o: 'c' }));
    S.C_SN.filter(s => s[0][0] !== '#').forEach(s => add({ l: s[0], g: 'Snippet', i: s[1], s: true, d: s[2], o: 'e' }));
    S.C_KW.forEach(k => add({ l: k, g: 'Keyword', o: 'd' })); S.C_TY.forEach(k => add({ l: k, g: 'Struct', o: 'f' })); S.C_CST.forEach(k => add({ l: k, g: 'Constant', o: 'f' }));
    for (const [n, d] of C_DOC) add({ l: n, g: 'Function', ...docC(d), o: 'f' });
    mots(m, vu).forEach(w => w !== mot && add({ l: w, g: 'Text', o: 'z' }));
    return { L };
  },
  sig(c, t, off) { const X = ctxC(c, t); if (X.A.L.z[off - 1] === 2) return null; const a = appel(X.A.L.m, off); if (!a) return null; const f = X.g('fn', a.nom), d = C_DOC.get(a.nom), s = f ? { s: f.sig } : d ? { s: d[0], x: d[2] } : null; return s && !(f && f.def && a.deb === f.pos) ? { L: [s], arg: a.arg } : null; },
  info(c, t, off, mot, a) {
    const X = ctxC(c, t), m = X.A.L.m; if (X.A.L.z[off]) return null; const op = /(->|\.)\s*$/.exec(m.slice(0, a));
    if (op) { const f = a - op[0].length, ty = typeC(X, m.slice(recu(m, f), f), a), q = ty && structC(X, ty), h = q && q.ch.find(h => h.n === mot); return h ? { c: `${tyCs(h.ty)} ${mot}`.replace('* ', '*'), x: `Champ de ${q.n}`, pos: X.A.st.has(q.n) ? h.pos : null } : null; }
    const v = locC(X, ferme(m, a) && a + mot.length + 1).filter(v => v.n === mot).pop() || X.tous('gl').filter(([n]) => n === mot).map(x => x[1]).pop(); if (v) return { c: `${tyCs(v.ty)} ${mot}`.replace('* ', '*'), pos: v.moi ? v.pos : null };
    const f = X.g('fn', mot); if (f) return { c: f.sig, pos: X.A.fn.has(mot) ? X.A.fn.get(mot).pos : null };
    const d = C_DOC.get(mot); if (d) return { c: d[0], x: docC(d).x };
    const k = X.g('mac', mot); if (k) return { c: `#define ${mot} ${k.v}`, pos: X.A.mac.has(mot) ? k.pos : null };
    const y = X.g('td', mot) || null; if (y) { const q = structC(X, y); return { c: q ? `${q.n} {\n${q.ch.map(h => `    ${tyCs(h.ty)} ${h.n};`.replace('* ', '*')).join('\n')}\n}` : `typedef ${tyCs(y)} ${mot}`, pos: X.A.td.has(mot) ? y.pos : null }; }
    const e = X.g('en', mot); return e ? { c: `${e.de} : ${mot}`, pos: X.A.en.has(mot) ? e.pos : null } : null;
  },
  plan(c, t) { const X = ctxC(c, t), { m } = X.A.L; return [...X.A.fn].filter(([, f]) => f.def).map(([n, f]) => ({ n, g: 'Function', d: f.sig, a: f.deb, b: ferme(m, f.o) + 1, pos: f.pos })); },
  erreurs(c, t) {
    const ex = c.ex, CI = G.CInterp, f = ex.fichier || 'ton_code.c', cf = G.Judge.cConfig(ex, t, {}), h = f.endsWith('.h'), i = cf.parts.findIndex(p => p.name === f); let P;
    const parts = h ? [{ name: f, text: t }] : cf.separate ? [cf.parts[i]] : cf.parts.slice(0, i + 1), hd = { ...cf.headers }; if (h) delete hd[f];
    try { P = CI.compile(parts, { headers: hd, separate: cf.separate || h }); } catch (e) { if (!e.lineNo && !e.line) throw e; return e.file === f ? [{ l: e.lineNo, m: e.message }] : []; }
    /* noms utilisés sans être déclarés : le compilateur C les refuse */
    const K = new Set([...C_DOC.keys(), 'stdin', 'stdout', 'stderr', 'errno', 'environ']), R = [], nf = P.files.indexOf(f); for (const d of P.decls) K.add(d.name);
    cf.parts.forEach((p, j) => { if (j !== i) for (const x of p.text.matchAll(/\b(\w+)\s*\(/g)) K.add(x[1]); });
    const va = (n, sc) => {
      if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { for (const x of n) va(x, sc); return; }
      if (n.k === 'id') { if (!sc.has(n.name) && !K.has(n.name) && Math.floor(n.line / CI.LBASE) === nf) R.push({ l: n.line % CI.LBASE, m: `« ${n.name} » n'est pas déclaré (variable ou fonction inconnue)`, w: n.name }); return; }
      if (n.k === 'block' || n.k === 'for') sc = new Set(sc);
      if (n.k === 'decl') { for (const v of n.vars) { va(v.init, sc.add(v.name)); } return; }
      if (n.k === 'call' && n.f && n.f.k === 'id' && !sc.has(n.f.name) && !K.has(n.f.name) && Math.floor(n.line / CI.LBASE) === nf) { R.push({ l: n.f.line % CI.LBASE, m: `fonction « ${n.f.name} » inconnue (pas déclarée, ou faute de frappe ?)`, w: n.f.name }); va(n.args, sc); return; }
      for (const k in n) if (k !== 'ty' && k !== 'type' && k !== 'line' && k !== 'name') va(n[k], sc);
    };
    for (const d of P.decls) if (d.k === 'fdef') { const sc = new Set((d.params || []).map(p => p.name)); for (const s of d.body.items || []) va(s, sc); }
    const vus = new Set(); return R.filter(r => { const k = r.l + r.w; return !vus.has(k) && vus.add(k); });
  },
};

/* ---------- Java ---------- */
const OBJ = { n: 'Object', a: [], d: 0 }, PRIM = new Set('int long double float boolean char byte short void'.split(' '));
function tyJ(s) {
  let i = 0; const sp = () => { while (/\s/.test(s[i] || '')) i++; };
  const un = () => { sp(); if (s[i] === '?') { i++; sp(); const w = /^(extends|super)\b/.exec(s.slice(i)); if (w) { i += w[0].length; return un(); } return { ...OBJ }; } const m = /^[\w.$]*\w/.exec(s.slice(i)); if (!m) return null; i += m[0].length; const t = { n: m[0], a: [], d: 0 }; sp(); if (s[i] === '<') { i++; sp(); while (i < s.length && s[i] !== '>') { const a = un(); if (!a) break; t.a.push(a); sp(); if (s[i] === ',') i++; sp(); } i++; sp(); } while (s[i] === '[') { while (i < s.length && s[i] !== ']') i++; i++; t.d++; sp(); } if (s.startsWith('...', i)) { t.d++; i += 3; } return t; };
  return un();
}
const court = n => n.replace(/^.*\./, '');
const tyJs = t => !t ? 'void' : t.k === 'wild' ? (t.t ? `? ${t.b} ${tyJs(t.t)}` : '?') : court(t.n) + (t.a && t.a.length ? `<${t.a.map(tyJs).join(', ')}>` : '') + '[]'.repeat(t.d || 0);
const sub = (t, e) => !t ? t : t.k === 'wild' ? (t.t ? sub(t.t, e) : { ...OBJ }) : Object.hasOwn(e, t.n) ? { ...e[t.n], d: (e[t.n].d || 0) + (t.d || 0) } : { n: t.n, a: (t.a || []).map(x => sub(x, e)), d: t.d || 0 };
let LIB = null;
function libJ() {
  if (LIB) return LIB; LIB = { s: new Map(), pk: new Map() };
  const add = (t, pk, mere) => {
    const I = t.kind === 'interface', c = { n: t.name, pk, kind: t.kind, abs: I || t.mods.has('abstract'), tps: t.tps.map(x => x.n), ext: t.ext, imps: t.imps || [], lib: true, mere,
      f: [...(t.consts || []).map(x => ({ n: x.n || x.name, ty: { n: t.name, a: [], d: 0 }, stat: true, cst: true })), ...t.fields.filter(f => !f.mods.has('private')).map(f => ({ n: f.n, ty: f.ty, stat: f.mods.has('static') || I, cst: f.mods.has('final') }))],
      m: t.meths.filter(x => !x.mods.has('private')).map(x => ({ n: x.n, ty: x.ty, ps: x.ps, stat: x.mods.has('static'), prot: x.mods.has('protected'), abs: I && !x.b })), c: t.ctors.filter(x => !x.mods.has('private')).map(x => ({ n: t.name, ps: x.ps })), priv: t.ctors.length && t.ctors.every(x => x.mods.has('private')) };
    if (!t.name.startsWith('$')) { (LIB.s.get(t.name) || LIB.s.set(t.name, []).get(t.name)).push(c); if (!mere) (LIB.pk.get(pk) || LIB.pk.set(pk, []).get(pk)).push(c); }
    for (const x of t.types || []) add(x, pk, t.name);
  };
  for (const [pk, s] of G.JavaLib.sources()) for (const t of new G.JavaParse.Parser(s).unit().types) add(t, pk);
  return LIB;
}
const TYJ = '[A-Za-z_][\\w.]*(?:\\s*<[^;(){}=]*>)?(?:\\s*\\[\\s*\\])*(?:\\s*\\.\\.\\.)?', MODJ = '(?:(?:public|private|protected|static|final|abstract|synchronized|transient|volatile|default)\\s+)*';
const psJ = s => coupe(s).map(p => { const x = /^\s*(?:@\w+\s+)?(?:final\s+)?([\s\S]+?)\s*\b(\w+)\s*((?:\[\s*\])*)\s*$/.exec(p); return x && x[1] ? { ty: tyJ(x[1] + x[3]) || OBJ, n: x[2], va: /\.\.\./.test(x[1]) } : null; }).filter(Boolean);
function analyseJ(t) {
  const L = lire(t, 'java'), m = L.m, A = { L, cl: [], imp: [] };
  for (const x of m.matchAll(/^\s*import\s+(static\s+)?([\w.]+?)(\.\*)?\s*;/gm)) A.imp.push({ n: x[2], tout: !!x[3], fin: x.index + x[0].length });
  for (const x of m.matchAll(/\b(class|interface|enum|record)\s+([A-Za-z_]\w*)\s*(<[^{(]*>)?\s*(\([^)]*\))?([^{};]*)\{/g)) {
    const deb = x.index + x[0].length, fin = ferme(m, deb - 1), pl = creux(m.slice(deb, fin)), n = x[2], I = x[1] === 'interface', sup = k => { const y = new RegExp(`\\b${k}\\s+([\\s\\S]*?)(?=\\b(?:extends|implements|permits)\\b|$)`).exec(x[5]); return y ? coupe(y[1]).map(tyJ).filter(Boolean) : []; };
    const ext = sup('extends'), c = { n, pk: '', kind: x[1], abs: I || /\babstract\s+(?:\w+\s+)*$/.test(m.slice(Math.max(0, x.index - 40), x.index)), tps: x[3] ? coupe(x[3].slice(1, -1)).map(y => y.trim().split(/\s/)[0]) : [], ext: I ? null : ext[0] || null, imps: I ? ext : sup('implements'), f: [], m: [], c: [], deb, fin, pos: x.index + x[0].indexOf(n, x[1].length), a: x.index };
    let y; const rm = new RegExp(`(${MODJ})(?:<[^>()]+>\\s*)?(${TYJ})\\s+(\\w+)\\s*\\(([^(){}]*)\\)\\s*(?:throws[\\w\\s,.]+)?([{;])`, 'g');
    while ((y = rm.exec(pl))) { if (RESERVE.has(y[2]) && y[2] !== 'void') continue; const p = deb + y.index + y[0].lastIndexOf(y[3] + (/^\s*/.exec(y[0].slice(y[0].lastIndexOf(y[3]) + y[3].length))[0]) + '('); c.m.push({ n: y[3], ty: tyJ(y[2]), ps: psJ(y[4]), stat: /\bstatic\b/.test(y[1]), priv: /\bprivate\b/.test(y[1]), abs: I && y[5] === ';', pos: p, a: deb + y.index, b: y[5] === '{' ? ferme(m, deb + y.index + y[0].length - 1) + 1 : deb + y.index + y[0].length }); }
    for (y of pl.matchAll(new RegExp(`(?:^|[;{}\\s])((?:public|private|protected)\\s+)?\\b${n}\\s*\\(([^(){}]*)\\)\\s*(?:throws[\\w\\s,.]+)?\\{`, 'g'))) c.c.push({ n, ps: psJ(y[2]), pos: deb + y.index + y[0].indexOf(n), a: deb + y.index, b: ferme(m, deb + y.index + y[0].length - 1) + 1 });
    if (x[4]) { const ps = psJ(x[4].slice(1, -1)); c.c.push({ n, ps }); ps.forEach(p => c.m.push({ n: p.n, ty: p.ty, ps: [] })); }
    const rf = new RegExp(`(^|[;{}]|\\n)\\s*(${MODJ})(${TYJ})(?=\\s+\\w+\\s*(?:\\[\\s*\\]\\s*)*[=;,])`, 'g');
    while ((y = rf.exec(pl))) { if (RESERVE.has(y[3].trim())) continue; const a = y.index + y[0].length; let p = a; for (const d of suite(pl, a)) { const w = /^\s*(\w+)\s*((?:\[\s*\])*)/.exec(d); if (w) { const q = pl.indexOf(d, p); c.f.push({ n: w[1], ty: tyJ(y[3] + w[2]), stat: /\bstatic\b/.test(y[2]) || I, cst: /\bfinal\b/.test(y[2]), priv: /\bprivate\b/.test(y[2]), pos: deb + q + d.indexOf(w[1]) }); p = q + 1; } } }
    if (x[1] === 'enum') for (const d of coupe(pl.split(';')[0])) { const w = /^\s*([A-Za-z_]\w*)/.exec(d); if (w) c.f.push({ n: w[1], ty: { n, a: [], d: 0 }, stat: true, cst: true, pos: deb + pl.indexOf(d) + d.indexOf(w[1]) }); }
    A.cl.push(c);
  }
  return A;
}
function ctxJ(c, t) {
  if (!c.fA) c.fA = analyseJ(c.ex.prelude || ''); const A = c.ana(t), lib = libJ(), imp = A.imp.concat(c.fA.imp);
  const importe = k => k.pk === 'java.lang' || imp.some(i => i.tout ? i.n === k.pk : i.n === `${k.pk}.${k.n}`);
  const cls = n => { const s = court(n), L = lib.s.get(s); return A.cl.find(k => k.n === s) || c.fA.cl.find(k => k.n === s) || (L ? (n !== s && L.find(k => `${k.pk}.${k.n}` === n)) || L.find(importe) || L.find(k => k.pk === 'java.util') || L[0] : null); };
  return { A, F: c.fA, lib, cls, importe };
}
function membres(X, t, vu = new Set(), o = []) {
  if (!t || (!t.d && PRIM.has(t.n))) return o;
  if (t.d) return [{ ch: true, n: 'length', ty: { n: 'int', a: [], d: 0 }, cst: true, de: { n: tyJs(t) } }, ...membres(X, OBJ, vu, o)];
  const c = X.cls(t.n); if (!c || vu.has(c)) return o; vu.add(c); const e = {}; c.tps.forEach((p, i) => { e[p] = (t.a && t.a[i]) || OBJ; });
  const brut = !t.a || !t.a.length, sb = y => c.tps.length && !brut ? sub(y, e) : y;
  for (const f of c.f) o.push({ ...f, ch: true, ty: sb(f.ty), de: c });
  for (const k of c.m) o.push({ ...k, ty: sb(k.ty), ps: k.ps.map(p => ({ ...p, ty: sb(p.ty) })), de: c });
  for (const s of [c.ext, ...c.imps]) if (s) membres(X, sb(s), vu, o); if (!c.ext && c.n !== 'Object') membres(X, OBJ, vu, o);
  return o;
}
const dansJ = (X, off) => X.A.cl.filter(c => c.deb <= off && off <= c.fin).sort((a, b) => b.deb - a.deb);
function locJ(X, off) {
  const c = dansJ(X, off)[0]; if (!c) return []; const p = portee(X.A.L.m, c.deb, off); if (!p) return []; const L = [], t = p.txt;
  const re = new RegExp(`(^|[;{}(,\\n]|\\bfinal\\b)\\s*(${TYJ})(?=\\s+\\w+\\s*(?:\\[\\s*\\]\\s*)*(?:[=;:,)]|$))`, 'g'); let x;
  while ((x = re.exec(t))) {
    if (RESERVE.has(x[2].trim()) || RESERVE.has(x[2].trim().split(/\s/)[0])) { re.lastIndex = x.index + x[1].length + 1; continue; } const a = x.index + x[0].length; let q = a;
    for (const d of suite(t, a)) { const w = /^\s*(\w+)\s*((?:\[\s*\])*)\s*(=\s*([\s\S]*))?/.exec(d); if (!w || RESERVE.has(w[1])) continue; let ty = tyJ(x[2] + w[2]); if (x[2].trim() === 'var' && w[4]) { const v = typeJ(X, w[4], p.deb + a); ty = v && !v.stat ? v.t : OBJ; } const i = t.indexOf(d, q); L.push({ n: w[1], ty, pos: p.deb + i + d.indexOf(w[1]) }); q = i + 1; }
  }
  return L;
}
function typeJ(X, e, off) {
  const c0 = dansJ(X, off); let r = null; const nArgs = s => s.args && s.args.trim() ? coupe(s.args).length : 0, meth = (M, s) => { const L = M.filter(k => !k.ch && k.n === s.n); return L.find(k => k.ps.length === nArgs(s)) || L[0]; };
  const li = segs(e.trim()); for (let i = 0; i < li.length; i++) {
    const s = li[i]; let t = null, stat = false;
    if (!r) {
      if (s.neuf) { t = tyJ(s.neuf + (s.gen && !/^<\s*>$/.test(s.gen) ? s.gen : '')); t.d = s.dim || 0; } else if (s.lit) t = { n: 'String', a: [], d: 0 };
      else if (s.par !== undefined) { const c = new RegExp(`^\\s*\\(\\s*(${TYJ})\\s*\\)\\s*[\\w("]`).exec(s.par); if (c) t = tyJ(c[1]); else { const v = typeJ(X, s.par, off); t = v && v.t; } }
      else if (s.n === 'this') t = c0[0] && { n: c0[0].n, a: c0[0].tps.map(n => ({ n, a: [], d: 0 })), d: 0 }; else if (s.n === 'super') t = c0[0] && (c0[0].ext || OBJ);
      else if (s.call) { for (const c of c0) { const k = meth(membres(X, { n: c.n, a: [], d: 0 }), s); if (k) { t = k.ty; break; } } }
      else {
        const v = locJ(X, off).filter(v => v.n === s.n).pop(); if (v) t = v.ty;
        else { for (const c of c0) { const k = membres(X, { n: c.n, a: [], d: 0 }).find(k => k.ch && k.n === s.n); if (k) { t = k.ty; break; } } if (!t && X.cls(s.n)) { t = { n: s.n, a: [], d: 0 }; stat = true; } if (!t && /^[a-z]+$/.test(s.n)) { const j = li.findIndex((y, k) => k > i && /^[A-Z]/.test(y.n || '')); if (j > 0) { t = { n: li.slice(i, j + 1).map(y => y.n).join('.'), a: [], d: 0 }; stat = true; i = j; } } }
      }
    } else if (s.n) { const M = membres(X, r.t); if (s.call) { const k = meth(M, s); t = k && k.ty; } else { const k = M.find(k => k.ch && k.n === s.n); if (k) t = k.ty; else if (r.stat && X.cls(s.n)) { t = { n: s.n, a: [], d: 0 }; stat = true; } } }
    if (!t) return null; t = { ...t, d: (t.d || 0) - li[i].idx }; r = { t, stat };
  }
  return r;
}
const psTxt = ps => '(' + ps.map(p => (p.va ? tyJs({ ...p.ty, d: Math.max(0, p.ty.d - 1) }) + '...' : tyJs(p.ty)) + ' ' + p.n).join(', ') + ')';
const itJ = (k, o, suit) => k.ch ? { l: k.n, g: k.cst && k.stat ? 'Constant' : 'Field', r: tyJs(k.ty), d: `${tyJs(k.de && { n: k.de.n, a: [], d: 0 })}.${k.n} : ${tyJs(k.ty)}`, o } : { l: k.n, ps: psTxt(k.ps), r: tyJs(k.ty), g: 'Method', d: `${tyJs(k.ty)} ${k.de ? k.de.n + '.' : ''}${k.n}${psTxt(k.ps)}`, i: k.n + (suit ? '' : k.ps.length ? '($0)' : '()'), s: !suit, hint: !suit && k.ps.length > 0, o };
const uniq = M => { const v = new Set(); return M.filter(k => { const c = k.ch ? k.n : k.n + psTxt(k.ps).replace(/ \w+(?=[,)])/g, ''); return !v.has(c) && v.add(c); }); };
const vaut = (X, k, n, p = 0) => !!k && p < 12 && (k.n === n || [k.ext, ...k.imps].some(s => s && vaut(X, X.cls(s.n), n, p + 1)));
const impEdit = (X, k) => { if (k.lib !== true || X.importe(k) || k.mere) return null; const m = X.A.L.m, I = X.A.imp, p = /^\s*package[^;]*;/.exec(m); const a = I.length ? I[I.length - 1].fin : p ? p[0].length : 0; return { a, b: a, t: a ? `\nimport ${k.pk}.${k.n};` : `import ${k.pk}.${k.n};\n\n` }; };
const LJ = {
  pret: libJ,
  comp(c, t, off) {
    const X = ctxJ(c, t), { m, z } = X.A.L; if (z[off - 1] && off && t[off - 1] !== '"') return null; let x; const li = m.slice(m.lastIndexOf('\n', off - 1) + 1, off);
    if ((x = /^\s*import\s+(?:static\s+)?([\w.]*)$/.exec(li))) { const i = x[1].lastIndexOf('.'), pk = x[1].slice(0, Math.max(i, 0)), L = [], pv = t[off] === ';' ? '' : ';'; const ps = new Set([...X.lib.pk.keys()].filter(p => !pk || p.startsWith(pk + '.')).map(p => p.slice(pk ? pk.length + 1 : 0).split('.')[0])); ps.forEach(p => L.push({ l: p, g: 'Module', o: 'a' })); if (X.lib.pk.has(pk)) { L.push({ l: '*', g: 'Module', i: '*' + pv, o: '0', d: 'Toutes les classes de ' + pk }); X.lib.pk.get(pk).forEach(k => L.push({ l: k.n, g: k.kind === 'interface' ? 'Interface' : 'Class', i: k.n + pv, d: `${k.pk}.${k.n}`, o: 'b' })); } return { L }; }
    const mot = /\w*$/.exec(m.slice(0, off))[0], a = off - mot.length, av = m.slice(0, a), suit = /^\w*\s*\(/.test(m.slice(off));
    if (/@$/.test(av)) return { L: ['Override', 'FunctionalInterface', 'Deprecated', 'SuppressWarnings'].map(n => ({ l: n, g: 'Interface' })) };
    if (/\.\s*$/.test(av) && !/(^|[^\w])\d+\.$/.test(av)) {
      const f = av.replace(/\s*$/, '').length - 1, e = m.slice(recu(m, f), f), r = typeJ(X, e, off); if (!r) return { L: [] };
      const ici = dansJ(X, off).map(k => k.n), sur = /^\s*super\s*$/.test(e), M = uniq(membres(X, r.t)).filter(k => (r.stat ? k.stat : true) && (!k.priv || ici.includes(k.de.n)) && (!k.prot || !k.de.lib || sur)), q = r.stat ? X.cls(r.t.n) : null;
      const L = M.map(k => itJ(k, (k.de && k.de.n === 'Object' ? 'y' : k.stat && !r.stat ? 'x' : 'a'), suit)); if (r.stat) { L.push({ l: 'class', g: 'Keyword', o: 'z' }); if (q && q.kind === 'enum') L.push({ l: 'values', ps: '()', r: q.n + '[]', g: 'Method', i: 'values()', o: 'a' }, { l: 'valueOf', ps: '(String name)', r: q.n, g: 'Method', i: 'valueOf($0)', s: true, o: 'a' }); } return { L };
    }
    if (/\bnew\s+$/.test(av)) {
      const L = [], att = /([A-Z]\w*)\s*(<[^;=]*>)?\s*\w+\s*=\s*new\s+$/.exec(av), neuf = (k, o) => { if (k.abs || k.priv || k.kind !== 'class') return; const p = k.c.some(x => x.ps.length); L.push({ l: k.n, g: 'Class', i: suit ? k.n : `${k.n}${k.tps.length ? '<>' : ''}(${p ? '$0' : ''})`, s: !suit && p, hint: !suit && p, d: k.pk ? `${k.pk}.${k.n}` : k.n, o: att && vaut(X, k, att[1]) ? '0' + (/^(ArrayList|HashMap|HashSet)$/.test(k.n) || k.n === att[1] ? 'a' : 'b') : o, edit: impEdit(X, k) }); };
      [...X.A.cl, ...X.F.cl].forEach(k => neuf(k, 'a')); for (const K of X.lib.s.values()) K.forEach(k => neuf(k, X.importe(k) ? 'b' : k.pk === 'java.util' ? 'c' : 'd')); return { L };
    }
    const L = [], vu = new Set(), add = o => { const k = o.l + (o.ps || '') + (o.g === 'Snippet' ? '$' : ''); if (!vu.has(k)) { vu.add(k); vu.add(o.l); L.push(o); } }, d = dansJ(X, off), corps = d[0] && portee(m, d[0].deb, off);
    locJ(X, off).reverse().forEach(v => v.n !== mot && add({ l: v.n, g: 'Variable', r: tyJs(v.ty), d: `${tyJs(v.ty)} ${v.n}`, o: 'a' }));
    if (corps) d.forEach((c, i) => uniq(membres(X, { n: c.n, a: c.tps.map(n => ({ n, a: [], d: 0 })), d: 0 })).forEach(k => add(itJ(k, k.de.lib ? (k.de.n === 'Object' ? 'x' : 'd') : 'b' + i, suit))));
    [...X.A.cl, ...X.F.cl].forEach(k => add({ l: k.n, g: k.kind === 'interface' ? 'Interface' : k.kind === 'enum' ? 'Enum' : 'Class', o: 'c' })); if (d[0]) d[0].tps.forEach(n => add({ l: n, g: 'TypeParameter', o: 'c' }));
    S.J_SN.forEach(s => add({ l: s[0], g: 'Snippet', i: s[1], s: true, d: s[2], o: 'f' })); S.J_KW.forEach(k => add({ l: k, g: 'Keyword', o: 'e' }));
    for (const K of X.lib.s.values()) for (const k of K) if (!k.mere) add({ l: k.n, ps: X.importe(k) ? '' : ' ', g: k.kind === 'interface' ? 'Interface' : 'Class', r: k.pk, d: `${k.pk}.${k.n}`, o: X.importe(k) ? 'g' : k.pk === 'java.util' ? 'h' : 'i', edit: impEdit(X, k) });
    mots(m, vu).forEach(w => w !== mot && add({ l: w, g: 'Text', o: 'z' }));
    return { L };
  },
  sig(c, t, off) {
    const X = ctxJ(c, t), m = X.A.L.m; if (X.A.L.z[off - 1] === 2) return null; const a = appel(m, off); if (!a) return null; const av = m.slice(0, a.deb); let M;
    if (/\bnew\s+$/.test(av) || a.nom === 'this' || a.nom === 'super') { const d = dansJ(X, off)[0], k = X.cls(a.nom === 'this' ? d && d.n || '' : a.nom === 'super' ? d && d.ext && d.ext.n || 'Object' : a.nom); if (!k) return null; M = k.c.map(x => ({ ...x, n: a.nom === 'this' || a.nom === 'super' ? a.nom : k.n, ctor: true })); }
    else if (/\.\s*$/.test(av)) { const f = av.replace(/\s*$/, '').length - 1, r = typeJ(X, m.slice(recu(m, f), f), off); M = r ? uniq(membres(X, r.t)).filter(k => !k.ch && k.n === a.nom) : []; }
    else { M = []; for (const k of dansJ(X, off)) { if (k.m.some(y => y.pos === a.deb) || k.c.some(y => y.pos === a.deb)) return null; if (!M.length) M = uniq(membres(X, { n: k.n, a: [], d: 0 })).filter(y => !y.ch && y.n === a.nom); } }
    if (!M.length) return null; const L = M.map(k => ({ s: `${k.n}${psTxt(k.ps)}${k.ctor ? '' : ' : ' + tyJs(k.ty)}`, n: k.ps.length, va: k.ps.some(p => p.va) })).sort((x, y) => x.n - y.n), act = L.findIndex(s => s.n > a.arg || s.va); return { L, arg: a.arg, act: Math.max(act, 0) };
  },
  info(c, t, off, mot, a) {
    const X = ctxJ(c, t), m = X.A.L.m; if (X.A.L.z[off]) return null; const av = m.slice(0, a), call = /^\s*\(/.test(m.slice(a + mot.length)), mine = k => k.de && !k.de.lib && X.A.cl.includes(k.de) ? k.pos : null;
    const fmt = k => k.ch ? { c: `${tyJs(k.ty)} ${k.de ? k.de.n + '.' : ''}${k.n}`, pos: mine(k) } : { c: `${tyJs(k.ty)} ${k.de.n}.${k.n}${psTxt(k.ps)}`, x: k.de.lib ? `${k.de.pk}.${k.de.n}` : '', pos: mine(k) };
    if (/\.\s*$/.test(av)) { const f = av.replace(/\s*$/, '').length - 1, r = typeJ(X, m.slice(recu(m, f), f), a); if (r) { const n = call ? coupe(m.slice(m.indexOf('(', a) + 1, ferme(m, m.indexOf('(', a)))).length : 0, M = membres(X, r.t).filter(k => k.n === mot && !!k.ch === !call), k = M.find(k => k.ch || k.ps.length === n) || M[0]; if (k) return fmt(k); } }
    if (!call) { const v = locJ(X, Math.min(m.length, a + mot.length + 2)).concat(locJ(X, Math.max(0, ...X.A.cl.flatMap(k => [...k.m, ...k.c]).filter(k => k.a <= a && a < k.b).map(k => m.indexOf('{', k.a) + 1)))).filter(v => v.n === mot).pop(); if (v) return { c: `${tyJs(v.ty)} ${mot}`, pos: v.pos }; }
    for (const k of dansJ(X, a)) { const M = membres(X, { n: k.n, a: [], d: 0 }).filter(y => y.n === mot && !!y.ch === !call); if (M.length && !/\bnew\s+$/.test(av)) return fmt(M[0]); }
    const k = X.cls(mot); return k && /^[A-Z]/.test(mot) ? { c: `${k.kind} ${k.pk ? k.pk + '.' : ''}${k.n}${k.tps.length ? `<${k.tps.join(', ')}>` : ''}${k.ext ? ` extends ${tyJs(k.ext)}` : ''}`, x: call && k.c.length ? k.c.map(y => '`' + k.n + psTxt(y.ps) + '`').join('  \n') : '', pos: X.A.cl.includes(k) ? k.pos : null } : null;
  },
  plan(c, t) { return ctxJ(c, t).A.cl.flatMap(k => [{ n: k.n, g: k.kind === 'interface' ? 'Interface' : 'Class', a: k.a, b: k.fin + 1, pos: k.pos, f: [...k.c, ...k.m].filter(y => y.pos !== undefined).map(y => ({ n: `${y.n}${psTxt(y.ps)}`, g: 'Method', a: y.a, b: y.b, pos: y.pos })) }]); },
  erreurs(c, t) {
    const ex = c.ex, f = ex.fichier || 'TonCode.java', U = [{ name: f, src: t }]; if (ex.prelude) U.push({ name: 'fourni.java', src: ex.prelude }); if (ex.cache) U.push({ name: 'aide.java', src: ex.cache });
    return G.JavaInterp.run({ units: U, only: true, imports: ex.imports }).errors.filter(e => e.file === f && (t.trim() || e.line > 1)).map(e => ({ l: e.line, m: e.fr || e.msg.split('\n')[0], x: e.fr ? e.msg.split('\n')[0] : '' }));
  },
};

/* ---------- PHP ---------- */
const P_DOC = new Map(S.P_FN.map(x => [/^\w+/.exec(x[0])[0], x]));
function analyseP(t) {
  const L = lire(t, 'php'), m = L.m, A = { L, fn: new Map(), cl: new Map() };
  for (const x of m.matchAll(/\b(?:class|interface|trait)\s+(\w+)([^{;]*)\{/g)) {
    const deb = x.index + x[0].length, fin = ferme(m, deb - 1), pl = creux(m.slice(deb, fin)), e = /\bextends\s+(\w+)/.exec(x[2]), c = { n: x[1], ext: e && e[1], m: [], f: [], k: [], deb, fin, a: x.index, pos: x.index + x[0].indexOf(x[1], 5) };
    for (const y of pl.matchAll(/((?:(?:public|private|protected|static|final|abstract)\s+)*)function\s+&?(\w+)\s*(\([^{;]*)/g)) { const h = y[3].trim().replace(/\s+/g, ' '); c.m.push({ n: y[2], sig: y[2] + h, stat: /static/.test(y[1]), priv: /private|protected/.test(y[1]), pos: deb + y.index + y[0].indexOf(y[2], y[1].length + 8), a: deb + y.index, b: ferme(m, m.indexOf('{', deb + y.index)) + 1 }); if (y[2] === '__construct') for (const p of y[3].matchAll(/(public|private|protected)\s+(?:readonly\s+)?(\??[\w|]+\s+)?\$(\w+)/g)) c.f.push({ n: p[3], ty: (p[2] || '').trim(), priv: p[1] !== 'public' }); }
    for (const y of pl.matchAll(/((?:(?:public|private|protected|static|readonly|var)\s+)+)(\??[\w|\\]+\s+)?\$(\w+)/g)) if (!c.f.some(f => f.n === y[3])) c.f.push({ n: y[3], ty: (y[2] || '').trim(), stat: /static/.test(y[1]), priv: /private|protected/.test(y[1]), pos: deb + y.index + y[0].lastIndexOf('$') });
    for (const y of pl.matchAll(/\bconst\s+(?:\w+\s+)?(\w+)\s*=/g)) c.k.push({ n: y[1], pos: deb + y.index + y[0].indexOf(y[1], 5) });
    A.cl.set(c.n, c);
  }
  for (const x of m.matchAll(/\bfunction\s+&?(\w+)\s*(\([^{;]*)/g)) if (![...A.cl.values()].some(c => c.deb <= x.index && x.index < c.fin)) A.fn.set(x[1], { sig: x[1] + x[2].trim().replace(/\s+/g, ' '), pos: x.index + x[0].indexOf(x[1], 8), a: x.index, b: ferme(m, m.indexOf('{', x.index)) + 1 });
  return A;
}
function ctxP(c, t) { if (!c.fA) { c.fA = analyseP(''); for (const s of [c.ex.prelude, ...Object.entries(c.ex.files || {}).filter(([n]) => /\.php$/.test(n)).map(([, v]) => typeof v === 'string' ? v : v.data || '')]) if (s) { const a = analyseP(s); a.fn.forEach((v, k) => c.fA.fn.set(k, v)); a.cl.forEach((v, k) => c.fA.cl.set(k, v)); } } const A = c.ana(t); return { A, F: c.fA, g: (k, n) => A[k].get(n) || c.fA[k].get(n), tous: k => new Map([...c.fA[k], ...A[k]]) }; }
const dansP = (X, off) => [...X.A.cl.values()].find(c => c.deb <= off && off <= c.fin);
function typeP(X, e, off, prof = 0) {
  if (prof > 6) return null; let t = null; const net = s => (s || '').replace(/^\?/, '').split('|').filter(x => x !== 'null')[0] || null;
  for (const s of segs(e.trim())) {
    if (t === null) {
      if (s.neuf) t = s.neuf.replace(/^\\/, ''); else if (s.par !== undefined) t = typeP(X, s.par, off, prof + 1); else if (s.n === '$this' || s.n === 'self' || s.n === 'static') { const c = dansP(X, off); t = c && c.n; } else if (s.n === 'parent') { const c = dansP(X, off); t = c && c.ext; }
      else if (s.n && s.n[0] === '$' && !s.idx) {
        const m = X.A.L.m.slice(0, off), nm = s.n.replace('$', '\\$'), af = [...m.matchAll(new RegExp(nm + '\\s*=\\s*(?![=>])([^;]*)', 'g'))].pop(), pa = [...m.matchAll(new RegExp('(\\??[A-Z][\\w|\\\\]*)\\s+&?' + nm + '\\b', 'g'))].pop();
        if (af && (!pa || pa.index < af.index)) t = typeP(X, af[1], af.index, prof + 1); else if (pa) t = net(pa[1]); if (!t && s.n === '$pdo') t = 'PDO';
      } else if (s.n && s.call) { const f = X.g('fn', s.n), r = f && /\)\s*:\s*(\??[\w|]+)/.exec(f.sig); t = r && net(r[1]); } else if (s.n && /^[A-Z]/.test(s.n)) t = s.n;
    } else {
      const M = membresP(X, t), k = s.call ? M.m.find(k => k.n === s.n) : M.f.find(k => k.n === s.n); if (!k) return null;
      if (s.call) { const r = /\)\s*:\s*(\??[\w|]+)/.exec(k.sig); t = r && (r[1] === 'self' || r[1] === 'static' ? t : net(r[1])); }
      else { t = net(k.ty); if (!t) { const a = new RegExp('\\$this\\s*->\\s*' + s.n + '\\s*=\\s*([^;]*)').exec(X.A.L.m); t = a ? typeP(X, a[1], a.index, prof + 1) : null; } }
    }
    if (!t || s.idx) return null;
  }
  return t;
}
function membresP(X, n) {
  const o = { m: [], f: [], k: [] }, vu = new Set(); n = (n || '').replace(/^\\/, '');
  while (n && !vu.has(n)) { vu.add(n); const c = X.g('cl', n); if (c) { o.m.push(...c.m); o.f.push(...c.f); o.k.push(...c.k); n = c.ext; } else { const b = S.P_CL[n] || (/(Exception|Error|Throwable)$/.test(n) ? S.P_CL.Exception : null); if (b) o.m.push(...b.map(x => ({ n: /^\w+/.exec(x[0])[0], sig: x[0], x: x[2] }))); if (n === 'PDO') o.k.push(...S.P_PDO.map(k => ({ n: k }))); break; } }
  return o;
}
const fnP = (n, sig, x, g, o, suit) => ({ l: n, g, d: sig, x, i: suit ? n : /^\w+\(\s*\)/.test(sig) ? n + '()' : n + '($0)', s: !suit, hint: !suit && !/^\w+\(\s*\)/.test(sig), o });
const LP = {
  comp(c, t, off) {
    const X = ctxP(c, t), { m, z } = X.A.L, av = t.slice(0, off), htm = off === 0 ? !/^<\?/.test(t) : z[off - 1] === 3; let x;
    if (htm) {
      if ((x = /<(\/?)([\w]*)$/.exec(av))) { const L = [], fin = !/^\s*>/.test(t.slice(off)); if (x[1]) { const o = ouvertes(av.slice(0, x.index)); o.reverse().forEach((n, i) => L.push({ l: '/' + n, g: 'Property', i: n + (fin ? '>' : ''), f: n, o: String(i) })); } else { S.HTML.forEach(n => L.push({ l: n, g: 'Property', o: 'b' })); L.push({ l: '?php', g: 'Snippet', i: '?php $0 ?>', s: true, d: 'Code PHP', f: '?php', o: 'a' }, { l: '?=', g: 'Snippet', i: '?= $0 ?>', s: true, d: 'Afficher une valeur', f: '?=', o: 'a' }); } return { r: x[2].length, L }; }
      if ((x = /<(\?\w*)$/.exec(av))) return { r: x[1].length, L: [{ l: '?php', g: 'Snippet', i: '?php $0 ?>', s: true, d: 'Code PHP' }, { l: '?=', g: 'Snippet', i: '?= $0 ?>', s: true, d: 'Afficher une valeur' }] };
      if ((x = /<\w+(?:\s+[^<>]*)?\s([\w-]*)$/.exec(av)) && !/=\s*"[^"]*$/.test(x[0])) return { r: x[1].length, L: S.H_ATT.map(n => /^(checked|disabled|multiple|readonly|required|selected|autofocus)$/.test(n) ? { l: n, g: 'Property' } : { l: n, g: 'Property', i: `${n}="$0"`, s: true }) };
      x = /[\w!]*$/.exec(av)[0]; return x ? { r: x.length, L: [{ l: '<?php', g: 'Snippet', i: '<?php\n$0', s: true, d: 'Code PHP' }, { l: '!', g: 'Snippet', i: '<!DOCTYPE html>\n<html lang="fr">\n<head>\n\t<meta charset="UTF-8">\n\t<title>${1:Titre}</title>\n</head>\n<body>\n\t$0\n</body>\n</html>', s: true, d: 'Page HTML' }, ...S.HTML.filter(n => n.length > 1 && n === x.toLowerCase()).map(n => ({ l: n, g: 'Property', i: S.VIDE.has(n) ? `<${n}$1>$0` : `<${n}>$0</${n}>`, s: true, d: `<${n}>` }))] } : null;
    }
    if (off && z[off - 1] && !/["']/.test(t[off - 1])) return null;
    const mot = /[$\w]*$/.exec(m.slice(0, off))[0], a = off - mot.length, d = m.slice(0, a), suit = /^\w*\s*\(/.test(m.slice(off)), ic = dansP(X, off);
    if ((x = /(\?->|->|::)\s*$/.exec(d))) {
      const f = a - x[0].length, e = m.slice(recu(m, f), f), n = typeP(X, e, off), M = membresP(X, n), moi = ic && (ic.n === n || /^\s*(\$this|self|static|parent)\s*$/.test(e)), L = [];
      if (x[1] === '::') { M.k.forEach(k => L.push({ l: k.n, g: 'Constant', o: 'a' })); M.f.filter(k => k.stat).forEach(k => L.push({ l: '$' + k.n, g: 'Field', o: 'b' })); M.m.filter(k => k.stat || /parent|self|static/.test(e)).forEach(k => L.push(fnP(k.n, k.sig, k.x, 'Method', 'c', suit))); L.push({ l: 'class', g: 'Keyword', o: 'z' }); return { r: mot.length, L }; }
      M.f.filter(k => !k.stat && (moi || !k.priv)).forEach(k => L.push({ l: k.n, g: 'Field', d: k.ty, o: 'a' })); M.m.filter(k => !k.stat && (moi || !k.priv) && k.n !== '__construct').forEach(k => L.push(fnP(k.n, k.sig, k.x, 'Method', 'b', suit))); return { r: mot.length, L };
    }
    const L = [], vu = new Set(), add = o => { const k = o.l + (o.g === 'Snippet' ? '$' : ''); if (!vu.has(k)) { vu.add(k); L.push(o); } };
    /* variables de la fonction en cours, ou du reste du fichier */
    const bl = [...X.A.fn.values(), ...[...X.A.cl.values()].flatMap(c => c.m)].find(f => f.a < off && off <= f.b), zone = bl ? t.slice(bl.a, bl.b) : [...X.A.fn.values(), ...X.A.cl.values()].reduce((s, f) => s.slice(0, f.a) + ' '.repeat(Math.max(0, (f.b || f.fin) - f.a)) + s.slice(f.b || f.fin), t), dv = bl ? off - bl.a : off;
    for (const v of (zone.slice(0, Math.max(0, dv - mot.length)) + ' ' + zone.slice(dv)).match(/\$[A-Za-z_À-ÿ][\wÀ-ÿ]*/g) || []) if (v !== '$this' && !S.P_VAR.some(p => p[0] === v)) add({ l: v, g: 'Variable', d: typeP(X, v, off) || '', o: 'a' });
    if (bl && ic) add({ l: '$this', g: 'Variable', d: ic.n, o: 'a' }); S.P_VAR.forEach(([v, x]) => add({ l: v, g: 'Variable', x, o: 'b' }));
    if (mot[0] === '$') return { r: mot.length, L };
    if (/\bnew\s+$/.test(d)) { const p = S.P_CL.PDO[0]; L.length = 0; X.tous('cl').forEach(c => { const k = membresP(X, c.n).m.find(k => k.n === '__construct'); L.push(fnP(c.n, k ? c.n + k.sig.slice(11) : c.n + '()', '', 'Class', 'a', suit)); }); L.push(fnP('PDO', 'PDO' + p[0].slice(11), p[2], 'Class', 'b', suit), fnP('Exception', 'Exception(string $message)', '', 'Class', 'b', suit), fnP('DateTime', 'DateTime(string $date = "now")', '', 'Class', 'c', suit)); return { r: mot.length, L }; }
    X.tous('fn').forEach((f, n) => add(fnP(n, f.sig, '', 'Function', 'c', suit))); X.tous('cl').forEach(k => add({ l: k.n, g: 'Class', o: 'c' }));
    S.P_SN.forEach(s => add({ l: s[0], g: 'Snippet', i: s[1], s: true, d: s[2], o: 'e' })); S.P_KW.forEach(k => add({ l: k, g: 'Keyword', o: 'd' }));
    for (const [n, f] of P_DOC) add(fnP(n, f[0], f[2], 'Function', 'f', suit)); Object.keys(G.PhpInterp.LIB).forEach(n => !n.startsWith('__') && add({ l: n, g: 'Function', i: suit ? n : n + '($0)', s: !suit, o: 'g' }));
    ['PDO', 'PDOException', 'Exception'].forEach(n => add({ l: n, g: 'Class', o: 'f' }));
    mots(m.replace(/\$\w+/g, s => ' '.repeat(s.length)), vu).forEach(w => w !== mot && add({ l: w, g: 'Text', o: 'z' }));
    return { r: mot.length, L };
  },
  sig(c, t, off) {
    const X = ctxP(c, t), m = X.A.L.m; if (X.A.L.z[off - 1] > 1) return null; const a = appel(m, off); if (!a) return null; const d = m.slice(0, a.deb), x = /(\?->|->|::)\s*$/.exec(d); let s = null;
    if (x) { const f = a.deb - x[0].length, k = membresP(X, typeP(X, m.slice(recu(m, f), f), off)).m.find(k => k.n === a.nom); s = k && { s: k.sig, x: k.x }; }
    else if (/\bnew\s+$/.test(d)) { const k = membresP(X, a.nom).m.find(k => k.n === '__construct'); s = k && { s: a.nom + k.sig.slice(11), x: k.x }; }
    else if (!/\bfunction\s+$/.test(d)) { const f = X.g('fn', a.nom), b = P_DOC.get(a.nom); s = f ? { s: f.sig } : b ? { s: b[0], x: b[2] } : null; }
    return s ? { L: [s], arg: a.arg } : null;
  },
  info(c, t, off, mot, a) {
    const X = ctxP(c, t), m = X.A.L.m; if (X.A.L.z[off]) return null; const x = /(\?->|->|::)\s*$/.exec(m.slice(0, a)), w = mot.replace(/^\$/, '');
    if (x) { const f = a - x[0].length, n = typeP(X, m.slice(recu(m, f), f), a), M = membresP(X, n), k = M.m.find(k => k.n === mot), h = M.f.find(k => k.n === w); return k ? { c: `${n}::${k.sig}`, x: k.x, pos: X.A.cl.has(n) ? k.pos : null } : h ? { c: `${h.ty ? h.ty + ' ' : ''}$${w}`, x: `Propriété de ${n}`, pos: X.A.cl.has(n) ? h.pos : null } : null; }
    if (mot[0] === '$') { const p = S.P_VAR.find(p => p[0] === mot); if (p) return { c: mot, x: p[1] }; const ty = typeP(X, mot, a + mot.length + 400), i = m.search(new RegExp('\\$' + w + '\\b')); return { c: `${ty ? ty + ' ' : ''}${mot}`, pos: i >= 0 ? i : null }; }
    const f = X.g('fn', mot), b = P_DOC.get(mot), k = X.g('cl', mot); return f ? { c: 'function ' + f.sig, pos: X.A.fn.has(mot) ? f.pos : null } : b ? { c: b[0], x: b[2] } : k ? { c: `class ${k.n}${k.ext ? ' extends ' + k.ext : ''}`, pos: X.A.cl.has(mot) ? k.pos : null } : null;
  },
  plan(c, t) { const A = c.ana(t); return [...[...A.fn].map(([n, f]) => ({ n, g: 'Function', a: f.a, b: f.b, pos: f.pos })), ...[...A.cl.values()].map(k => ({ n: k.n, g: 'Class', a: k.a, b: k.fin + 1, pos: k.pos, f: k.m.map(y => ({ n: y.n, g: 'Method', a: y.a, b: y.b, pos: y.pos })) }))]; },
  erreurs(c, t) { try { new G.PhpInterp.Parser(t).program(); return []; } catch (e) { if (!e.line) throw e; return [{ l: e.line, m: e.fr || e.message, x: e.fr ? e.message : '' }]; } },
};
/* balises HTML ouvertes et pas encore fermées */
function ouvertes(h, tout) { const st = [], perdues = []; for (const x of h.replace(/<\?[\s\S]*?(\?>|$)/g, '').replace(/<!--[\s\S]*?-->/g, '').matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)(\/?)>/g)) { const n = x[2].toLowerCase(); if (x[1]) { const i = st.lastIndexOf(n); if (i >= 0) perdues.push(...st.splice(i).slice(1)); } else if (!S.VIDE.has(n) && !x[3].endsWith('/')) st.push(n); } return tout ? st.concat(perdues) : st; }

/* ---------- SQL ---------- */
const S_DOC = new Map(S.S_FN.map(x => [nomFn(x[0]), x]));
function tablesSql(c) { if (!c.tb) { c.tb = new Map(); for (const x of (c.ex.sql || '').matchAll(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?`?(\w+)`?\s*\(/gi)) { const o = x.index + x[0].length - 1, b = c.ex.sql.slice(o + 1, ferme(c.ex.sql, o)); c.tb.set(x[1], coupe(b).map(l => /^\s*`?(\w+)`?\s+(\w+(?:\([^)]*\))?)/.exec(l)).filter(y => y && !/^(PRIMARY|FOREIGN|KEY|UNIQUE|CONSTRAINT|INDEX)$/i.test(y[1])).map(y => ({ n: y[1], ty: y[2] }))); } } return c.tb; }
const LS = {
  comp(c, t, off) {
    const { m, z } = lire(t, 'sql'); if (off && z[off - 1] && !/["']/.test(t[off - 1])) return null; const T = tablesSql(c), mot = /\w*$/.exec(m.slice(0, off))[0], d = m.slice(0, off - mot.length), L = [], vu = new Set(), add = o => { if (!vu.has(o.l)) { vu.add(o.l); L.push(o); } };
    const req = m.slice(m.lastIndexOf(';', off - 1) + 1, (m.indexOf(';', off) + 1 || m.length + 1) - 1), al = new Map(), us = new Set(); for (const x of req.matchAll(/\b(?:FROM|JOIN|UPDATE|INTO|,)\s*`?(\w+)`?(?:\s+(?:AS\s+)?(\w+))?/gi)) if (T.has(x[1])) { us.add(x[1]); al.set(x[1], x[1]); if (x[2] && !S.S_KW.includes(x[2].toUpperCase())) al.set(x[2], x[1]); }
    let x; if ((x = /(\w+)\s*\.\s*$/.exec(d))) { const n = al.get(x[1]) || (T.has(x[1]) && x[1]); return { L: n ? T.get(n).map((k, i) => ({ l: k.n, g: 'Field', d: `${n}.${k.n} ${k.ty}`, o: String(i).padStart(2, '0') })) : [] }; }
    const apT = /\b(FROM|JOIN|UPDATE|INTO|TABLE)\s+$/i.test(d) || /\bFROM\s+[\w\s,`]*,\s*$/i.test(d);
    for (const [n, K] of T) { add({ l: n, g: 'Struct', d: `${n} (${K.map(k => k.n).join(', ')})`, o: apT ? 'a' : 'c' }); if (!apT) K.forEach(k => add({ l: k.n, g: 'Field', d: `${n}.${k.n} ${k.ty}`, o: us.has(n) ? 'a' : 'b' })); }
    al.forEach((n, a) => a !== n && a !== mot && add({ l: a, g: 'Variable', d: n, o: 'b' }));
    if (apT) return { L }; S.S_KW.forEach((k, i) => add({ l: k, g: 'Keyword', o: 'd' + String(i).padStart(2, '0') })); for (const [n, f] of S_DOC) add({ l: n, g: 'Function', d: f[0], x: f[2], i: /\(\)$/.test(f[0]) ? n + '()' : n + '($0)', s: true, hint: !/\(\)$/.test(f[0]), o: 'e' });
    S.S_SN.forEach(s => L.push({ l: s[0], g: 'Snippet', i: s[1], s: true, d: s[2], o: 'f' })); return { L };
  },
  sig(c, t, off) { const a = appel(lire(t, 'sql').m, off), f = a && S_DOC.get(a.nom.toUpperCase()); return f ? { L: [{ s: f[0], x: f[2] }], arg: a.arg } : null; },
  info(c, t, off, mot) { const f = S_DOC.get(mot.toUpperCase()), T = tablesSql(c); if (f) return { c: f[0], x: f[2] }; if (T.has(mot)) return { c: `${mot} (\n${T.get(mot).map(k => `    ${k.n} ${k.ty}`).join(',\n')}\n)`, x: 'Table' }; const L = [...T].flatMap(([n, K]) => K.filter(k => k.n === mot).map(k => `${n}.${k.n} ${k.ty}`)); return L.length ? { c: L.join('\n') } : null; },
  erreurs(c, t) {
    if (!t.replace(/--.*|#.*|\/\*[\s\S]*?\*\//g, '').trim()) return []; const e = G.Judge.runSqlTest(c.ex, t, c.ex.tests[0]).err; if (!e) return [];
    const n = /near '([\s\S]*)' at line/.exec(e.message), u = /(?:Unknown column|Table|Unknown table|Duplicate column name|Column) '([^']+)'/.exec(e.message), m = e.fr || e.message; let i = -1, l = 1;
    if (n) { l = n[1].trim() ? n[1].trim().length : 0; const s = t.trimEnd().replace(/;$/, ''); i = l ? t.indexOf(n[1].trim()) : s.length - 1; l = l ? Math.max(1, /^(\w+|\W)/.exec(n[1].trim())[0].length) : 1; }
    else if (u) { const w = u[1].replace(/^.*\./, ''); i = lire(t, 'sql').m.search(new RegExp('\\b' + w.replace(/\W/g, '\\$&') + '\\b')); l = w.length; }
    return [{ a: i < 0 ? 0 : i, b: i < 0 ? t.trimEnd().length : i + l, m, x: e.fr ? e.message : '' }];
  },
};

/* ---------- shell ---------- */
const SH_DOC = new Map(S.SH_CMD.map(x => [x[0], x])), fichiers = c => Object.keys(c.ex.files || {}), docSh = d => ({ d: `${d[0]} ${d[1]}`.trim(), x: d[2] });
const LH = {
  comp(c, t, off) {
    const li = t.slice(t.lastIndexOf('\n', off - 1) + 1, off), L = [], vu = new Set(), add = o => { const k = o.l + (o.g === 'Snippet' ? '$' : ''); if (!vu.has(k)) { vu.add(k); L.push(o); } }; let x; if (/(^|\s)#[^!]*$/.test(li) && !/\$#$/.test(li)) return null;
    const vars = new Set([...t.matchAll(/(?:^|[\s;(])([A-Za-z_]\w*)\+?=/g)].map(y => y[1])); for (const y of t.matchAll(/\b(?:for|read(?:\s+-\w+)*|local|declare(?:\s+-\w+)*)\s+([A-Za-z_]\w*)/g)) vars.add(y[1]);
    if ((x = /\$\{?(\w*)$/.exec(li)) && (li.slice(0, x.index).split("'").length % 2)) { const acc = /\{\w*$/.test(x[0]), f = acc && t[off] !== '}' ? '}' : ''; vars.forEach(v => add({ l: v, g: 'Variable', i: v + f, o: 'a' })); S.SH_VAR.forEach(([v, d]) => add({ l: v, g: 'Variable', i: v + f, d, o: 'b' })); return { r: x[1].length, L }; }
    if (((li.replace(/\\./g, '').match(/"/g) || []).length % 2) || (li.match(/'/g) || []).length % 2) return null;
    const cmd = /(?:^|[|;&(]|\bthen\b|\bdo\b|\belse\b|`)\s*([\w.\/]+)\s+[^|;&]*$/.exec(li);
    if ((x = /(?:^|\s)(-\w*)$/.exec(li)) && cmd) { const d = SH_DOC.get(cmd[1]); if (d) [...d[1].matchAll(/-\w+/g)].forEach(y => add({ l: y[0], g: 'Property', d: docSh(d).d, x: d[2] })); return { r: x[1].length, L }; }
    const mot = /[\w.\/-]*$/.exec(li)[0]; fichiers(c).forEach(f => add({ l: f, g: 'File', o: cmd ? 'a' : 'f' }));
    if (!cmd || /^(man|which|sudo|time|exec|if|while|until|elif|!)$/.test(cmd[1])) { S.SH_SN.forEach(s => add({ l: s[0], g: 'Snippet', i: s[1], s: true, d: s[2], o: 'c' })); S.SH_KW.forEach(k => add({ l: k, g: 'Keyword', o: 'd' })); for (const [n, d] of SH_DOC) add({ l: n, g: 'Function', ...docSh(d), o: 'b' }); for (const y of t.matchAll(/^\s*(?:function\s+)?(\w+)\s*\(\)/gm)) add({ l: y[1], g: 'Function', o: 'a' }); }
    mots(t, vu).forEach(w => w !== mot && add({ l: w, g: 'Text', o: 'z' })); return { r: mot.length, L };
  },
  info(c, t, off, mot) { const d = SH_DOC.get(mot); if (d) return { c: docSh(d).d, x: d[2] }; const f = (c.ex.files || {})[mot]; return f && typeof f === 'string' ? { c: f.split('\n').slice(0, 12).join('\n'), x: `Fichier ${mot}` } : null; },
  plan(c, t) { return [...t.matchAll(/^[ \t]*(?:function\s+)?(\w+)\s*\(\)\s*\{/gm)].map(x => ({ n: x[1], g: 'Function', a: x.index, b: ferme(t, x.index + x[0].length - 1) + 1, pos: x.index + x[0].indexOf(x[1]) })); },
  erreurs(c, t) { try { G.ShellSim.parseSh(t); return []; } catch (e) { if (!e.line) throw e; const a = /unexpected token `(.*)'/.exec(e.message), f = /matching `(.)/.exec(e.message); return [{ l: Math.min(e.line, t.trimEnd().split('\n').length), m: /end of file/.test(e.message) ? 'le script s\'arrête trop tôt : il manque la fin d\'un bloc (fi, done, esac ou })' : f ? `« ${f[1]} » ouvert et jamais fermé` : a ? `« ${a[1].replace('newline', 'fin de ligne')} » n'est pas attendu ici` : e.message, x: e.message, w: a ? a[1] : undefined }]; } },
};

/* ---------- makefile ---------- */
const LM = {
  comp(c, t, off) {
    const li = t.slice(t.lastIndexOf('\n', off - 1) + 1, off), L = [], vu = new Set(), add = o => { if (!vu.has(o.l + o.g)) { vu.add(o.l + o.g); L.push(o); } }, vars = [...t.matchAll(/^(\w+)\s*[:+?]?=/gm)].map(x => x[1]), cib = [...t.matchAll(/^([\w.\/-]+)\s*:(?!=)/gm)].map(x => x[1]); let x;
    if ((x = /\$\((\w*)$/.exec(li))) { vars.concat(['CC', 'CFLAGS']).forEach(v => add({ l: v, g: 'Variable', i: v + (t[off] === ')' ? '' : ')') })); return { r: x[1].length, L }; }
    if ((x = /\$([@<^*]?)$/.exec(li))) { S.MK_VAR.forEach(([v, d]) => add({ l: '$' + v, g: 'Variable', i: v, f: v, d })); vars.forEach(v => add({ l: `$(${v})`, g: 'Variable', i: `(${v})`, f: `(${v})` })); return { r: x[1].length, L }; }
    const mot = /[\w.\/%-]*$/.exec(li)[0]; fichiers(c).forEach(f => add({ l: f, g: 'File', o: 'a' })); fichiers(c).filter(f => /\.c$/.test(f)).forEach(f => add({ l: f.replace(/\.c$/, '.o'), g: 'File', o: 'b' })); cib.forEach(v => add({ l: v, g: 'Function', d: 'Cible', o: 'b' }));
    if (/^\t/.test(li)) ['gcc', 'rm', 'echo', 'mkdir', 'cp', 'mv'].forEach(n => add({ l: n, g: 'Function', ...docSh(SH_DOC.get(n)), o: '0' })); else S.MK_SN.forEach(s => add({ l: s[0], g: 'Snippet', i: s[1], s: true, d: s[2], o: 'c' })); vars.forEach(v => add({ l: v, g: 'Variable', o: 'd' })); return { r: mot.length, L };
  },
  info(c, t, off, mot) { const v = new RegExp(`^${mot.replace(/\W/g, '\\$&')}\\s*[:+?]?=\\s*(.*)$`, 'm').exec(t); return v ? { c: v[0], pos: v.index } : LH.info(c, t, off, mot); },
  plan(c, t) { return [...t.matchAll(/^([\w.\/%-]+)\s*:(?!=).*(?:\n\t.*)*/gm)].map(x => ({ n: x[1], g: 'Function', a: x.index, b: x.index + x[0].length, pos: x.index })); },
  erreurs(c, t) { const R = []; let regle = false; t.split('\n').forEach((l, i) => { if (/^ +\S/.test(l) && !/^ +#/.test(l) && regle) R.push({ l: i + 1, m: 'une commande commence par une tabulation, pas par des espaces', x: '*** missing separator.  Stop.' }); else if (l.trim() && !/^\t/.test(l)) regle = /^[^\s#=][^=]*:(?!=)/.test(l); }); return R; },
};

const LG = { c: LC, java: LJ, php: LP, sql: LS, sh: LH, make: LM }, ANA = { c: analyseC, java: analyseJ, php: analyseP };
G.Langages = { LG, ouvertes, lire, params, creer: (ex, lang) => ({ ex, lang, ana: ANA[lang] ? memo(ANA[lang]) : null }) };
})(typeof window !== 'undefined' ? window : globalThis);
