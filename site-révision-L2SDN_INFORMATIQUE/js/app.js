{
'use strict';
const D = window.EXOS || {}, C = window.COURS || {};
const SUBJ = ['sda', 'archi', 'php', 'java'].filter(k => D[k]);
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const app = $('#app'), root = document.documentElement;
const pl = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

/* ---------- données ---------- */
const LIST = {}, BYID = {};
for (const k of SUBJ) {
  const s = D[k]; s.key = k;
  LIST[k] = s.exos.map((e, i) => ({ e, i })).sort((a, b) => (a.e.niveau - b.e.niveau) || (a.i - b.i)).map(x => x.e);
  LIST[k].forEach((e, i) => { BYID[e.id] = { e, s, i }; });
}
const COURT = { php: 'PHP et SQL', java: 'Java' }; /* noms courts pour la barre latérale */
const court = k => COURT[k] || D[k].titre;

/* ---------- sauvegarde ---------- */
const KEY = 'l2sdn-v1';
/* faux si le navigateur bloque l'enregistrement : la progression ne dure alors que le temps de la visite */
const garde = (() => { try { localStorage.setItem('l2sdn-essai', '1'); localStorage.removeItem('l2sdn-essai'); return true; } catch (e) { return false; } })();
let st = { done: {}, code: {}, hints: {}, sol: {}, unlockAll: false, last: {}, lastK: '' };
const load = d => { try { const raw = localStorage.getItem(KEY); if (raw) Object.assign(st, JSON.parse(raw)); else if (d && d.store) Object.assign(st, d.store); } catch (e) { if (d && d.store) Object.assign(st, d.store); } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); return true; } catch (e) { return false; } };
const isDone = id => !!st.done[id];
const unlocked = (k, i) => st.unlockAll || i === 0 || isDone(LIST[k][i].id) || isDone(LIST[k][i - 1].id);
const prog = (k, lv) => { const l = LIST[k].filter(e => lv === undefined || e.niveau === lv); return { n: l.length, d: l.filter(e => isDone(e.id)).length }; };
const nextTodo = k => LIST[k].find((e, i) => !isDone(e.id) && unlocked(k, i)) || LIST[k][LIST[k].length - 1];
/* commencé = du code a été écrit, un indice ouvert ou la solution lue */
const started = e => { const c = st.code[e.id]; return !!st.hints[e.id] || !!st.sol[e.id] || (c !== undefined && c !== (e.type === 'quiz' ? '{}' : e.depart ?? '')); };
const state = (k, i) => { const e = LIST[k][i]; return isDone(e.id) ? 'done' : !unlocked(k, i) ? 'lock' : started(e) ? 'going' : 'todo'; };
const finished = k => { const p = prog(k); return p.d === p.n; };
const resume = k => { const r = BYID[st.last[k]]; return r && r.s.key === k && !isDone(r.e.id) && unlocked(k, r.i) ? r.e : nextTodo(k); };
let ui = {}; try { ui = JSON.parse(localStorage.getItem('l2sdn-ui') || '{}') || {}; } catch (e) {}
const saveUi = () => { try { localStorage.setItem('l2sdn-ui', JSON.stringify(ui)); } catch (e) {} };

