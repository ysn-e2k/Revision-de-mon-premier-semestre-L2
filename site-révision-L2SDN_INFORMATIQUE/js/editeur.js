/* Éditeur : Monaco, le moteur de VS Code (dossier js/monaco, licence MIT), chargé au premier exercice ouvert.
   Les suggestions et les erreurs viennent de langages.js. Aucun accès à internet. */
(function (G) {
'use strict';
const ICI = document.currentScript ? document.currentScript.src : new URL('js/editeur.js', document.baseURI).href, VS = new URL('monaco/vs', ICI).href;
const { LG, creer: ctx, lire, ouvertes, params } = G.Langages, S = G.Suggestions;
const ID = { c: 'c', java: 'java', php: 'php', sql: 'mysql', sh: 'bash', make: 'makefile' }, DE = Object.fromEntries(Object.entries(ID).map(([a, b]) => [b, a]));
const NOM = { c: 'C', java: 'Java', php: 'PHP', sql: 'SQL', sh: 'Shell', make: 'Makefile' };
const LF = 1; /* EndOfLinePreference.LF */

/* ---------- couleurs de VS Code : Dark Modern et Light Modern ---------- */
const regles = c => Object.entries(c).flatMap(([k, v]) => v.split(' ').map(t => ({ token: t, foreground: k.slice(0, 6), ...(k[6] ? { fontStyle: 'italic' } : {}) })));
const SOMBRE = { '569CD6': 'keyword storage tag.html metatag.php metatag.html constant.php', C586C0: 'keyword.control keyword.directive', CE9178: 'string string.include attribute.value', D7BA7D: 'string.escape', B5CEA8: 'number', '6A9955': 'comment', '4EC9B0': 'type annotation', DCDCAA: 'function predefined', '9CDCFE': 'variable attribute.name string.placeholder', '4FC1FF': 'constant', D4D4D4: 'operator delimiter', '808080': 'delimiter.html', F44747: 'string.invalid string.escape.invalid' };
const CLAIR = { '0000FF': 'keyword storage constant.php attribute.value', AF00DB: 'keyword.control keyword.directive', A31515: 'string string.include', EE0000: 'string.escape', '098658': 'number', '008000': 'comment', '267F99': 'type annotation', '795E26': 'function predefined', '001080': 'variable string.placeholder', '0070C1': 'constant', '000000': 'operator delimiter', '800000': 'tag.html delimiter.html metatag.php metatag.html', E50000: 'attribute.name', CD3131: 'string.invalid string.escape.invalid' };
const C_SOMBRE = { 'editor.background': '#1F1F1F', 'editor.foreground': '#CCCCCC', 'editorLineNumber.foreground': '#6E7681', 'editorLineNumber.activeForeground': '#CCCCCC', 'editor.inactiveSelectionBackground': '#3A3D41', 'editor.selectionHighlightBackground': '#ADD6FF26', 'editor.findMatchBackground': '#9E6A03', 'editorIndentGuide.background1': '#404040', 'editorIndentGuide.activeBackground1': '#707070', 'editorWidget.background': '#202020', 'editorWidget.border': '#454545', 'editorSuggestWidget.background': '#202020', 'editorSuggestWidget.border': '#454545', 'editorSuggestWidget.selectedBackground': '#04395E', 'editorHoverWidget.background': '#202020', 'editorHoverWidget.border': '#454545', 'editorStickyScrollHover.background': '#2A2D2E', 'list.hoverBackground': '#2A2D2E', 'list.activeSelectionBackground': '#04395E', 'list.activeSelectionForeground': '#FFFFFF', 'input.background': '#313131', 'input.border': '#3C3C3C', 'input.foreground': '#CCCCCC', 'inputOption.activeBackground': '#2489DB82', 'inputOption.activeBorder': '#2488DB', focusBorder: '#0078D4', 'quickInput.background': '#222222', 'quickInput.foreground': '#CCCCCC', 'menu.background': '#1F1F1F', 'menu.foreground': '#CCCCCC', 'menu.selectionBackground': '#0078D4', 'menu.border': '#454545', 'button.background': '#0078D4', 'textLink.foreground': '#4DAAFC', 'widget.shadow': '#0000005C', 'minimap.background': '#1F1F1F' };
const C_CLAIR = { 'editor.background': '#FFFFFF', 'editor.foreground': '#3B3B3B', 'editorLineNumber.foreground': '#6E7681', 'editorLineNumber.activeForeground': '#171184', 'editor.inactiveSelectionBackground': '#E5EBF1', 'editor.selectionHighlightBackground': '#ADD6FF80', 'editorIndentGuide.background1': '#D3D3D3', 'editorIndentGuide.activeBackground1': '#939393', 'editorWidget.background': '#F8F8F8', 'editorWidget.border': '#C8C8C8', 'editorSuggestWidget.background': '#F8F8F8', 'editorSuggestWidget.border': '#C8C8C8', 'editorSuggestWidget.selectedBackground': '#E8E8E8', 'editorSuggestWidget.selectedForeground': '#000000', 'editorSuggestWidget.selectedIconForeground': '#3B3B3B', 'editorSuggestWidget.focusHighlightForeground': '#0066BF', 'editorHoverWidget.background': '#F8F8F8', 'editorHoverWidget.border': '#C8C8C8', 'list.hoverBackground': '#F2F2F2', 'list.activeSelectionBackground': '#E8E8E8', 'list.activeSelectionForeground': '#000000', 'input.border': '#CECECE', 'inputOption.activeBackground': '#BED6ED', 'inputOption.activeBorder': '#005FB8', focusBorder: '#005FB8', 'quickInput.background': '#F8F8F8', 'quickInput.foreground': '#3B3B3B', 'menu.border': '#CECECE', 'menu.selectionBackground': '#005FB8', 'menu.selectionForeground': '#FFFFFF', 'button.background': '#005FB8', 'textLink.foreground': '#005FB8', 'widget.shadow': '#00000029', 'minimap.background': '#FFFFFF' };
const sombre = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };

/* ---------- langages : couleurs des mots, paires, indentation ---------- */
const CTRL_C = 'break case continue default do else for goto if return switch while'.split(' '), CTRL_J = 'assert break case catch continue default do else finally for if return switch throw try while new'.split(' '), CTRL_P = 'break case catch continue default do echo else elseif endfor endforeach endif endswitch endwhile finally for foreach if include include_once match print require require_once return switch throw try while yield'.split(' ');
const DOC = [
  { beforeText: /^\s*\/\*\*(?!\/)([^*]|\*(?!\/))*$/, afterText: /^\s*\*\/$/, action: { indentAction: 2, appendText: ' * ' } },
  { beforeText: /^\s*\/\*\*(?!\/)([^*]|\*(?!\/))*$/, action: { indentAction: 0, appendText: ' * ' } },
  { beforeText: /^(\t|[ ])*[ ]\*([ ]([^*]|\*(?!\/))*)?$/, action: { indentAction: 0, appendText: '* ' } },
  { beforeText: /^(\t|[ ])*[ ]\*\/\s*$/, action: { indentAction: 0, removeText: 1 } },
  { beforeText: /^\s*(\bcase\s.+:|\bdefault\s*:)$/, afterText: /^(?!\s*(\bcase\b|\bdefault\b))/, action: { indentAction: 1 } },
];
/* une instruction seule après if, for, while ou else : une indentation, puis retour */
const SEUL = /^\s*(((else\s+)?if|for|foreach|while)\s*\(.*\)|\}?\s*else)\s*$/, APRES = { previousLineText: /^\s*(((else ?)?if|for|foreach|while)\s*\(.*\)\s*|\}?\s*else\s*)$/, beforeText: /^\s+([^{i\s]|i(?!f\b))/, action: { indentAction: 3 } };
const INDENT = { increaseIndentPattern: /^((?!\/\/).)*(\{[^}"'`]*|\([^)"'`]*|\[[^\]"'`]*)$/, decreaseIndentPattern: /^((?!.*?\/\*).*\*\/)?\s*[)}\]].*$/, indentNextLinePattern: SEUL };
const paires = (...L) => L.map(([open, close, ...notIn]) => ({ open, close, ...(notIn.length ? { notIn } : {}) }));
const COURANTES = [['{', '}'], ['[', ']'], ['(', ')'], ['"', '"', 'string'], ["'", "'", 'string', 'comment']], COMM = [['/*', ' */', 'string', 'comment'], ['/**', ' */', 'string']];

function langages(M, { cpp, java, php, mysql }) {
  const regle = (L, i, r) => { const k = L.findIndex(i); L.splice(k < 0 ? 0 : k, k < 0 ? 0 : 1, ...r); };
  const mot = (kw, ctl, typ, cst) => {
    const av = { '@ctrl': 'keyword.control', '@keywords': 'keyword', '@typ': 'type' };
    return [[/[a-zA-Z_]\w*(?=\s*\()/, { cases: { ...av, ...typ, '@default': 'function' } }], [/[a-zA-Z_]\w*/, { cases: { ...av, '@cst': 'constant', ...cst, ...typ, '@default': 'variable' } }]];
  };
  /* C : ce module sert aussi au C++, on garde les mots du C */
  const c = cpp.language; c.keywords = S.C_KW.filter(k => !CTRL_C.includes(k)); c.ctrl = CTRL_C; c.typ = S.C_TY; c.cst = S.C_CST;
  regle(c.tokenizer.root, r => Array.isArray(r) && r[1].cases && r[1].cases['@keywords'], mot(0, 0, { '~t_\\w+': 'type' }, { '~[A-Z][A-Z0-9_]+': 'constant' }));
  c.tokenizer.string = [[/%[-+ 0#]*(?:\*|\d+)?(?:\.(?:\*|\d+))?(?:hh|h|ll|l|z|j|t|L)?[diouxXeEfFgGaAcspn%]/, 'string.placeholder'], [/[^\\"%]+/, 'string'], [/%/, 'string'], [/@escapes/, 'string.escape'], [/\\./, 'string.escape.invalid'], [/"/, 'string', '@pop']];
  Object.assign(cpp.conf, { autoClosingPairs: paires(...COURANTES, ...COMM), indentationRules: INDENT, onEnterRules: [...DOC, APRES] });
  /* Java */
  const j = java.language; j.ctrl = CTRL_J; j.keywords = j.keywords.filter(k => !CTRL_J.includes(k)); j.typ = []; j.cst = ['true', 'false', 'null'].filter(() => false);
  regle(j.tokenizer.root, r => Array.isArray(r) && r[1].cases && r[1].cases['@keywords'], mot(0, 0, { '~[A-Z][A-Z0-9]*_[A-Z0-9_]*|[A-Z][A-Z0-9]{2,}': 'constant', '~[A-Z]\\w*': 'type' }, {}));
  Object.assign(java.conf, { autoClosingPairs: paires(...COURANTES, ...COMM), indentationRules: INDENT, onEnterRules: [...DOC, APRES] });
  /* PHP : fonctions en jaune, variables dans les chaînes */
  const p = php.language; p.ctrl = CTRL_P; p.phpKeywords = [...new Set([...p.phpKeywords, ...S.P_KW])].filter(k => !CTRL_P.includes(k)); p.phpPreDefinedVariables = p.phpPreDefinedVariables || [];
  const typP = { '@ctrl': 'keyword.control.php', '@phpKeywords': 'keyword.php', '@phpCompileTimeConstants': 'constant.php' };
  regle(p.tokenizer.phpRoot, r => Array.isArray(r) && r[1].cases && r[1].cases['@phpKeywords'], [[/(int|string|float|bool|void|mixed|callable|iterable)\b(?!\s*\()/, 'keyword.php'], [/[a-zA-Z_]\w*(?=\s*\()/, { cases: { ...typP, '~[A-Z]\\w*': 'type.php', '@default': 'function.php' } }], [/[a-zA-Z_]\w*/, { cases: { ...typP, '~[A-Z][A-Z0-9_]+': 'constant', '~[A-Z]\\w*': 'type.php', '@default': 'variable.php' } }]]);
  p.tokenizer.phpDoubleQuoteString = [[/\{?\$\w+(?:->\w+|\[[^\]"]*\])*\}?/, 'variable.php'], [/[^\\"${]+/, 'string.php'], [/[${]/, 'string.php'], [/@escapes/, 'string.escape.php'], [/\\./, 'string.php'], [/"/, 'string.php', '@pop']];
  p.tokenizer.phpSingleQuoteString = [[/[^\\']+/, 'string.php'], [/\\[\\']/, 'string.escape.php'], [/\\/, 'string.php'], [/'/, 'string.php', '@pop']];
  Object.assign(php.conf, { autoClosingPairs: paires(['{', '}', 'string'], ['[', ']', 'string'], ['(', ')', 'string'], ['"', '"', 'string'], ["'", "'", 'string', 'comment'], ...COMM), surroundingPairs: paires(['{', '}'], ['[', ']'], ['(', ')'], ['"', '"'], ["'", "'"], ['<', '>']), onEnterRules: [...DOC, APRES, { beforeText: /<([a-zA-Z][\w-]*)([^<>"']|"[^"]*"|'[^']*')*>$/, afterText: /^<\/[a-zA-Z]/, action: { indentAction: 2 } }],
    indentationRules: { increaseIndentPattern: /({(?!.*}).*|\(|\[|\b((else\s?)?if|else|for(each)?|while|switch|case)\b.*:)\s*((\/[/*].*|)?$|\?>)/, decreaseIndentPattern: /^(.*\*\/)?\s*((\})|(\)+[;,])|(\]\)*[;,])|\b(else:)|\b((end(if|for(each)?|while|switch));))/, indentNextLinePattern: SEUL } });
  /* SQL */
  Object.assign(mysql.conf, { autoClosingPairs: paires(...COURANTES.map(x => x.slice(0, 2).concat(x[0] === '"' || x[0] === "'" ? ['string', 'comment'] : [])), ['`', '`', 'string', 'comment']) });
  mysql.language.operators = mysql.language.operators.filter(o => !/^[A-Z]+$/.test(o)); mysql.language.keywords = [...new Set([...mysql.language.keywords, 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'LIKE', 'BETWEEN', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'OUTER', 'UNION'])];
  regle(mysql.language.tokenizer.root, r => Array.isArray(r) && String(r[0]) === '/[\\w@]+/', [[/[\w@]+(?=\s*\()/, { cases: { '@builtinFunctions': 'predefined', '@keywords': 'keyword', '@default': 'identifier' } }], [/[\w@]+/, { cases: { '@keywords': 'keyword', '@default': 'identifier' } }]]);

  /* Makefile : absent de Monaco. Shell : le sien ignore les variables dans les chaînes, on le remplace. */
  const varSh = [[/\$\{[^}"]*\}?/, 'variable'], [/\$\(\(/, 'operator'], [/\$\w+|\$[@#?$!*-]/, 'variable']];
  const corps = [[/(\s|^)(#.*$)/, ['', 'comment']], ...varSh, [/"/, 'string', '@dq'], [/'/, 'string', '@sq'], [/\\./, 'string.escape'], [/([A-Za-z_]\w*)(\+?=)/, ['variable', 'operator']], [/(\s)(--?[A-Za-z][\w-]*)/, ['', 'keyword']], [/[A-Za-z_][\w.\/-]*/, { cases: { '@ctl': 'keyword.control', '@cmd': 'function', '@default': '' } }], [/\d+(?![\w.])/, 'number'], [/[{}()[\]]/, '@brackets'], [/[|&;<>=!]+/, 'operator']];
  const chaines = { dq: [[/\\./, 'string.escape'], ...varSh, [/[^"$\\]+/, 'string'], [/\$/, 'string'], [/"/, 'string', '@pop']], sq: [[/[^']+/, 'string'], [/'/, 'string', '@pop']] }, mots = { ctl: S.SH_KW, cmd: S.SH_CMD.map(x => x[0]).concat('bash', 'sh', 'source', 'set') };
  const confSh = { comments: { lineComment: '#' }, brackets: [['{', '}'], ['[', ']'], ['(', ')']], autoClosingPairs: paires(...COURANTES.map(x => x.slice(0, 2).concat('string', 'comment').slice(0, x[0] === '"' || x[0] === "'" ? 4 : 2)), ['`', '`', 'string', 'comment']), surroundingPairs: paires(['{', '}'], ['[', ']'], ['(', ')'], ['"', '"'], ["'", "'"], ['`', '`']) };
  M.languages.register({ id: 'bash', aliases: ['Shell'] }); M.languages.setMonarchTokensProvider('bash', { ...mots, tokenizer: { root: [[/(<<-?\s*['"]?)(\w+)(['"]?)/, ['operator', { token: 'string', next: '@here.$2' }, '']], ...corps], here: [[/^\s*(\w+)\s*$/, { cases: { '$1==$S2': { token: 'string', next: '@pop' }, '@default': 'string' } }], ...varSh, [/[^$]+/, 'string'], [/\$/, 'string']], ...chaines } });
  M.languages.setLanguageConfiguration('bash', { ...confSh, indentationRules: { increaseIndentPattern: /^\s*((if|while|until|for)\b.*;\s*(then|do)|then|do|else|.*\{|.*\bin|[^()]*\))\s*(#.*)?$/, decreaseIndentPattern: /^\s*(fi|done|esac|else|elif\b.*|then|do|\}|;;)\s*$/ } });
  M.languages.register({ id: 'makefile', aliases: ['Makefile'] });
  M.languages.setMonarchTokensProvider('makefile', { ...mots, tokenizer: { root: [[/^\t/, { token: '', next: '@commande' }], [/#.*$/, 'comment'], [/^(\w+)(\s*[:+?]?=)/, ['variable', 'operator']], [/^([^\s:#=][^:#=]*)(:)(?!=)/, ['function', 'operator']], [/\$\(\w*\)?|\$[@<^*?]/, 'variable'], [/./, '']], commande: [[/^(?!\t)/, { token: '@rematch', next: '@pop' }], [/^\t/, ''], [/\$\(\w*\)?|\$[@<^*?]/, 'variable'], ...corps], ...chaines } });
  M.languages.setLanguageConfiguration('makefile', { ...confSh, onEnterRules: [{ beforeText: /^[^\s#=][^#=]*:(?!=).*$/, action: { indentAction: 0, appendText: '\t' } }] });
  /* signatures PHP, affichées sans <?php */
  M.languages.register({ id: 'phpsig' }); M.languages.setMonarchTokensProvider('phpsig', { ...p, tokenizer: { ...p.tokenizer, root: [{ include: 'phpRoot' }] } });
}

/* ---------- mise en forme : on refait l'indentation, rien d'autre ---------- */
function indenter(t, lg) {
  const { m, z } = lire(t, lg), st = [], ML = m.split('\n'); let p = 0, seul = 0, suite = false;
  const R = t.split('\n').map((l, i) => {
    const d = p, c = ML[i].trim(); p += l.length + 1;
    if (!l.trim()) return ''; if (z[d] === 1 || z[d] === 3 || (lg === 'php' && /^\s*(<\?php|\?>)/.test(l))) return l.trimEnd();
    if (z[d] === 2 && d && z[d - 1] === 2) return /^\s*\*/.test(l) ? '    '.repeat(st.length) + ' ' + l.trim() : l.trimEnd();
    if (lg === 'c' && /^\s*#/.test(l)) return l.trim();
    const alt = lg === 'php' && /^(elseif\b.*|else\s*):$|^end(if|for|foreach|while|switch)\b/.test(c); if (alt && st.length && st[st.length - 1].alt) st.pop();
    let deb = 0; for (const x of c) { if (/[)\]}]/.test(x)) deb++; else if (!/[\s;,]/.test(x)) break; }
    const fermer = () => { const g = st[st.length - 1]; if (g && --g.n <= 0) st.pop(); }; for (let k = 0; k < deb; k++) fermer();
    const g = st[st.length - 1], cas = /^(case\b.*|default\s*):/.test(c); if (g && g.sw && cas) g.cas = true;
    const n = st.length + st.filter(x => x.cas).length - (g && g.sw && cas ? 1 : 0) + (/^\{/.test(c) ? Math.max(0, seul - 1) : seul) + (suite && !seul ? 1 : 0);
    let o = 0, vu = 0; for (const x of c) { if (/[([{]/.test(x)) o++; else if (/[)\]}]/.test(x)) { if (vu < deb) vu++; else if (o > 0) o--; else fermer(); } }
    if (o > 0) st.push({ n: o, sw: /\bswitch\b/.test(c) && /\{$/.test(c) }); if (lg === 'php' && /\b(if|elseif|else|for|foreach|while)\b.*:$/.test(c)) st.push({ n: 1, alt: true });
    seul = o === 0 && /^(\}\s*)?(else\s*)?((if|for|foreach|while)\s*\(.*\)|else)$/.test(c) ? seul + 1 : /^\{/.test(c) ? Math.max(0, seul - 1) : 0; suite = o === 0 && !seul && !st.some(x => x.n > 0 && !x.alt && /[(,]$/.test(c)) && /[^+\-]([=+\-*/&|.?])$|&&$|\|\|$/.test(c) && !/\*\/$/.test(c);
    return '    '.repeat(Math.max(0, n)) + l.trim();
  });
  return R.join('\n');
}

/* ---------- services : suggestions, signatures, infobulles, définitions, plan ---------- */
const CTX = new Map(), de = m => CTX.get(m.uri.toString());
/* un caractère déclencheur n'ouvre la liste que là où il a un sens */
const declenche = (lg, ch, av) => ch === ' ' ? (lg === 'java' ? /\b(new|import)\s$/ : lg === 'php' ? /\bnew\s$|<\w+(\s[^<>]*)?\s$/ : lg === 'sql' ? /\b(FROM|JOIN|INTO|UPDATE)\s$/i : /\b(struct)\s$/).test(av) : ch === '.' ? lg === 'sql' ? /\w\.$/.test(av) : /[\w)\]"']\s*\.$/.test(av) && !/(^|[^\w.])\d+\.$/.test(av) : ch === '>' ? /->$/.test(av) : ch === ':' ? /::$/.test(av) : ch === '<' ? (lg === 'php' ? true : /#\s*include\s*<$/.test(av)) : ch === '"' ? /#\s*include\s*"$/.test(av) : ch === '/' ? lg === 'php' ? /<\/$/.test(av) : /\w\/$/.test(av) : ch === '-' ? /\s-$/.test(av) : ch === '(' ? /\$\($/.test(av) : ch === '{' ? /\$\{$/.test(av) : ch === '#' ? /(^|\n)\s*#$/.test(av) : ch === '!' ? /(^|\n)\s*!$/.test(av) : true;
const DECL = { c: ['.', '>', '#', '<', '"', '/', ' '], java: ['.', '@', ' '], php: ['$', '>', ':', '<', '/', ' ', '?', '!'], sql: ['.', ' '], sh: ['$', '-', '/', '{'], make: ['$', '(', '/'] };
function services(M) {
  const K = M.languages.CompletionItemKind, SK = M.languages.SymbolKind, rg = (m, a, b) => { const p = m.getPositionAt(a), q = m.getPositionAt(b); return new M.Range(p.lineNumber, p.column, q.lineNumber, q.column); };
  const sur = f => (...a) => { try { return f(...a); } catch (e) { console.warn('[éditeur]', e); return null; } };
  for (const [lg, id] of Object.entries(ID)) {
    const L = LG[lg], code = lg === 'php' ? 'phpsig' : lg === 'sh' || lg === 'make' ? 'bash' : id;
    M.languages.registerCompletionItemProvider(id, { triggerCharacters: DECL[lg], provideCompletionItems: sur((m, pos, cx) => {
      const c = de(m); if (!c) return null; const t = m.getValue(LF), off = m.getOffsetAt(pos); if (cx.triggerCharacter && !declenche(lg, cx.triggerCharacter, t.slice(Math.max(0, off - 200), off))) return null;
      if (lg === 'php' && cx.triggerCharacter === '<' && lire(t, 'php').z[off - 1] !== 3) return null;
      const R = L.comp(c, t, off); if (!R) return null; const r = R.r ?? /\w*$/.exec(t.slice(0, off))[0].length, ap = /^\w*/.exec(t.slice(off))[0].length, range = { insert: rg(m, off - r, off), replace: rg(m, off - r, off + ap) };
      return { suggestions: R.L.map(o => {
        const ed = o.remplace || o.edit; let txt = o.i ?? o.l;
        return { label: o.ps || o.r ? { label: o.l, detail: (o.ps || '').trimEnd() || undefined, description: o.r } : o.l, kind: K[o.g], detail: o.d || undefined, documentation: o.x ? { value: o.x } : undefined, insertText: txt, insertTextRules: o.s ? 4 : undefined, range, filterText: o.f || o.l, sortText: (o.g === 'Snippet' && !/^(else|do|try)$/.test(o.l) && L.comp !== LG.sql.comp ? 'cz' : o.o || 'm') + o.l.toLowerCase() + (o.ps ? (/^\(\)/.test(o.ps) ? '1z' : String(o.ps.split(',').length)) : ''), additionalTextEdits: ed ? [{ range: rg(m, ed.a, ed.b), text: ed.t }] : undefined, command: o.hint ? { id: 'editor.action.triggerParameterHints', title: '' } : undefined };
      }) };
    }) });
    if (L.sig) M.languages.registerSignatureHelpProvider(id, { signatureHelpTriggerCharacters: ['(', ','], signatureHelpRetriggerCharacters: [')'], provideSignatureHelp: sur((m, pos) => {
      const c = de(m), R = c && L.sig(c, m.getValue(LF), m.getOffsetAt(pos)); if (!R) return null;
      const signatures = R.L.map(s => { const net = s.s.replace(/"[^"]*"/g, x => x.replace(/./g, '_')); let p = net.indexOf('('); const P = params(net).map(x => { const i = net.indexOf(x, p); p = i + x.length; return { label: [i, i + x.length] }; }); return { label: s.s, parameters: P, documentation: s.x ? { value: s.x } : undefined }; });
      const a = signatures[R.act || 0].parameters.length; return { value: { signatures, activeSignature: R.act || 0, activeParameter: a ? Math.min(R.arg, a - 1) : 0 }, dispose() {} };
    }) });
    const info = (m, pos) => { const c = de(m), w = m.getWordAtPosition(pos); if (!c || !w) return null; const a = m.getOffsetAt({ lineNumber: pos.lineNumber, column: w.startColumn }), R = L.info && L.info(c, m.getValue(LF), m.getOffsetAt(pos), w.word, a); return R && { ...R, w, range: new M.Range(pos.lineNumber, w.startColumn, pos.lineNumber, w.endColumn) }; };
    M.languages.registerHoverProvider(id, { provideHover: sur((m, pos) => { const R = info(m, pos); return R ? { range: R.range, contents: [{ value: '```' + code + '\n' + R.c + '\n```' }, ...(R.x ? [{ value: R.x }] : [])] } : null; }) });
    M.languages.registerDefinitionProvider(id, { provideDefinition: sur((m, pos) => { const R = info(m, pos); return R && R.pos != null ? { uri: m.uri, range: rg(m, R.pos, R.pos + R.w.word.length) } : null; }) });
    if (L.plan) M.languages.registerDocumentSymbolProvider(id, { displayName: NOM[lg], provideDocumentSymbols: sur(m => { const c = de(m); if (!c) return []; const f = x => ({ name: x.n, detail: x.d || '', kind: SK[x.g], tags: [], range: rg(m, x.a, Math.max(x.b, x.pos)), selectionRange: rg(m, x.pos, x.pos), children: (x.f || []).map(f) }); return L.plan(c, m.getValue(LF)).map(f); }) });
    if (/^(c|java|php)$/.test(lg)) M.languages.registerOnTypeFormattingEditProvider(id, { autoFormatTriggerCharacters: ['{'], provideOnTypeFormattingEdits: sur((m, pos) => {
      const n = pos.lineNumber, x = m.getLineContent(n); if (n < 2 || !/^\s*\{\s*\}?\s*$/.test(x)) return []; let p = n - 1; while (p > 1 && !m.getLineContent(p).trim()) p--; const y = m.getLineContent(p); if (!SEUL.test(y)) return [];
      const d = /^\s*/.exec(y)[0], a = /^\s*/.exec(x)[0]; return d === a ? [] : [{ range: new M.Range(n, 1, n, a.length + 1), text: d }];
    }) });
    if (/^(c|java|php)$/.test(lg)) M.languages.registerDocumentFormattingEditProvider(id, { displayName: NOM[lg], provideDocumentFormattingEdits: sur(m => { const t = m.getValue(LF), n = indenter(t, lg); if (n === t) return []; const A = t.split('\n'), B = n.split('\n'); return A.flatMap((l, i) => l === B[i] ? [] : [{ range: new M.Range(i + 1, 1, i + 1, l.length + 1), text: B[i] }]); }) });
  }
}
function reperer(M, m, e) {
  let a, b; if (e.a !== undefined) { const p = m.getPositionAt(e.a), q = m.getPositionAt(Math.max(e.b, e.a + 1)); a = [p.lineNumber, p.column]; b = [q.lineNumber, q.column]; }
  else {
    const n = Math.min(Math.max(1, e.l || 1), m.getLineCount()), s = m.getLineContent(n), d = s.length - s.trimStart().length; let i = -1, f = 0;
    if (e.w) { const x = new RegExp((/^\w/.test(e.w) ? '\\b' : '') + e.w.replace(/\W/g, '\\$&') + (/\w$/.test(e.w) ? '\\b' : '')).exec(s); if (x) { i = x.index; f = x[0].length; } }
    if (i < 0 && /manquant|il manque un point-virgule/.test(e.m)) { const q = s.replace(/\/\/.*$/, '').trimEnd(); if (q) { i = q.length - 1; f = 1; } }
    if (i < 0) { const x = /« ([^»]+) »/.exec(e.m), k = x ? s.indexOf(x[1]) : -1; if (k >= 0) { i = k; f = x[1].length; } else { i = d; f = Math.max(1, s.trim().length); } }
    a = [n, i + 1]; b = [n, i + 1 + f];
  }
  const t = e.m.replace(/^./, x => x.toUpperCase());
  return { startLineNumber: a[0], startColumn: a[1], endLineNumber: b[0], endColumn: b[1], message: e.x ? `${t}\n${e.x}` : t, severity: M.MarkerSeverity.Error };
}

/* ---------- chargement ---------- */
let attente = null;
function charger() {
  return attente || (attente = new Promise((ok, ko) => {
    const s = document.createElement('script'); s.src = VS + '/loader.js'; s.onerror = () => ko(new Error('loader.js introuvable'));
    s.onload = () => {
      /* ouvert sans serveur (file://), le navigateur interdit les fils séparés : tout se fait dans la page, sans essayer */
      if (location.protocol === 'file:') G.MonacoEnvironment = { getWorker() { throw new Error('file:// : pas de fil séparé'); } };
      const req = G.require; req.config({ paths: { vs: VS }, 'vs/nls': { availableLanguages: { '*': 'fr' } } });
      req(['vs/basic-languages/cpp/cpp', 'vs/basic-languages/java/java', 'vs/basic-languages/php/php', 'vs/basic-languages/mysql/mysql', 'vs/editor/editor.main'], (cpp, java, php, mysql) => {
        try {
          const M = G.monaco; langages(M, { cpp, java, php, mysql }); services(M);
          M.editor.defineTheme('sombre', { base: 'vs-dark', inherit: true, rules: regles(SOMBRE), colors: C_SOMBRE }); M.editor.defineTheme('clair', { base: 'vs', inherit: true, rules: regles(CLAIR), colors: C_CLAIR });
          const theme = () => { M.editor.setTheme(sombre() ? 'sombre' : 'clair'); flottant.className = 'monaco-editor mo-fl ' + (sombre() ? 'vs-dark' : 'vs'); };
          const flottant = document.createElement('div'); flottant.id = 'mo-fl'; document.body.appendChild(flottant); theme();
          new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
          API.pret = true; ok();
        } catch (e) { ko(e); }
      }, ko);
    };
    document.head.appendChild(s);
  }));
}

/* ---------- l'éditeur d'un exercice ---------- */
const MODELES = new Map(), VUES = new Map(); let ici = null;
function fermer() { if (!ici) return; const x = ici; ici = null; VUES.set(x.id, x.ed.saveViewState()); x.fin(); x.ed.dispose(); }
function creer(host, o) {
  fermer(); const M = G.monaco, { ex, lang } = o, L = LG[lang];
  let m = MODELES.get(ex.id);
  if (!m) {
    /* on garde l'historique (Ctrl + Z) des 30 derniers exercices ouverts */
    if (MODELES.size >= 30) { const [a, v] = MODELES.entries().next().value; MODELES.delete(a); VUES.delete(a); CTX.delete(v.uri.toString()); v.dispose(); }
    m = M.editor.createModel(o.value, ID[lang], M.Uri.from({ scheme: 'exo', path: `/${ex.id}/${o.nom || 'code'}` })); MODELES.set(ex.id, m); CTX.set(m.uri.toString(), ctx(ex, lang));
  } else { MODELES.delete(ex.id); MODELES.set(ex.id, m); }
  m.updateOptions({ tabSize: 4, indentSize: 4, insertSpaces: lang !== 'make' }); if (m.getValue(LF) !== o.value) m.setValue(o.value); m.setEOL(0);
  host.innerHTML = `<div class="mo"></div><div class="edst"><button type="button" class="pb" title="Aller au problème suivant (F8)"></button><span class="pos"></span><span>${lang === 'make' ? 'Tabulations' : 'Espaces : 4'}</span><span>${NOM[lang]}</span></div>`;
  const boite = host.firstChild, pb = host.querySelector('.pb'), ps = host.querySelector('.pos'), large = () => boite.clientWidth >= 640;
  const ed = M.editor.create(boite, {
    model: m, automaticLayout: true, overflowWidgetsDomNode: document.getElementById('mo-fl'), fixedOverflowWidgets: true, ariaLabel: 'Éditeur de code',
    fontFamily: "Consolas, Menlo, Monaco, 'Courier New', monospace", fontSize: 14, lineNumbersMinChars: 3, glyphMargin: false, minimap: { enabled: large() }, padding: { top: 6 },
    autoIndent: 'full', formatOnType: true, autoClosingBrackets: 'languageDefined', autoClosingQuotes: 'languageDefined', autoClosingComments: 'languageDefined', autoClosingDelete: 'auto', autoClosingOvertype: 'auto', autoSurround: 'languageDefined', bracketPairColorization: { enabled: true }, matchBrackets: 'always', guides: { indentation: true },
    quickSuggestions: { other: true, comments: false, strings: false }, suggestOnTriggerCharacters: true, acceptSuggestionOnEnter: 'on', wordBasedSuggestions: 'off', suggest: { showStatusBar: false, localityBonus: false, insertMode: 'insert' }, parameterHints: { enabled: true }, snippetSuggestions: 'inline',
    renderWhitespace: lang === 'make' ? 'boundary' : 'selection', links: false, unicodeHighlight: { ambiguousCharacters: false, invisibleCharacters: false, nonBasicASCII: false }, colorDecorators: false, stickyScroll: { enabled: true }, scrollbar: { alwaysConsumeMouseWheel: false }, wordWrap: 'off',
  });
  if (VUES.has(ex.id)) ed.restoreViewState(VUES.get(ex.id));
  const KM = M.KeyMod, KC = M.KeyCode; ed.addAction({ id: 'l2.tests', label: 'Lancer les tests', keybindings: [KM.CtrlCmd | KC.Enter], contextMenuGroupId: 'navigation', contextMenuOrder: 0, run: () => o.onRun() });
  ed.addCommand(KM.CtrlCmd | KM.Shift | KC.KeyP, () => ed.trigger('clavier', 'editor.action.quickCommand')); ed.addCommand(KM.CtrlCmd | KC.KeyS, () => { o.onChange(m.getValue(LF)); });

  let tmr = 0; const lents = lang === 'java' ? 600 : 350;
  const verifier = () => { let E = []; try { E = L.erreurs(CTX.get(m.uri.toString()), m.getValue(LF)); } catch (e) { console.warn('[éditeur]', e); } M.editor.setModelMarkers(m, 'code', E.slice(0, 40).map(e => reperer(M, m, e))); };
  const compter = () => { const n = M.editor.getModelMarkers({ resource: m.uri }).length; pb.textContent = n ? `${n} problème${n > 1 ? 's' : ''}` : 'Aucun problème'; pb.classList.toggle('ko', n > 0); pb.disabled = !n; };
  const curseur = () => { const p = ed.getPosition(), s = ed.getSelections() || []; let n = 0; for (const x of s) n += m.getValueInRange(x, LF).length; ps.textContent = s.length > 1 ? `${s.length} sélections` : `L ${p.lineNumber}, col ${p.column}${n ? ` (${n} sélectionné${n > 1 ? 's' : ''})` : ''}`; };
  pb.onclick = () => { ed.focus(); ed.trigger('barre', 'editor.action.marker.next'); };
  const ecoutes = [m.onDidChangeContent(e => {
    if (m.getEOL() !== '\n') { m.setEOL(0); return; }
    M.editor.setModelMarkers(m, 'tests', []); o.onChange(m.getValue(LF)); clearTimeout(tmr); tmr = setTimeout(verifier, lents);
    /* balises HTML : « > » ferme la balise, « </ » la complète */
    const x = e.changes.length === 1 && !e.isUndoing && !e.isRedoing && !e.isFlush ? e.changes[0] : null; if (lang !== 'php' || !x || x.rangeLength || (x.text !== '>' && x.text !== '/')) return;
    const t = m.getValue(LF), i = x.rangeOffset + 1; if (lire(t, 'php').z[i - 1] !== 3) return; const av = t.slice(0, i); let s = '';
    if (x.text === '>') { const b = /<([a-zA-Z][\w-]*)(?:"[^"]*"|'[^']*'|[^<>"'])*>$/.exec(av); if (b && !S.VIDE.has(b[1].toLowerCase()) && !/\/>$/.test(av) && ouvertes(t, true).includes(b[1].toLowerCase())) s = `$0</${b[1]}>`; }
    else if (/<\/$/.test(av)) { const b = ouvertes(av.slice(0, -2)).pop(); if (b && !/^\s*\w*>/.test(t.slice(i)) && ouvertes(av.slice(0, -2) + t.slice(i), true).includes(b)) s = b + '>'; }
    if (s) setTimeout(() => { if (ici && ici.ed === ed && m.getValue(LF) === t) { ed.getContribution('snippetController2').insert(s, { undoStopBefore: false }); ed.trigger('balise', 'hideSuggestWidget'); } }, 0);
  }), M.editor.onDidChangeMarkers(u => { if (u.some(x => x.toString() === m.uri.toString())) compter(); }), ed.onDidChangeCursorSelection(curseur), ed.onDidLayoutChange(() => { const l = large(); if (ed.getOption(M.editor.EditorOption.minimap).enabled !== l) ed.updateOptions({ minimap: { enabled: l } }); })];
  compter(); curseur(); verifier(); if (L.pret) setTimeout(L.pret, 50);
  ici = { id: ex.id, ed, fin: () => { clearTimeout(tmr); ecoutes.forEach(x => x.dispose()); } };
  return {
    el: host, ed, get value() { return m.getValue(LF); },
    set(v) { ed.focus(); ed.pushUndoStop(); ed.executeEdits('site', [{ range: m.getFullModelRange(), text: v, forceMoveMarkers: true }]); ed.pushUndoStop(); ed.setPosition({ lineNumber: 1, column: 1 }); ed.setScrollTop(0); },
    setErr(l, msg) {
      if (!l) { M.editor.setModelMarkers(m, 'tests', []); return; } const e = reperer(M, m, { l, m: msg || 'Erreur sur cette ligne' });
      const dit = M.editor.getModelMarkers({ resource: m.uri, owner: 'code' }).some(x => x.startLineNumber === e.startLineNumber); M.editor.setModelMarkers(m, 'tests', dit ? [] : [e]); ed.revealLineInCenterIfOutsideViewport(e.startLineNumber);
    },
    focus() { ed.focus(); },
  };
}
const API = { pret: false, charger, creer, fermer, indenter };
G.Editeur = API;
})(window);
