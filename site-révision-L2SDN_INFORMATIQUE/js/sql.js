/* Mini moteur SQL (sous-ensemble de MySQL 8) pour l'entraînement.
   - CREATE TABLE, INSERT, UPDATE, DELETE, SELECT (jointures, GROUP BY, HAVING,
     ORDER BY, LIMIT, sous-requêtes, UNION), clés étrangères, AUTO_INCREMENT ;
   - paramètres « ? » et « :nom » pour les requêtes préparées de PDO ;
   - messages d'erreur de MySQL, avec une explication en français. */
(function (G) {
'use strict';

class SqlError extends Error {
  constructor(state, code, msg, fr) { super(msg); this.state = state; this.code = code; this.fr = fr || ''; }
  get full() { return `SQLSTATE[${this.state}]: ${this.state === '42000' ? 'Syntax error or access violation' : this.state === '23000' ? 'Integrity constraint violation' : this.state === '42S02' ? 'Base table or view not found' : this.state === '42S22' ? 'Column not found' : this.state === '21S01' ? 'Insert value list does not match column list' : this.state === 'HY093' ? 'Invalid parameter number' : 'General error'}: ${this.code ? this.code + ' ' : ''}${this.message}`; }
}
const syn = (near, fr) => { throw new SqlError('42000', 1064, `You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near '${near}' at line 1`, fr || `erreur de syntaxe SQL près de « ${near.slice(0, 40)} »`); };

/* ---------- valeurs ---------- */
class Dec { constructor(v, s) { this.v = v; this.s = s; } toString() { return round(this.v, this.s).toFixed(this.s); } }
const round = (v, s) => { const p = Math.pow(10, s); return Math.sign(v) * Math.round((Math.abs(v) + 1e-12) * p) / p; };
const num = v => v === null ? null : v instanceof Dec ? v.v : typeof v === 'number' ? v : (parseFloat(v) || 0);
const str = v => v === null ? null : String(v);
const fold = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function cmp(a, b) {
  if (typeof a === 'string' && typeof b === 'string') { const x = fold(a), y = fold(b); return x < y ? -1 : x > y ? 1 : 0; }
  const x = num(a), y = num(b); return x < y ? -1 : x > y ? 1 : 0;
}
const truth = v => v === null ? null : num(v) !== 0;
const b2n = b => b === null ? null : b ? 1 : 0;

/* ---------- lexèmes ---------- */
function lex(src) {
  const T = []; let i = 0; const n = src.length;
  const push = (t, v, s) => T.push({ t, v, s, e: i });
  while (i < n) {
    const c = src[i], s = i;
    if (/\s/.test(c)) { i++; continue; }
    if (c === '-' && src[i + 1] === '-' && (i + 2 >= n || /\s/.test(src[i + 2]))) { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '#') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { const k = src.indexOf('*/', i + 2); i = k < 0 ? n : k + 2; continue; }
    if (c === '`') { const k = src.indexOf('`', i + 1); if (k < 0) syn(src.slice(i), 'un accent grave ` n\'est pas refermé'); i = k + 1; push('id', src.slice(s + 1, k), s); T[T.length - 1].q = true; continue; }
    if (c === "'" || c === '"') {
      let v = ''; i++;
      for (;;) {
        if (i >= n) syn(src.slice(s), `une chaîne commencée par ${c} n'est pas refermée`);
        if (src[i] === '\\' && i + 1 < n) { const d = src[i + 1]; v += d === 'n' ? '\n' : d === 'r' ? '\r' : d === 't' ? '\t' : d === '%' || d === '_' ? '\\' + d : d; i += 2; continue; }
        if (src[i] === c) { if (src[i + 1] === c) { v += c; i += 2; continue; } i++; break; }
        v += src[i++];
      }
      push('str', v, s); continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) { const m = /^\d*\.?\d*(?:[eE][+-]?\d+)?/.exec(src.slice(i))[0]; i += m.length; push('num', m, s); continue; }
    if (/[A-Za-z_À-ɏ$@]/.test(c)) { while (i < n && /[\wÀ-ɏ$@]/.test(src[i])) i++; push('id', src.slice(s, i), s); continue; }
    if (c === ':' && /[A-Za-z_]/.test(src[i + 1] || '')) { i++; while (i < n && /\w/.test(src[i])) i++; push('par', src.slice(s + 1, i), s); continue; }
    if (c === '?') { i++; push('par', null, s); continue; }
    const o3 = src.slice(i, i + 3), o2 = src.slice(i, i + 2);
    if (o3 === '<=>') { i += 3; push('op', o3, s); continue; }
    if (['<=', '>=', '<>', '!=', '&&', '||', ':='].includes(o2)) { i += 2; push('op', o2, s); continue; }
    i++; push('op', c, s);
  }
  T.push({ t: 'eof', v: '', s: n, e: n });
  return T;
}

/* ---------- analyse ---------- */
const RES = new Set('SELECT FROM WHERE GROUP HAVING ORDER LIMIT ON JOIN LEFT RIGHT INNER OUTER CROSS UNION AND OR NOT AS SET VALUES BY ASC DESC IN IS LIKE BETWEEN NULL USING WHEN THEN ELSE END CASE DISTINCT INSERT INTO UPDATE DELETE CREATE DROP TABLE'.split(' '));
const AGG = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'GROUP_CONCAT']);
class Parser {
  constructor(src) { this.src = src; this.T = lex(src); this.p = 0; this.nq = 0; }
  get k() { return this.T[this.p]; }
  near() { return this.src.slice(this.k.s).trim().slice(0, 80); }
  isK(w, o = 0) { const t = this.T[Math.min(this.p + o, this.T.length - 1)]; return t.t === 'id' && !t.q && t.v.toUpperCase() === w; }
  kw(...ws) { for (let i = 0; i < ws.length; i++) if (!this.isK(ws[i], i)) return false; this.p += ws.length; return true; }
  need(w, fr) { if (!this.kw(w)) syn(this.near(), fr || `le mot ${w} est attendu ici`); }
  isO(v) { return this.k.t === 'op' && this.k.v === v; }
  op(v) { if (this.isO(v)) { this.p++; return true; } return false; }
  needO(v, fr) { if (!this.op(v)) syn(this.near(), fr || `« ${v} » est attendu ici`); }
  ident(what = 'un nom') { const t = this.k; if (t.t !== 'id' || (!t.q && RES.has(t.v.toUpperCase()))) syn(this.near(), `${what} est attendu ici`); this.p++; return t.v; }
  statements() { const out = []; while (this.k.t !== 'eof') { if (this.op(';')) continue; const s = this.statement(); if (s) out.push(s); if (this.k.t !== 'eof' && !this.op(';')) syn(this.near()); } return out; }
  statement() {
    const s0 = this.k.s; let st;
    if (this.isK('SELECT') || this.isO('(')) st = this.select();
    else if (this.kw('INSERT')) st = this.insert();
    else if (this.kw('UPDATE')) st = this.update();
    else if (this.kw('DELETE')) st = this.del();
    else if (this.kw('CREATE')) { this.kw('OR', 'REPLACE'); if (this.kw('DATABASE') || this.isK('INDEX') || this.isK('VIEW')) { this.skip(); return null; } this.need('TABLE'); st = this.create(); }
    else if (this.kw('DROP')) { if (this.kw('DATABASE')) { this.skip(); st = { k: 'dropdb' }; } else { this.need('TABLE'); const ie = this.kw('IF', 'EXISTS'); const names = [this.ident('un nom de table')]; while (this.op(',')) names.push(this.ident()); st = { k: 'drop', names, ie }; } }
    else if (this.kw('TRUNCATE')) { this.kw('TABLE'); st = { k: 'trunc', name: this.ident('un nom de table') }; }
    else if (this.kw('ALTER')) st = this.alter();
    else if (this.kw('SHOW')) { if (this.kw('TABLES')) st = { k: 'show' }; else { this.skip(); return null; } }
    else if (this.kw('DESCRIBE') || this.kw('DESC')) st = { k: 'desc', name: this.ident('un nom de table') };
    else if (['SET', 'START', 'COMMIT', 'BEGIN', 'ROLLBACK', 'USE', 'LOCK', 'UNLOCK'].some(w => this.isK(w))) { this.skip(); return null; }
    else syn(this.near(), `une requête commence par SELECT, INSERT, UPDATE, DELETE ou CREATE, pas par « ${this.k.v} »`);
    st.src = this.src.slice(s0, this.T[this.p - 1].e);
    return st;
  }
  skip() { while (this.k.t !== 'eof' && !this.isO(';')) this.p++; }
  select() {
    let l = this.selCore();
    while (this.kw('UNION')) { const all = this.kw('ALL'); if (!all) this.kw('DISTINCT'); const r = this.selCore(); l = { k: 'union', l, r, all, order: r.order, limit: r.limit }; r.order = null; r.limit = null; }
    return l;
  }
  selCore() {
    if (this.op('(')) { const s = this.select(); this.needO(')'); return s; }
    this.need('SELECT');
    const q = { k: 'select', distinct: this.kw('DISTINCT'), items: [], from: null, joins: [] };
    this.kw('ALL');
    do {
      if (this.op('*')) { q.items.push({ star: true }); continue; }
      if (this.k.t === 'id' && this.T[this.p + 1].v === '.' && this.T[this.p + 1].t === 'op' && this.T[this.p + 2].v === '*') { q.items.push({ star: true, t: this.k.v }); this.p += 3; continue; }
      if (this.isK('FROM')) syn(this.near(), 'il manque une colonne avant FROM (ou une virgule en trop)');
      const s = this.k.s, e = this.expr(), end = this.T[this.p - 1].e; let as = null;
      if (this.kw('AS')) { if (this.k.t === 'str') { as = this.k.v; this.p++; } else as = this.ident('un nom (alias)'); }
      else if (this.k.t === 'str') { as = this.k.v; this.p++; }
      else if (this.k.t === 'id' && (this.k.q || !RES.has(this.k.v.toUpperCase()))) { as = this.k.v; this.p++; }
      q.items.push({ e, as, txt: e.k === 'col' ? e.n : this.src.slice(s, end).replace(/\s+/g, ' ') });
    } while (this.op(','));
    if (this.kw('FROM')) {
      q.from = this.tref();
      for (;;) {
        let type = null;
        if (this.op(',')) type = 'cross';
        else if (this.kw('INNER', 'JOIN') || this.kw('JOIN') || this.kw('CROSS', 'JOIN')) type = 'inner';
        else if (this.kw('LEFT', 'OUTER', 'JOIN') || this.kw('LEFT', 'JOIN')) type = 'left';
        else if (this.kw('RIGHT', 'OUTER', 'JOIN') || this.kw('RIGHT', 'JOIN')) type = 'right';
        else break;
        const t = this.tref(); let on = null, using = null;
        if (type !== 'cross') { if (this.kw('ON')) on = this.expr(); else if (this.kw('USING')) { this.needO('('); using = [this.ident()]; while (this.op(',')) using.push(this.ident()); this.needO(')'); } else if (type !== 'inner') syn(this.near(), 'il manque ON après la jointure : ON table1.colonne = table2.colonne'); }
        q.joins.push({ type, t, on, using });
      }
    }
    if (this.kw('WHERE')) q.where = this.expr();
    if (this.kw('GROUP')) { this.need('BY', 'GROUP s\'écrit GROUP BY'); q.group = [this.expr()]; while (this.op(',')) q.group.push(this.expr()); }
    if (this.kw('HAVING')) q.having = this.expr();
    if (this.kw('ORDER')) { this.need('BY', 'ORDER s\'écrit ORDER BY'); q.order = this.orderList(); }
    if (this.isK('WHERE')) syn(this.near(), 'WHERE doit être écrit avant GROUP BY et ORDER BY');
    if (this.kw('LIMIT')) { const a = this.limNum(); if (this.op(',')) q.limit = [a, this.limNum()]; else if (this.kw('OFFSET')) { const o = this.limNum(); q.limit = [o, a]; } else q.limit = [null, a]; }
    if (this.isK('ORDER') || this.isK('WHERE')) syn(this.near(), 'l\'ordre est : SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT');
    return q;
  }
  limNum() { if (this.k.t === 'num') return { k: 'lit', v: +this.T[this.p++].v }; if (this.k.t === 'par') return this.prim(); syn(this.near(), 'LIMIT attend un nombre'); }
  orderList() { const o = []; do { const e = this.expr(); const d = this.kw('DESC'); if (!d) this.kw('ASC'); o.push({ e, d }); } while (this.op(',')); return o; }
  tref() {
    if (this.op('(')) { const q = this.select(); this.needO(')'); this.kw('AS'); return { sub: q, as: this.ident('un alias pour la sous-requête') }; }
    let name = this.ident('un nom de table'); if (this.op('.')) name = this.ident();
    let as = name; if (this.kw('AS')) as = this.ident('un alias'); else if (this.k.t === 'id' && !RES.has(this.k.v.toUpperCase())) { as = this.k.v; this.p++; }
    return { name, as };
  }
  insert() {
    this.kw('IGNORE'); this.need('INTO', 'INSERT s\'écrit INSERT INTO'); const name = this.ident('un nom de table'); let cols = null, rows = [];
    if (this.isO('(') && !this.isK('SELECT', 1)) { this.p++; cols = []; if (!this.isO(')')) do cols.push(this.ident('un nom de colonne')); while (this.op(',')); this.needO(')'); }
    if (this.kw('SET')) { cols = []; const r = []; do { cols.push(this.ident('un nom de colonne')); this.needO('='); r.push(this.expr()); } while (this.op(',')); return { k: 'insert', name, cols, rows: [r] }; }
    if (this.isK('SELECT')) return { k: 'insert', name, cols, sel: this.select() };
    if (!this.kw('VALUES') && !this.kw('VALUE')) syn(this.near(), 'il manque VALUES (...)');
    do { this.needO('('); const r = []; if (!this.isO(')')) do r.push(this.kw('DEFAULT') ? { k: 'default' } : this.expr()); while (this.op(',')); this.needO(')', 'il manque une parenthèse fermante après les valeurs'); rows.push(r); } while (this.op(','));
    return { k: 'insert', name, cols, rows };
  }
  update() { const name = this.tref(); this.need('SET', 'UPDATE s\'écrit UPDATE table SET colonne = valeur WHERE ...'); const sets = []; do { let c = this.ident('un nom de colonne'); if (this.op('.')) c = this.ident(); this.needO('='); sets.push({ c, e: this.expr() }); } while (this.op(',')); const where = this.kw('WHERE') ? this.expr() : null; return Object.assign({ k: 'update', name: name.name, as: name.as, sets, where }, this.tail()); }
  tail() { const r = {}; if (this.kw('ORDER')) { this.need('BY', 'ORDER s\'écrit ORDER BY'); r.order = this.orderList(); } if (this.kw('LIMIT')) r.limit = this.expr(); return r; }
  del() { if (this.isO('*')) syn(this.near(), 'DELETE supprime des lignes entières : on écrit DELETE FROM table, sans étoile'); this.need('FROM', 'DELETE s\'écrit DELETE FROM table WHERE ...'); const t = this.tref(); return Object.assign({ k: 'delete', name: t.name, as: t.as, where: this.kw('WHERE') ? this.expr() : null }, this.tail()); }
  colType() {
    const t = this.ident('un type de colonne (INT, VARCHAR(255)...)').toUpperCase(); let a = [];
    if (this.op('(')) { do { a.push(this.k.v); this.p++; } while (this.op(',')); this.needO(')'); }
    this.kw('UNSIGNED'); this.kw('CHARACTER', 'SET') && this.p++; this.kw('COLLATE') && this.p++;
    if (t === 'VARCHAR' && !a.length) syn(this.near(), 'VARCHAR a besoin d\'une taille : VARCHAR(255)');
    return { t, a };
  }
  colDef() {
    const name = this.ident('un nom de colonne'), ty = this.colType(), c = { name, type: ty.t, args: ty.a, nn: false, def: undefined, ai: false, pk: false, uq: false }; let fk = null;
    for (;;) {
      if (this.kw('NOT', 'NULL')) c.nn = true; else if (this.kw('NULL')) c.nn = false;
      else if (this.kw('AUTO_INCREMENT')) c.ai = true; else if (this.kw('PRIMARY', 'KEY')) { c.pk = true; c.nn = true; } else if (this.kw('UNIQUE')) { this.kw('KEY'); c.uq = true; }
      else if (this.kw('DEFAULT')) { c.def = this.prim(); } else if (this.kw('COMMENT')) this.p++;
      else if (this.kw('REFERENCES')) fk = this.refs([name]); else if (this.kw('ON', 'UPDATE')) this.p++;
      else if (this.kw('CHARACTER', 'SET') || this.kw('COLLATE')) this.p++; else break;
    }
    return { c, fk };
  }
  refs(cols) { const t = this.ident('un nom de table'); this.needO('('); const rc = [this.ident()]; while (this.op(',')) rc.push(this.ident()); this.needO(')'); let od = 'RESTRICT'; while (this.kw('ON')) { const d = this.kw('DELETE'); if (!d) this.need('UPDATE'); let a; if (this.kw('CASCADE')) a = 'CASCADE'; else if (this.kw('SET', 'NULL')) a = 'SET NULL'; else if (this.kw('NO', 'ACTION') || this.kw('RESTRICT')) a = 'RESTRICT'; if (d) od = a; } return { cols, t, rc, od }; }
  colList() { this.needO('('); const c = [this.ident()]; while (this.op(',')) c.push(this.ident()); this.needO(')'); return c; }
  create() {
    const ine = this.kw('IF', 'NOT', 'EXISTS'), name = this.ident('un nom de table'), cols = [], pk = [], fks = [], uqs = []; this.needO('(', 'il manque la parenthèse qui ouvre la liste des colonnes');
    do {
      if (this.isO(')')) syn(this.near(), 'il y a une virgule en trop avant la parenthèse fermante');
      let cn = null; if (this.kw('CONSTRAINT')) cn = this.ident();
      if (this.kw('PRIMARY', 'KEY')) pk.push(...this.colList());
      else if (this.kw('FOREIGN', 'KEY')) { if (this.k.t === 'id') this.p++; const c = this.colList(); this.need('REFERENCES', 'FOREIGN KEY (colonne) REFERENCES table(colonne)'); const f = this.refs(c); f.name = cn; fks.push(f); }
      else if (this.kw('UNIQUE')) { this.kw('KEY') || this.kw('INDEX'); if (this.k.t === 'id') this.p++; uqs.push(this.colList()); }
      else if (this.kw('KEY') || this.kw('INDEX')) { if (this.k.t === 'id') this.p++; this.colList(); }
      else { const d = this.colDef(); cols.push(d.c); if (d.c.pk) pk.push(d.c.name); if (d.fk) fks.push(d.fk); }
    } while (this.op(','));
    this.needO(')', 'il manque une virgule entre deux colonnes, ou la parenthèse fermante'); let ai = null;
    while (this.k.t !== 'eof' && !this.isO(';')) { if (this.kw('AUTO_INCREMENT')) { this.op('='); ai = +this.k.v; } this.p++; }
    return { k: 'create', name, cols, pk, fks, uqs, ine, ai };
  }
  alter() {
    this.need('TABLE'); const name = this.ident('un nom de table'), acts = [];
    do {
      if (this.kw('ADD')) {
        let cn = null; if (this.kw('CONSTRAINT')) cn = this.ident();
        if (this.kw('PRIMARY', 'KEY')) acts.push({ a: 'pk', cols: this.colList() });
        else if (this.kw('FOREIGN', 'KEY')) { const c = this.colList(); this.need('REFERENCES'); const f = this.refs(c); f.name = cn; acts.push({ a: 'fk', f }); }
        else if (this.kw('KEY') || this.kw('INDEX')) { this.ident(); this.colList(); } else if (this.kw('UNIQUE')) { this.kw('KEY'); if (!this.isO('(')) this.p++; acts.push({ a: 'uq', cols: this.colList() }); }
        else { this.kw('COLUMN'); acts.push({ a: 'add', c: this.colDef().c }); if (this.kw('AFTER')) this.ident(); this.kw('FIRST'); }
      } else if (this.kw('DROP')) { this.kw('COLUMN'); acts.push({ a: 'dropc', n: this.ident() }); }
      else if (this.kw('MODIFY')) { this.kw('COLUMN'); acts.push({ a: 'mod', c: this.colDef().c }); }
      else if (this.kw('CHANGE')) { this.kw('COLUMN'); const o = this.ident(); acts.push({ a: 'mod', o, c: this.colDef().c }); }
      else if (this.kw('AUTO_INCREMENT')) { this.op('='); acts.push({ a: 'ai', v: +this.k.v }); this.p++; }
      else syn(this.near());
    } while (this.op(','));
    return { k: 'alter', name, acts };
  }
  /* expressions */
  expr() { let l = this.and(); while (this.kw('OR') || this.op('||')) l = { k: 'or', l, r: this.and() }; return l; }
  and() { let l = this.not(); while (this.kw('AND') || this.op('&&')) l = { k: 'and', l, r: this.not() }; return l; }
  not() { if (this.kw('NOT') || this.op('!')) return { k: 'not', e: this.not() }; return this.cmpx(); }
  cmpx() {
    let l = this.add();
    for (;;) {
      if (this.k.t === 'op' && ['=', '<', '>', '<=', '>=', '<>', '!=', '<=>'].includes(this.k.v)) { const o = this.T[this.p++].v; if (this.isO('=')) syn(this.near(), 'en SQL, l\'égalité s\'écrit avec un seul ='); l = { k: 'cmp', o: o === '!=' ? '<>' : o, l, r: this.add() }; continue; }
      if (this.kw('IS')) { const n = this.kw('NOT'); if (this.kw('NULL')) l = { k: 'isnull', e: l, n }; else if (this.kw('TRUE')) l = { k: 'cmp', o: n ? '<>' : '=', l, r: { k: 'lit', v: 1 } }; else if (this.kw('FALSE')) l = { k: 'cmp', o: n ? '<>' : '=', l, r: { k: 'lit', v: 0 } }; else syn(this.near(), 'IS s\'utilise avec NULL : IS NULL ou IS NOT NULL'); continue; }
      const n = this.isK('NOT') && ['LIKE', 'IN', 'BETWEEN', 'REGEXP'].some(w => this.isK(w, 1)); if (n) this.p++;
      if (this.kw('LIKE')) { l = { k: 'like', l, r: this.add(), n }; continue; }
      if (this.kw('BETWEEN')) { const a = this.add(); this.need('AND', 'BETWEEN s\'écrit BETWEEN minimum AND maximum'); l = { k: 'between', e: l, a, b: this.add(), n }; continue; }
      if (this.kw('IN')) { this.needO('('); if (this.isK('SELECT')) { const q = this.select(); this.needO(')'); l = { k: 'in', e: l, q, n }; } else { const v = []; do v.push(this.expr()); while (this.op(',')); this.needO(')'); l = { k: 'in', e: l, v, n }; } continue; }
      return l;
    }
  }
  add() { let l = this.mul(); while (this.isO('+') || this.isO('-')) { const o = this.T[this.p++].v; l = { k: 'ar', o, l, r: this.mul() }; } return l; }
  mul() { let l = this.un(); for (;;) { let o = null; if (this.isO('*') || this.isO('/') || this.isO('%')) o = this.T[this.p++].v; else if (this.kw('DIV')) o = 'DIV'; else if (this.kw('MOD')) o = '%'; else return l; l = { k: 'ar', o, l, r: this.un() }; } }
  un() { if (this.op('-')) return { k: 'neg', e: this.un() }; if (this.op('+')) return this.un(); return this.prim(); }
  prim() {
    const t = this.k;
    if (t.t === 'num') { this.p++; return /[.]/.test(t.v) && !/e/i.test(t.v) ? { k: 'lit', v: new Dec(+t.v, t.v.split('.')[1].length) } : { k: 'lit', v: +t.v }; }
    if (t.t === 'str') { this.p++; return { k: 'lit', v: t.v }; }
    if (t.t === 'par') { this.p++; return t.v === null ? { k: 'par', i: this.nq++ } : { k: 'par', n: t.v }; }
    if (this.op('(')) { if (this.isK('SELECT')) { const q = this.select(); this.needO(')'); return { k: 'sub', q }; } const e = this.expr(); this.needO(')', 'il manque une parenthèse fermante'); return e; }
    if (t.t === 'id') {
      const U = t.v.toUpperCase();
      if (!t.q) {
        if (U === 'NULL') { this.p++; return { k: 'lit', v: null }; } if (U === 'TRUE') { this.p++; return { k: 'lit', v: 1 }; } if (U === 'FALSE') { this.p++; return { k: 'lit', v: 0 }; }
        if (U === 'CASE') { this.p++; const b = this.isK('WHEN') ? null : this.expr(), w = []; while (this.kw('WHEN')) { const c = this.expr(); this.need('THEN'); w.push([c, this.expr()]); } const el = this.kw('ELSE') ? this.expr() : null; this.need('END', 'CASE doit se terminer par END'); return { k: 'case', b, w, el }; }
        if (U === 'EXISTS') { this.p++; this.needO('('); const q = this.select(); this.needO(')'); return { k: 'exists', q }; }
        if (U === 'INTERVAL') { this.p++; const e = this.prim(), u = this.ident().toUpperCase(); return { k: 'intv', e, u }; }
        if (['CURRENT_TIMESTAMP', 'CURRENT_DATE'].includes(U) && this.T[this.p + 1].v !== '(') { this.p++; return { k: 'fn', f: U === 'CURRENT_DATE' ? 'CURDATE' : 'NOW', a: [] }; }
        if (this.T[this.p + 1].t === 'op' && this.T[this.p + 1].v === '(' && (!RES.has(U) || U === 'LEFT' || U === 'RIGHT' || U === 'VALUES')) {
          this.p += 2; const f = { k: 'fn', f: U, a: [], s: t.s };
          if (this.op('*')) f.star = true;
          else if (!this.isO(')')) { f.d = this.kw('DISTINCT'); do f.a.push(this.expr()); while (this.op(',')); if (U === 'GROUP_CONCAT') { if (this.kw('ORDER')) { this.need('BY'); f.order = this.orderList(); } if (this.kw('SEPARATOR')) { f.sep = this.k.v; this.p++; } } }
          this.needO(')', 'il manque une parenthèse fermante'); return f;
        }
        if (RES.has(U)) syn(this.near(), `« ${t.v} » est un mot réservé de SQL, il est mal placé (ou il manque quelque chose avant)`);
      }
      this.p++; if (this.op('.')) { const c = this.ident('un nom de colonne'); return { k: 'col', t: t.v, n: c }; }
      return { k: 'col', n: t.v };
    }
    syn(this.near(), t.t === 'eof' ? 'la requête s\'arrête trop tôt' : undefined);
  }
}