/* ---------- icônes : même trait partout ---------- */
const ic = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {
  left: ic('<path d="M15 5l-7 7 7 7"/>'), right: ic('<path d="M9 5l7 7-7 7"/>'),
  panel: ic('<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M9.5 4.5v15"/>'),
  search: ic('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
  grid: ic('<path d="M4 6.5h3M4 12h3M4 17.5h3M11 6.5h9M11 12h9M11 17.5h9"/>'),
  book: ic('<path d="M5 5.5A2 2 0 017 3.500h12v13.500H7a2 2 0 00-2 2zM5 19a2 2 0 002 2h12v-4"/>'),
  file: ic('<path d="M13.500 3.500H7a2 2 0 00-2 2v13a2 2 0 002 2h10a2 2 0 002-2V9zM13.500 3.500V9H19"/>'),
  reset: ic('<path d="M4 4.500v5h5M4.600 9.500A8 8 0 114 13.500"/>'),
  copy: ic('<rect x="8.500" y="8.500" width="11.500" height="11.500" rx="2"/><path d="M15.500 5.500a2 2 0 00-2-2H6a2 2 0 00-2 2V13a2 2 0 002 2"/>'),
  auto: ic('<rect x="3.500" y="4.500" width="17" height="11.500" rx="2"/><path d="M9 20h6M12 16v4"/>'),
  sun: ic('<circle cx="12" cy="12" r="3.800"/><path d="M12 3v1.800M12 19.200V21M3 12h1.800M19.200 12H21M5.600 5.600l1.300 1.300M17.100 17.100l1.300 1.300M18.400 5.600l-1.300 1.300M6.900 17.100l-1.300 1.300"/>'),
  moon: ic('<path d="M20 14.200A8.300 8.300 0 019.800 4 8.300 8.300 0 1020 14.200z"/>'),
};
const TILE = {
  sda: '<circle cx="12" cy="6" r="2.300"/><circle cx="6.500" cy="17.500" r="2.300"/><circle cx="17.500" cy="17.500" r="2.300"/><path d="M11 8.200l-3.500 7.200M13 8.200l3.500 7.200"/>',
  archi: '<path d="M6 8l4.200 4L6 16M13 16.500h5.500"/>',
  php: '<ellipse cx="12" cy="6.500" rx="6" ry="2.500"/><path d="M6 6.500v11c0 1.400 2.700 2.500 6 2.500s6-1.100 6-2.500v-11M6 12c0 1.400 2.700 2.500 6 2.500s6-1.100 6-2.500"/>',
  java: '<path d="M5.500 10h10.500v5a4 4 0 01-4 4H9.500a4 4 0 01-4-4zM16 11.500h1a2.200 2.200 0 010 4.400h-1M8.800 4.500v2.500M12.700 4.500v2.500"/>',
};
const tile = (k, cls = '') => `<span class="tile ${k} ${cls}"><svg viewBox="0 0 24 24" aria-hidden="true">${TILE[k]}</svg></span>`;
/* états : un dessin par état, lisible aussi sans la couleur */
const gl = (lbl, d) => `<svg class="g" viewBox="0 0 16 16" role="img" aria-label="${lbl}">${d}</svg>`;
const GL = {
  todo: gl('À faire', '<circle cx="8" cy="8" r="6.200" fill="none" stroke="var(--faint)" stroke-width="1.500"/>'),
  lock: gl('Verrouillé', '<circle cx="8" cy="8" r="6.200" fill="none" stroke="var(--faint)" stroke-width="1.500" stroke-dasharray="2.200 2.670"/>'),
  going: gl('Commencé', '<circle cx="8" cy="8" r="6.200" fill="none" stroke="var(--go-d)" stroke-width="1.500"/><path d="M8 4.400a3.600 3.600 0 010 7.200z" fill="var(--go-d)"/>'),
  done: gl('Validé', '<circle cx="8" cy="8" r="7" fill="var(--ok-d)"/><path d="M4.900 8.300l2.100 2.100 4.100-4.500" fill="none" stroke="#fff" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/>'),
  ko: gl('Raté', '<circle cx="8" cy="8" r="7" fill="var(--bad-d)"/><path d="M5.600 5.600l4.800 4.800M10.400 5.600l-4.800 4.800" fill="none" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/>'),
};
const ETAT = { todo: 'À faire', lock: 'Verrouillé', going: 'Commencé', done: 'Validé' };
const pie = (d, n) => d === n ? GL.done : d === 0 ? GL.todo : gl(`${d} sur ${n}`, `<circle cx="8" cy="8" r="6.200" fill="none" stroke="var(--ok-d)" stroke-width="1.500"/><circle cx="8" cy="8" r="1.900" fill="none" stroke="var(--ok-d)" stroke-width="3.800" stroke-dasharray="${(d / n * 11.94).toFixed(2)} 11.940" transform="rotate(-90 8 8)"/>`);
const dots = n => `<span class="sig" role="img" title="Difficulté ${n} sur 5" aria-label="Difficulté ${n} sur 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'f' : ''}"></i>`).join('')}</span>`;

/* ---------- coloration ---------- */
const KW_C = new Set('if else for while do switch case default break continue return goto sizeof typedef struct union enum extern static const volatile register inline'.split(' '));
const TY_C = new Set('int char float double void long short unsigned signed size_t ssize_t pid_t bool FILE uint8_t int32_t uint32_t'.split(' '));
const CST_C = new Set('NULL EOF true false stdin stdout stderr EXIT_SUCCESS EXIT_FAILURE STDIN_FILENO STDOUT_FILENO STDERR_FILENO'.split(' '));
const KW_SH = new Set('if then else elif fi for while until do done case esac in function return exit local export shift break continue select'.split(' '));
const CMD_SH = new Set('echo printf read cd pwd ls cat grep egrep sed cut sort uniq wc head tail tr mkdir rmdir rm cp mv touch chmod date tar find test basename dirname seq expr sleep tee diff gcc make bash sh ps kill env which file stat'.split(' '));
function tok(src, re, f) { let out = '', last = 0, m; re.lastIndex = 0; while ((m = re.exec(src))) { if (m[0] === '') { re.lastIndex++; continue; } out += esc(src.slice(last, m.index)) + f(m); last = m.index + m[0].length; } return out + esc(src.slice(last)); }
const span = (c, s) => `<span class="${c}">${esc(s)}</span>`;
function hlC(src) {
  return tok(src, /(\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(^[ \t]*#[^\n]*)|(\b\d[\w.]*\b)|([A-Za-z_]\w*)/gm, m => {
    if (m[1]) return span('c', m[1]); if (m[2]) return span('s', m[2]); if (m[3]) return span('p', m[3]); if (m[4]) return span('n', m[4]);
    const w = m[5]; if (KW_C.has(w)) return span('k', w); if (TY_C.has(w) || /^[ta]_\w+$/.test(w)) return span('t', w); if (CST_C.has(w) || /^[A-Z][A-Z0-9_]{2,}$/.test(w)) return span('n', w); return esc(w);
  });
}
function hlSh(src) {
  return tok(src, /((?:^|(?<=\s))#[^\n]*)|('[^']*'?|"(?:\\.|[^"\\])*"?)|(\$\{[^}\n]*\}?|\$\(\(|\$\(|\$[\w#?@*!$-]?)|(\b\d+\b)|([A-Za-z_][\w-]*)/gm, m => {
    if (m[1]) return span('c', m[1]); if (m[2]) return span('s', m[2]); if (m[3]) return span('v', m[3]); if (m[4]) return span('n', m[4]);
    const w = m[5]; if (KW_SH.has(w)) return span('k', w); if (CMD_SH.has(w)) return span('t', w); return esc(w);
  });
}
function hlMake(src) {
  return src.split('\n').map(line => {
    if (/^\s*#/.test(line)) return span('c', line);
    let pre = '', rest = line;
    const sp = /^( +)(?=\S)/.exec(line);
    if (sp) { pre = `<span class="sp8" title="Ligne commençant par des espaces : make veut une vraie tabulation">${sp[1]}</span>`; rest = line.slice(sp[1].length); }
    else if (line.startsWith('\t')) { const m = /^\t+/.exec(line)[0]; pre = m.split('').map(() => '<span class="tb">\t</span>').join(''); rest = line.slice(m.length); }
    const tg = !pre && /^([^\t#=:]+):(?!=)/.exec(rest);
    let html;
    if (tg) html = span('tg', tg[1]) + ':' + hlMakeRest(rest.slice(tg[0].length));
    else html = hlMakeRest(rest);
    return pre + html;
  }).join('\n');
}
function hlMakeRest(s) { return tok(s, /(#[^\n]*)|(\$\([^)]*\)|\$\{[^}]*\}|\$[@<^?*+])|(\t)|\b(PHONY|wildcard|patsubst)\b/g, m => m[1] ? span('c', m[1]) : m[2] ? span('v', m[2]) : m[3] ? '<span class="tb">\t</span>' : span('k', m[4])); }
const KW_J = new Set('abstract assert break case catch class continue default do else enum extends final finally for if implements import instanceof interface native new package private protected public record return static super switch synchronized this throw throws transient try volatile while yield var'.split(' '));
const TY_J = new Set('int char float double void long short byte boolean'.split(' '));
function hlJava(src) {
  return tok(src, /(\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*)|("""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(@[A-Za-z]+)|(\b\d[\w.]*\b)|([A-Za-z_$]\w*)/g, m => {
    if (m[1]) return span('c', m[1]); if (m[2]) return span('s', m[2]); if (m[3]) return span('p', m[3]); if (m[4]) return span('n', m[4]);
    const w = m[5]; if (KW_J.has(w)) return span('k', w); if (TY_J.has(w)) return span('t', w); if (/^(true|false|null)$/.test(w) || /^[A-Z][A-Z0-9_]{2,}$/.test(w)) return span('n', w); if (/^[A-Z]/.test(w)) return span('t', w); return esc(w);
  });
}
const KW_P = new Set('if else elseif endif while endwhile for endfor foreach endforeach as do switch endswitch case default break continue return function class new try catch finally throw extends implements public private protected static const global include include_once require require_once isset unset empty list fn match use namespace and or instanceof interface abstract final'.split(' '));
const FN_P = new Set('echo print print_r var_dump die exit'.split(' ')), CST_P = new Set('true false null array string int float bool void mixed callable iterable'.split(' '));
function hlPhpIn(src) {
  return tok(src, /(\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|#(?!\[)[^\n]*)|("(?:\\[\s\S]|[^"\\])*"?|'(?:\\[\s\S]|[^'\\])*'?)|(\$\w+)|(\b\d[\w.]*\b)|([A-Za-z_]\w*)/g, m => {
    if (m[1]) return span('c', m[1]); if (m[2]) return span('s', m[2]); if (m[3]) return span('v', m[3]); if (m[4]) return span('n', m[4]);
    const w = m[5], l = w.toLowerCase(); if (KW_P.has(l)) return span('k', w); if (FN_P.has(l)) return span('p', w); if (CST_P.has(l) || /^[A-Z][A-Z0-9_]{2,}$/.test(w)) return span('n', w); if (/^[A-Z]/.test(w)) return span('t', w); return esc(w);
  });
}
const hlAttr = s => tok(s, /("[^"]*"?|'[^']*'?)|([\w-]+)(?==)/g, m => m[1] ? span('s', m[1]) : span('v', m[2]));
function hlHtml(src) { return tok(src, /(<!--[\s\S]*?(?:-->|$))|(<\/?[A-Za-z!][\w-]*)([^<>]*)(>?)/g, m => m[1] ? span('c', m[1]) : span('k', m[2]) + hlAttr(m[3]) + span('k', m[4])); }
function hlPhp(src) {
  if (!src.includes('<?')) return /^\s*</.test(src) ? hlHtml(src) : hlPhpIn(src); let out = '', last = 0, m; const re = /(<\?php\b|<\?=)([\s\S]*?)(\?>|$)/g, P = []; /* le PHP peut couper une balise HTML : on colore le HTML avec des jetons à la place */
  while ((m = re.exec(src))) { if (m[0] === '') break; out += src.slice(last, m.index) + '\uE000' + P.length + '\uE001'; P.push(span('p', m[1]) + hlPhpIn(m[2]) + (m[3] ? span('p', m[3]) : '')); last = m.index + m[0].length; } out += src.slice(last);
  return hlHtml(out).replace(/\uE000(\d+)\uE001/g, (_, i) => P[i]);
}
const KW_S = new Set('select from where and or not in is null like between order by group having limit offset insert into values update set delete join left right inner outer on as asc desc distinct create table primary key foreign references auto_increment default unique drop alter add column constraint if exists union all case when then else end database use index engine truncate'.split(' '));
const TY_S = new Set('int integer tinyint smallint bigint varchar char text date datetime time timestamp decimal float double boolean year enum'.split(' ')), FN_S = new Set('count sum avg min max concat upper lower length char_length now curdate round ifnull coalesce year month day datediff timestampdiff date_format last_insert_id substring replace trim abs floor ceil mod rand'.split(' '));
function hlSql(src) {
  return tok(src, /(--[^\n]*|#[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:''|\\.|[^'\\])*'?|"(?:\\.|[^"\\])*"?)|(`[^`]*`?)|(\b\d[\d.]*\b)|([A-Za-z_]\w*)/g, m => {
    if (m[1]) return span('c', m[1]); if (m[2]) return span('s', m[2]); if (m[3]) return esc(m[3]); if (m[4]) return span('n', m[4]);
    const w = m[5], l = w.toLowerCase(); if (FN_S.has(l) && /^\s*\(/.test(src.slice(m.index + w.length))) return span('p', w); if (KW_S.has(l)) return span('k', w); if (TY_S.has(l)) return span('t', w); return esc(w);
  });
}
const HL = { c: hlC, sh: hlSh, make: hlMake, php: hlPhp, html: hlHtml, sql: hlSql, java: hlJava };
const hl = (src, lang) => HL[lang] ? HL[lang](src) : esc(src);
const langOf = ex => ({ c: 'c', make: 'make', php: 'php', sql: 'sql', java: 'java' }[ex.type] || 'sh');
const extLang = f => ({ c: 'c', h: 'c', sh: 'sh', php: 'php', html: 'html', sql: 'sql', java: 'java' }[f.split('.').pop()] || 'txt');
const GENRE = { quiz: 'Quiz', make: 'Makefile', shell: 'Terminal', c: 'C', php: 'PHP', sql: 'SQL', java: 'Java' };

/* ---------- petites aides UI ---------- */
const mBox = $('#modal');
mBox.addEventListener('click', e => { if (e.target === mBox) mBox.close(); });
function modal(title, html, btns) {
  $('#mtitle').textContent = title; $('#mbody').innerHTML = html;
  const bx = $('#mbtns'); bx.innerHTML = '';
  /* reste : le bouton agit sans fermer ; off : désactivé au départ */
  btns.forEach(b => { const el = document.createElement('button'); el.textContent = b.t; if (b.id) el.id = b.id; el.disabled = !!b.off; if (b.pri) { el.className = 'pri'; el.autofocus = true; } el.onclick = () => { if (!b.reste) mBox.close(); if (b.f) b.f(el); }; bx.appendChild(el); });
  mBox.showModal();
}
/* act : [texte, fonction], un bouton qui disparaît avec le message */
function toast(t, act) {
  document.querySelectorAll('.toast').forEach(x => x.remove());
  const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = t; document.body.appendChild(el); setTimeout(() => el.remove(), act ? 8000 : 2200);
  if (act) { const b = document.createElement('button'); b.textContent = act[0]; b.onclick = () => { el.remove(); act[1](); }; el.appendChild(b); addEventListener('hashchange', () => el.remove(), { once: true }); }
}
async function copyText(t) { try { await navigator.clipboard.writeText(t); toast('Copié'); } catch (e) { toast('Copie refusée par le navigateur : sélectionne le texte à la main'); } }
const copyBtn = src => `<button class="ib copy" data-copy="${esc(src)}" aria-label="Copier" title="Copier">${ICON.copy}</button>`;
function codeBlock(src, lang, cls = '') { return `<div class="cbox"><pre class="${cls}"><code>${hl(src, lang)}</code></pre>${copyBtn(src)}</div>`; }
document.addEventListener('click', e => { const b = e.target.closest('[data-copy]'); if (b) copyText(b.getAttribute('data-copy')); });

