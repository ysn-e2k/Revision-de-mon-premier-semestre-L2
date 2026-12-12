/* Correcteur : exécute le code de l'étudiant sur les tests d'un exercice et compare
   avec la sortie attendue (donnée, ou calculée en exécutant la solution). */
(function (G) {
'use strict';
const CI = G.CInterp || require('./cinterp.js');
const SH = G.ShellSim || require('./shell.js');
const LB = CI.LBASE;
const need = (g, f) => G[g] || (typeof require === 'function' ? require(f) : null);
const SQ = need('MiniSQL', './sql.js'), PHP = need('PhpInterp', './phpinterp.js'), JV = need('JavaInterp', './javainterp.js');

const norm = s => String(s ?? '').replace(/\r/g, '').split('\n').map(l => l.replace(/[ \t]+$/, '')).join('\n').replace(/\n+$/, '');
const plur = (n, s, p) => n + ' ' + (n > 1 ? (p || s + 's') : s);
const solCache = new Map();

/* ---------- C ---------- */
function studentFile(ex) { return ex.fichier || 'ton_code.c'; }
function cConfig(ex, code, t) {
  const headers = Object.assign({}, ex.headers || {}, t.headers || {});
  const file = studentFile(ex);
  const units = t.units || ex.units;
  if (file.endsWith('.h')) {
    headers[file] = code;
    const parts = (units || []).slice();
    if (t.main || ex.main) parts.push({ name: 'test.c', text: t.main || ex.main });
    return { parts, headers, separate: parts.length > 1 };
  }
  if (units) return { parts: [{ name: file, text: code }, ...units, ...(t.main ? [{ name: 'test.c', text: t.main }] : [])], headers, separate: true };
  const parts = [];
  if (ex.prelude) parts.push({ name: 'fourni.c', text: ex.prelude });
  parts.push({ name: file, text: code });
  if (ex.cache) parts.push({ name: 'aide.c', text: ex.cache });
  if (t.main || ex.main) parts.push({ name: 'test.c', text: t.main || ex.main });
  return { parts, headers, separate: false };
}
function runCTest(ex, code, t) {
  const cfg = cConfig(ex, code, t);
  const opts = { headers: cfg.headers, separate: cfg.separate, stdin: t.stdin || '', args: t.args || [], argv0: t.argv0 || ex.argv0 || './programme', files: Object.assign({}, ex.files || {}, t.files || {}), programs: Object.assign({}, ex.programs || {}, t.programs || {}), env: t.env, maxSteps: t.maxSteps || ex.maxSteps };
  return SH.runC(cfg.parts, opts);
}
function where(line, files) { const f = files[Math.floor(line / LB)] || ''; return { file: f, line: line % LB }; }
function placeTxt(file, line, ex) {
  if (file === studentFile(ex)) return `ligne ${line} de ton code`;
  if (file === 'test.c') return `ligne ${line} du code de test`;
  if (file === 'fourni.c') return `ligne ${line} du code fourni`;
  return `ligne ${line} de ${file}`;
}
function solC(ex, i) {
  const k = ex.id + '#' + i;
  if (!solCache.has(k)) solCache.set(k, runCTest(ex, ex.solution, ex.tests[i]));
  return solCache.get(k);
}
function procSummary(r) {
  return (r.procs || []).map(p => ({ pid: p.pid, ppid: p.ppid, status: p.status, code: p.code, exec: p.execPath ? `${p.execPath}${p.execArgv ? ' (' + p.execArgv.join(' ') + ')' : ''}` : null, error: p.error ? p.error.message : null }));
}
function checkC(ex, code, t, i) {
  const res = { nom: t.nom, ok: true, msgs: [], testCode: t.main || null, entree: t.stdin || null, args: t.args || null };
  const r = runCTest(ex, code, t);
  if (r.compileError) {
    const e = r.compileError;
    res.ok = false; res.compile = true;
    res.msgs.push(`Erreur de compilation, ${placeTxt(e.file, e.lineNo, ex)} : ${e.message}`);
    if (e.file === studentFile(ex)) res.errLine = e.lineNo;
    return res;
  }
  res.sortie = r.out; res.erreurs = r.err; res.code = r.code; res.procs = procSummary(r);
  if (r.error) {
    res.ok = false;
    const e = r.error; res.msgs.push(`Erreur pendant l'exécution, ${placeTxt(e.file, e.lineNo, ex)} : ${e.message}`);
    if (e.file === studentFile(ex)) res.errLine = e.lineNo;
  }
  let exp = t.attendu, expErr = t.err;
  if (exp === undefined || (t.compareErr && expErr === undefined)) {
    const s = solC(ex, i);
    if (exp === undefined) exp = s.out;
    if (t.compareErr && expErr === undefined) expErr = s.err;
  }
  if (t.ignoreOut !== true && norm(r.out) !== norm(exp)) { res.ok = false; res.attendu = exp; res.msgs.push(`L'affichage n'est pas celui attendu.`); }
  if (expErr !== undefined && norm(r.err) !== norm(expErr)) { res.ok = false; res.attenduErr = expErr; res.msgs.push(`Les messages d'erreur (stderr) ne sont pas ceux attendus.`); }
  if (t.code !== undefined && r.code !== t.code && !r.error) { res.ok = false; res.msgs.push(`Le programme doit se terminer avec le code ${t.code} (return ${t.code} ou exit(${t.code})), il a renvoyé ${r.code}.`); }
  const fuites = t.fuites ?? ex.fuites;
  if (fuites && !r.error && r.leaks && r.leaks.length) {
    res.ok = false;
    const tot = r.leaks.reduce((s, l) => s + l.size, 0);
    const lines = [...new Set(r.leaks.map(l => { const w = where(l.line, r.progFiles || []); return placeTxt(w.file, w.line, ex); }))];
    res.msgs.push(`Fuite mémoire : ${plur(r.leaks.length, 'bloc')} (${tot} octets) jamais libéré${r.leaks.length > 1 ? 's' : ''}, alloué${r.leaks.length > 1 ? 's' : ''} par le malloc ${lines.join(', ')}. Chaque malloc doit avoir son free.`);
  }
  if (t.nbProcs !== undefined && !r.error) { const n = (r.procs || []).length; if (n !== t.nbProcs) { res.ok = false; res.msgs.push(`Il devrait y avoir ${plur(t.nbProcs, 'processus', 'processus')} en tout, ton programme en a créé ${n}.`); } }
  if (t.verif && !r.error) { const m = t.verif(r, { CI, SH }); if (m) { res.ok = false; res.msgs.push(m); } }
  return res;
}

/* ---------- shell ---------- */
function snapshot(fs, skip) {
  const o = {};
  for (const k of fs.tree(SH.HOME)) { if (k === skip) continue; const nd = fs.get(k); o[k.slice(SH.HOME.length + 1)] = nd.type === 'dir' ? { dir: true, mode: nd.mode } : { data: nd.data, mode: nd.mode }; }
  return o;
}
const relName = k => k.startsWith('archi_sys/') ? k.slice(10) : '~/' + k;
function fsDiff(a, b, droits) {
  const msgs = [];
  for (const k of Object.keys(b)) if (!(k in a)) msgs.push(`${b[k].dir ? 'dossier' : 'fichier'} manquant : ${relName(k)}`);
  for (const k of Object.keys(a)) if (!(k in b)) msgs.push(`${a[k].dir ? 'dossier' : 'fichier'} en trop : ${relName(k)}`);
  for (const k of Object.keys(a)) if (k in b) {
    if (!!a[k].dir !== !!b[k].dir) msgs.push(`${relName(k)} devrait être un ${b[k].dir ? 'dossier' : 'fichier'}`);
    else if (!a[k].dir && a[k].data !== b[k].data) msgs.push(`contenu différent : ${relName(k)}`);
    if (droits && a[k].mode !== b[k].mode) msgs.push(`droits différents sur ${relName(k)} : ${(a[k].mode & 0o777).toString(8)} au lieu de ${(b[k].mode & 0o777).toString(8)}`);
  }
  return msgs.slice(0, 8);
}
function runShTest(ex, code, t) {
  const fs = new SH.VFS(Object.assign({}, ex.files || {}, t.files || {}));
  let src = code;
  if (ex.mode === 'script') {
    const p = SH.CWD0 + '/' + ex.script; fs.write(p, code, false); fs.get(p).mode = ex.nonExec ? 0o644 : 0o755;
    src = t.cmd;
  } else if (t.avant) src = t.avant + '\n' + code;
  const r = SH.runShell(src, { fs, stdin: t.stdin || '', programs: ex.programs });
  const apres = t.apres ? SH.runShell(t.apres, { fs, programs: ex.programs }) : null;
  return { r, fs, snap: snapshot(fs, ex.mode === 'script' ? SH.CWD0 + '/' + ex.script : null), apres };
}
function solSh(ex, i) { const k = ex.id + '#' + i; if (!solCache.has(k)) solCache.set(k, runShTest(ex, ex.solution, ex.tests[i])); return solCache.get(k); }
function checkSh(ex, code, t, i) {
  const res = { nom: t.nom, ok: true, msgs: [], cmd: ex.mode === 'script' ? t.cmd : null, entree: t.stdin || null };
  const me = runShTest(ex, code, t), sol = solSh(ex, i);
  res.sortie = me.r.out; res.erreurs = me.r.err; res.code = me.r.code; res.term = me.r.term;
  const verif = t.verif || ['out', 'code'];
  const expOut = t.attendu !== undefined ? t.attendu : sol.r.out;
  const nf = t.normaliser || (x => x);
  if (verif.includes('out') && norm(nf(me.r.out)) !== norm(nf(expOut))) { res.ok = false; res.attendu = expOut; res.msgs.push(`L'affichage n'est pas celui attendu.`); }
  if (verif.includes('code') && me.r.code !== sol.r.code) { res.ok = false; res.msgs.push(`Code de retour ($?) : ${me.r.code} au lieu de ${sol.r.code}.`); }
  if (verif.includes('err')) {
    if (t.errExact ? norm(me.r.err) !== norm(sol.r.err) : (!!norm(me.r.err) !== !!norm(sol.r.err))) { res.ok = false; res.attenduErr = sol.r.err; res.msgs.push(norm(sol.r.err) ? `Un message d'erreur doit être affiché sur la sortie d'erreur (>&2).` : `Il ne doit pas y avoir de message d'erreur.`); }
  }
  if (verif.includes('fs')) { const d = fsDiff(me.snap, sol.snap, t.droits); if (d.length) { res.ok = false; res.msgs.push(...d.map(x => 'Dossier de travail : ' + x)); } }
  if (t.apres) { res.apresCmd = t.apres; res.apresOut = me.apres.out + me.apres.err; if (norm(me.apres.out) !== norm(sol.apres.out)) { res.ok = false; res.apresAttendu = sol.apres.out; res.msgs.push(`Après coup, « ${t.apres} » n'affiche pas ce qui est attendu.`); } }
  if (t.verifFn) { const m = t.verifFn(me, sol); if (m) { res.ok = false; res.msgs.push(m); } }
  return res;
}

/* ---------- make ---------- */
function runMakeTest(ex, code, t) {
  const fs = new SH.VFS(Object.assign({}, ex.files || {}, t.files || {}));
  fs.write(SH.CWD0 + '/' + (ex.fichier || 'makefile'), code, false);
  let r = null, before = null; const log = [];
  t.cmds.forEach((c, k) => {
    if (k === t.cmds.length - 1) { before = new Map(); for (const p of fs.tree(SH.CWD0)) before.set(p, fs.get(p).mtime); }
    r = SH.runShell(c, { fs }); log.push('$ ' + c + '\n' + r.out + r.err);
  });
  const present = fs.tree(SH.CWD0).map(p => p.slice(SH.CWD0.length + 1)).sort();
  const changed = fs.tree(SH.CWD0).filter(p => fs.get(p).type === 'file' && before.get(p) !== fs.get(p).mtime).map(p => p.slice(SH.CWD0.length + 1)).sort();
  const apres = t.apres ? SH.runShell(t.apres, { fs }) : null;
  return { r, log: log.join(''), present, changed, apres };
}
function solMake(ex, i) { const k = ex.id + '#' + i; if (!solCache.has(k)) solCache.set(k, runMakeTest(ex, ex.solution, ex.tests[i])); return solCache.get(k); }
function checkMake(ex, code, t, i) {
  const res = { nom: t.nom, ok: true, msgs: [], cmd: t.cmds.join(' ; ') };
  const me = runMakeTest(ex, code, t), sol = solMake(ex, i);
  res.sortie = me.log; res.code = me.r.code; res.attenduLog = sol.log;
  if ((me.r.code === 0) !== (sol.r.code === 0)) { res.ok = false; res.msgs.push(sol.r.code === 0 ? `« ${t.cmds[t.cmds.length - 1]} » a échoué (code ${me.r.code}) : lis le message de make ci-dessous.` : `« ${t.cmds[t.cmds.length - 1]} » aurait dû échouer.`); }
  const miss = sol.present.filter(x => !me.present.includes(x)), extra = me.present.filter(x => !sol.present.includes(x));
  if (miss.length) { res.ok = false; res.msgs.push(`Fichiers qui devraient exister : ${miss.join(', ')}`); }
  if (extra.length) { res.ok = false; res.msgs.push(`Fichiers qui ne devraient pas exister : ${extra.join(', ')}`); }
  if (t.refaits !== false) {
    const a = sol.changed.filter(x => !me.changed.includes(x)), b = me.changed.filter(x => !sol.changed.includes(x));
    if (a.length) { res.ok = false; res.msgs.push(`Fichiers qui auraient dû être (re)construits par la dernière commande : ${a.join(', ')}`); }
    if (b.length) { res.ok = false; res.msgs.push(`Fichiers reconstruits pour rien par la dernière commande : ${b.join(', ')} (vérifie les dépendances)`); }
  }
  if (t.apres) { res.apresCmd = t.apres; res.apresOut = me.apres.out + me.apres.err; if (norm(me.apres.out) !== norm(sol.apres.out)) { res.ok = false; res.apresAttendu = sol.apres.out; res.msgs.push(`« ${t.apres} » n'affiche pas ce qui est attendu.`); } }
  return res;
}

/* ---------- SQL ---------- */
const bases = new Map();
const base = (dump, nom) => { const k = (nom || '') + '#' + dump; if (!bases.has(k)) bases.set(k, new SQ.DB(dump, nom)); return bases.get(k).clone(); };
const tableDe = (db, n) => { const r = db.run('SELECT * FROM `' + n + '`')[0]; return { cols: r.cols, rows: r.rows }; };
const ligne = r => r.map(SQ.show).join('\u0001');
function bddDiff(a, b) { /* première table différente entre deux bases */
  for (const n of b.T.keys()) if (!a.T.has(n)) return { msg: `La table ${n} devrait exister.` };
  for (const n of a.T.keys()) if (!b.T.has(n)) return { msg: `La table ${n} ne devrait pas exister.` };
  for (const n of b.T.keys()) { const x = tableDe(a, n), y = tableDe(b, n); const k = t => t.cols.join() + '\n' + t.rows.map(ligne).sort().join('\n'); if (k(x) !== k(y)) return { msg: `La table ${n} n'a pas le contenu attendu après tes requêtes.`, n, moi: SQ.tableText(x.cols, x.rows), att: SQ.tableText(y.cols, y.rows) }; }
  return null;
}
function runSqlTest(ex, code, t) {
  const db = base(t.sql || ex.sql, ex.base); const o = { db, res: [], err: null };
  try { if (t.avant) db.run(t.avant); o.res = db.run(code); } catch (e) { if (!(e instanceof SQ.SqlError)) throw e; o.err = e; }
  if (!o.err && t.apres) { const c = db.clone(); try { o.apres = c.run(t.apres).pop(); } catch (e) { if (!(e instanceof SQ.SqlError)) throw e; o.apresErr = e.message + (e.fr ? ' → ' + e.fr : ''); } } return o;
}
function solSql(ex, i) { const k = ex.id + '#' + i; if (!solCache.has(k)) solCache.set(k, runSqlTest(ex, ex.solution, ex.tests[i])); return solCache.get(k); }
function checkSql(ex, code, t, i) {
  const res = { nom: t.nom, ok: true, msgs: [] }, me = runSqlTest(ex, code, t), sol = solSql(ex, i);
  if (me.err) { res.ok = false; res.compile = true; res.msgs.push(`Erreur MySQL : ${me.err.message}${me.err.fr ? ` → ${me.err.fr}` : ''}`); if (me.err.line) res.errLine = me.err.line; return res; }
  const last = o => [...o.res].reverse().find(x => x.type === 'select') || null, a = last(me), b = last(sol);
  const txt = x => x ? SQ.tableText(x.cols, x.rows) : me.res.length ? me.res.map(x => x.type === 'dml' ? `Requête OK, ${plur(x.affected, 'ligne modifiée', 'lignes modifiées')}` : 'Requête OK').join('\n') : '';
  res.sortie = txt(a); const ordre = t.ordre ?? /\border\s+by\b/i.test(ex.solution);
  if (b) {
    const bad = m => { res.ok = false; res.attendu = txt(b); res.msgs.push(m); };
    if (!a) bad(me.res.length ? 'On attend une requête SELECT qui renvoie des lignes.' : 'Écris ta requête : pour l\'instant rien n\'est exécuté.');
    else if (a.cols.length !== b.cols.length) bad(`Ta requête renvoie ${plur(a.cols.length, 'colonne')}, on en attend ${b.cols.length} : ${b.cols.join(', ')}.`);
    else {
      const x = a.rows.map(ligne), y = b.rows.map(ligne), xs = [...x].sort(), ys = [...y].sort();
      if (xs.join('\n') !== ys.join('\n')) bad(a.rows.length !== b.rows.length ? `Ta requête renvoie ${plur(a.rows.length, 'ligne')}, on en attend ${b.rows.length}.` : 'Le nombre de lignes est bon, mais pas leur contenu.');
      else if (ordre && x.join('\n') !== y.join('\n')) bad('Les bonnes lignes sont là, mais pas dans l\'ordre demandé.');
      if (res.ok && (t.noms ?? ex.noms) && a.cols.some((c, j) => c.toLowerCase() !== b.cols[j].toLowerCase())) bad(`Le résultat est bon, mais les colonnes doivent s'appeler ${b.cols.join(', ')} (avec AS).`);
    }
  } else if (!me.res.length) { res.ok = false; res.msgs.push('Écris ta requête : pour l\'instant rien n\'est exécuté.'); }
  if (!me.res.length) return res;
  const d = bddDiff(me.db, sol.db); if (d) { res.ok = false; res.msgs.push(d.msg); if (d.n) { res.tableNom = d.n; res.tableMoi = d.moi; res.tableAtt = d.att; } }
  else if (!b && me.res.length) { const n = sol.res.find(x => x.type === 'dml'); if (n && t.montre !== false) { const tb = /(?:into|update|from|table)\s+`?(\w+)/i.exec(ex.solution); if (tb && me.db.T.has(tb[1])) { const q = tableDe(me.db, tb[1]); res.tableNom = tb[1]; res.tableMoi = SQ.tableText(q.cols, q.rows); } } }
  if (t.apres && res.ok && me.apresErr) { res.ok = false; res.msgs.push(`Les tables existent, mais leur utilisation échoue : ${me.apresErr}`); } else if (t.apres && res.ok) { const p = SQ.tableText(me.apres.cols, me.apres.rows), q = SQ.tableText(sol.apres.cols, sol.apres.rows); if (p !== q) { res.ok = false; res.msgs.push('Après tes requêtes, la vérification ne donne pas ce qui est attendu.'); res.apresCmd = t.apres; res.apresOut = p; res.apresAttendu = q; } }
  return res;
}

/* ---------- PHP ---------- */
const phpFile = ex => ex.fichier || 'exo.php';
function runPhpTest(ex, code, t) {
  const dump = t.sql || ex.sql, f = phpFile(ex), o = { etapes: [], db: dump ? base(dump, ex.base) : null };
  let files = Object.assign({}, ex.files || {}, t.files || {}, { [f]: code }), session = t.session || {}, cookies = Object.assign({}, t.cookies || {});
  const script = ex.mode !== 'page', list = t.requetes || [t];
  for (const q of list) {
    const page = q.page || t.page || f, opt = { get: q.get, post: q.post, upload: q.upload, tmp: q.tmp && Object.assign({}, q.tmp), method: q.method, session, cookies, files, db: o.db, dbName: ex.base || 'ma_base', rand: t.rand, seed: t.seed, now: t.now, server: t.server, append: [] };
    const pre = t.prelude ?? ex.prelude; if (script && pre) { opt.main = 'fourni.php'; opt.files = Object.assign({}, files, { 'fourni.php': pre }); opt.append.push({ name: f, code }); } else opt.main = page;
    if (q.test) opt.append.push({ name: 'test.php', code: '<?php ' + q.test });
    const r = PHP.run(opt); session = r.session; for (const c of r.setCookies) { if (c.exp && c.exp < (t.now || Date.UTC(2026, 0, 15, 10, 30) / 1000)) delete cookies[c.n]; else cookies[c.n] = c.v; } if (r.files) files = Object.fromEntries(r.files);
    const par = x => Object.entries(x || {}).map(([k, v]) => `${k}=${Array.isArray(v) ? '[' + v.join(', ') + ']' : v}`).join(', ');
    o.etapes.push({ titre: `${q.post ? 'POST' : 'GET'} ${page}${q.get && par(q.get) ? '?' + Object.entries(q.get).map(([k, v]) => `${k}=${v}`).join('&') : ''}${q.post && par(q.post) ? ` (formulaire : ${par(q.post)})` : ''}${q.upload ? ` + fichier ${Object.values(q.upload).map(u => u.name).join(', ')}` : ''}`, out: r.out, redirect: r.redirect, warnings: r.warnings, tips: r.tips, error: r.error, q });
    if (r.error) break;
  }
  o.session = session; o.cookies = cookies; o.files = files; return o;
}
function solPhp(ex, i) { const k = ex.id + '#' + i; if (!solCache.has(k)) solCache.set(k, runPhpTest(ex, ex.solution, ex.tests[i])); return solCache.get(k); }
const nHtml = s => String(s ?? '').replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').replace(/\s*(<[^>]*>)\s*/g, (_, x) => x.replace(/\s*=\s*'([^']*)'/g, '="$1"').replace(/\s*\/?>$/, '>').replace(/^<(\/?)(\w+)/, (m, a, b) => '<' + a + b.toLowerCase())).trim();
const nTxt = s => String(s ?? '').replace(/<(style|script|head)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
/* mode « page » : on compare le texte visible, les champs des formulaires et les liens, pas la mise en page */
const ent = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&');
const attrs = s => { const o = {}; s.replace(/([\w[\]-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g, (m, n, a, b, c) => { o[n.toLowerCase()] = ent(a ?? b ?? c ?? ''); return ''; }); return o; };
function champs(h) {
  const L = []; let sel = null; h = String(h).replace(/<!--[\s\S]*?-->/g, '');
  h.replace(/<(input|select|\/select|option|textarea|button)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>([^<]*)/gi, (m, tag, at, txt) => {
    const a = attrs(at); tag = tag.toLowerCase(); if (tag === 'select') sel = a.name; else if (tag === '/select') sel = null;
    else if (tag === 'option') L.push(`${sel} = ${a.value ?? ent(txt).trim()}${'selected' in a ? ' (choisi)' : ''}`); else if (!a.name) return '';
    else if (tag === 'textarea') L.push(`${a.name} = ${ent(txt).trim()}`); else if (/^(checkbox|radio)$/.test(a.type || '')) L.push(`${a.name} = ${a.value ?? 'on'}${'checked' in a ? ' (coché)' : ''}`); else if (a.type === 'file' || a.type === 'submit' && !a.value) L.push(a.name); else L.push(`${a.name} = ${a.value ?? ''}`); return ''; });
  return L;
}
const liens = h => [...String(h).matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']*)["']/gi)].map(m => ent(m[1]));
function cmpPage(a, b, avecLiens) {
  if (nTxt(a) !== nTxt(b)) return 'Le texte de la page n\'est pas celui attendu.';
  const x = champs(a).sort(), y = champs(b).sort(), manque = y.filter(v => !x.includes(v)), trop = x.filter(v => !y.includes(v));
  if (manque.length || trop.length || x.length !== y.length) return 'Le texte est bon, mais pas les champs du formulaire.' + (manque.length ? ` Il manque : ${manque.slice(0, 4).join(' ; ')}.` : '') + (trop.length ? ` En trop : ${trop.slice(0, 4).join(' ; ')}.` : '');
  if (avecLiens) { const p = liens(a), q = liens(b), m = q.filter(v => !p.includes(v)); if (m.length) return `Il manque ${m.length > 1 ? 'les liens' : 'le lien'} vers ${m.slice(0, 3).join(', ')}${m.length > 3 ? '…' : ''}.`; }
  return null;
}
const phpOu = (ex, e) => e.file === phpFile(ex) ? `ligne ${e.line}` : e.file === 'test.php' ? `ligne ${e.line} du code de test` : e.file === 'fourni.php' ? `ligne ${e.line} du code fourni` : `${e.file}, ligne ${e.line}`;
function checkPhp(ex, code, t, i) {
  const res = { nom: t.nom, ok: true, msgs: [], notes: [], testCode: t.test || null }, me = runPhpTest(ex, code, t), sol = solPhp(ex, i), page = ex.mode === 'page', mode = t.compare || ex.compare || (page ? 'html' : 'exact'); let pq = null;
  const eq = mode === 'html' ? (a, b) => nHtml(a) === nHtml(b) : mode === 'page' ? (a, b) => !(pq = cmpPage(a, b, t.liens ?? ex.liens)) : mode === 'texte' ? (a, b) => nTxt(a) === nTxt(b) : (a, b) => norm(a) === norm(b), multi = (t.requetes || []).length > 1, f = phpFile(ex); res.etapes = [];
  if (!/<\?(php|=)/.test(code) && !page) { res.ok = false; res.compile = true; res.errLine = 1; res.msgs.push('Il manque la balise d\'ouverture <?php au début : sans elle, ton code est envoyé tel quel au navigateur au lieu d\'être exécuté.'); return res; }
  const fatal = me.etapes.find(e => e.error);
  if (fatal && fatal.error.kind === 'parse' && fatal.error.file === f) { const e = fatal.error; res.ok = false; res.compile = true; res.errLine = e.line; res.msgs.push(`Erreur de syntaxe, ${phpOu(ex, e)} : ${e.message}${e.fr ? ` → ${e.fr}` : ''}`); return res; }
  sol.etapes.forEach((s, j) => {
    const m = me.etapes[j], nm = multi ? `Requête ${j + 1} : ` : ''; if (!m) return; const et = { titre: page ? m.titre : null, sortie: m.out, page, ok: true }; res.etapes.push(et); const ko = x => { res.ok = false; et.ok = false; res.msgs.push(nm + x); };
    const seen = new Set(); for (const w of m.warnings) { const k = w.message + w.line + w.file; if (seen.has(k) || seen.size > 2) continue; seen.add(k); ko(`${{ Warning: 'Avertissement', Notice: 'Remarque', Deprecated: 'Fonction dépassée' }[w.kind] || w.kind} PHP, ${phpOu(ex, w)} : ${w.message}${w.fr ? ` → ${w.fr}` : ''}`); if (w.file === f && !res.errLine) res.errLine = w.line; }
    if (m.error) { const e = m.error; ko(`Erreur fatale, ${phpOu(ex, e)} : ${e.message}${e.fr ? ` → ${e.fr}` : ''}`); if (e.file === f) res.errLine = e.line; }
    const exp = t.attendu !== undefined && !multi ? t.attendu : s.out; const loose = t.contient ? t.contient.every(x => (x instanceof RegExp ? x.test(m.out) : nHtml(m.out).includes(nHtml(x)))) : null;
    if (t.contient ? !loose : t.ignoreOut !== true && s.q.ignoreOut !== true && !(m.redirect && s.redirect) && !eq(m.out, exp)) if (s.redirect && !m.redirect) ; else { et.attendu = exp; if (!m.error) ko(page ? pq || 'La page produite n\'est pas celle attendue.' : 'L\'affichage n\'est pas celui attendu.'); }
    if ((m.redirect || null) !== (s.redirect || null) && !m.error) ko(s.redirect ? (m.redirect ? `La redirection doit aller vers ${s.redirect}, pas vers ${m.redirect}.` : `La page doit rediriger vers ${s.redirect} avec header('Location: ${s.redirect}').`) : `La page ne doit pas rediriger (elle envoie vers ${m.redirect}).`);
    if (m.redirect) et.vers = m.redirect; for (const x of m.tips) { const k = `Bon à savoir, ${phpOu(ex, x)} : ${x.message}`; if (!res.notes.includes(k)) res.notes.push(k); }
  });
  if (!res.ok && fatal) return res;
  for (const k of t.verifSession || []) { const g = s => { const v = s && s.get ? s.get(k) : undefined; return v === undefined ? 'absent' : PHP.show(v); }; if (g(me.session) !== g(sol.session)) { res.ok = false; res.msgs.push(g(me.session) === 'absent' ? `$_SESSION['${k}'] n'existe pas, il devrait valoir ${g(sol.session)}.` : g(sol.session) === 'absent' ? `$_SESSION['${k}'] ne devrait pas exister à la fin (il vaut ${g(me.session)}).` : `$_SESSION['${k}'] vaut ${g(me.session)} au lieu de ${g(sol.session)}.`); } }
  for (const k of t.verifCookies || []) if (me.cookies[k] !== sol.cookies[k]) { res.ok = false; res.msgs.push(sol.cookies[k] === undefined ? `Le cookie ${k} ne devrait plus exister.` : `Le cookie ${k} devrait valoir « ${sol.cookies[k]} » (${me.cookies[k] === undefined ? 'il n\'est pas créé' : `il vaut « ${me.cookies[k]} »`}).`); }
  for (const k of t.verifFichiers || []) if (me.files[k] !== sol.files[k]) { res.ok = false; res.msgs.push(me.files[k] === undefined ? `Le fichier ${k} n'a pas été créé.` : sol.files[k] === undefined ? `Le fichier ${k} ne devrait pas exister.` : `Le fichier ${k} n'a pas le contenu attendu.`); }
  if (me.db) { const d = bddDiff(me.db, sol.db); if (d) { res.ok = false; res.msgs.push(d.msg.replace('tes requêtes', 'ces requêtes')); if (d.n) { res.tableNom = d.n; res.tableMoi = d.moi; res.tableAtt = d.att; } } }
  if (t.verif) { const m = t.verif(me, sol); if (m) { res.ok = false; res.msgs.push(m); } }
  return res;
}

/* ---------- Java ---------- */
const javaFile = ex => ex.fichier || 'TonCode.java';
function runJavaTest(ex, code, t) {
  const units = [{ name: javaFile(ex), src: code }]; if (ex.prelude) units.push({ name: 'fourni.java', src: ex.prelude }); if (ex.cache) units.push({ name: 'aide.java', src: ex.cache });
  if (t.main !== undefined) units.push({ name: 'test.java', src: `${t.imports || ''}public class Test { public static void main(String[] args) throws Exception {\n${t.main}\n} ${t.membres || ''} }`, auto: true });
  return JV.run({ units, main: t.main !== undefined ? 'Test' : ex.classe, stdin: t.stdin || '', args: t.args || [], files: Object.assign({}, ex.files || {}, t.files || {}), rand: t.rand, seed: t.seed, answers: t.reponses, imports: ex.imports });
}
function solJava(ex, i) { const k = ex.id + '#' + i; if (!solCache.has(k)) solCache.set(k, runJavaTest(ex, ex.solution, ex.tests[i])); return solCache.get(k); }
const javaOu = (ex, e) => { const s = e.sub ? `${e.sub.replace(/^.*\//, '')}, ` : ''; return e.file === javaFile(ex) ? `${s}ligne ${e.line}` : e.file === 'test.java' ? `ligne ${e.line - 1} du code de test` : e.file === 'fourni.java' ? `${s}ligne ${e.line} du code fourni` : `${e.file} ligne ${e.line}`; };
function checkJava(ex, code, t, i) {
  const res = { nom: t.nom, ok: true, msgs: [], testCode: t.main || null, entree: t.stdin || null, args: t.args || null }, r = runJavaTest(ex, code, t), f = javaFile(ex);
  if (r.errors.length) {
    res.ok = false; const mine = r.errors.filter(e => e.file === f), L = mine.length ? mine : r.errors; if (mine.length) { res.compile = true; res.errLine = mine[0].line; }
    for (const e of L.slice(0, 4)) res.msgs.push(`Erreur de compilation, ${javaOu(ex, e)} : ${e.msg.split('\n')[0].replace(/;$/, '')}${e.fr ? ` → ${e.fr}` : ''}`); if (L.length > 4) res.msgs.push(`… et ${plur(L.length - 4, 'autre erreur', 'autres erreurs')}. Corrige d'abord la première : elle en cause souvent d'autres.`); return res;
  }
  if (r.noMain) { res.ok = false; res.compile = true; res.msgs.push('Il manque la méthode public static void main(String[] args) : c\'est par elle que le programme commence.'); return res; }
  res.sortie = r.out; res.erreurs = r.exc ? '' : r.err; res.fenetres = r.windows || []; res.dialogues = r.dialogs;
  if (r.timeout) { res.ok = false; res.msgs.push(r.timeout === 'affichage' ? 'Programme arrêté : il affiche sans fin (boucle infinie ?).' : 'Programme arrêté : il ne se termine pas (boucle infinie ?).'); }
  if (r.exc) { res.ok = false; res.msgs.push(`Le programme s'arrête, ${javaOu(ex, r.exc)} : ${r.exc.msg}${r.exc.fr ? ` → ${r.exc.fr}` : ''}`); if (r.exc.file === f) res.errLine = r.exc.line; res.trace = r.exc.trace; }
  let s = null; const sol = () => s || (s = solJava(ex, i)); const exp = t.attendu !== undefined ? t.attendu : sol().out;
  if (t.ignoreOut !== true && norm(r.out) !== norm(exp)) { res.ok = false; res.attendu = exp; if (!r.exc && !r.timeout) res.msgs.push('L\'affichage n\'est pas celui attendu.'); }
  if (t.fenetre) { const a = (r.windows || []).join('\n'), b = (sol().windows || []).join('\n'); res.fenetresAtt = sol().windows || []; if (a !== b && t.fenetre !== 'montre') { res.ok = false; res.msgs.push(!a ? 'Aucune fenêtre n\'est affichée : as-tu appelé setVisible(true) ?' : 'La fenêtre n\'est pas celle attendue : compare les deux aperçus.'); } }
  if (t.dialogues && JSON.stringify(r.dialogs) !== JSON.stringify(sol().dialogs)) { res.ok = false; res.msgs.push(`Boîtes de dialogue attendues : ${sol().dialogs.map(d => `« ${d.m} »`).join(', ') || 'aucune'} ; obtenues : ${r.dialogs.map(d => `« ${d.m} »`).join(', ') || 'aucune'}.`); }
  for (const k of t.verifFichiers || []) if (r.files.get(k) !== sol().files.get(k)) { res.ok = false; res.msgs.push(r.files.get(k) === undefined ? `Le fichier ${k} n'a pas été créé.` : `Le fichier ${k} n'a pas le contenu attendu.`); }
  if (t.verif && !r.exc) { const m = t.verif(r); if (m) { res.ok = false; res.msgs.push(m); } }
  return res;
}

/* ---------- quiz ---------- */
const fold = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
function checkQuiz(ex, ans) {
  return ex.questions.map((q, i) => {
    const a = ans ? ans[i] : undefined; let ok;
    if (q.choix) {
      const good = [].concat(q.bonne).sort().join(',');
      const got = a === undefined ? '' : [].concat(a).map(Number).sort().join(',');
      ok = good === got;
    } else {
      const v = fold(a); ok = v !== '' && (q.reponses.some(r => fold(r) === v) || (q.regex && q.regex.test(String(a).trim())));
    }
    return { nom: `Question ${i + 1}`, ok, msgs: ok ? [] : [a === undefined || a === '' || (Array.isArray(a) && !a.length) ? 'Pas encore répondu.' : (q.choix && [].concat(q.bonne).length > 1 ? 'Pas tout à fait : plusieurs réponses sont attendues, vérifie chacune.' : 'Ce n\'est pas la bonne réponse.')] };
  });
}

/* ---------- point d'entrée ---------- */
const nu = (ex, c) => ex.type === 'java' || ex.type === 'php' ? c.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, m => /^\//.test(m) ? ' ' : m) : ex.type === 'sql' ? c.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, ' ') : c; /* code sans ses commentaires */
function sourceCheck(t, code) {
  if (t.requis && !t.requis.test(code)) return t.message || 'Ton code doit utiliser ce qui est demandé dans la consigne.';
  if (t.interdit && t.interdit.test(code)) return t.message || 'Ton code utilise quelque chose d\'interdit par la consigne.';
  return null;
}
function evaluate(ex, code) {
  if (ex.type === 'quiz') { const tests = checkQuiz(ex, code); return { ok: tests.every(t => t.ok), tests }; }
  const tests = []; let compileMsg = null; const bis = t => ({ nom: t.nom, ok: false, compile: true, msgs: compileMsg.msgs, errLine: compileMsg.line });
  ex.tests.forEach((t, i) => {
    if (t.requis || t.interdit) { const m = sourceCheck(t, nu(ex, code)); if (ex.type !== 'shell' && Object.keys(t).every(k => k === 'nom' || k === 'requis' || k === 'interdit' || k === 'message')) { tests.push({ nom: t.nom, ok: !m, msgs: m ? [m] : [] }); return; } if (m) { tests.push({ nom: t.nom, ok: false, msgs: [m] }); return; } }
    let res;
    try {
      if (ex.type === 'c') res = compileMsg ? bis(t) : checkC(ex, code, t, i);
      else if (ex.type === 'php') res = compileMsg ? bis(t) : checkPhp(ex, code, t, i);
      else if (ex.type === 'sql') res = compileMsg ? bis(t) : checkSql(ex, code, t, i);
      else if (ex.type === 'java') res = compileMsg ? bis(t) : checkJava(ex, code, t, i);
      else if (ex.type === 'shell') res = checkSh(ex, code, t, i);
      else if (ex.type === 'make') res = checkMake(ex, code, t, i);
    } catch (e) { res = { nom: t.nom, ok: false, msgs: ['Erreur interne du simulateur : ' + (e && e.message) + '. Essaie une autre écriture.'] }; if (typeof console !== 'undefined') console.error(e); }
    if (res.compile && !compileMsg) compileMsg = { msg: res.msgs[0], msgs: res.msgs, line: res.errLine };
    tests.push(res);
  });
  return { ok: tests.every(t => t.ok), tests, compile: compileMsg ? compileMsg.msg : null, errLine: compileMsg ? compileMsg.line : (ex.type === 'php' || ex.type === 'java' ? (tests.find(t => !t.ok && t.errLine) || {}).errLine : null) || null };
}

const API = { evaluate, norm, cConfig, runCTest, runShTest, runMakeTest, runPhpTest, runSqlTest, runJavaTest, tableDe, base, fenetres: (main, ex) => runJavaTest(ex, ex.solution, { main }).windows || [], solCache };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
G.Judge = API;
})(typeof window !== 'undefined' ? window : globalThis);