/* ---------- dates ---------- */
const pad = (n, l = 2) => String(n).padStart(l, '0');
const fmtD = d => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const fmtDT = d => `${fmtD(d)} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
const toD = v => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/.exec(String(v)); return m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0))) : null; };
const MOIS = 'January February March April May June July August September October November December'.split(' '), JOURS = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ');

/* ---------- base de données ---------- */
const INTT = new Set(['INT', 'INTEGER', 'TINYINT', 'SMALLINT', 'MEDIUMINT', 'BIGINT', 'BOOLEAN', 'BOOL']);
class DB {
  constructor(dump, nom) { this.nom = nom || 'ma_base'; this.T = new Map(); this.now = Date.UTC(2026, 0, 15, 10, 30, 0); this.lastId = 0; this.log = []; if (dump) this.run(dump); }
  clone() { const d = new DB(null, this.nom); d.now = this.now; for (const [k, t] of this.T) d.T.set(k, Object.assign({}, t, { cols: t.cols.map(c => Object.assign({}, c)), rows: t.rows.map(r => Object.assign({}, r)) })); return d; }
  table(n) { const t = this.T.get(n.toLowerCase()); if (!t) throw new SqlError('42S02', 1146, `Table '${this.nom}.${n}' doesn't exist`, `la table « ${n} » n'existe pas${this.T.size ? ` (tables : ${[...this.T.values()].map(x => x.name).join(', ')})` : ''}`); return t; }
  col(t, n) { const c = t.cols.find(c => c.name.toLowerCase() === n.toLowerCase()); if (!c) throw new SqlError('42S22', 1054, `Unknown column '${n}' in 'field list'`, `la table « ${t.name} » n'a pas de colonne « ${n} » (colonnes : ${t.cols.map(c => c.name).join(', ')})`); return c; }
  /* exécute une ou plusieurs requêtes, renvoie la liste des résultats */
  run(sql, params) { const P = new Parser(sql), out = []; for (const s of P.statements()) out.push(this.exec1(s, this.bind(P, params))); return out; }
  bind(P, params) {
    const par = { pos: [], named: {} }; if (params) for (const [k, v] of params) { if (typeof k === 'number') par.pos[k] = v; else par.named[k.replace(/^:/, '')] = v; }
    const names = new Set(P.T.filter(t => t.t === 'par' && t.v !== null).map(t => t.v)), nq = P.T.filter(t => t.t === 'par' && t.v === null).length;
    const given = params ? params.length : 0;
    const bad = fr => { throw new SqlError('HY093', 0, nq || !names.size ? 'number of bound variables does not match number of tokens' : 'parameter was not defined', fr); };
    if (nq && given !== nq) bad(`la requête contient ${nq} « ? » mais ${given} valeur${given > 1 ? 's' : ''} ${given > 1 ? 'sont données' : 'est donnée'} à execute()`);
    if (!nq) { for (const n of names) if (!(n in par.named)) bad(`aucune valeur n'est donnée pour :${n} dans execute()`); for (const n in par.named) if (!names.has(n)) bad(`execute() donne une valeur pour « ${n} », mais la requête ne contient pas :${n}`); if (par.pos.length) bad(names.size ? 'la requête utilise des noms (:nom), execute() doit recevoir un tableau associatif' : 'la requête ne contient aucun « ? »'); }
    return par;
  }
  prepare(sql) { const P = new Parser(sql), S = P.statements(); return { P, S }; }
  execPrepared(st, params) { let r = null; const par = this.bind(st.P, params); for (const s of st.S) r = this.exec1(s, par); return r; }
  exec1(s, par) { const r = this.exec2(s, par); this.insId = r && r.insertId ? r.insertId : 0; return r; }
  exec2(s, par) {
    this.par = par || { pos: [], named: {} };
    switch (s.k) {
      case 'select': case 'union': return Object.assign({ type: 'select' }, this.query(s, null));
      case 'show': return { type: 'select', cols: ['Tables_in_' + this.nom], rows: [...this.T.values()].map(t => [t.name]).sort() };
      case 'desc': { const t = this.table(s.name); return { type: 'select', cols: ['Field', 'Type', 'Null', 'Key', 'Default', 'Extra'], rows: t.cols.map(c => [c.name, c.type.toLowerCase() + (c.args.length && !INTT.has(c.type) ? `(${c.args.join(',')})` : ''), c.nn ? 'NO' : 'YES', t.pk.includes(c.name) ? 'PRI' : '', c.def ? str(this.ev(c.def, null)) : null, c.ai ? 'auto_increment' : '']) }; }
      case 'insert': return this.insert(s);
      case 'update': return this.update(s);
      case 'delete': return this.del(s);
      case 'create': {
        const k = s.name.toLowerCase(); if (this.T.has(k)) { if (s.ine) return { type: 'dml', affected: 0 }; throw new SqlError('42S01', 1050, `Table '${s.name}' already exists`, `la table « ${s.name} » existe déjà`); }
        const seen = new Set(); for (const c of s.cols) { const l = c.name.toLowerCase(); if (seen.has(l)) throw new SqlError('42S21', 1060, `Duplicate column name '${c.name}'`, `la colonne « ${c.name} » est déclarée deux fois`); seen.add(l); }
        const t = { name: s.name, cols: s.cols, pk: s.pk, fks: s.fks, uqs: s.uqs.concat(s.cols.filter(c => c.uq).map(c => [c.name])), rows: [], ai: s.ai || 1 };
        for (const p of s.pk) this.col(t, p).nn = true;
        if (s.cols.some(c => c.ai && !s.pk.includes(c.name))) throw new SqlError('42000', 1075, 'Incorrect table definition; there can be only one auto column and it must be defined as a key', 'une colonne AUTO_INCREMENT doit être la clé primaire (PRIMARY KEY)');
        for (const f of s.fks) { for (const c of f.cols) this.col(t, c); const r = f.t.toLowerCase() === k ? t : this.T.get(f.t.toLowerCase()); if (!r) throw new SqlError('HY000', 1824, `Failed to open the referenced table '${f.t}'`, `la clé étrangère parle de la table « ${f.t} », qui n'existe pas encore`); for (const c of f.rc) this.col(r, c); }
        this.T.set(k, t); return { type: 'dml', affected: 0, ddl: true };
      }
      case 'drop': for (const n of s.names) { const k = n.toLowerCase(); if (!this.T.has(k)) { if (s.ie) continue; throw new SqlError('42S02', 1051, `Unknown table '${this.nom}.${n}'`, `la table « ${n} » n'existe pas`); } for (const t of this.T.values()) if (t.name.toLowerCase() !== k && t.fks.some(f => f.t.toLowerCase() === k)) throw new SqlError('HY000', 3730, `Cannot drop table '${n}' referenced by a foreign key constraint on table '${t.name}'.`, `la table « ${t.name} » a une clé étrangère vers « ${n} »`); this.T.delete(k); } return { type: 'dml', affected: 0, ddl: true };
      case 'dropdb': this.T.clear(); return { type: 'dml', affected: 0, ddl: true };
      case 'trunc': { const t = this.table(s.name); t.rows = []; t.ai = 1; return { type: 'dml', affected: 0, ddl: true }; }
      case 'alter': {
        const t = this.table(s.name);
        for (const a of s.acts) {
          if (a.a === 'pk') { t.pk = a.cols.map(c => this.col(t, c).name); for (const p of t.pk) this.col(t, p).nn = true; }
          else if (a.a === 'fk') t.fks.push(a.f); else if (a.a === 'uq') t.uqs.push(a.cols); else if (a.a === 'ai') t.ai = a.v;
          else if (a.a === 'add') { t.cols.push(a.c); for (const r of t.rows) r[a.c.name] = a.c.def ? this.ev(a.c.def, null) : a.c.nn ? (INTT.has(a.c.type) ? 0 : '') : null; }
          else if (a.a === 'dropc') { const c = this.col(t, a.n); t.cols = t.cols.filter(x => x !== c); for (const r of t.rows) delete r[c.name]; }
          else if (a.a === 'mod') { const c = this.col(t, a.o || a.c.name), old = c.name; Object.assign(c, a.c); if (old !== c.name) { for (const r of t.rows) { r[c.name] = r[old]; delete r[old]; } t.pk = t.pk.map(p => p === old ? c.name : p); } }
        }
        return { type: 'dml', affected: 0, ddl: true };
      }
    }
  }
  coerce(t, c, v) {
    if (v === null || v === undefined) { if (c.nn) throw new SqlError('23000', 1048, `Column '${c.name}' cannot be null`, `la colonne « ${c.name} » est NOT NULL : elle refuse NULL`); return null; }
    if (INTT.has(c.type)) { if (typeof v === 'string') { if (!/^\s*[+-]?\d+(\.\d+)?\s*$/.test(v)) throw new SqlError('HY000', 1366, `Incorrect integer value: '${v}' for column '${c.name}' at row 1`, `la colonne « ${c.name} » est un entier, elle refuse « ${v} »`); v = +v; } return Math.round(num(v)); }
    if (c.type === 'DECIMAL' || c.type === 'NUMERIC') { const s = +(c.args[1] || 0); if (typeof v === 'string' && !/^\s*[+-]?[\d.]+\s*$/.test(v)) throw new SqlError('HY000', 1366, `Incorrect decimal value: '${v}' for column '${c.name}' at row 1`, `la colonne « ${c.name} » attend un nombre`); return new Dec(round(num(v), s), s); }
    if (['FLOAT', 'DOUBLE', 'REAL'].includes(c.type)) return num(v);
    const s = str(v);
    if ((c.type === 'VARCHAR' || c.type === 'CHAR') && [...s].length > +(c.args[0] || 1)) throw new SqlError('22001', 1406, `Data too long for column '${c.name}' at row 1`, `« ${s.slice(0, 30)} » est trop long pour ${c.name} ${c.type}(${c.args[0] || 1})`);
    if (c.type === 'DATE' || c.type === 'DATETIME' || c.type === 'TIMESTAMP') { const d = toD(s); if (!d || (c.type === 'DATE' && +s.slice(8, 10) !== d.getUTCDate())) throw new SqlError('22007', 1292, `Incorrect ${c.type === 'DATE' ? 'date' : 'datetime'} value: '${s}' for column '${c.name}' at row 1`, `une date s'écrit 'AAAA-MM-JJ', par exemple '2026-01-31'`); return c.type === 'DATE' ? fmtD(d) : fmtDT(d); }
    return s;
  }
  check(t, row, self) {
    const uq = (cols, name) => { if (cols.some(c => row[c] === null)) return; for (const r of t.rows) if (r !== self && cols.every(c => cmp(r[c], row[c]) === 0)) throw new SqlError('23000', 1062, `Duplicate entry '${cols.map(c => str(row[c])).join('-')}' for key '${t.name}.${name}'`, `il existe déjà une ligne avec ${cols.map(c => `${c} = ${str(row[c])}`).join(', ')}`); };
    if (t.pk.length) uq(t.pk, 'PRIMARY'); for (const u of t.uqs) uq(u.map(c => this.col(t, c).name), u[0]);
    for (const f of t.fks) { const v = f.cols.map(c => row[this.col(t, c).name]); if (v.some(x => x === null)) continue; const r = this.table(f.t); if (!r.rows.some(x => f.rc.every((c, i) => cmp(x[this.col(r, c).name], v[i]) === 0))) throw new SqlError('23000', 1452, `Cannot add or update a child row: a foreign key constraint fails (\`${this.nom}\`.\`${t.name}\`, CONSTRAINT \`${f.name || t.name + '_ibfk_1'}\` FOREIGN KEY (\`${f.cols.join('`, `')}\`) REFERENCES \`${f.t}\` (\`${f.rc.join('`, `')}\`))`, `${f.cols.join(', ')} = ${v.map(str).join(', ')} n'existe pas dans la table « ${f.t} »`); }
  }
  insert(s) {
    const t = this.table(s.name), cols = s.cols ? s.cols.map(c => this.col(t, c)) : t.cols; let first = 0, n = 0;
    const rows = s.sel ? this.query(s.sel, null).rows.map(r => r.map(v => ({ k: 'lit', v }))) : s.rows;
    const back = t.rows.slice(), ai0 = t.ai;
    try {
      rows.forEach((r, i) => {
        if (r.length !== cols.length) throw new SqlError('21S01', 1136, `Column count doesn't match value count at row ${i + 1}`, `il y a ${cols.length} colonne${cols.length > 1 ? 's' : ''} mais ${r.length} valeur${r.length > 1 ? 's' : ''}`);
        const row = {};
        for (const c of t.cols) {
          const j = cols.indexOf(c); let v = j >= 0 && r[j].k !== 'default' ? this.ev(r[j], null) : undefined;
          if (c.ai && (v === undefined || v === null || num(v) === 0)) { v = t.ai++; if (!first) first = v; } else if (c.ai) t.ai = Math.max(t.ai, num(v) + 1);
          if (v === undefined) { if (c.def !== undefined) v = this.ev(c.def, null); else if (c.nn) throw new SqlError('HY000', 1364, `Field '${c.name}' doesn't have a default value`, `il faut donner une valeur à « ${c.name} » (colonne NOT NULL sans valeur par défaut)`); else v = null; }
          row[c.name] = this.coerce(t, c, v);
        }
        this.check(t, row, null); t.rows.push(row); n++;
      });
    } catch (e) { t.rows = back; if (!n) t.ai = Math.max(ai0, t.ai); throw e; }
    if (first) this.lastId = first; if (t.pk.length === 1) t.rows.sort((a, b) => cmp(a[t.pk[0]], b[t.pk[0]]));
    return { type: 'dml', affected: n, insertId: first || 0 };
  }
  scope1(t, as, row) { return { tabs: [{ as: as.toLowerCase(), t, cols: t.cols.map(c => c.name), row }], up: null }; }
  hits(t, s) {
    const nul = Object.fromEntries(t.cols.map(c => [c.name, null])); if (s.where) this.probe(s.where, this.scope1(t, s.as, nul), 'where clause'); for (const o of s.order || []) this.probe(o.e, this.scope1(t, s.as, nul), 'order clause');
    let h = t.rows.filter(r => !s.where || truth(this.ev(s.where, this.scope1(t, s.as, r))));
    if (s.order) h = h.map(r => [r, s.order.map(o => this.ev(o.e, this.scope1(t, s.as, r)))]).sort((a, b) => { for (let i = 0; i < s.order.length; i++) { const c = cmp(a[1][i], b[1][i]); if (c) return s.order[i].d ? -c : c; } return 0; }).map(x => x[0]);
    return s.limit ? h.slice(0, num(this.ev(s.limit, null))) : h;
  }
  update(s) {
    const t = this.table(s.name); for (const x of s.sets) this.col(t, x.c); let n = 0;
    const hit = this.hits(t, s);
    for (const r of hit) { const nr = Object.assign({}, r); for (const x of s.sets) { const c = this.col(t, x.c); nr[c.name] = this.coerce(t, c, this.ev(x.e, this.scope1(t, s.as, nr))); } this.check(t, nr, r); let ch = false; for (const c of t.cols) if (str(r[c.name]) !== str(nr[c.name])) ch = true; for (const c of t.pk) if (cmp(r[c], nr[c]) !== 0) this.parentGone(t, [r], true); if (ch) { Object.assign(r, nr); n++; } }
    return { type: 'dml', affected: n, matched: hit.length };
  }
  parentGone(t, gone, upd) {
    for (const u of this.T.values()) for (const f of u.fks) if (f.t.toLowerCase() === t.name.toLowerCase()) {
      const kids = u.rows.filter(r => !(u === t && gone.includes(r)) && gone.some(g => f.cols.every((c, i) => { const v = r[this.col(u, c).name]; return v !== null && cmp(v, g[this.col(t, f.rc[i]).name]) === 0; })));
      if (!kids.length) continue;
      if (f.od === 'CASCADE' && !upd) { u.rows = u.rows.filter(r => !kids.includes(r)); this.parentGone(u, kids); }
      else if (f.od === 'SET NULL' && !upd) for (const r of kids) for (const c of f.cols) r[this.col(u, c).name] = null;
      else throw new SqlError('23000', 1451, `Cannot delete or update a parent row: a foreign key constraint fails (\`${this.nom}\`.\`${u.name}\`, CONSTRAINT \`${f.name || u.name + '_ibfk_1'}\` FOREIGN KEY (\`${f.cols.join('`, `')}\`) REFERENCES \`${t.name}\` (\`${f.rc.join('`, `')}\`))`, `des lignes de « ${u.name} » parlent encore de cette ligne : supprime-les d'abord`);
    }
  }
  del(s) {
    const t = this.table(s.name), gone = this.hits(t, s);
    this.parentGone(t, gone); t.rows = t.rows.filter(r => !gone.includes(r));
    return { type: 'dml', affected: gone.length };
  }
  /* ---------- SELECT ---------- */
  source(r, up) {
    if (r.sub) { const q = this.query(r.sub, up); return { as: r.as.toLowerCase(), name: r.as, t: null, cols: q.cols, rows: q.rows.map(x => { const o = {}; q.cols.forEach((c, i) => { o[c] = x[i]; }); return o; }) }; }
    const t = this.table(r.name); return { as: r.as.toLowerCase(), name: r.as, t, cols: t.cols.map(c => c.name), rows: t.rows };
  }
  query(s, up) {
    if (s.k === 'union') {
      const a = this.query(s.l, up), b = this.query(s.r, up); if (a.cols.length !== b.cols.length) throw new SqlError('21000', 1222, 'The used SELECT statements have a different number of columns', 'les deux SELECT d\'un UNION doivent avoir le même nombre de colonnes');
      let rows = a.rows.concat(b.rows); if (!s.all) rows = this.uniq(rows);
      if (s.order) { const keys = s.order.map(o => { const i = o.e.k === 'lit' ? o.e.v - 1 : a.cols.findIndex(c => c.toLowerCase() === (o.e.n || '').toLowerCase()); if (i < 0) throw new SqlError('42S22', 1054, `Unknown column '${o.e.n}' in 'order clause'`); return [i, o.d]; }); rows = rows.slice().sort((x, y) => { for (const [i, d] of keys) { const c = this.ncmp(x[i], y[i]); if (c) return d ? -c : c; } return 0; }); }
      return { cols: a.cols, rows: this.limit(s, rows) };
    }
    const srcs = []; let sets = [{ tabs: [], up }];
    if (s.from) {
      const s0 = this.source(s.from, up); srcs.push(s0); sets = s0.rows.map(row => ({ tabs: [{ as: s0.as, t: s0.t, cols: s0.cols, row }], up }));
      for (const j of s.joins) {
        const sj = this.source(j.t, up); if (srcs.some(x => x.as === sj.as)) throw new SqlError('42000', 1066, `Not unique table/alias: '${sj.name}'`, `la table « ${sj.name} » apparaît deux fois : donne-leur des alias avec AS`); srcs.push(sj);
        const tab = row => ({ as: sj.as, t: sj.t, cols: sj.cols, row }), nul = Object.fromEntries(sj.cols.map(c => [c, null])), res = [];
        const test = sc => j.using ? j.using.every(c => { const v = sc.tabs[sc.tabs.length - 1].row[c], l = this.look(sc.tabs.slice(0, -1), c); return v !== null && l !== null && cmp(v, l) === 0; }) : !j.on || truth(this.ev(j.on, sc));
        if (j.on) this.probe(j.on, { tabs: srcs.map(x => ({ as: x.as, t: x.t, cols: x.cols, row: Object.fromEntries(x.cols.map(c => [c, null])) })), up }, 'on clause');
        const used = new Set();
        for (const sc of sets) { let m = false; for (const r of sj.rows) { const n = { tabs: sc.tabs.concat(tab(r)), up }; if (test(n)) { m = true; used.add(r); res.push(n); } } if (!m && j.type === 'left') res.push({ tabs: sc.tabs.concat(tab(nul)), up }); }
        if (j.type === 'right') for (const r of sj.rows) if (!used.has(r)) res.push({ tabs: srcs.slice(0, -1).map(x => ({ as: x.as, t: x.t, cols: x.cols, row: Object.fromEntries(x.cols.map(c => [c, null])) })).concat(tab(r)), up });
        sets = res;
      }
    }
    const items = [];
    for (const it of s.items) {
      if (!it.star) { items.push(it); continue; }
      if (!srcs.length) syn('', 'SELECT * a besoin d\'un FROM');
      const l = it.t ? srcs.filter(x => x.as === it.t.toLowerCase()) : srcs; if (!l.length) throw new SqlError('42S02', 1051, `Unknown table '${it.t}'`, `« ${it.t} » n'est ni une table ni un alias de la requête`);
      for (const x of l) for (const c of x.cols) items.push({ e: { k: 'col', t: x.as, n: c }, txt: c });
    }
    const cols = items.map(i => i.as || i.txt), empty = { tabs: srcs.map(x => ({ as: x.as, t: x.t, cols: x.cols, row: Object.fromEntries(x.cols.map(c => [c, null])) })), up };
    for (const i of items) this.probe(i.e, empty, 'field list'); if (s.where) { if (this.hasAgg(s.where)) throw new SqlError('HY000', 1111, 'Invalid use of group function', 'COUNT, SUM, AVG, MIN et MAX sont interdits dans WHERE : utilise HAVING, ou une sous-requête'); this.probe(s.where, empty, 'where clause'); }
    const alias = n => items.find(i => i.as && i.as.toLowerCase() === n.toLowerCase());
    if (s.where) sets = sets.filter(sc => truth(this.ev(s.where, sc)));
    const agg = s.group || items.some(i => this.hasAgg(i.e)) || (s.having && this.hasAgg(s.having)) || (s.order && s.order.some(o => this.hasAgg(o.e)));
    const resolve = e => { if (e.k === 'lit' && typeof e.v === 'number' && items[e.v - 1]) return items[e.v - 1].e; if (e.k === 'col' && !e.t) { const a = alias(e.n); if (a) return a.e; } return e; };
    let groups;
    if (agg) {
      const ge = (s.group || []).map(resolve); for (const e of ge) this.probe(e, empty, 'group statement');
      items.forEach((i, n) => this.fullGroup(i.e, ge, srcs, n + 1, !s.group, empty));
      if (s.group) { const M = new Map(); for (const sc of sets) { const k = JSON.stringify(ge.map(e => { const v = this.ev(e, sc); return typeof v === 'string' ? 's' + fold(v) : v === null ? null : num(v); })); if (!M.has(k)) M.set(k, []); M.get(k).push(sc); } groups = [...M.values()]; } else groups = [sets];
      groups = groups.map(g => Object.assign({}, g[0] || empty, { group: g }));
    } else groups = sets;
    if (s.having) groups = groups.filter(sc => truth(this.ev(this.subst(s.having, alias), sc)));
    let out = groups.map(sc => ({ sc, r: items.map(i => this.ev(i.e, sc)) }));
    if (s.order) {
      const keys = s.order.map(o => { let e = o.e; if (e.k === 'lit' && typeof e.v === 'number') { if (!items[e.v - 1]) throw new SqlError('42S22', 1054, `Unknown column '${e.v}' in 'order clause'`); return { i: e.v - 1, d: o.d }; } if (e.k === 'col' && !e.t) { const i = items.findIndex(x => x.as && x.as.toLowerCase() === e.n.toLowerCase()); if (i >= 0) return { i, d: o.d }; } e = this.subst(e, alias); this.probe(e, empty, 'order clause'); return { e, d: o.d }; });
      out.forEach(x => { x.k = keys.map(k => k.e ? this.ev(k.e, x.sc) : x.r[k.i]); });
      out.sort((a, b) => { for (let i = 0; i < keys.length; i++) { const c = this.ncmp(a.k[i], b.k[i]); if (c) return keys[i].d ? -c : c; } return 0; });
    }
    let rows = out.map(x => x.r); if (s.distinct) rows = this.uniq(rows);
    return { cols, rows: this.limit(s, rows) };
  }
  limit(s, rows) { if (!s.limit) return rows; const n = e => { if (!e) return 0; const v = this.ev(e, null); if (typeof v === 'string') syn(`'${v}'`, 'LIMIT attend un entier : avec execute(), la valeur est envoyée comme du texte. Utilise bindValue(..., PDO::PARAM_INT) ou (int)'); return v; }; const a = n(s.limit[0]); return rows.slice(a, a + n(s.limit[1])); }
  uniq(rows) { const S = new Set(); return rows.filter(r => { const k = JSON.stringify(r.map(v => typeof v === 'string' ? 's' + fold(v) : v === null ? null : num(v))); if (S.has(k)) return false; S.add(k); return true; }); }
  ncmp(a, b) { return a === null ? (b === null ? 0 : -1) : b === null ? 1 : cmp(a, b); }
  subst(e, alias) { if (!e || typeof e !== 'object' || e instanceof Dec || e.k === 'lit') return e; if (e.k === 'col' && !e.t) { const a = alias(e.n); return a ? a.e : e; } if (e.k === 'sub' || e.k === 'select') return e; const o = Array.isArray(e) ? [] : {}; for (const k in e) o[k] = typeof e[k] === 'object' && e[k] ? this.subst(e[k], alias) : e[k]; return o; }
  hasAgg(e) { if (!e || typeof e !== 'object' || e instanceof Dec || e.k === 'sub' || e.k === 'select' || e.k === 'exists') return false; if (e.k === 'fn' && AGG.has(e.f)) return true; for (const k in e) if (k !== 'q' && typeof e[k] === 'object' && this.hasAgg(e[k])) return true; return false; }
  probe(e, sc, where) { if (!e || typeof e !== 'object' || e instanceof Dec || e.k === 'sub' || e.k === 'exists') return; if (e.k === 'col') { this.find(sc, e, where); return; } if (e.k === 'fn' && !AGG.has(e.f) && !FN[e.f]) throw new SqlError('42000', 1305, `FUNCTION ${this.nom}.${e.f} does not exist`, `la fonction ${e.f}() n'existe pas (ou n'est pas disponible dans ce simulateur)`); for (const k in e) if (k !== 'q' && typeof e[k] === 'object') this.probe(e[k], sc, where); }
  fullGroup(e, ge, srcs, n, noGroup, empty) {
    if (!e || typeof e !== 'object' || e instanceof Dec || (e.k === 'fn' && AGG.has(e.f)) || e.k === 'sub') return;
    const loc = c => this.find(empty, c, 'field list', true);
    if (e.k === 'col') {
      const l = loc(e); if (!l) return;
      for (const g of ge) if (g.k === 'col') { const m = loc(g); if (m && m.tab === l.tab && m.c === l.c) return; if (m && m.tab.t && m.tab.t.pk.length === 1 && m.tab.t.pk[0] === m.c && (m.tab === l.tab || true)) return; }
      const full = `${l.tab.as}.${l.c}`;
      if (noGroup) throw new SqlError('42000', 1140, `In aggregated query without GROUP BY, expression #${n} of SELECT list contains nonaggregated column '${this.nom}.${full}'; this is incompatible with sql_mode=only_full_group_by`, `« ${l.c} » a une valeur par ligne, alors que COUNT/AVG/MIN/MAX/SUM résument toutes les lignes en une seule : MySQL ne sait pas quel ${l.c} afficher. Utilise ORDER BY … LIMIT 1, une sous-requête ou GROUP BY`);
      throw new SqlError('42000', 1055, `Expression #${n} of SELECT list is not in GROUP BY clause and contains nonaggregated column '${this.nom}.${full}' which is not functionally dependent on columns in GROUP BY clause; this is incompatible with sql_mode=only_full_group_by`, `« ${l.c} » n'est ni dans le GROUP BY, ni dans une fonction comme COUNT ou AVG`);
    }
    if (ge.some(g => JSON.stringify(g) === JSON.stringify(e))) return;
    for (const k in e) if (k !== 'q' && typeof e[k] === 'object') this.fullGroup(e[k], ge, srcs, n, noGroup, empty);
  }
  look(tabs, c) { for (const t of tabs) { const k = t.cols.find(x => x.toLowerCase() === c.toLowerCase()); if (k) return t.row[k]; } return null; }
  find(sc, e, where, soft) {
    for (let s = sc; s; s = s.up) {
      const l = []; for (const t of s.tabs) { if (e.t && t.as !== e.t.toLowerCase()) continue; const c = t.cols.find(x => x.toLowerCase() === e.n.toLowerCase()); if (c !== undefined) l.push({ tab: t, c }); }
      if (l.length > 1 && !soft) throw new SqlError('23000', 1052, `Column '${e.n}' in ${where || 'field list'} is ambiguous`, `« ${e.n} » existe dans plusieurs tables : précise laquelle, par exemple ${l[0].tab.as}.${e.n}`);
      if (l.length) return l[0];
    }
    if (soft) return null;
    const av = []; for (let s = sc; s; s = s.up) for (const t of s.tabs) av.push(`${t.as} (${t.cols.join(', ')})`);
    throw new SqlError('42S22', 1054, `Unknown column '${e.t ? e.t + '.' : ''}${e.n}' in '${where || 'field list'}'`, `la colonne « ${e.t ? e.t + '.' : ''}${e.n} » n'existe pas${av.length ? '. Colonnes disponibles : ' + av.join(' ; ') : ''}${!e.t && where !== 'order clause' ? '. Si « ' + e.n + ' » est un texte et pas une colonne, mets-le entre apostrophes : \'' + e.n + '\'' : ''}`);
  }
  ev(e, sc) {
    switch (e.k) {
      case 'lit': return e.v;
      case 'par': { const v = e.n !== undefined ? this.par.named[e.n] : this.par.pos[e.i]; return v === undefined ? null : v; }
      case 'col': { const f = this.find(sc, e); return f.tab.row[f.c]; }
      case 'and': { const a = truth(this.ev(e.l, sc)); if (a === false) return 0; const b = truth(this.ev(e.r, sc)); return b === false ? 0 : a === null || b === null ? null : 1; }
      case 'or': { const a = truth(this.ev(e.l, sc)); if (a) return 1; const b = truth(this.ev(e.r, sc)); return b ? 1 : a === null || b === null ? null : 0; }
      case 'not': { const a = truth(this.ev(e.e, sc)); return a === null ? null : a ? 0 : 1; }
      case 'cmp': { const a = this.ev(e.l, sc), b = this.ev(e.r, sc); if (e.o === '<=>') return b2n(a === null || b === null ? a === b : cmp(a, b) === 0); if (a === null || b === null) return null; const c = cmp(a, b); return b2n(e.o === '=' ? c === 0 : e.o === '<>' ? c !== 0 : e.o === '<' ? c < 0 : e.o === '>' ? c > 0 : e.o === '<=' ? c <= 0 : c >= 0); }
      case 'isnull': return b2n((this.ev(e.e, sc) === null) !== !!e.n);
      case 'like': { const a = this.ev(e.l, sc), b = this.ev(e.r, sc); if (a === null || b === null) return null; let re = ''; const p = fold(str(b)); for (let i = 0; i < p.length; i++) { const c = p[i]; if (c === '\\' && i + 1 < p.length) { re += p[++i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); } else re += c === '%' ? '[^]*' : c === '_' ? '[^]' : c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); } return b2n(new RegExp('^' + re + '$').test(fold(str(a))) !== !!e.n); }
      case 'between': { const v = this.ev(e.e, sc), a = this.ev(e.a, sc), b = this.ev(e.b, sc); if (v === null || a === null || b === null) return null; return b2n((cmp(v, a) >= 0 && cmp(v, b) <= 0) !== !!e.n); }
      case 'in': { const v = this.ev(e.e, sc); if (v === null) return null; let l; if (e.q) { const q = this.query(e.q, sc); if (q.cols.length !== 1) throw new SqlError('21000', 1241, 'Operand should contain 1 column(s)', 'la sous-requête d\'un IN ne doit renvoyer qu\'une colonne'); l = q.rows.map(r => r[0]); } else l = e.v.map(x => this.ev(x, sc)); if (l.some(x => x !== null && cmp(x, v) === 0)) return e.n ? 0 : 1; return l.some(x => x === null) ? null : e.n ? 1 : 0; }
      case 'sub': { const q = this.query(e.q, sc); if (q.cols.length !== 1) throw new SqlError('21000', 1241, 'Operand should contain 1 column(s)', 'cette sous-requête doit renvoyer une seule colonne'); if (q.rows.length > 1) throw new SqlError('21000', 1242, 'Subquery returns more than 1 row', 'la sous-requête renvoie plusieurs lignes : utilise IN au lieu de =, ou LIMIT 1'); return q.rows.length ? q.rows[0][0] : null; }
      case 'exists': return this.query(e.q, sc).rows.length ? 1 : 0;
      case 'neg': { const v = this.ev(e.e, sc); return v === null ? null : v instanceof Dec ? new Dec(-v.v, v.s) : -num(v); }
      case 'ar': {
        const a = this.ev(e.l, sc); if (e.r.k === 'intv') { if (a === null) return null; return addI(a, num(this.ev(e.r.e, sc)) * (e.o === '-' ? -1 : 1), e.r.u); } const b = this.ev(e.r, sc); if (a === null || b === null) return null; const x = num(a), y = num(b), sa = a instanceof Dec ? a.s : 0, sb = b instanceof Dec ? b.s : 0, isF = v => typeof v === 'string' || (typeof v === 'number' && !Number.isInteger(v)), fl = isF(a) || isF(b);
        if (e.o === '/') { if (y === 0) return null; return fl ? x / y : new Dec(x / y, sa + 4); } if (e.o === '%') return y === 0 ? null : x % y; if (e.o === 'DIV') return y === 0 ? null : Math.trunc(x / y);
        const r = e.o === '+' ? x + y : e.o === '-' ? x - y : x * y; return !fl && (sa || sb) ? new Dec(r, e.o === '*' ? sa + sb : Math.max(sa, sb)) : r;
      }
      case 'case': { if (e.b) { const b = this.ev(e.b, sc); for (const [c, v] of e.w) { const x = this.ev(c, sc); if (x !== null && b !== null && cmp(x, b) === 0) return this.ev(v, sc); } } else for (const [c, v] of e.w) if (truth(this.ev(c, sc))) return this.ev(v, sc); return e.el ? this.ev(e.el, sc) : null; }
      case 'fn': return AGG.has(e.f) && (e.star || e.a.length) ? this.agg(e, sc) : this.fn(e, sc);
    }
    throw new SqlError('HY000', 1105, 'Unknown error');
  }
  agg(e, sc) {
    if (!sc || !sc.group) throw new SqlError('HY000', 1111, 'Invalid use of group function', `${e.f} ne peut pas être utilisé ici`);
    if (e.star) return sc.group.length;
    let v = sc.group.map(g => ({ g, v: this.ev(e.a[0], g) })).filter(x => x.v !== null);
    if (e.d) { const S = new Set(); v = v.filter(x => { const k = typeof x.v === 'string' ? 's' + fold(x.v) : num(x.v); if (S.has(k)) return false; S.add(k); return true; }); }
    if (e.f === 'COUNT') return v.length; if (!v.length) return null;
    if (e.f === 'GROUP_CONCAT') { if (e.order) { v.forEach(x => { x.k = e.order.map(o => this.ev(o.e, x.g)); }); v.sort((a, b) => { for (let i = 0; i < e.order.length; i++) { const c = this.ncmp(a.k[i], b.k[i]); if (c) return e.order[i].d ? -c : c; } return 0; }); } return v.map(x => e.a.map(a => str(this.ev(a, x.g))).join('')).join(e.sep === undefined ? ',' : e.sep); }
    const l = v.map(x => x.v); if (e.f === 'MIN') return l.reduce((a, b) => cmp(b, a) < 0 ? b : a); if (e.f === 'MAX') return l.reduce((a, b) => cmp(b, a) > 0 ? b : a);
    const s = l.reduce((a, b) => a + num(b), 0), sc0 = Math.max(...l.map(x => x instanceof Dec ? x.s : 0)), fl = l.some(x => typeof x === 'string' || (typeof x === 'number' && !Number.isInteger(x)));
    if (e.f === 'SUM') return fl ? s : new Dec(s, sc0); return fl ? s / l.length : new Dec(s / l.length, sc0 + 4);
  }
  fn(e, sc) { const f = FN[e.f]; if (!f) throw new SqlError('42000', 1305, `FUNCTION ${this.nom}.${e.f} does not exist`, `la fonction ${e.f}() n'est pas disponible dans ce simulateur`); if (e.a[1] && e.a[1].k === 'intv') return addI(this.ev(e.a[0], sc), num(this.ev(e.a[1].e, sc)) * (e.f === 'DATE_SUB' ? -1 : 1), e.a[1].u); return f.call(this, ...e.a.map(a => this.ev(a, sc))); }
}
function addI(d, n, u) { const x = toD(d); if (!x) return null; const M = { DAY: () => x.setUTCDate(x.getUTCDate() + n), WEEK: () => x.setUTCDate(x.getUTCDate() + 7 * n), MONTH: () => x.setUTCMonth(x.getUTCMonth() + n), YEAR: () => x.setUTCFullYear(x.getUTCFullYear() + n), HOUR: () => x.setUTCHours(x.getUTCHours() + n), MINUTE: () => x.setUTCMinutes(x.getUTCMinutes() + n) }; (M[u] || (() => {}))(); return /:/.test(d) || u === 'HOUR' || u === 'MINUTE' ? fmtDT(x) : fmtD(x); }
const nz = f => (...a) => a.some(x => x === null || x === undefined) ? null : f(...a);
const nzT = f => function (...a) { return a.some(x => x === null || x === undefined) ? null : f.apply(this, a); };
const FN = {
  CONCAT: nz((...a) => a.map(str).join('')), CONCAT_WS: (s, ...a) => s === null ? null : a.filter(x => x !== null).map(str).join(str(s)),
  UPPER: nz(s => str(s).toUpperCase()), LOWER: nz(s => str(s).toLowerCase()), LENGTH: nz(s => new TextEncoder().encode(str(s)).length), CHAR_LENGTH: nz(s => [...str(s)].length),
  SUBSTRING: (s, p, l) => s === null || p === null ? null : (() => { const c = [...str(s)]; let i = num(p); if (i === 0) return ''; i = i > 0 ? i - 1 : c.length + i; if (i < 0) return ''; return c.slice(i, l === undefined ? undefined : i + Math.max(0, num(l))).join(''); })(),
  LEFT: nz((s, n) => [...str(s)].slice(0, num(n)).join('')), RIGHT: nz((s, n) => num(n) <= 0 ? '' : [...str(s)].slice(-num(n)).join('')), TRIM: nz(s => str(s).replace(/^ +| +$/g, '')), REPLACE: nz((s, a, b) => str(a) === '' ? str(s) : str(s).split(str(a)).join(str(b))), REVERSE: nz(s => [...str(s)].reverse().join('')),
  ROUND: (v, n) => v === null ? null : (n === undefined || num(n) === 0) ? round(num(v), 0) : v instanceof Dec ? new Dec(round(v.v, num(n)), Math.min(v.s, num(n))) : round(num(v), num(n)),
  FLOOR: nz(v => Math.floor(num(v))), CEIL: nz(v => Math.ceil(num(v))), ABS: nz(v => v instanceof Dec ? new Dec(Math.abs(v.v), v.s) : Math.abs(num(v))), MOD: nz((a, b) => num(b) === 0 ? null : num(a) % num(b)), POWER: nz((a, b) => Math.pow(num(a), num(b))), SQRT: nz(a => num(a) < 0 ? null : Math.sqrt(num(a))), RAND: () => Math.random(),
  IFNULL: (a, b) => a === null ? b : a, COALESCE: (...a) => { const x = a.find(v => v !== null); return x === undefined ? null : x; }, NULLIF: (a, b) => a !== null && b !== null && cmp(a, b) === 0 ? null : a, IF: (c, a, b) => truth(c) ? a : b,
  GREATEST: nz((...a) => a.reduce((x, y) => cmp(y, x) > 0 ? y : x)), LEAST: nz((...a) => a.reduce((x, y) => cmp(y, x) < 0 ? y : x)),
  NOW() { return fmtDT(new Date(this.now)); }, CURDATE() { return fmtD(new Date(this.now)); }, DATE: nz(v => { const d = toD(v); return d ? fmtD(d) : null; }),
  YEAR: nz(v => { const d = toD(v); return d ? d.getUTCFullYear() : null; }), MONTH: nz(v => { const d = toD(v); return d ? d.getUTCMonth() + 1 : null; }), DAY: nz(v => { const d = toD(v); return d ? d.getUTCDate() : null; }), HOUR: nz(v => { const d = toD(v); return d ? d.getUTCHours() : null; }),
  DATEDIFF: nz((a, b) => { const x = toD(a), y = toD(b); return x && y ? Math.round((Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()) - Date.UTC(y.getUTCFullYear(), y.getUTCMonth(), y.getUTCDate())) / 864e5) : null; }),
  TIMESTAMPDIFF: nzT(function () { return null; }), DATE_ADD: () => null, DATE_SUB: () => null, LAST_INSERT_ID() { return this.lastId; }, DATABASE() { return this.nom; }, VERSION: () => '8.4.3',
  DATE_FORMAT: nz((v, f) => { const d = toD(v); if (!d) return null; return str(f).replace(/%(.)/g, (_, c) => ({ Y: d.getUTCFullYear(), y: pad(d.getUTCFullYear() % 100), m: pad(d.getUTCMonth() + 1), c: d.getUTCMonth() + 1, d: pad(d.getUTCDate()), e: d.getUTCDate(), H: pad(d.getUTCHours()), k: d.getUTCHours(), i: pad(d.getUTCMinutes()), s: pad(d.getUTCSeconds()), S: pad(d.getUTCSeconds()), M: MOIS[d.getUTCMonth()], b: MOIS[d.getUTCMonth()].slice(0, 3), W: JOURS[d.getUTCDay()], a: JOURS[d.getUTCDay()].slice(0, 3), w: d.getUTCDay(), j: '', T: fmtDT(d).slice(11), '%': '%' }[c] ?? c)); }),
};
FN.UCASE = FN.UPPER; FN.LCASE = FN.LOWER; FN.SUBSTR = FN.MID = FN.SUBSTRING; FN.CEILING = FN.CEIL; FN.POW = FN.POWER; FN.CURRENT_DATE = FN.CURDATE; FN.CURRENT_TIMESTAMP = FN.NOW; FN.DAYOFMONTH = FN.DAY; FN.CHARACTER_LENGTH = FN.CHAR_LENGTH;