/* étiquette au survol des niveaux, dans la vue d'ensemble */
const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; document.body.appendChild(tip);
document.addEventListener('pointerover', e => {
  const t = e.pointerType === 'mouse' && e.target.closest && e.target.closest('[data-tip]'); tip.hidden = !t; if (!t) return;
  tip.innerHTML = `${esc(t.dataset.tip)}<span>${esc(t.dataset.n)}</span>`; const r = t.getBoundingClientRect(), w = tip.offsetWidth / 2 + 8;
  tip.style.left = Math.min(innerWidth - w, Math.max(w, r.left + r.width / 2)) + 'px'; tip.style.top = r.top - 2 + 'px';
});

/* ---------- cadre : barre latérale, fil d'Ariane, thème ---------- */
const small = matchMedia('(max-width:859px)');
const drawer = on => root.classList.toggle('drawer', on);
function sidebar(k, lv) {
  const on = c => c ? ' class="on" aria-current="page"' : '';
  $('#nav').innerHTML = `<a href="#accueil"${on(!k)}>${ICON.grid}<span>Vue d'ensemble</span></a><h2>Matières</h2>` + SUBJ.map(x => {
    const p = prog(x);
    return `<a href="#${x}"${on(x === k && lv === undefined)}>${tile(x)}<span>${esc(court(x))}</span><span class="num" style="flex:none">${p.d}/${p.n}</span></a>` + (x !== k ? '' : `<ul class="arbo">${D[x].niveaux.map((n, i) => { const q = prog(x, i); return `<li><a href="#${x}/${i + 1}" title="${esc(n.titre)}"${on(i === lv)}><span>${esc(n.titre)}</span><span class="num" style="flex:none">${q.d}/${q.n}</span></a></li>`; }).join('')}</ul>`);
  }).join('');
}
/* parts : [texte, lien, matière] ; le dernier est la page ouverte */
function crumb(parts, act = '') {
  $('#crumb').innerHTML = parts.map(([t, h, k], i) => (i ? '<span class="sep">/</span>' : '') + (i === parts.length - 1 ? `<span aria-current="page">${esc(t)}</span>` : `<a href="${h}">${k ? tile(k) : ''}<span class="tx">${esc(t)}</span></a>`)).join('');
  $('#act').innerHTML = act;
  document.title = (parts.length > 1 || parts[0][1] ? parts[parts.length - 1][0] + ' · ' : '') + 'L2 SDN';
}
function frame() {
  $('#side-hide').innerHTML = $('#side-show').innerHTML = ICON.panel; $('#find-i').innerHTML = $('#pal-i').innerHTML = ICON.search;
  $('#side-hide').onclick = () => { if (small.matches) drawer(false); else { ui.side = root.dataset.side = 'closed'; saveUi(); $('#side-show').focus(); } };
  $('#side-show').onclick = () => { if (small.matches) drawer(true); else { delete ui.side; delete root.dataset.side; saveUi(); $('#side-hide').focus(); } };
  $('#scrim').onclick = () => drawer(false);
  const T = [['', 'auto', 'Thème du système'], ['light', 'sun', 'Thème clair'], ['dark', 'moon', 'Thème sombre']];
  const draw = () => { $('#theme').innerHTML = T.map(([v, i, l]) => `<button class="ib" data-v="${v}" aria-pressed="${(ui.theme || '') === v}" aria-label="${l}" title="${l}">${ICON[i]}</button>`).join(''); };
  $('#theme').onclick = e => { const b = e.target.closest('button'); if (!b) return; const v = b.dataset.v; if (v) ui.theme = root.dataset.theme = v; else { delete ui.theme; delete root.dataset.theme; } saveUi(); draw(); $(`#theme [data-v="${v}"]`).focus(); };
  draw();
}

/* ---------- recherche (Ctrl + K) ---------- */
const pal = $('#pal'), palQ = $('#pal-q'), palL = $('#pal-l');
const nu = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const INDEX = SUBJ.flatMap(k => LIST[k].map((e, i) => ({ k, i, t: e.titre, d: D[k].niveaux[e.niveau].titre, h: '#ex-' + e.id, q: nu([e.titre, D[k].niveaux[e.niveau].titre, GENRE[e.type], court(k)].join(' ')) })))
  .concat(SUBJ.flatMap(k => C[k] ? C[k].sections.map(s => ({ k, t: s.titre, d: 'Cours', h: `#cours-${k}/${s.id}`, q: nu(`${s.titre} cours ${court(k)}`) })) : []));
let palSel = 0;
function palDraw() {
  const mots = nu(palQ.value).split(/\s+/).filter(Boolean);
  const R = (mots.length ? INDEX.filter(x => mots.every(m => x.q.includes(m))).sort((a, b) => nu(b.t).startsWith(mots[0]) - nu(a.t).startsWith(mots[0])) : SUBJ.map(k => INDEX.find(x => x.h === '#ex-' + resume(k).id))).slice(0, 40);
  palSel = Math.max(0, Math.min(palSel, R.length - 1));
  palL.innerHTML = R.map((x, j) => `<li role="option" id="po${j}" aria-selected="${j === palSel}" data-h="${x.h}">${tile(x.k)}<span class="tt">${esc(x.t)}</span><small>${esc(x.d)}</small>${x.i === undefined ? ICON.book : GL[state(x.k, x.i)]}</li>`).join('') || `<li class="none">Aucun exercice ni chapitre pour « ${esc(palQ.value)} »</li>`;
  palQ.setAttribute('aria-activedescendant', R.length ? 'po' + palSel : ''); const s = palL.children[palSel]; if (s) s.scrollIntoView({ block: 'nearest' });
}
const palGo = li => { if (li && li.dataset.h) { pal.close(); location.hash = li.dataset.h; } };
const palOpen = () => { if (pal.open || mBox.open) return; drawer(false); palQ.value = ''; palSel = 0; palDraw(); pal.showModal(); palQ.focus(); };
palQ.oninput = () => { palSel = 0; palDraw(); };
palQ.onkeydown = e => { const n = palL.children.length; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); palSel = (palSel + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; palDraw(); } else if (e.key === 'Enter') { e.preventDefault(); palGo(palL.children[palSel]); } };
palL.onclick = e => palGo(e.target.closest('li'));
pal.onclick = e => { if (e.target === pal) pal.close(); };
$('#find').onclick = palOpen;
document.addEventListener('keydown', e => { if (e.defaultPrevented || e.target.closest?.('.monaco-editor')) return; /* dans l'éditeur, Ctrl + K appartient à Monaco */ if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); palOpen(); } else if (e.key === 'Escape') drawer(false); });

/* ---------- progression en un code : L2SDN-<JSON compressé, en base64 pour adresse>. ---------- */
/* réponse écrite = différente du point de départ */
const ecrit = e => { const c = st.code[e.id]; return c !== undefined && c !== (e.type === 'quiz' ? '{}' : e.depart ?? ''); };
const EXS = SUBJ.flatMap(k => LIST[k]);
const vierge = () => !EXS.some(e => isDone(e.id) || started(e));
async function flux(octets, transfo, max = 4e6) {
  const r = new Blob([octets]).stream().pipeThrough(transfo).getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > max) { r.cancel(); throw new Error('trop long'); } parts.push(value); }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
async function coder(avecRep) {
  const de = f => EXS.filter(f).map(e => e.id), o = { v: 1, d: de(e => isDone(e.id)), s: de(e => st.sol[e.id]), h: {}, l: st.last, k: st.lastK };
  EXS.forEach(e => { if (st.hints[e.id]) o.h[e.id] = st.hints[e.id]; });
  if (st.unlockAll) o.u = 1;
  if (avecRep) { o.c = {}; EXS.forEach(e => { if (ecrit(e)) o.c[e.id] = st.code[e.id]; }); }
  const z = await flux(new TextEncoder().encode(JSON.stringify(o)), new CompressionStream('deflate'), Infinity);
  let bin = ''; for (const x of z) bin += String.fromCharCode(x);
  return 'L2SDN-' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + '.';
}
/* rend une sauvegarde propre (exercices connus seulement) ou lève une erreur ; le format compressé contient sa propre somme de contrôle */
async function decoder(txt) {
  const m = txt.replace(/\s+/g, '').match(/L2SDN-([\w-]+)/); if (!m) throw new Error('pas un code');
  const bin = atob(m[1].replace(/-/g, '+').replace(/_/g, '/'));
  const o = JSON.parse(new TextDecoder().decode(await flux(Uint8Array.from(bin, c => c.charCodeAt(0)), new DecompressionStream('deflate'))));
  if (!o || o.v !== 1 || !Array.isArray(o.d)) throw new Error('version inconnue');
  const r = { done: {}, code: {}, hints: {}, sol: {}, unlockAll: !!o.u, last: {}, lastK: SUBJ.includes(o.k) ? o.k : '' }, d = new Set(o.d), s = new Set(o.s || []);
  const objet = t => { try { const q = JSON.parse(t); return !!q && typeof q === 'object' && !Array.isArray(q); } catch (e) { return false; } };
  EXS.forEach(e => {
    const c = o.c?.[e.id], h = Math.min(3, Math.floor(+o.h?.[e.id]) || 0);
    if (d.has(e.id)) r.done[e.id] = true;
    if (s.has(e.id)) r.sol[e.id] = true;
    if (h > 0) r.hints[e.id] = h;
    if (typeof c === 'string' && (e.type !== 'quiz' || objet(c))) r.code[e.id] = c;
  });
  SUBJ.forEach(k => { const x = o.l?.[k]; if (BYID[x]?.s.key === k) r.last[k] = x; });
  return { r, rep: !!o.c, inconnus: o.d.filter(x => !BYID[x]).length };
}
/* ajouter : rien ne recule ; une réponse d'ici n'est remplacée que si celle du code est validée et pas elle */
function fusion(r) {
  const n = { ...st, done: { ...st.done, ...r.done }, sol: { ...st.sol, ...r.sol }, hints: { ...st.hints }, code: { ...st.code }, last: { ...r.last, ...st.last }, unlockAll: st.unlockAll || r.unlockAll, lastK: st.lastK || r.lastK };
  EXS.forEach(e => {
    const i = e.id; if (r.hints[i]) n.hints[i] = Math.max(st.hints[i] || 0, r.hints[i]);
    if (r.code[i] !== undefined && (!ecrit(e) || (r.done[i] && !isDone(i)))) n.code[i] = r.code[i];
  });
  return n;
}
function exporter() {
  const rep = EXS.some(ecrit); let tour = 0;
  modal('Exporter ma progression', `<p>Colle ce code dans « Importer », sur un autre appareil ou un autre navigateur.</p><textarea class="code-t" id="xp" rows="5" readonly aria-label="Code de progression"></textarea>
  <div class="xp-l">${rep ? '<label class="sw-t"><input type="checkbox" role="switch" id="xp-r" checked>Inclure mes réponses</label>' : ''}<span class="num" id="xp-n"></span></div>`,
  [{ t: 'Fermer' }, { t: 'Copier', pri: true, reste: true, f: async b => {
    const t = $('#xp'); let ok = true;
    try { await navigator.clipboard.writeText(t.value); } catch (e) { t.select(); ok = document.execCommand('copy'); }
    b.textContent = ok ? 'Copié' : 'Sélectionné : Ctrl + C'; setTimeout(() => { b.textContent = 'Copier'; }, 2000);
  } }]);
  const draw = async () => { const n = ++tour, c = await coder(rep && $('#xp-r').checked); if (n !== tour || !$('#xp')) return; $('#xp').value = c; $('#xp-n').textContent = c.length.toLocaleString('fr-FR') + ' caractères'; };
  $('#xp').onclick = e => e.target.select(); if (rep) $('#xp-r').onchange = draw;
  draw();
}
function importer() {
  const ici = EXS.filter(e => isDone(e.id)).length, vide = vierge(); let lu = null, tour = 0;
  modal('Importer une progression', `<textarea class="code-t" id="ip" rows="4" placeholder="L2SDN-…" aria-label="Code de progression" spellcheck="false" autocapitalize="off" autocomplete="off" autofocus></textarea><div id="ip-r" role="status"><p>Colle le code obtenu avec « Exporter ».</p></div>`,
  [{ t: 'Annuler' }, { t: 'Importer', pri: true, id: 'ip-ok', off: true, f: () => {
    const avant = JSON.stringify(st), rempl = !vide && $('[name=ip-m]:checked').value === 'r';
    Object.assign(st, rempl || vide ? lu.r : fusion(lu.r));
    if (!save() && garde) { Object.assign(st, JSON.parse(avant)); save(); toast('Import impossible : la mémoire de ce navigateur est pleine'); return; }
    route(); toast('Progression importée', ['Annuler', () => { Object.assign(st, JSON.parse(avant)); save(); route(); }]);
  } }]);
  $('#ip').oninput = async e => {
    const t = e.target.value, n = ++tour, ok = $('#ip-ok'), box = $('#ip-r'); let x = null, err = false;
    if (t.trim()) try { x = await decoder(t); } catch (e) { err = true; }
    if (n !== tour) return;
    lu = x; ok.disabled = !x;
    if (!x) { box.innerHTML = err ? `<p class="msg">${GL.ko}<span>${/L2SDN-/.test(t.replace(/\s+/g, '')) ? 'Ce code est incomplet ou abîmé. Recopie-le en entier, jusqu\'au point final.' : 'Ce n\'est pas un code de progression : il commence par L2SDN-.'}</span></p>` : '<p>Colle le code obtenu avec « Exporter ».</p>'; return; }
    const nb = Object.keys(x.r.code).length;
    box.innerHTML = `<ul class="ip-l">${SUBJ.map(k => `<li>${tile(k)}<span>${esc(D[k].titre)}</span><span class="num">${LIST[k].filter(e => x.r.done[e.id]).length}/${LIST[k].length}</span></li>`).join('')}<li class="mute"><span>${x.rep ? pl(nb, 'réponse') + ` écrite${nb > 1 ? 's' : ''}` : 'Code sans les réponses écrites'}</span></li>${x.inconnus ? `<li class="mute"><span>${pl(x.inconnus, 'exercice')} de ce code n'existe${x.inconnus > 1 ? 'nt' : ''} pas ici</span></li>` : ''}</ul>`
      + (vide ? '' : `<fieldset class="ip-m"><legend>Tu as déjà une progression ici.</legend><label><input type="radio" name="ip-m" value="a" checked><span>Ajouter<small>Garde ce qui est ici. Une réponse validée remplace un brouillon.</small></span></label><label><input type="radio" name="ip-m" value="r"><span>Remplacer<small>Efface ce qui est ici${ici ? `, dont ${pl(ici, 'exercice')} validé${ici > 1 ? 's' : ''}` : ''}.</small></span></label></fieldset>`);
  };
}

/* ---------- vue d'ensemble ---------- */
const goBtn = k => { const nx = resume(k), begun = prog(k).d || started(nx); return finished(k) ? '' : `<a class="btn pri" href="#ex-${nx.id}">${begun ? 'Reprendre' : 'Commencer'}</a>`; };
const chip = n => `<span class="cnt">${n}</span>`;
const exRow = (k, i, sous) => { const e = LIST[k][i], s = state(k, i); return `<li class="${s}"><a href="#ex-${e.id}">${GL[s]}${sous ? '' : `<span class="ix num">${i + 1}</span>`}<span class="tt"><b>${esc(e.titre)}</b>${sous ? `<span>${esc(sous)}</span>` : ''}</span><span class="lang">${GENRE[e.type] || e.type}</span>${dots(e.diff || 1)}</a></li>`; };
let vueK = null; /* matière choisie dans la vue d'ensemble, gardée le temps de la visite */
function home() {
  const tot = SUBJ.map(k => prog(k)), d = tot.reduce((a, p) => a + p.d, 0), n = tot.reduce((a, p) => a + p.n, 0);
  const kk = D[st.lastK] && !finished(st.lastK) ? st.lastK : SUBJ.find(k => !finished(k)) || SUBJ[0];
  const cols = Math.max(...SUBJ.map(k => D[k].niveaux.length));
  const row = k => {
    const nx = resume(k), fin = finished(k), p = prog(k);
    const lv = D[k].niveaux.map((x, l) => { const q = prog(k, l); return `<a href="#${k}/${l + 1}" tabindex="-1" style="--c:${q.n}" data-tip="${esc(x.titre)}" data-n="${q.d}/${q.n}">${LIST[k].map((e, i) => e.niveau !== l ? '' : `<i class="tk ${state(k, i)} ${!fin && e === nx ? 'now' : ''}"></i>`).join('')}</a>`; }).join('');
    return `<div class="prow"><div class="who">${tile(k)}<div><b><a class="main" href="#${k}">${esc(D[k].titre)}</a></b><small>${fin ? 'Terminé' : `Suivant : <a class="nx" href="#ex-${nx.id}">${esc(nx.titre)}</a>`}</small></div></div><div class="lvs" aria-hidden="true">${lv}</div><span class="num">${p.d}/${p.n}</span></div>`;
  };
  const encours = SUBJ.flatMap(k => LIST[k].map((e, i) => [k, i])).filter(([k, i]) => state(k, i) === 'going');
  crumb([["Vue d'ensemble"]]);
  app.innerHTML = `<div class="page"><div class="phead"><div><h1>Vue d'ensemble</h1><p>${d} validé${d > 1 ? 's' : ''} sur ${n} exercices</p></div><div class="acts">${window.CompressionStream ? `<button id="imp">Importer</button>${vierge() ? '' : '<button id="exp">Exporter</button>'}` : ''}${goBtn(kk)}</div></div>
  <section class="card" aria-label="Progression" style="--cols:${cols}"><header><h2>Progression</h2><div class="legend"><span><i class="tk done"></i>Validé</span><span><i class="tk going"></i>Commencé</span><span><i class="tk todo now"></i>Suivant</span><span><i class="tk"></i>À faire</span></div></header>
    <div class="prow axis" aria-hidden="true"><span>Matière</span><div class="lvs">${Array.from({ length: cols }, (_, i) => `<span>${i ? '' : 'Niveau '}${i + 1}</span>`).join('')}</div><span class="num">Total</span></div>${SUBJ.map(row).join('')}</section>
  <section class="card" id="mat" aria-label="Cours et exercices"></section>
  ${encours.length ? `<section class="card"><header><h2>Commencés</h2>${chip(encours.length)}</header><ul class="list">${encours.slice(0, 8).map(([k, i]) => exRow(k, i, court(k))).join('')}</ul></section>` : ''}
  <p class="foot">${garde ? 'Ta progression et tes réponses restent dans ce navigateur.' : 'Ce navigateur bloque l\'enregistrement : exporte ta progression avant de fermer la page.'}</p></div>`;
  if ($('#imp')) $('#imp').onclick = importer; if ($('#exp')) $('#exp').onclick = exporter;
  /* une matière à la fois : ses chapitres de cours, puis ses niveaux d'exercices */
  const mat = $('#mat');
  const draw = k => {
    const p = prog(k), ch = C[k] ? C[k].sections : [];
    mat.innerHTML = `<header><div class="seg" role="group" aria-label="Matière">${SUBJ.map(x => `<button data-k="${x}" aria-pressed="${x === k}" aria-label="${esc(court(x))}">${tile(x)}<span class="nm">${esc(court(x))}</span></button>`).join('')}</div></header><div class="duo">
    ${ch.length ? `<div class="chs"><h2><a href="#cours-${k}">Cours</a>${chip(ch.length)}</h2><ul>${ch.map(s => { const [, n, t] = s.titre.match(/^(?:(\d+)\. )?(.*)$/s); return `<li><a href="#cours-${k}/${s.id}" title="${esc(t)}"><span class="ix num">${n || ''}</span><span class="tx">${esc(t)}</span></a></li>`; }).join('')}</ul></div>` : ''}
    <div class="nvs"><h2><a href="#${k}">Exercices</a>${chip(`${p.d}/${p.n}`)}</h2><ul>${D[k].niveaux.map((x, l) => { const q = prog(k, l); return `<li><a href="#${k}/${l + 1}" title="${esc(x.titre)}">${pie(q.d, q.n)}<span class="tx">${esc(x.titre)}</span><span class="num">${q.d}/${q.n}</span></a></li>`; }).join('')}</ul></div></div>`;
  };
  mat.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; vueK = b.dataset.k; draw(vueK); $(`[data-k=${vueK}]`, mat).focus(); };
  draw(vueK || kk);
}