/* ---------- affichage façon terminal mysql ---------- */
const show = v => v === null || v === undefined ? 'NULL' : typeof v === 'number' && !Number.isInteger(v) ? String(+v.toPrecision(12)) : String(v).replace(/\r?\n/g, ' ');
const wid = s => [...s].length;
function tableText(cols, rows) {
  if (!rows.length) return '(aucune ligne)';
  const w = cols.map((c, i) => Math.max(wid(c), ...rows.map(r => wid(show(r[i]))))), line = '+' + w.map(n => '-'.repeat(n + 2)).join('+') + '+';
  const isN = cols.map((_, i) => rows.every(r => r[i] === null || typeof r[i] === 'number' || r[i] instanceof Dec));
  const row = (r, h) => '|' + r.map((v, i) => { const s = h ? v : show(v), p = ' '.repeat(w[i] - wid(s)); return ' ' + (isN[i] && !h ? p + s : s + p) + ' '; }).join('|') + '|';
  return [line, row(cols, true), line, ...rows.map(r => row(r)), line, `${rows.length} ligne${rows.length > 1 ? 's' : ''}`].join('\n');
}

const API = { DB, SqlError, Parser, Dec, tableText, show, cmp };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
G.MiniSQL = API;
})(typeof window !== 'undefined' ? window : globalThis);