/* ---------- page matière ---------- */
const subjHead = (k, tab) => `<div class="phead">${tile(k, 'lg')}<div><h1>${esc(D[k].titre)}</h1><p>${prog(k).d} validé${prog(k).d > 1 ? 's' : ''} sur ${pl(LIST[k].length, 'exercice')}</p></div>${goBtn(k)}</div>
  <nav class="tabs" aria-label="${esc(D[k].titre)}"><a href="#${k}"${tab === 'ex' ? ' aria-current="page"' : ''}>Exercices ${chip(LIST[k].length)}</a>${C[k] ? `<a href="#cours-${k}"${tab === 'cours' ? ' aria-current="page"' : ''}>Cours ${chip(C[k].sections.length)}</a>` : ''}</nav>`;
let filt = 'tous';
function subject(k) {
  const F = { tous: ['Tous', () => true], afaire: ['À faire', i => !isDone(LIST[k][i].id)], valides: ['Validés', i => isDone(LIST[k][i].id)] };
  crumb([[D[k].titre, '#' + k]]);
  app.innerHTML = `<div class="page">${subjHead(k, 'ex')}<div class="tools"><div class="seg" role="group" aria-label="Filtrer" id="filt"></div><label class="sw-t"><input type="checkbox" role="switch" id="unl" ${st.unlockAll ? 'checked' : ''}>Tout déverrouiller</label></div><div id="levs"></div></div>`;
  const draw = () => {
    $('#filt').innerHTML = Object.entries(F).map(([f, [t, ok]]) => `<button data-f="${f}" aria-pressed="${f === filt}">${t}<span class="num">${LIST[k].filter((e, i) => ok(i)).length}</span></button>`).join('');
    $('#levs').innerHTML = D[k].niveaux.map((n, l) => {
      const its = LIST[k].map((e, i) => i).filter(i => LIST[k][i].niveau === l && F[filt][1](i)), q = prog(k, l);
      return its.length ? `<section class="lev" id="niv-${k}-${l + 1}"><header>${pie(q.d, q.n)}<h2>${l + 1}. ${esc(n.titre)}</h2>${chip(`${q.d}/${q.n}`)}<p title="${esc(n.desc)}">${esc(n.desc)}</p></header><ul class="list">${its.map(i => exRow(k, i)).join('')}</ul></section>` : '';
    }).join('') || `<p class="empty">${filt === 'valides' ? 'Aucun exercice validé pour le moment.' : 'Tous les exercices sont validés.'}</p>`;
  };
  $('#filt').onclick = e => { const b = e.target.closest('button'); if (!b) return; filt = b.dataset.f; draw(); $(`#filt [data-f=${filt}]`).focus(); };
  $('#unl').onchange = e => { st.unlockAll = e.target.checked; save(); draw(); };
  draw();
}

/* ---------- éditeur ---------- */
/* Monaco (celui de VS Code) ; sur un écran tactile, ou s'il ne se charge pas, le champ simple plus bas */
function editor(host, o) {
  if (!window.Editeur || matchMedia('(pointer:coarse)').matches) return editorSimple(host, o);
  if (Editeur.pret) return Editeur.creer(host, o);
  let v = o.value, ed = null, err = null; const num = v.split('\n').map((_, i) => `<b>${i + 1}</b>`).join('');
  host.innerHTML = `<div class="edbody" aria-busy="true"><pre class="ln" aria-hidden="true">${num}</pre><div class="edw"><pre class="hl"><code>${hl(v, o.lang)}</code></pre></div></div>`;
  let clic = false; host.addEventListener('pointerdown', () => { clic = true; }, { once: true }); /* un clic pendant le chargement : le curseur y va dès que l'éditeur est prêt */
  const pose = f => { if (!host.isConnected) return; ed = f(host, { ...o, value: v }); if (err) ed.setErr(...err); if (clic) ed.focus(); };
  Editeur.charger().then(() => pose(Editeur.creer)).catch(e => { console.warn('Éditeur simple :', e); pose(editorSimple); });
  return { el: host, get value() { return ed ? ed.value : v; }, set(x) { if (ed) ed.set(x); else { v = x; o.onChange(x); } }, setErr(...a) { if (ed) ed.setErr(...a); else err = a; }, focus() { if (ed) ed.focus(); } };
}
function editorSimple(host, o) {
  host.innerHTML = `<div class="edbody"><pre class="ln" aria-hidden="true"></pre><div class="edw"><pre class="hl" aria-hidden="true"><code></code></pre><textarea id="code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Éditeur de code"></textarea></div></div>`;
  const ta = $('textarea', host), code = $('.hl code', host), ln = $('.ln', host), unit = o.lang === 'make' ? '\t' : '    ';
  let err = null;
  const paint = () => { code.innerHTML = hl(ta.value, o.lang) + '\n '; const n = ta.value.split('\n').length; let h = ''; for (let i = 1; i <= n; i++) h += `<b${i === err ? ' class="err"' : ''}>${i}</b>`; ln.innerHTML = h; };
  const insert = t => { ta.focus(); if (!document.execCommand || !document.execCommand('insertText', false, t)) { ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); } };
  ta.value = o.value; paint();
  ta.addEventListener('input', () => { err = null; paint(); o.onChange(ta.value); });
  ta.addEventListener('keydown', e => {
    const v = ta.value, s = ta.selectionStart, en = ta.selectionEnd;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); o.onRun(); return; }
    if (e.key === 'Escape') { ta.blur(); return; } /* Tab écrit une tabulation : Échap permet de sortir au clavier */
    if (e.key === 'Tab' && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      const ls = v.lastIndexOf('\n', s - 1) + 1;
      if (s === en && !e.shiftKey) { insert(unit); return; }
      let le = v.indexOf('\n', en - (en > s && v[en - 1] === '\n' ? 1 : 0)); if (le < 0) le = v.length;
      const block = v.slice(ls, le);
      const nb = e.shiftKey ? block.split('\n').map(l => l.startsWith('\t') ? l.slice(1) : l.replace(/^ {1,4}/, '')).join('\n') : block.split('\n').map(l => unit + l).join('\n');
      ta.setSelectionRange(ls, le); insert(nb); ta.setSelectionRange(ls, ls + nb.length); return;
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const ls = v.lastIndexOf('\n', s - 1) + 1, cur = v.slice(ls, s), ind = /^[\t ]*/.exec(cur)[0];
      const opens = /[{(\[]\s*$/.test(cur) || (o.lang === 'php' && /:\s*(\?>)?\s*$/.test(cur) && /\b(if|else|elseif|for|foreach|while|case|default)\b/.test(cur)) || (o.lang === 'sh' && /\b(then|do|else)\s*$/.test(cur)) || (o.lang === 'make' && /^[^\t#=]+:[^=]*$/.test(cur));
      e.preventDefault();
      const extra = opens ? (o.lang === 'make' && /^[^\t#=]+:/.test(cur) ? '\t' : unit) : '';
      if (opens && /^\s*[}\])]/.test(v.slice(en)) && o.lang !== 'make') { insert('\n' + ind + extra + '\n' + ind); const p = ls + cur.length + 1 + ind.length + extra.length; ta.setSelectionRange(p, p); }
      else insert('\n' + (o.lang === 'make' && !opens ? (ind.startsWith('\t') ? ind : '') : ind) + extra);
      return;
    }
    if (e.key === '}' && s === en) { const ls = v.lastIndexOf('\n', s - 1) + 1, cur = v.slice(ls, s); if (/^[ \t]+$/.test(cur)) { e.preventDefault(); const nd = cur.endsWith('\t') ? cur.slice(0, -1) : cur.replace(/ {1,4}$/, ''); ta.setSelectionRange(ls, s); insert(nd + '}'); } }
  });
  return {
    el: ta,
    get value() { return ta.value; },
    set(v) { ta.focus(); ta.select(); insert(v); ta.setSelectionRange(0, 0); ta.scrollTop = 0; },
    setErr(l) { err = l || null; paint(); },
    focus() { ta.focus(); },
  };
}

/* ---------- résultats ---------- */
function diffPre(got, exp) {
  const a = Judge.norm(got).split('\n'), b = Judge.norm(exp).split('\n');
  return a.map((l, i) => l !== b[i] ? `<span class="bad">${esc(l) || ' '}</span>` : esc(l)).join('\n') + (a.length < b.length ? '\n<span class="bad">(il manque ' + (b.length - a.length) + ' ligne' + (b.length - a.length > 1 ? 's' : '') + ')</span>' : '');
}
const showOut = s => s === '' || s == null ? '(rien n\'est affiché)' : s;
function termHtml(term) { return (term || []).map(([fd, s]) => fd === 2 ? `<span class="bad">${esc(s)}</span>` : esc(s)).join('') || '(rien n\'est affiché)'; }
/* aperçu d'une page HTML dans un cadre isolé (aucun script n'y est exécuté) */
function apercu(html, ex, lbl) {
  const css = n => (ex.files || {})[n.replace(/^(\.\.?\/)+/, '')]; let doc = html.replace(/<link\b[^>]*href=["']([^"']+\.css)["'][^>]*>/gi, (m, n) => css(n) ? `<style>${css(n)}</style>` : '');
  if (!/<style/i.test(doc)) doc = '<style>body{font:16px/1.5 system-ui,sans-serif;margin:14px;color:#111;background:#fff}table{border-collapse:collapse}td,th{border:1px solid #bbb;padding:4px 8px}</style>' + doc;
  return `<p class="lbl">${lbl}</p><iframe class="pv" sandbox="" title="${esc(lbl)}" srcdoc="${esc(doc)}"></iframe>`;
}
const tronque = s => s.length > 12000 ? s.slice(0, 12000) + '\n… (affichage coupé)' : s;
function etape(e, t, ex) {
  let h = e.titre ? `<p class="step">${e.ok ? GL.done : GL.ko}<span>${esc(e.titre)}</span></p>` : ''; if (e.vers) h += `<p class="lbl">Redirection vers</p><pre class="out">${esc(e.vers)}</pre>`;
  if (e.page && e.sortie.trim() && !e.vers) h += apercu(e.sortie, ex, 'Ta page dans le navigateur');
  const lab = e.page ? 'Code HTML produit' : 'Ce que ton code affiche';
  if (e.attendu !== undefined) h += `<div class="cols"><div><p class="lbl">${lab}</p><pre class="diff">${e.sortie ? diffPre(tronque(e.sortie), e.attendu) : '(rien n\'est affiché)'}</pre></div><div><p class="lbl">Ce qui est attendu</p><pre class="out">${esc(showOut(e.attendu))}</pre></div></div>`;
  else if (!e.vers) h += e.page ? `<details><summary class="plier">${lab}</summary><pre>${esc(showOut(e.sortie))}</pre></details>` : `<p class="lbl">Affichage</p><pre>${esc(showOut(e.sortie))}</pre>`;
  return h;
}
const fenetres = L => `<div class="sw">${L.join('')}</div>`;
function detail(t, ex) {
  let h = t.msgs.map(m => `<p class="msg">${t.ok ? GL.done : GL.ko}<span>${esc(m)}</span></p>`).join('');
  h += (t.notes || []).map(m => `<p class="msg info"><span>${esc(m)}</span></p>`).join('');
  if (t.compile) return h;
  if (t.etapes) h += t.etapes.map(e => etape(e, t, ex)).join('');
  if (t.fenetres && t.fenetres.length || t.fenetresAtt && t.fenetresAtt.length) h += `<div class="cols"><div><p class="lbl">Ta fenêtre</p>${t.fenetres.length ? fenetres(t.fenetres) : '<p class="mute">aucune</p>'}</div>${!t.ok && t.fenetresAtt ? `<div><p class="lbl">Fenêtre attendue</p>${fenetres(t.fenetresAtt)}</div>` : ''}</div>`;
  if (t.dialogues && t.dialogues.length) h += `<p class="lbl">Boîtes de dialogue ouvertes</p><pre class="out">${t.dialogues.map(d => esc(`[${d.k}] ${d.m}`)).join('\n')}</pre>`;
  if (ex.type === 'quiz') return h;
  if (t.cmd) h += `<p class="lbl">Commande lancée</p><pre class="out">$ ${esc(t.cmd)}</pre>`;
  if (t.args && t.args.length) h += `<p class="lbl">Arguments</p><pre class="out">./programme ${esc(t.args.join(' '))}</pre>`;
  if (t.entree) h += `<p class="lbl">Entrée tapée au clavier (stdin)</p><pre class="out">${esc(t.entree)}</pre>`;
  if (ex.type === 'make') {
    h += `<div class="cols"><div><p class="lbl">Ton terminal</p><pre>${esc(t.sortie)}</pre></div><div><p class="lbl">Avec la solution</p><pre class="out">${esc(t.attenduLog)}</pre></div></div>`;
  } else if (t.attendu !== undefined) {
    h += `<div class="cols"><div><p class="lbl">Ce que ton code affiche</p><pre class="diff">${t.sortie ? diffPre(t.sortie, t.attendu) : '(rien n\'est affiché)'}</pre></div><div><p class="lbl">Ce qui est attendu</p><pre class="out">${esc(showOut(t.attendu))}</pre></div></div>`;
  } else if (t.term) h += `<p class="lbl">Terminal</p><pre>${termHtml(t.term)}</pre>`;
  else if (t.sortie !== undefined && !t.etapes && !(ex.type === 'sql' && !t.sortie)) h += `<p class="lbl">${ex.type === 'sql' ? 'Résultat de ta requête' : 'Affichage'}</p><pre>${esc(showOut(t.sortie))}</pre>`;
  if (t.erreurs && !t.term) h += `<p class="lbl">Sortie d'erreur (stderr)</p><pre>${esc(t.erreurs)}</pre>`;
  if (t.attenduErr !== undefined && t.attenduErr) h += `<p class="lbl">Sortie d'erreur attendue</p><pre class="out">${esc(t.attenduErr)}</pre>`;
  if (t.tableMoi) h += t.tableAtt ? `<div class="cols"><div><p class="lbl">Table ${esc(t.tableNom)} après ton code</p><pre class="diff">${diffPre(t.tableMoi, t.tableAtt)}</pre></div><div><p class="lbl">Table ${esc(t.tableNom)} attendue</p><pre class="out">${esc(t.tableAtt)}</pre></div></div>` : `<p class="lbl">Table ${esc(t.tableNom)} après ton code</p><pre>${esc(t.tableMoi)}</pre>`;
  if (t.trace && t.trace.trim().split('\n').length > 1) h += `<details><summary class="plier">Trace complète de l'exception</summary><pre>${esc(t.trace)}</pre></details>`;
  if (t.apresCmd) h += `<div class="cols"><div><p class="lbl">Puis « ${esc(t.apresCmd)} » affiche</p><pre>${esc(showOut(t.apresOut))}</pre></div>${t.apresAttendu !== undefined ? `<div><p class="lbl">Attendu</p><pre class="out">${esc(showOut(t.apresAttendu))}</pre></div>` : ''}</div>`;
  if (t.code !== undefined && (ex.type === 'c' || ex.type === 'shell')) h += `<p class="mute">Code de retour : ${esc(t.code)}</p>`;
  if (t.procs && t.procs.length > 1) h += `<p class="lbl">Processus créés</p><div class="scroll"><table class="procs"><thead><tr><th>PID</th><th>Père</th><th>Fin</th><th>Code</th><th>exec</th></tr></thead><tbody>${t.procs.map(p => `<tr><td>${p.pid}</td><td>${p.ppid}</td><td>${esc(p.status)}</td><td>${p.code ?? ''}</td><td>${esc(p.exec || '')}</td></tr>`).join('')}</tbody></table></div>`;
  if (t.testCode) h += `<details><summary class="plier">Voir le code du test</summary>${codeBlock(t.testCode, langOf(ex))}</details>`;
  return h;
}
/* liste des tests, la même avant et après ; suite = lien vers l'exercice suivant quand tout passe */
function results(box, r, ex, suite) {
  const n = r.tests.length, ok = r.tests.filter(t => t.ok).length; let sel = r.ok ? -1 : r.tests.findIndex(t => !t.ok);
  const draw = () => {
    box.innerHTML = `<div class="res"><div class="sum" role="status">${r.ok ? GL.done : GL.ko}<span>${r.ok ? (n > 1 ? `Les ${n} tests passent` : 'Le test passe') : `${ok} test${ok > 1 ? 's' : ''} réussi${ok > 1 ? 's' : ''} sur ${n}`}</span>${r.ok ? suite : ''}</div>
      <ul class="tl">${r.tests.map((t, i) => `<li><button class="th" data-i="${i}" aria-expanded="${i === sel}">${t.ok ? GL.done : GL.ko}<span>${esc(t.nom)}</span>${ICON.right}</button>${i === sel ? `<div class="det">${detail(t, ex) || '<p class="mute">Rien à signaler.</p>'}</div>` : ''}</li>`).join('')}</ul></div>`;
    box.querySelectorAll('button.th').forEach(b => b.onclick = () => { const i = +b.dataset.i; sel = sel === i ? -1 : i; const y = box.scrollTop; draw(); box.scrollTop = y; $(`button.th[data-i="${i}"]`, box).focus({ preventScroll: true }); });
  };
  draw(); box.scrollTop = 0;
}
const attente = (ex, msg) => `<div class="res"><div class="sum" role="status"><span>${msg || 'Tests'}</span>${msg ? '' : chip(ex.tests.length)}</div><ul class="tl">${ex.tests.map(t => `<li><div class="th">${GL.todo}<span>${esc(t.nom)}</span></div></li>`).join('')}</ul></div>`;

/* tables d'une base, affichées dans « Déjà fourni » */
function tables(ex) {
  const db = Judge.base(ex.sql, ex.base); return [...db.T.keys()].filter(n => !ex.tables || ex.tables.includes(n)).map(n => { const t = Judge.tableDe(db, n); return `<p class="lbl">Table ${esc(n)} <span class="mute">(${t.rows.length} ligne${t.rows.length > 1 ? 's' : ''})</span></p><div class="scroll tb-sql"><table class="procs"><thead><tr>${t.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.slice(0, 40).map(r => `<tr>${r.map(v => `<td>${v === null ? '<i>NULL</i>' : esc(MiniSQL.show(v))}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${t.cols.length}">(table vide)</td></tr>`}</tbody></table></div>`; }).join('');
}

/* ---------- page exercice ---------- */
function exercise(id) {
  const ref = BYID[id];
  if (!ref) { sidebar(); crumb([["Vue d'ensemble", '#accueil'], ['Exercice introuvable']]); app.innerHTML = `<div class="locked"><h1>Exercice introuvable</h1><p>Le lien ne correspond à aucun exercice.</p><a class="btn pri" href="#accueil">Vue d'ensemble</a></div>`; return; }
  const { e: ex, s, i } = ref, k = s.key, L = LIST[k], prev = L[i - 1], next = L[i + 1], lvl = s.niveaux[ex.niveau];
  crumb([[s.titre, '#' + k, k], [lvl.titre, `#${k}/${ex.niveau + 1}`], [ex.titre]],
    `<span class="num">${i + 1}/${L.length}</span>` + [[prev, 'left', 'précédent'], [next, 'right', 'suivant']].map(([e, ico, mot]) => e ? `<a class="btn ib" href="#ex-${e.id}" aria-label="Exercice ${mot}" title="${esc(e.titre)}">${ICON[ico]}</a>` : `<button class="ib" disabled aria-label="Pas d'exercice ${mot}">${ICON[ico]}</button>`).join(''));
  if (!unlocked(k, i)) {
    const nt = nextTodo(k);
    app.innerHTML = `<div class="locked">${GL.lock}<h1>${esc(ex.titre)}</h1><p>Cet exercice s'ouvre quand « ${esc(prev.titre)} » est validé.</p><div class="row"><a class="btn pri" href="#ex-${nt.id}"><span class="tx">Aller à « ${esc(nt.titre)} »</span></a><button id="unl2">Tout déverrouiller</button></div></div>`;
    $('#unl2').onclick = () => { st.unlockAll = true; save(); exercise(id); };
    return;
  }
  st.last[k] = id; st.lastK = k; save();
  const lang = langOf(ex), quiz = ex.type === 'quiz';
  const fname = ex.type === 'shell' ? (ex.mode === 'script' ? ex.script : 'commande') : ex.type === 'make' ? (ex.fichier || 'makefile') : (ex.fichier || { php: 'exo.php', sql: 'requete.sql', java: 'TonCode.java' }[ex.type] || 'ton_code.c');
  let fourni = '';
  if (ex.prelude) fourni += `<p class="lbl">${ex.type === 'java' ? 'Ces classes existent déjà, tu peux les utiliser' : 'Ce code est déjà écrit au-dessus du tien'}</p>${codeBlock(ex.prelude, lang)}`;
  if (ex.sql) fourni += tables(ex);
  for (const [n, t] of Object.entries(ex.headers || {})) fourni += `<p class="lbl">${esc(n)}</p>${codeBlock(t, 'c')}`;
  for (const u of ex.units || []) fourni += `<p class="lbl">${esc(u.name)}</p>${codeBlock(u.text, 'c')}`;
  const shown = ex.montrer || Object.keys(ex.files || {});
  for (const f of shown) { const v = (ex.files || {})[f]; if (v === undefined) continue; const data = typeof v === 'string' ? v : v.data || ''; fourni += `<p class="lbl">${esc(f)}</p>${codeBlock(data, extLang(f))}`; }
  const ex1 = ex.exemple;
  const exemple = !ex1 ? '' : typeof ex1 === 'string' ? ex1 : `${ex1.avant ? `<p>${ex1.avant}</p>` : ''}${ex1.code ? `<p class="lbl">${esc(ex1.lbl || ({ c: 'Appel', java: 'Appel', php: 'Appel', sql: 'Requête' }[ex.type] || 'Commande'))}</p>${codeBlock(ex1.code, ex1.lang || lang)}` : ''}${ex1.page ? apercu(ex1.page, ex, 'Page obtenue') : ''}${ex1.sortie !== undefined ? `<p class="lbl">Affichage</p><pre class="out">${esc(ex1.sortie)}</pre>` : ''}${ex1.fenetre ? `<p class="lbl">Fenêtre obtenue</p>${fenetres(Judge.fenetres(ex1.fenetre, ex))}` : ''}${ex1.note ? `<p>${ex1.note}</p>` : ''}`;
  const hints = ex.indices || [];
  const suite = next ? `<a class="btn pri" href="#ex-${next.id}"><span class="tx">Suivant : ${esc(next.titre)}</span></a>` : `<a class="btn pri" href="#${k}">Retour à la liste</a>`;
  const lancer = `<button class="pri" id="run">${quiz ? 'Valider' : 'Lancer les tests<kbd aria-hidden="true">Ctrl ⏎</kbd>'}</button>`;
  app.innerHTML = `<div class="work"><div class="left">
    <h1>${esc(ex.titre)}</h1><div class="meta"><span id="etat"></span><span>${GENRE[ex.type] || ex.type}</span><span>${dots(ex.diff || 1)}Difficulté ${ex.diff || 1}/5</span></div>
    <div class="tabs" role="tablist" aria-label="Aide"><button role="tab" id="t-enonce" aria-controls="p-enonce">Énoncé</button><button role="tab" id="t-indices" aria-controls="p-indices">Indices <span class="cnt" id="nind"></span></button><button role="tab" id="t-sol" aria-controls="p-sol">Solution</button></div>
    <div id="p-enonce" role="tabpanel" aria-labelledby="t-enonce" class="prose">
      <section class="blk">${ex.consigne}</section>
      ${exemple ? `<section class="blk"><h2>Exemple</h2>${exemple}</section>` : ''}
      ${fourni ? `<details class="blk" ${ex.ouvrirFourni ?? ex.type === 'sql' ? 'open' : ''}><summary>${ex.type === 'shell' || ex.type === 'make' ? 'Fichiers présents dans le dossier' : ex.type === 'sql' ? 'Les tables de la base' : 'Déjà fourni'}</summary>${fourni}</details>` : ''}
    </div>
    <div id="p-indices" role="tabpanel" aria-labelledby="t-indices" hidden><ol class="hints" id="hints"></ol></div>
    <div id="p-sol" role="tabpanel" aria-labelledby="t-sol" class="prose" hidden></div>
  </div><div class="right ${quiz ? 'quiz' : ''}">
    ${quiz ? `<div class="edbar"><span class="file" id="qsum" role="status" style="font:500 14px var(--f)">${pl(ex.questions.length, 'question')}</span><span id="qnext"></span>${lancer}</div><div class="qs" id="quiz"></div>`
      : `<div class="ed"><div class="edbar"><span class="file">${ICON.file}${esc(fname)}</span><button class="ib" id="reset" aria-label="Réinitialiser le code" title="Réinitialiser le code">${ICON.reset}</button>${lancer}</div><div class="edhost" id="edh"></div></div><div id="res">${attente(ex)}</div>`}
  </div></div>`;

  /* onglets : flèches gauche et droite au clavier */
  const tabs = [...app.querySelectorAll('[role=tab]')];
  const tab = (t, foc) => { tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; }); if (foc) t.focus(); };
  tabs.forEach((t, j) => { t.onclick = () => tab(t); t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); tab(tabs[(j + d + tabs.length) % tabs.length], true); } }; });
  tab(tabs[0]);
  const etat = () => { const s = state(k, i); $('#etat').className = 'st-' + s; $('#etat').innerHTML = GL[s] + ETAT[s]; };
  etat();

  /* indices : trois jetons, à ouvrir dans l'ordre */
  const drawHints = () => {
    const used = st.hints[id] || 0, titles = ['Pour démarrer', 'Plus de détails', 'Presque la réponse'];
    $('#nind').textContent = `${used}/${hints.length}`;
    $('#hints').innerHTML = hints.map((h, j) => { const o = typeof h === 'object', t = esc(o ? h.t : titles[j] || `Indice ${j + 1}`); return `<li class="${j < used ? 'used' : j > used ? 'shut' : ''}"><div class="hh"><span class="coin">${j + 1}</span>${t}${j === used ? '<button id="ouvrir">Ouvrir</button>' : ''}</div>${j < used ? `<div class="prose">${o ? h.h : h}</div>` : ''}</li>`; }).join('');
    const b = $('#ouvrir'); if (b) b.onclick = () => { st.hints[id] = used + 1; save(); drawHints(); etat(); const n = $('#ouvrir'); if (n) n.focus({ preventScroll: true }); };
    hlIn($('#hints'));
  };
  drawHints();

  /* éditeur ou quiz */
  let ed = null, answers = {};
  if (quiz) {
    try { answers = JSON.parse(st.code[id] || '{}') || {}; } catch (e) { answers = {}; }
    drawQuiz(ex, answers, null);
  } else {
    let tmr = null;
    ed = editor($('#edh'), { ex, lang, nom: fname, value: st.code[id] ?? ex.depart ?? '', onChange: v => { clearTimeout(tmr); tmr = setTimeout(() => { st.code[id] = v; save(); if ($('#edh')?.contains(ed.el)) etat(); }, 300); }, onRun: () => { if (!$('#run').disabled) run(); } });
    $('#reset').onclick = () => modal('Réinitialiser le code ?', '<p>Ton code est remplacé par le code de départ. Ctrl + Z juste après pour revenir.</p>', [{ t: 'Annuler' }, { t: 'Réinitialiser', pri: true, f: () => { ed.set(ex.depart || ''); } }]);
  }
  const run = () => {
    const b = $('#run'); b.disabled = true; if (!quiz) $('#res').innerHTML = attente(ex, 'Exécution…');
    setTimeout(() => {
      let r;
      try { r = Judge.evaluate(ex, quiz ? answers : ed.value); }
      catch (err) { r = { ok: false, tests: [{ nom: 'Exécution', ok: false, msgs: ['Erreur inattendue du simulateur : ' + err.message] }] }; console.error(err); }
      if (!b.isConnected) return; /* on a changé de page entre-temps */
      b.disabled = false; b.classList.toggle('pri', !r.ok);
      if (r.ok) { st.done[id] = true; save(); sidebar(k, ex.niveau); }
      etat();
      if (quiz) { const j = r.tests.filter(t => t.ok).length; drawQuiz(ex, answers, r); $('#qsum').textContent = `${j} sur ${r.tests.length} juste${j > 1 ? 's' : ''}`; $('#qnext').innerHTML = r.ok ? suite : ''; }
      else { results($('#res'), r, ex, suite); ed.setErr(r.errLine, ((r.compile || (r.tests.find(t => !t.ok && t.errLine) || { msgs: [] }).msgs[0]) || '').replace(/^[^:]{0,60}ligne \d+[^:]*: /, '')); }
    }, 20);
  };
  $('#run').onclick = run;

  /* solution */
  const drawSol = () => {
    const box = $('#p-sol');
    if (!st.sol[id]) {
      const reste = hints.length - (st.hints[id] || 0);
      box.innerHTML = `<p>La solution ne valide pas l'exercice : il reste à faire passer les tests.${reste ? ` Tu as encore ${pl(reste, 'indice')} à ouvrir.` : ''}</p><button id="solb">Afficher la solution</button>`;
      $('#solb').onclick = () => { st.sol[id] = true; save(); drawSol(); etat(); }; return;
    }
    box.innerHTML = (quiz ? ex.questions.map((q, j) => `<p><span class="num">${j + 1}.</span> ${q.choix ? [].concat(q.bonne).map(b => q.choix[b]).join(' ; ') : esc(q.reponses[0])}</p>${q.pourquoi ? `<p class="mute">${q.pourquoi}</p>` : ''}`).join('') : codeBlock(ex.solution, lang) + '<p><button id="cpy">Mettre dans l\'éditeur</button></p>') + (ex.explication ? `<div>${ex.explication}</div>` : '');
    const c = $('#cpy'); if (c) c.onclick = () => { ed.set(ex.solution); toast('Solution placée dans l\'éditeur, Ctrl + Z pour revenir'); };
    if (quiz) drawQuiz(ex, answers, null, true);
    hlIn(box);
  };
  drawSol(); $('#t-sol').addEventListener('click', () => { if (!st.sol[id]) drawSol(); });
  hlIn($('#p-enonce'));
}
function drawQuiz(ex, answers, r, reveal) {
  const box = $('#quiz'); if (!box) return;
  const id = ex.id;
  box.innerHTML = ex.questions.map((q, j) => {
    const res = r ? r.tests[j] : null, a = answers[j], multi = q.choix && [].concat(q.bonne).length > 1;
    const body = q.choix ? q.choix.map((c, ci) => `<label><input type="${multi ? 'checkbox' : 'radio'}" name="q${j}" value="${ci}" ${[].concat(a ?? []).map(Number).includes(ci) ? 'checked' : ''}><span>${c}</span></label>`).join('') + (multi ? '<p class="multi">Plusieurs réponses possibles.</p>' : '')
      : `<input type="text" id="qa${j}" value="${esc(a ?? '')}" aria-label="Réponse à la question ${j + 1}" placeholder="Réponse" autocomplete="off" spellcheck="false">`;
    return `<div class="q"><p>${res ? (res.ok ? GL.done : GL.ko) : ''}<span class="num">${j + 1}.</span><span>${q.q}</span></p>${q.code ? codeBlock(q.code, q.lang || ex.lang || 'c') : ''}${body}${res && !res.ok && res.msgs.length ? `<p class="msg"><span>${res.msgs.map(esc).join(' ')}</span></p>` : ''}${(reveal || (r && r.ok)) && q.pourquoi ? `<p class="why">${q.pourquoi}</p>` : ''}</div>`;
  }).join('');
  box.querySelectorAll('input').forEach(inp => inp.addEventListener('input', () => {
    const j = +(inp.name ? inp.name.slice(1) : inp.id.slice(2)); const q = ex.questions[j];
    if (!q.choix) answers[j] = inp.value;
    else if ([].concat(q.bonne).length > 1) answers[j] = [...box.querySelectorAll(`input[name=q${j}]:checked`)].map(x => +x.value);
    else answers[j] = +inp.value;
    st.code[id] = JSON.stringify(answers); save();
  }));
  box.querySelectorAll('input[type=text]').forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') $('#run').click(); }));
  hlIn(box);
}
/* colore les blocs <pre><code class="c|sh|make|php|html|sql|java"> écrits dans les textes */
function hlIn(box) {
  if (!box) return;
  box.querySelectorAll('pre > code[class]').forEach(c => {
    if (c.dataset.done) return; const lang = c.className.replace('lang-', ''); if (!HL[lang]) return;
    const src = c.textContent; c.innerHTML = hl(src, lang); c.dataset.done = 1;
    const pre = c.parentElement; if (!pre.parentElement.classList.contains('cbox')) { const b = document.createElement('div'); b.className = 'cbox'; pre.replaceWith(b); b.appendChild(pre); b.insertAdjacentHTML('beforeend', copyBtn(src)); }
  });
}

/* ---------- cours ---------- */
let spy = null;
function course(k) {
  const c = C[k]; if (!c) return subject(k);
  crumb([[D[k].titre, '#' + k, k], ['Cours']]); document.title = `Cours : ${D[k].titre} · L2 SDN`;
  const liens = c.sections.map(s => `<a href="#cours-${k}/${s.id}">${esc(s.titre)}</a>`).join('');
  app.innerHTML = `<div class="page" style="padding-bottom:0">${subjHead(k, 'cours')}</div><div class="course"><article class="ctext"><details class="toc-m"><summary>Chapitres</summary>${liens}</details>${c.intro || ''}${c.sections.map(s => `<section id="${s.id}"><h2>${esc(s.titre)}</h2>${s.html}</section>`).join('')}</article>
  <nav class="toc" aria-label="Chapitres"><h2>Chapitres</h2>${liens}</nav></div>`;
  $('.toc-m').onclick = e => { if (e.target.closest('a')) $('.toc-m').open = false; };
  app.querySelectorAll('.ctext table').forEach(t => { if (!t.parentElement.classList.contains('tbl')) { const w = document.createElement('div'); w.className = 'tbl'; t.replaceWith(w); w.appendChild(t); } });
  hlIn(app);
  /* le sommaire suit la lecture */
  const links = [...app.querySelectorAll('.toc a')], secs = c.sections.map(s => document.getElementById(s.id)), vis = new Set();
  spy = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); const j = secs.findIndex(s => vis.has(s)); if (j < 0) return; links.forEach((a, x) => a.classList.toggle('on', x === j)); const t = $('.toc'); if (t && t.scrollHeight > t.clientHeight) t.scrollTop = links[j].offsetTop - t.clientHeight / 2; }, { root: small.matches ? null : app, rootMargin: '-60px 0px -65% 0px' });
  secs.forEach(s => spy.observe(s));
}

/* ---------- routeur : #accueil, #importer (ouvre l'import), #sda, #sda/3 (niveau), #cours-sda, #cours-sda/chapitre, #ex-identifiant ---------- */
let page = null;
function route() {
  const [h, sub] = decodeURIComponent((location.hash || '#accueil').slice(1)).split('/');
  const crs = h.startsWith('cours-') && D[h.slice(6)] ? h.slice(6) : null, mat = D[h] ? h : null;
  drawer(false); tip.hidden = true;
  if (mat) sidebar(mat, sub ? sub - 1 : undefined); else if (crs) sidebar(crs); else if (h.startsWith('ex-') && BYID[h.slice(3)]) sidebar(BYID[h.slice(3)].s.key, BYID[h.slice(3)].e.niveau); else sidebar();
  const meme = page === h && sub, cible = () => sub && document.getElementById(mat ? `niv-${mat}-${sub}` : sub);
  if (!meme || !cible()) {
    if (spy) { spy.disconnect(); spy = null; }
    if (window.Editeur) Editeur.fermer();
    if (mat && sub) filt = 'tous';
    if (h.startsWith('ex-')) exercise(h.slice(3)); else if (h === 'importer') { history.replaceState(null, '', '#accueil'); home(); importer(); } else if (crs) course(crs); else if (mat) subject(mat); else home();
    app.scrollTop = 0; window.scrollTo(0, 0); if (page !== null) app.focus({ preventScroll: true });
  }
  page = h === 'importer' ? 'accueil' : h;
  const c = cible(); if (c) c.scrollIntoView({ behavior: meme && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' });
}
function start(d) {
  load(d);
  window.claude?.hot?.snapshot?.(() => ({ store: st }));
  frame();
  window.addEventListener('hashchange', route);
  route();
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
