/* Exercices d'Architecture système : niveaux 1 à 5 */
(function (G) {
const R = (s, ...v) => String.raw(s, ...v).replace(/\$\\\{/g, '${').replace(/\\`/g, '`');
const M = body => `int main(void){\n${body}\n    return 0;\n}`;
const INC = '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n';
const E = (G.EXOS = G.EXOS || {});
E.archi = {
  titre: 'Architecture système', court: 'ARCHI',
  resume: 'Du terminal jusqu\'aux tubes entre processus : commandes, grep, scripts bash, programmes C, makefile, fork, exec, pipe et diagrammes d\'activités.',
  niveaux: [
    { titre: 'Terminal et fichiers', desc: 'Se déplacer, créer, copier, déplacer, supprimer, et les droits rwx.' },
    { titre: 'Rechercher et filtrer', desc: 'cat, head, tail, grep et ses options, expressions régulières, cut, sort, uniq, tubes et redirections.' },
    { titre: 'Premiers scripts', desc: 'Shebang, variables, arguments $1 $# $@, tests, boucles et calculs.' },
    { titre: 'Scripts complets', desc: 'Fonctions, lecture de fichier, menus avec case, l\'archiveur du cours.' },
    { titre: 'Programmes C et ligne de commande', desc: 'argc, argv, stderr, codes de retour, fopen et fgetc, le programme KONKAT.' },
    { titre: 'Compilation et makefile', desc: 'Préprocesseur, gardes d\'inclusion, extern, gcc -c, édition de liens, makefile.' },
    { titre: 'Processus : fork et wait', desc: 'Créer un processus fils, attendre sa fin, récupérer son code de retour.' },
    { titre: 'Lancer un programme : exec', desc: 'execl, execv, execvp, paramètres sur la ligne de commande, mini-shell.' },
    { titre: 'Tubes', desc: 'pipe, read, write, close, dup2, communication entre programmes.' },
    { titre: 'Diagrammes et examen', desc: 'Diagrammes d\'activités UML, puis le sujet complet « carte ».' },
  ],
  exos: [],
};
const X = E.archi.exos;

/* Fichiers du cours (dossier « architecture système ») */
const ETU = `Martin;Lucas;G1;14;lucas.martin@univ-catholille.fr
Bernard;Emma;G2;9;emma.bernard@univ-catholille.fr
Dubois;Hugo;G1;17;hugo.dubois@gmail.com
Thomas;Lea;G3;11;lea.thomas@univ-catholille.fr
Robert;Louis;G2;6;louis.robert@yahoo.fr
Richard;Chloe;G3;15;chloe.richard@univ-catholille.fr
Petit;Nathan;G1;8;nathan.petit@gmail.com
Durand;Manon;G2;19;manon.durand@univ-catholille.fr
Leroy;Jules;G3;12;jules.leroy@univ-catholille
Moreau;Camille;G1;10;camille.moreau@univ-catholille.fr
martinez;Ines;G2;13;ines.martinez@univ-catholille.fr
`;
const LOG = `2026-09-20 08:12:03 INFO  Démarrage du serveur sur le port 8080
2026-09-20 08:12:04 INFO  Connexion à la base de données réussie
2026-09-20 08:15:22 WARNING Mémoire utilisée : 78%
2026-09-20 08:17:45 ERROR Échec de connexion de l'utilisateur alice depuis 192.168.1.42
2026-09-20 08:17:50 ERROR Échec de connexion de l'utilisateur alice depuis 192.168.1.42
2026-09-20 08:18:01 INFO  Connexion de l'utilisateur alice depuis 192.168.1.42
2026-09-20 09:02:13 INFO  Requête GET /index.html 200
2026-09-20 09:02:14 INFO  Requête GET /style.css 200
2026-09-20 09:03:40 WARNING Requête GET /admin 403
2026-09-20 09:05:11 INFO  Requête POST /login 200
2026-09-20 09:10:00 ERROR Requête GET /images/logo.png 404
2026-09-20 10:22:31 ERROR Échec de connexion de l'utilisateur bob depuis 10.0.0.7
2026-09-20 10:30:00 WARNING Mémoire utilisée : 91%
2026-09-20 10:30:05 CRITICAL Arrêt d'urgence du service cache
2026-09-20 10:31:00 INFO  Redémarrage du service cache
2026-09-20 11:45:12 INFO  Requête GET /index.html 200
2026-09-20 12:00:00 INFO  Sauvegarde quotidienne terminée
`;
/* Deuxièmes jeux de données : ta commande doit marcher sur n'importe quel fichier */
const ETU2 = `Garcia;Sofia;G2;16;sofia.garcia@univ-catholille.fr
Lambert;Noah;G1;7;noah.lambert@gmail.com
Faure;Alice;G3;20;alice.faure@univ-catholille.fr
MARTIN;Paul;G1;12;paul.martin@univ-catholille.fr
Roux;Lina;G3;15;lina.roux@hotmail.fr
Blanc;Tom;G2;10;tom.blanc@univ-catholille.fr
`;
const LOG2 = `2026-10-02 07:00:00 INFO  Démarrage du serveur sur le port 8080
2026-10-02 07:05:12 ERROR Échec de connexion de l'utilisateur alice depuis 172.16.0.5
2026-10-02 07:06:00 INFO  Connexion de l'utilisateur alice depuis 172.16.0.5
2026-10-02 08:00:01 INFO  Requête GET /index.html 200
2026-10-02 08:30:44 CRITICAL Disque plein sur /var
2026-10-02 08:31:00 ERROR Requête GET /rapport.pdf 404
2026-10-02 09:00:00 WARNING Mémoire utilisée : 85%
2026-10-02 09:12:30 ERROR Échec de connexion de l'utilisateur alice depuis 172.16.0.9
`;
const DATA = { 'etudiants.txt': ETU, 'server.log': LOG };
const DATA2 = { 'etudiants.txt': ETU2, 'server.log': LOG2 };
const ICI = '# Écris tes commandes ici, une par ligne\n';
/* read -p écrit l'invite sur la sortie d'erreur : on accepte les deux façons d'afficher « Votre choix : » */
const SANS_INVITE = s => s.replace(/Votre choix : ?\n?/g, '');

/* ======================= Niveau 1 : terminal et fichiers ======================= */
X.push({
  id: 'archi-terminal-quiz', niveau: 0, diff: 1, type: 'quiz', titre: 'Le terminal, le shell et les chemins',
  consigne: R`<p>Le <b>terminal</b> est la fenêtre où l'on tape du texte. Le <b>shell</b> (ici <code>bash</code>) est le programme qui lit chaque ligne tapée, la découpe en mots, et lance la commande demandée. Le début de ligne <code>alice@pc:~/archi_sys$</code> s'appelle l'<b>invite</b> (le <i>prompt</i>) : utilisateur, machine, dossier courant.</p>
<p>Un <b>chemin absolu</b> part de la racine <code>/</code> (<code>/home/alice/archi_sys</code>). Un <b>chemin relatif</b> part du dossier courant : <code>tp1/main.c</code>, <code>..</code> (le dossier parent), <code>.</code> (le dossier courant), <code>~</code> (ton dossier personnel).</p>`,
  questions: [
    { q: 'Qu\'est-ce que le shell ?', choix: ['Un programme qui lit tes commandes, les interprète et les fait exécuter', 'La fenêtre noire elle-même', 'Le processeur de l\'ordinateur'], bonne: 0, pourquoi: 'Le terminal n\'est que l\'affichage ; c\'est le shell (bash) qui comprend et exécute les commandes.' },
    { q: 'Dans l\'invite <code>alice@pc:~/archi_sys$</code>, que représente <code>~</code> ?', choix: ['Le dossier personnel de l\'utilisateur (/home/alice)', 'La racine du disque', 'Le dossier précédent'], bonne: 0, pourquoi: '<code>~</code> est un raccourci pour <code>/home/alice</code>. Ici on est donc dans <code>/home/alice/archi_sys</code>.' },
    { q: 'Quelle commande affiche le chemin du dossier courant ?', reponses: ['pwd'], pourquoi: '<code>pwd</code> = <i>print working directory</i>.' },
    { q: 'Le chemin <code>/home/alice/archi_sys/tp1</code> est…', choix: ['absolu : il part de la racine /', 'relatif : il part du dossier courant'], bonne: 0, pourquoi: 'Tout chemin qui commence par <code>/</code> est absolu.' },
    { q: 'Tu es dans <code>/home/alice/archi_sys</code>. Dans quel dossier t\'amène <code>cd ../..</code> ? (chemin absolu)', reponses: ['/home', '/home/'], pourquoi: 'Le premier <code>..</code> mène à <code>/home/alice</code>, le second à <code>/home</code>.' },
    { q: 'Quelle commande affiche le manuel de la commande <code>ls</code> ?', reponses: ['man ls'], pourquoi: '<code>man</code> ouvre la documentation ; on en sort avec la touche q.' },
  ],
  indices: [
    R`<p>Relis l'introduction : terminal = affichage, shell = programme qui interprète.</p>`,
    R`<p><code>..</code> remonte d'un dossier à chaque fois. Les commandes à connaître : <code>pwd</code>, <code>cd</code>, <code>ls</code>, <code>man</code>.</p>`,
    R`<p>Pour la question <code>cd ../..</code>, fais-le en deux étapes : <code>/home/alice/archi_sys</code> → <code>/home/alice</code> → ?</p>`,
  ],
});
X.push({
  id: 'archi-chemins', niveau: 0, diff: 1, type: 'shell', titre: 'Se déplacer avec cd',
  files: { 'tp/tp1/main.c': 'int main(void){\n    return 1;\n}\n', 'tp/tp2/main.c': '#include <stdio.h>\n\nint main(void){\n    printf("tp2\\n");\n    return 0;\n}\n', 'tp/notes.txt': 'Rendre le TP2 avant vendredi.\n' },
  consigne: R`<p>Tu commences dans <code>~/archi_sys</code>, qui contient un dossier <code>tp</code> (voir « Fichiers présents »). Écris, une par ligne, les commandes qui :</p><ol>
<li>vont dans le dossier <code>tp/tp1</code> avec <code>cd</code>, puis affichent le dossier courant avec <code>pwd</code> ;</li>
<li>affichent le contenu de <code>notes.txt</code> (qui est dans le dossier parent) avec <code>cat</code> et un chemin <b>relatif</b> ;</li>
<li>affichent le contenu de <code>main.c</code> du <code>tp2</code>, toujours avec un chemin relatif ;</li>
<li>reviennent dans ton dossier personnel avec <code>cd</code> sans argument, puis affichent <code>pwd</code>.</li></ol>`,
  exemple: { code: 'cd tp\npwd\nls', sortie: '/home/alice/archi_sys/tp\nnotes.txt\ntp1\ntp2' },
  depart: ICI, solution: 'cd tp/tp1\npwd\ncat ../notes.txt\ncat ../tp2/main.c\ncd\npwd\n',
  indices: [
    R`<p>Une commande par ligne. <code>cd dossier</code> change de dossier, <code>pwd</code> affiche où tu es, <code>cat fichier</code> affiche un fichier.</p>`,
    R`<p>Depuis <code>tp/tp1</code>, le dossier parent est <code>tp</code> : on l'écrit <code>..</code>. Donc <code>notes.txt</code> s'atteint avec <code>../notes.txt</code>, et le <code>main.c</code> du tp2 avec <code>../tp2/main.c</code>.</p>`,
    R`<pre><code class="sh">cd tp/tp1
pwd
cat ../notes.txt
...</code></pre>`,
  ],
  tests: [
    { nom: 'déplacements', requis: /\.\.\//, message: 'Utilise un chemin relatif avec .. pour atteindre le dossier parent.' },
    { nom: 'autres fichiers', files: { 'tp/notes.txt': 'Exposé le 12 janvier.\n', 'tp/tp2/main.c': 'int main(void){\n    return 0;\n}\n' } },
  ],
});
X.push({
  id: 'archi-mkdir', niveau: 0, diff: 1, type: 'shell', titre: 'Créer une arborescence',
  consigne: R`<p>Prépare le dossier d'un nouveau projet. Écris les commandes qui :</p><ol>
<li>créent le dossier <code>projet</code> ;</li>
<li>créent dedans trois dossiers : <code>src</code>, <code>include</code> et <code>doc</code> ;</li>
<li>créent un fichier vide <code>projet/README</code> avec <code>touch</code> ;</li>
<li>affichent le contenu de <code>projet</code> avec <code>ls</code>.</li></ol>
<p>Le correcteur regarde aussi les dossiers et fichiers créés.</p>`,
  exemple: { code: 'mkdir photos\nmkdir photos/2025 photos/2026\nls photos', sortie: '2025\n2026' },
  depart: ICI, solution: 'mkdir projet\nmkdir projet/src projet/include projet/doc\ntouch projet/README\nls projet\n',
  indices: [
    R`<p><code>mkdir nom</code> crée un dossier. On peut en créer plusieurs d'un coup : <code>mkdir a b c</code>.</p>`,
    R`<p>Le dossier <code>projet</code> doit exister avant de créer <code>projet/src</code>, sinon <code>mkdir</code> refuse (ou bien utilise <code>mkdir -p</code>, qui crée aussi les dossiers parents).</p>`,
    R`<pre><code class="sh">mkdir projet
mkdir projet/src projet/include projet/doc
touch ...
ls ...</code></pre>`,
  ],
  tests: [{ nom: 'arborescence', verif: ['out', 'code', 'fs'] }],
});
X.push({
  id: 'archi-cp-mv-rm', niveau: 0, diff: 2, type: 'shell', titre: 'Copier, renommer, supprimer',
  files: { 'tp1.c': 'int main(void){ return 0; }\n', 'tp2.c': 'int main(void){ return 2; }\n', 'notes.txt': 'fork renvoie 0 dans le fils\n', 'brouillon.txt': 'à jeter\n', 'vieux/a.o': 'objet', 'vieux/b.o': 'objet' },
  consigne: R`<p>Range le dossier courant (voir « Fichiers présents »). Écris les commandes qui :</p><ol>
<li>créent un dossier <code>sauvegarde</code> ;</li>
<li>copient <b>tous</b> les fichiers <code>.c</code> dans <code>sauvegarde</code> (en une seule commande, avec <code>*.c</code>) ;</li>
<li>renomment <code>notes.txt</code> en <code>notes_cours.txt</code> ;</li>
<li>suppriment <code>brouillon.txt</code> ;</li>
<li>suppriment le dossier <code>vieux</code> et tout son contenu ;</li>
<li>affichent <code>ls</code>, puis <code>ls sauvegarde</code>.</li></ol>`,
  exemple: { code: 'cp a.txt copie.txt\nmv copie.txt b.txt\nrm b.txt', note: '<code>cp</code> copie, <code>mv</code> déplace ou renomme, <code>rm</code> supprime (définitivement : il n\'y a pas de corbeille).' },
  depart: ICI, solution: 'mkdir sauvegarde\ncp *.c sauvegarde\nmv notes.txt notes_cours.txt\nrm brouillon.txt\nrm -r vieux\nls\nls sauvegarde\n',
  indices: [
    R`<p><code>*.c</code> est remplacé par le shell par la liste de tous les fichiers qui finissent par <code>.c</code> : <code>cp *.c sauvegarde</code> devient <code>cp tp1.c tp2.c sauvegarde</code>.</p>`,
    R`<p>Renommer, c'est déplacer vers un nouveau nom : <code>mv ancien nouveau</code>. Pour supprimer un dossier non vide, il faut l'option <code>-r</code> (récursif) de <code>rm</code>.</p>`,
    R`<pre><code class="sh">mkdir sauvegarde
cp *.c sauvegarde
mv notes.txt notes_cours.txt
...</code></pre>`,
  ],
  tests: [{ nom: 'rangement', verif: ['out', 'code', 'fs'] }, { nom: 'avec un fichier .c de plus', verif: ['out', 'code', 'fs'], files: { 'tp3.c': 'int x;\n' } }],
});
X.push({
  id: 'archi-droits-quiz', niveau: 0, diff: 2, type: 'quiz', titre: 'Les droits rwx',
  consigne: R`<p>Chaque fichier Linux a des droits pour trois catégories de personnes, dans cet ordre : le <b>propriétaire</b> (u), le <b>groupe</b> (g), les <b>autres</b> (o). Pour chacune, trois droits : <b>r</b> (lire), <b>w</b> (écrire), <b>x</b> (exécuter).</p>
<p><code>ls -l</code> les affiche : <code>-rwxr-x---</code> = un fichier (<code>-</code>), propriétaire <code>rwx</code>, groupe <code>r-x</code>, autres <code>---</code>.</p>
<p>En <b>octal</b>, r = 4, w = 2, x = 1, et on additionne pour chaque catégorie : <code>rwx</code> = 7, <code>r-x</code> = 5, <code>---</code> = 0, donc <code>-rwxr-x---</code> = 750.</p>`,
  questions: [
    { q: '<code>-rwxr-x---</code> : que peut faire un membre du groupe ?', choix: ['Lire et exécuter', 'Lire, écrire et exécuter', 'Rien du tout'], bonne: 0, pourquoi: 'Le deuxième bloc (<code>r-x</code>) concerne le groupe.' },
    { q: 'Que vaut <code>rwxr-xr--</code> en octal ?', reponses: ['754'], pourquoi: 'rwx = 4+2+1 = 7, r-x = 4+1 = 5, r-- = 4.' },
    { q: 'Écris les droits 640 sous forme de lettres (9 caractères).', reponses: ['rw-r-----'], pourquoi: '6 = 4+2 = rw-, 4 = r--, 0 = ---.' },
    { q: 'Le premier caractère de <code>drwxr-xr-x</code> est <code>d</code>. Qu\'est-ce que cela signifie ?', choix: ['C\'est un dossier (directory)', 'Le fichier est supprimé', 'C\'est un fichier caché'], bonne: 0, pourquoi: '<code>-</code> pour un fichier ordinaire, <code>d</code> pour un dossier, <code>l</code> pour un lien.' },
    { q: 'Que permet le droit <code>x</code> sur un <b>dossier</b> ?', choix: ['Exécuter tous les fichiers qu\'il contient', 'Entrer dans le dossier (cd) et accéder à ce qu\'il contient', 'Le supprimer'], bonne: 1, pourquoi: 'Pour un dossier, r = lister son contenu, w = créer ou supprimer dedans, x = le traverser.' },
    { q: 'Quelle commande ajoute le droit d\'exécution au propriétaire de <code>script.sh</code> ?', choix: ['chmod u+x script.sh', 'chmod u-x script.sh', 'chown x script.sh', 'exec script.sh'], bonne: 0, pourquoi: '<code>u</code> = propriétaire, <code>+</code> = ajouter, <code>x</code> = exécution.' },
    { q: 'Que fait <code>chmod 600 secret.txt</code> ?', choix: ['Seul le propriétaire peut lire et écrire, personne d\'autre n\'a de droit', 'Tout le monde peut lire', 'Le fichier devient exécutable'], bonne: 0, pourquoi: '6 = rw- pour le propriétaire, 0 pour le groupe et les autres.' },
  ],
  indices: [
    R`<p>Découpe toujours en trois blocs de trois caractères après le premier : propriétaire, groupe, autres.</p>`,
    R`<p>Valeurs : r = 4, w = 2, x = 1. Un tiret vaut 0. On additionne bloc par bloc.</p>`,
    R`<p>Exemple complet : <code>rw-r--r--</code> → 4+2+0 = 6, 4+0+0 = 4, 4+0+0 = 4 → 644.</p>`,
  ],
});
X.push({
  id: 'archi-chmod', niveau: 0, diff: 2, type: 'shell', titre: 'Changer les droits avec chmod',
  files: { 'script.sh': { data: '#!/bin/bash\necho "Le script fonctionne"\n', mode: 0o644 }, 'secret.txt': { data: 'code : 1234\n', mode: 0o644 }, 'public.txt': { data: 'Bienvenue\n', mode: 0o600 } },
  consigne: R`<p>Donne exactement ces droits, puis lance le script :</p><ul>
<li><code>script.sh</code> : <code>rwxr-xr-x</code> (tout le monde peut le lire et l'exécuter, seul le propriétaire peut le modifier) ;</li>
<li><code>secret.txt</code> : <code>rw-------</code> (seul le propriétaire peut le lire et l'écrire) ;</li>
<li><code>public.txt</code> : <code>rw-r--r--</code> ;</li>
<li>enfin, exécute <code>./script.sh</code>.</li></ul>
<p>Le correcteur vérifie les droits finaux avec <code>ls -l</code>. Ils doivent être les bons <b>quels que soient les droits de départ</b>.</p>`,
  exemple: { code: 'chmod 700 prive.sh\nchmod u+x outil.sh\nchmod go-w notes.txt', note: 'En octal (<code>700</code>), on fixe tous les droits d\'un coup. Avec les lettres (<code>u+x</code>, <code>go-w</code>), on ajoute ou retire seulement certains droits.' },
  depart: ICI, solution: 'chmod 755 script.sh\nchmod 600 secret.txt\nchmod 644 public.txt\n./script.sh\n',
  indices: [
    R`<p>Convertis chaque droit en octal : r = 4, w = 2, x = 1, bloc par bloc.</p>`,
    R`<p><code>rwxr-xr-x</code> = 755, <code>rw-------</code> = 600, <code>rw-r--r--</code> = 644. Avec un nombre, <code>chmod</code> remplace tous les droits, quels qu'ils soient au départ.</p>`,
    R`<pre><code class="sh">chmod 755 script.sh
chmod ... secret.txt
chmod ... public.txt
./script.sh</code></pre>`,
  ],
  tests: [
    { nom: 'droits du sujet', verif: ['out', 'code', 'fs'], droits: true, apres: 'ls -l' },
    { nom: 'autres droits de départ', verif: ['out', 'code', 'fs'], droits: true, apres: 'ls -l', files: { 'script.sh': { data: '#!/bin/bash\necho "Le script fonctionne"\n', mode: 0o700 }, 'secret.txt': { data: 'code : 1234\n', mode: 0o666 }, 'public.txt': { data: 'Bienvenue\n', mode: 0o777 } } },
  ],
});

/* ======================= Niveau 2 : rechercher et filtrer ======================= */
const FDATA = { files: DATA, montrer: ['etudiants.txt', 'server.log'] };
X.push({
  id: 'archi-cat-head', niveau: 1, diff: 1, type: 'shell', titre: 'cat, head, tail et wc', ...FDATA,
  consigne: R`<p>Le dossier contient deux fichiers du cours : <code>etudiants.txt</code> (une ligne par étudiant : <code>nom;prénom;groupe;note;mail</code>) et <code>server.log</code> (le journal d'un serveur). Écris les commandes qui affichent :</p><ol>
<li>les 3 premières lignes de <code>server.log</code> ;</li>
<li>les 2 dernières lignes de <code>etudiants.txt</code> ;</li>
<li>le nombre de lignes de <code>etudiants.txt</code> avec <code>wc -l</code>.</li></ol>
<p>Ta réponse est aussi testée sur d'autres fichiers : elle doit marcher quel que soit leur contenu.</p>`,
  exemple: { code: 'head -n 1 etudiants.txt', sortie: 'Martin;Lucas;G1;14;lucas.martin@univ-catholille.fr' },
  depart: ICI, solution: 'head -n 3 server.log\ntail -n 2 etudiants.txt\nwc -l etudiants.txt\n',
  indices: [
    R`<p><code>head</code> affiche le début d'un fichier, <code>tail</code> la fin. L'option <code>-n</code> choisit le nombre de lignes.</p>`,
    R`<p><code>wc</code> compte (<i>word count</i>) : <code>-l</code> les lignes, <code>-w</code> les mots, <code>-c</code> les octets.</p>`,
    R`<pre><code class="sh">head -n 3 server.log
tail -n ...</code></pre>`,
  ],
  tests: [{ nom: 'fichiers du cours' }, { nom: 'autres fichiers', files: DATA2 }],
});
X.push({
  id: 'archi-grep-groupe', niveau: 1, diff: 1, type: 'shell', titre: 'grep : les étudiants du groupe G2', ...FDATA,
  consigne: R`<p><code>grep motif fichier</code> affiche toutes les lignes du fichier qui <b>contiennent</b> le motif.</p>
<p>Affiche les lignes de <code>etudiants.txt</code> des étudiants du groupe <code>G2</code>.</p>
<p>Attention : un motif trop court peut apparaître ailleurs dans la ligne. Ici, le groupe est toujours entouré de deux <code>;</code>.</p>`,
  exemple: { code: 'grep Dubois etudiants.txt', sortie: 'Dubois;Hugo;G1;17;hugo.dubois@gmail.com' },
  depart: ICI, solution: "grep ';G2;' etudiants.txt\n",
  indices: [
    R`<p>Le motif se met de préférence entre apostrophes : <code>grep 'motif' fichier</code>.</p>`,
    R`<p>Pour être sûr de viser la colonne du groupe, inclus les séparateurs dans le motif : <code>;G2;</code>.</p>`,
    R`<pre><code class="sh">grep ';G2;' ...</code></pre>`,
  ],
  tests: [{ nom: 'fichiers du cours' }, { nom: 'autres fichiers', files: DATA2 }],
});
X.push({
  id: 'archi-grep-compter', niveau: 1, diff: 1, type: 'shell', titre: 'Compter les erreurs', ...FDATA,
  consigne: R`<p>Combien de lignes de <code>server.log</code> contiennent <code>ERROR</code> ? Affiche <b>uniquement le nombre</b>.</p>`,
  exemple: { code: 'grep -c WARNING server.log', sortie: '3' },
  depart: ICI, solution: 'grep -c ERROR server.log\n',
  indices: [
    R`<p><code>grep</code> a une option qui compte les lignes trouvées au lieu de les afficher.</p>`,
    R`<p>C'est l'option <code>-c</code> (<i>count</i>). Autre solution : envoyer les lignes dans <code>wc -l</code> avec un tube <code>|</code>, mais il faut alors donner le fichier à <code>wc</code> par son entrée et non par son nom, sinon il afficherait aussi le nom.</p>`,
    R`<pre><code class="sh">grep -c ... server.log</code></pre><p>ou bien <code>grep ERROR server.log | wc -l</code></p>`,
  ],
  tests: [{ nom: 'fichiers du cours' }, { nom: 'autres fichiers', files: DATA2 }],
});
X.push({
  id: 'archi-grep-iv', niveau: 1, diff: 2, type: 'shell', titre: 'grep -i, grep -v et les ancres', ...FDATA,
  consigne: R`<p>Deux commandes :</p><ol>
<li>affiche les étudiants dont le <b>nom de famille</b> est exactement <code>martin</code>, sans tenir compte des majuscules (<code>Martin</code>, <code>MARTIN</code>…), mais pas <code>martinez</code> ;</li>
<li>affiche les étudiants dont l'adresse <b>ne se termine pas</b> par <code>@univ-catholille.fr</code>.</li></ol>
<p>Deux symboles utiles dans un motif : <code>^</code> = début de ligne, <code>$</code> = fin de ligne.</p>`,
  exemple: { code: "grep '^D' etudiants.txt\ngrep '15;' etudiants.txt", sortie: 'Dubois;Hugo;G1;17;hugo.dubois@gmail.com\nDurand;Manon;G2;19;manon.durand@univ-catholille.fr\nRichard;Chloe;G3;15;chloe.richard@univ-catholille.fr' },
  depart: ICI, solution: "grep -i '^martin;' etudiants.txt\ngrep -v '@univ-catholille\\.fr$' etudiants.txt\n",
  indices: [
    R`<p><code>-i</code> ignore la casse (majuscules/minuscules). <code>-v</code> inverse la recherche : il affiche les lignes qui <b>ne</b> contiennent <b>pas</b> le motif.</p>`,
    R`<p>Le nom est en début de ligne et suivi d'un <code>;</code> : le motif <code>^martin;</code> exclut <code>martinez</code>. L'adresse est en fin de ligne : termine le motif par <code>$</code>. Attention, <code>Leroy</code> a une adresse sans <code>.fr</code> : elle doit apparaître.</p>`,
    R`<pre><code class="sh">grep -i '^martin;' etudiants.txt
grep -v '...$' etudiants.txt</code></pre>`,
  ],
  explication: R`<p>Dans un motif, le point signifie « n'importe quel caractère ». Pour un vrai point, on écrit <code>\.</code>. Ici, les deux écritures donnent le même résultat.</p>`,
  tests: [{ nom: 'fichiers du cours' }, { nom: 'autres fichiers', files: DATA2 }],
});
X.push({
  id: 'archi-grep-ere', niveau: 1, diff: 2, type: 'shell', titre: 'ERROR ou CRITICAL, avec numéros', ...FDATA,
  consigne: R`<p>Affiche les lignes de <code>server.log</code> qui contiennent <code>ERROR</code> <b>ou</b> <code>CRITICAL</code>, précédées de leur numéro de ligne, en <b>une seule</b> commande <code>grep</code>.</p>`,
  exemple: { code: 'grep -n WARNING server.log', sortie: '3:2026-09-20 08:15:22 WARNING Mémoire utilisée : 78%\n9:2026-09-20 09:03:40 WARNING Requête GET /admin 403\n13:2026-09-20 10:30:00 WARNING Mémoire utilisée : 91%' },
  depart: ICI, solution: "grep -nE 'ERROR|CRITICAL' server.log\n",
  indices: [
    R`<p><code>-n</code> ajoute les numéros de ligne.</p>`,
    R`<p>Le « ou » s'écrit <code>|</code> dans une expression régulière <b>étendue</b>, qu'on active avec <code>-E</code> (ou la commande <code>egrep</code>). N'oublie pas les apostrophes, sinon le shell prend <code>|</code> pour un tube.</p>`,
    R`<pre><code class="sh">grep -nE '...|...' server.log</code></pre>`,
  ],
  tests: [{ nom: 'fichiers du cours', interdit: /\n\s*grep/, message: 'Une seule commande grep suffit.' }, { nom: 'autres fichiers', files: DATA2 }],
});
X.push({
  id: 'archi-grep-notes', niveau: 1, diff: 3, type: 'shell', titre: 'Les notes supérieures ou égales à 15', ...FDATA,
  consigne: R`<p>Affiche les lignes de <code>etudiants.txt</code> des étudiants qui ont <b>au moins 15</b>, avec une seule commande <code>grep</code>.</p>
<p><code>grep</code> ne sait pas comparer des nombres : il faut décrire les textes possibles de la note : 15, 16, 17, 18, 19 ou 20.</p>`,
  exemple: { code: "grep -E ';[0-9];' etudiants.txt", sortie: 'Bernard;Emma;G2;9;emma.bernard@univ-catholille.fr\nRobert;Louis;G2;6;louis.robert@yahoo.fr\nPetit;Nathan;G1;8;nathan.petit@gmail.com', note: 'Les notes sur un seul chiffre : <code>[0-9]</code> veut dire « un caractère entre 0 et 9 ».' },
  depart: ICI, solution: "grep -E ';(1[5-9]|20);' etudiants.txt\n",
  indices: [
    R`<p>Les crochets désignent un caractère parmi un ensemble : <code>1[5-9]</code> reconnaît 15, 16, 17, 18 et 19.</p>`,
    R`<p>Il reste 20 : combine les deux possibilités avec <code>|</code> et des parenthèses (expression étendue, <code>-E</code>). Entoure le tout de <code>;</code> pour viser la colonne de la note.</p>`,
    R`<pre><code class="sh">grep -E ';(1[5-9]|...);' etudiants.txt</code></pre>`,
  ],
  tests: [{ nom: 'fichiers du cours' }, { nom: 'autres fichiers', files: DATA2 }],
});
X.push({
  id: 'archi-grep-ip', niveau: 1, diff: 3, type: 'shell', titre: 'Extraire les adresses IP', ...FDATA,
  consigne: R`<p>Affiche la liste des adresses IP qui apparaissent dans <code>server.log</code>, <b>sans doublon</b> et triée.</p>
<p>Une adresse IP s'écrit comme quatre nombres séparés par des points : <code>192.168.1.42</code>.</p>`,
  exemple: { code: "grep -o 'port [0-9]*' server.log", sortie: 'port 8080', note: '<code>-o</code> n\'affiche que la partie qui correspond au motif, pas toute la ligne.' },
  depart: ICI, solution: "grep -oE '[0-9]+\\.[0-9]+\\.[0-9]+\\.[0-9]+' server.log | sort -u\n",
  indices: [
    R`<p>Deux étapes reliées par un tube <code>|</code> : <code>grep -o</code> extrait les adresses (une par ligne), puis une commande trie et supprime les doublons.</p>`,
    R`<p>Un nombre = un ou plusieurs chiffres : <code>[0-9]+</code> (avec <code>-E</code>). Un vrai point s'écrit <code>\.</code>. Pour trier sans doublon : <code>sort -u</code> (ou <code>sort | uniq</code>).</p>`,
    R`<pre><code class="sh">grep -oE '[0-9]+\.[0-9]+\....' server.log | sort -u</code></pre>`,
  ],
  tests: [{ nom: 'fichiers du cours' }, { nom: 'autres fichiers', files: DATA2 }],
});
X.push({
  id: 'archi-cut-uniq', niveau: 1, diff: 3, type: 'shell', titre: 'Combien d\'étudiants par groupe ?', ...FDATA,
  consigne: R`<p>Affiche le nombre d'étudiants de chaque groupe, avec un enchaînement de commandes :</p><ol>
<li><code>cut</code> extrait la 3<sup>e</sup> colonne (le groupe) ;</li>
<li><code>sort</code> trie, pour que les groupes identiques se suivent ;</li>
<li><code>uniq -c</code> fusionne les lignes identiques qui se suivent en les comptant.</li></ol>`,
  exemple: { code: "cut -d';' -f2 etudiants.txt | head -n 3", sortie: 'Lucas\nEmma\nHugo', note: '<code>-d</code> donne le séparateur de colonnes, <code>-f</code> le numéro de colonne.' },
  depart: ICI, solution: "cut -d';' -f3 etudiants.txt | sort | uniq -c\n",
  indices: [
    R`<p>Le tube <code>|</code> envoie l'affichage de la commande de gauche dans l'entrée de la commande de droite.</p>`,
    R`<p><code>uniq</code> ne fusionne que des lignes <b>consécutives</b> : sans <code>sort</code> avant, le résultat serait faux.</p>`,
    R`<pre><code class="sh">cut -d';' -f3 etudiants.txt | sort | ...</code></pre>`,
  ],
  tests: [{ nom: 'fichiers du cours' }, { nom: 'autres fichiers', files: DATA2 }],
});
X.push({
  id: 'archi-top3', niveau: 1, diff: 3, type: 'shell', titre: 'Le podium', ...FDATA,
  consigne: R`<p>Affiche le nom et la note des 3 meilleurs étudiants, du meilleur au moins bon, sous la forme <code>Nom;note</code>.</p>`,
  exemple: { code: "sort -t';' -k2 etudiants.txt | head -n 2", sortie: 'Moreau;Camille;G1;10;camille.moreau@univ-catholille.fr\nRichard;Chloe;G3;15;chloe.richard@univ-catholille.fr', note: 'Tri sur la 2<sup>e</sup> colonne (le prénom) : <code>-t</code> donne le séparateur, <code>-k</code> la colonne.' },
  depart: ICI, solution: "sort -t';' -k4 -nr etudiants.txt | head -n 3 | cut -d';' -f1,4\n",
  indices: [
    R`<p>Trois étapes : trier selon la note, garder les 3 premières lignes, ne garder que les colonnes 1 et 4.</p>`,
    R`<p>Pour <code>sort</code> : <code>-n</code> trie comme des nombres (sinon « 9 » passe après « 19 »), <code>-r</code> inverse l'ordre (du plus grand au plus petit). Pour <code>cut</code>, <code>-f1,4</code> garde deux colonnes.</p>`,
    R`<pre><code class="sh">sort -t';' -k4 -nr etudiants.txt | head -n 3 | ...</code></pre>`,
  ],
  tests: [{ nom: 'fichiers du cours' }, { nom: 'autres fichiers', files: DATA2 }],
});
X.push({
  id: 'archi-redirections', niveau: 1, diff: 2, type: 'shell', titre: 'Redirections > >> < 2>', ...FDATA,
  consigne: R`<p>Écris, dans cet ordre, les commandes qui :</p><ol>
<li>écrivent les lignes <code>ERROR</code> de <code>server.log</code> dans un nouveau fichier <code>erreurs.txt</code> ;</li>
<li><b>ajoutent</b> à la fin de <code>erreurs.txt</code> les lignes <code>CRITICAL</code> ;</li>
<li>lancent <code>cat absent.txt</code> (ce fichier n'existe pas) en envoyant son message d'erreur dans <code>log_erreurs.txt</code> au lieu de l'écran ;</li>
<li>affichent le nombre de lignes de <code>erreurs.txt</code> avec <code>wc -l</code>, en lui donnant le fichier par son <b>entrée</b> (<code>&lt;</code>) pour qu'il n'affiche que le nombre.</li></ol>`,
  exemple: { code: 'echo bonjour > a.txt\necho encore >> a.txt\ncat a.txt', sortie: 'bonjour\nencore' },
  depart: ICI, solution: 'grep ERROR server.log > erreurs.txt\ngrep CRITICAL server.log >> erreurs.txt\ncat absent.txt 2> log_erreurs.txt\nwc -l < erreurs.txt\n',
  indices: [
    R`<p><code>&gt;</code> envoie la sortie dans un fichier (en l'écrasant), <code>&gt;&gt;</code> ajoute à la fin. <code>&lt;</code> donne un fichier comme entrée.</p>`,
    R`<p>Les messages d'erreur sortent sur un autre canal, la sortie d'erreur (numéro 2). On la redirige avec <code>2&gt;</code>.</p>`,
    R`<pre><code class="sh">grep ERROR server.log &gt; erreurs.txt
grep CRITICAL server.log &gt;&gt; ...
cat absent.txt 2&gt; ...
wc -l &lt; ...</code></pre>`,
  ],
  tests: [{ nom: 'fichiers du cours', verif: ['out', 'code', 'fs'] }, { nom: 'autres fichiers', verif: ['out', 'code', 'fs'], files: DATA2 }],
});
X.push({
  id: 'archi-enquete', niveau: 1, diff: 3, type: 'shell', titre: 'Enquête : les échecs d\'alice', ...FDATA,
  consigne: R`<p>Quelqu'un a-t-il essayé de se connecter avec le compte d'alice ? Affiche uniquement l'<b>heure</b> (<code>HH:MM:SS</code>) de chaque <b>échec</b> de connexion de l'utilisateur <code>alice</code>, une par ligne.</p>`,
  exemple: { code: "grep 'Requête' server.log | cut -d' ' -f5", sortie: 'GET\nGET\nGET\nPOST\nGET\nGET', note: 'Avec le séparateur espace, la colonne 1 est la date, la 2 l\'heure, la 3 le niveau…' },
  depart: ICI, solution: "grep 'Échec de connexion' server.log | grep alice | cut -d' ' -f2\n",
  indices: [
    R`<p>Enchaîne plusieurs filtres avec des tubes : d'abord les échecs, puis ceux d'alice, puis la bonne colonne.</p>`,
    R`<p>Les lignes d'échec contiennent <code>Échec de connexion</code> (avec un É majuscule accentué). L'heure est la 2<sup>e</sup> colonne si le séparateur est l'espace : <code>cut -d' ' -f2</code>.</p>`,
    R`<pre><code class="sh">grep 'Échec de connexion' server.log | grep alice | ...</code></pre>`,
  ],
  tests: [{ nom: 'fichiers du cours' }, { nom: 'autres fichiers', files: DATA2 }],
});

/* ======================= Niveau 3 : premiers scripts ======================= */
const SHEBANG = /^#!\s*\/(usr\/)?bin\/(env\s+)?(ba)?sh\b/;
X.push({
  id: 'archi-script-bonjour', niveau: 2, diff: 1, type: 'shell', mode: 'script', script: 'bonjour.sh', titre: 'Mon premier script',
  consigne: R`<p>Un <b>script</b> est un fichier texte qui contient des commandes, exécutées l'une après l'autre. Pour pouvoir le lancer avec <code>./bonjour.sh</code> :</p><ul>
<li><b>dans le fichier</b> : la première ligne est le <b>shebang</b> <code>#!/bin/bash</code>, qui dit quel programme doit lire le script ;</li>
<li><b>sur le fichier</b> : il faut le droit d'exécution (<code>chmod u+x bonjour.sh</code> ; ici c'est déjà fait).</li></ul>
<p>Écris <code>bonjour.sh</code> qui affiche <code>Bonjour</code> suivi du premier argument et d'un point d'exclamation, puis, sur une deuxième ligne, <code>Nous sommes le</code> suivi de la date au format <code>JJ/MM/AAAA</code>. Le premier argument s'écrit <code>$1</code>.</p>`,
  exemple: { lbl: 'Commande', code: './bonjour.sh Alice', sortie: 'Bonjour Alice !\nNous sommes le 11/12/2026' },
  depart: '# 1re ligne : le shebang\n\n', solution: '#!/bin/bash\necho "Bonjour $1 !"\necho "Nous sommes le $(date +%d/%m/%Y)"\n',
  indices: [
    R`<p>Le shebang doit être la toute première ligne : <code>#!/bin/bash</code>. Ensuite, <code>echo</code> affiche du texte ; entre guillemets doubles, <code>$1</code> est remplacé par sa valeur.</p>`,
    R`<p><code>$(commande)</code> est remplacé par ce qu'affiche la commande. Pour la date : <code>date +%d/%m/%Y</code> (jour, mois, année sur 4 chiffres).</p>`,
    R`<pre><code class="sh">#!/bin/bash
echo "Bonjour $1 !"
echo "Nous sommes le $(...)"</code></pre>`,
  ],
  tests: [
    { nom: './bonjour.sh Alice', cmd: './bonjour.sh Alice', requis: SHEBANG, message: 'La première ligne doit être le shebang : #!/bin/bash' },
    { nom: './bonjour.sh Bob', cmd: './bonjour.sh Bob' },
  ],
});
X.push({
  id: 'archi-script-args', niveau: 2, diff: 2, type: 'shell', mode: 'script', script: 'args.sh', titre: 'Les arguments $0 $# $1 $*',
  consigne: R`<p>Dans un script, des <b>variables spéciales</b> donnent accès à la ligne de commande :</p><ul>
<li><code>$0</code> : le nom du script tel qu'il a été lancé ;</li><li><code>$1</code>, <code>$2</code>… : les arguments ;</li>
<li><code>$#</code> : le nombre d'arguments ;</li><li><code>$*</code> et <code>$@</code> : tous les arguments.</li></ul>
<p>Écris <code>args.sh</code> qui affiche exactement (voir l'exemple) : le nom du script, le nombre d'arguments, le premier, le deuxième, puis tous les arguments.</p>
<p>Des guillemets regroupent plusieurs mots en un seul argument : dans l'exemple, <code>"trois quatre"</code> est <b>un</b> argument.</p>`,
  exemple: { lbl: 'Commande', code: './args.sh un deux "trois quatre"', sortie: 'nom du script : ./args.sh\nnombre d\'arguments : 3\npremier : un\ndeuxième : deux\ntous : un deux trois quatre' },
  depart: '#!/bin/bash\n\n', solution: R`#!/bin/bash
echo "nom du script : $0"
echo "nombre d'arguments : $#"
echo "premier : $1"
echo "deuxième : $2"
echo "tous : $*"
`,
  indices: [
    R`<p>Chaque ligne est un <code>echo</code> avec une variable spéciale entre guillemets doubles.</p>`,
    R`<p>Attention à l'apostrophe de « d'arguments » : elle ne pose pas de problème entre guillemets doubles <code>"..."</code>, mais en casserait entre apostrophes <code>'...'</code> (et les variables n'y sont pas remplacées).</p>`,
    R`<pre><code class="sh">echo "nom du script : $0"
echo "nombre d'arguments : $#"
...</code></pre>`,
  ],
  tests: [
    { nom: 'trois arguments', cmd: './args.sh un deux "trois quatre"' },
    { nom: 'un seul argument', cmd: './args.sh a' },
    { nom: 'lancé avec bash', cmd: 'bash args.sh x y z t' },
  ],
});
X.push({
  id: 'archi-dollar-quiz', niveau: 2, diff: 2, type: 'quiz', titre: '$* ou $@ : le script ligne_cmd.sh',
  consigne: R`<p>Le script du cours <code>ligne_cmd.sh</code> compare les façons de parcourir les arguments. On le lance avec <code>./ligne_cmd.sh un deux "trois quatre"</code>.</p>
<pre><code class="sh">for i in $*        # (A)
do
    echo $i
done
for i in "$*"      # (B)
do
    echo $i
done
for i in "$@"      # (C)
do
    echo $i
done</code></pre>`,
  questions: [
    { q: 'Que vaut <code>$#</code> ?', reponses: ['3', 'trois'], pourquoi: 'Trois arguments : <code>un</code>, <code>deux</code> et <code>trois quatre</code>.' },
    { q: 'Combien de lignes affiche la boucle (A) ?', reponses: ['4', 'quatre'], pourquoi: 'Sans guillemets, <code>$*</code> est redécoupé à chaque espace : un, deux, trois, quatre.' },
    { q: 'Combien de lignes affiche la boucle (B) ?', reponses: ['1', 'une', 'un'], pourquoi: '<code>"$*"</code> colle tous les arguments en <b>un seul</b> texte : « un deux trois quatre ».' },
    { q: 'Combien de lignes affiche la boucle (C) ?', reponses: ['3', 'trois'], pourquoi: '<code>"$@"</code> garde chaque argument tel quel : c\'est la forme à utiliser presque toujours.' },
    { q: 'Pourquoi <code>x = 5</code> provoque-t-il une erreur en bash ?', choix: ['bash cherche une commande nommée x, avec les arguments = et 5', 'Les variables doivent d\'abord être déclarées', '5 n\'est pas un texte'], bonne: 0, pourquoi: 'Le <code>=</code> doit être collé au nom et à la valeur : <code>x=5</code>.' },
    { q: 'Que contient <code>$?</code> juste après une commande qui a réussi ?', reponses: ['0', 'zero', 'zéro'], pourquoi: '0 = succès. Toute autre valeur indique une erreur.' },
    { q: 'Comment afficher la valeur de la variable <code>nom</code> ?', choix: ['echo nom', 'echo $nom', 'echo (nom)', 'print nom'], bonne: 1, pourquoi: 'On crée avec <code>nom=valeur</code> et on lit avec <code>$nom</code>.' },
  ],
  indices: [
    R`<p>Les guillemets regroupent : <code>"trois quatre"</code> est un seul argument.</p>`,
    R`<p>Sans guillemets, le shell redécoupe tout aux espaces. <code>"$*"</code> fait un seul bloc ; <code>"$@"</code> garde un bloc par argument.</p>`,
    R`<p>Pour les variables : création sans espaces autour du <code>=</code>, lecture avec <code>$</code>. Le code de retour 0 veut dire « pas d'erreur ».</p>`,
  ],
});
X.push({
  id: 'archi-script-usage', niveau: 2, diff: 2, type: 'shell', mode: 'script', script: 'compter.sh', titre: 'Vérifier les arguments', ...FDATA,
  consigne: R`<p>Écris <code>compter.sh &lt;fichier&gt; &lt;mot&gt;</code> qui affiche combien de lignes du fichier contiennent le mot :</p><ul>
<li>s'il n'y a pas exactement 2 arguments : affiche un message d'utilisation sur la <b>sortie d'erreur</b> (<code>&gt;&amp;2</code>) et termine avec le code 1 (<code>exit 1</code>) ;</li>
<li>si le fichier n'existe pas : message d'erreur sur la sortie d'erreur et code 2 ;</li>
<li>sinon : affiche <code>&lt;mot&gt; : N ligne(s)</code>.</li></ul>`,
  exemple: { lbl: 'Commandes', code: './compter.sh etudiants.txt G1\n./compter.sh\necho $?', sortie: 'G1 : 4 ligne(s)\nUSAGE : ./compter.sh <fichier> <mot>\n1' },
  depart: '#!/bin/bash\n\n', solution: R`#!/bin/bash
if [ $# -ne 2 ]
then
    echo "USAGE : $0 <fichier> <mot>" >&2
    exit 1
fi
if [ ! -f "$1" ]
then
    echo "Erreur : $1 n'existe pas" >&2
    exit 2
fi
echo "$2 : $(grep -c "$2" "$1") ligne(s)"
`,
  indices: [
    R`<p>Structure d'un test : <code>if [ condition ]</code>, <code>then</code>, instructions, <code>fi</code>. Les espaces autour des crochets sont obligatoires.</p>`,
    R`<p>Comparaisons de nombres : <code>-eq</code> (égal), <code>-ne</code> (différent), <code>-lt</code>, <code>-gt</code>… Test de fichier : <code>-f "$1"</code> (fichier ordinaire qui existe), et <code>!</code> pour la négation.</p>`,
    R`<pre><code class="sh">if [ $# -ne 2 ]
then
    echo "USAGE : $0 &lt;fichier&gt; &lt;mot&gt;" &gt;&amp;2
    exit 1
fi
...
echo "$2 : $(grep -c "$2" "$1") ligne(s)"</code></pre>`,
  ],
  tests: [
    { nom: 'G1 dans etudiants.txt', cmd: './compter.sh etudiants.txt G1', verif: ['out', 'code', 'err'] },
    { nom: 'ERROR dans server.log', cmd: './compter.sh server.log ERROR', verif: ['out', 'code', 'err'] },
    { nom: 'sans argument', cmd: './compter.sh', verif: ['out', 'code', 'err'] },
    { nom: 'un seul argument', cmd: './compter.sh etudiants.txt', verif: ['out', 'code', 'err'] },
    { nom: 'fichier absent', cmd: './compter.sh absent.txt G1', verif: ['out', 'code', 'err'] },
  ],
});
X.push({
  id: 'archi-script-type', niveau: 2, diff: 3, type: 'shell', mode: 'script', script: 'type.sh', titre: 'Fichier ou dossier ?',
  files: { 'notes.txt': 'notes\n', 'tp/a.c': 'int a;\n', 'mon fichier.txt': 'avec un espace\n' },
  consigne: R`<p>Écris <code>type.sh</code> qui, pour <b>chaque</b> argument, affiche une ligne :</p><ul>
<li><code>X : dossier</code> si c'est un dossier ;</li><li><code>X : fichier</code> si c'est un fichier ;</li><li><code>X : introuvable</code> sinon.</li></ul>
<p>Le script doit marcher avec des noms qui contiennent des espaces (comme <code>"mon fichier.txt"</code>).</p>`,
  exemple: { lbl: 'Commande', code: './type.sh notes.txt tp absent', sortie: 'notes.txt : fichier\ntp : dossier\nabsent : introuvable' },
  depart: '#!/bin/bash\n\n', solution: R`#!/bin/bash
for f in "$@"
do
    if [ -d "$f" ]
    then
        echo "$f : dossier"
    elif [ -f "$f" ]
    then
        echo "$f : fichier"
    else
        echo "$f : introuvable"
    fi
done
`,
  indices: [
    R`<p>Une boucle <code>for f in "$@"</code> parcourt les arguments un par un, en gardant les espaces à l'intérieur de chacun.</p>`,
    R`<p>Tests : <code>-d</code> (dossier), <code>-f</code> (fichier). Pour enchaîner : <code>if</code> … <code>elif</code> … <code>else</code> … <code>fi</code>. Mets toujours <code>"$f"</code> entre guillemets.</p>`,
    R`<pre><code class="sh">for f in "$@"
do
    if [ -d "$f" ]
    then
        echo "$f : dossier"
    elif ...
    fi
done</code></pre>`,
  ],
  tests: [
    { nom: 'exemple', cmd: './type.sh notes.txt tp absent' },
    { nom: 'chemin dans un dossier', cmd: './type.sh tp/a.c tp/b.c ..' },
    { nom: 'nom avec un espace', cmd: './type.sh "mon fichier.txt"' },
    { nom: 'sans argument', cmd: './type.sh' },
  ],
});
X.push({
  id: 'archi-script-somme', niveau: 2, diff: 2, type: 'shell', mode: 'script', script: 'somme.sh', titre: 'Boucle while et calcul',
  consigne: R`<p>En bash, toutes les variables sont du texte. Pour calculer, on écrit <code>$(( ... ))</code> : <code>i=$(($i + 1))</code>.</p>
<p>Écris <code>somme.sh N</code> qui affiche <code>La somme de 1 à N vaut S</code>, en calculant S avec une boucle <code>while</code>. Sans argument : message d'utilisation sur la sortie d'erreur et code 1.</p>`,
  exemple: { lbl: 'Commande', code: './somme.sh 5', sortie: 'La somme de 1 à 5 vaut 15' },
  depart: '#!/bin/bash\n\n', solution: R`#!/bin/bash
if [ $# -ne 1 ]
then
    echo "USAGE : $0 <N>" >&2
    exit 1
fi
somme=0
i=1
while [ $i -le $1 ]
do
    somme=$(($somme + $i))
    i=$(($i + 1))
done
echo "La somme de 1 à $1 vaut $somme"
`,
  indices: [
    R`<p>Initialise deux variables avant la boucle : <code>somme=0</code> et <code>i=1</code> (pas d'espace autour du <code>=</code>).</p>`,
    R`<p>La boucle : <code>while [ $i -le $1 ]</code> (« tant que i ≤ N »), puis <code>do</code> … <code>done</code>. Dans la boucle, ajoute i à la somme puis augmente i.</p>`,
    R`<pre><code class="sh">while [ $i -le $1 ]
do
    somme=$(($somme + $i))
    i=...
done</code></pre>`,
  ],
  tests: [
    { nom: 'N = 5', cmd: './somme.sh 5', requis: /while/, message: 'Utilise une boucle while.' },
    { nom: 'N = 100', cmd: './somme.sh 100' },
    { nom: 'N = 0', cmd: './somme.sh 0' },
    { nom: 'sans argument', cmd: './somme.sh', verif: ['out', 'code', 'err'] },
  ],
});
X.push({
  id: 'archi-script-for-c', niveau: 2, diff: 3, type: 'shell', mode: 'script', script: 'lignes.sh', titre: 'Compter les lignes de chaque .c',
  files: { 'a.c': '#include <stdio.h>\nint a;\nint b;\n', 'b.c': 'int main(void){\n    int x = 0;\n    x++;\n    return x;\n}\n', 'notes.txt': 'pas du C\n' },
  consigne: R`<p>Écris <code>lignes.sh</code> qui, pour chaque fichier <code>.c</code> du dossier courant, affiche <code>nom : N lignes</code>, puis à la fin <code>total : T lignes</code>.</p>
<p>Pour obtenir seulement le nombre de lignes d'un fichier : <code>wc -l &lt; fichier</code>.</p>`,
  exemple: { lbl: 'Commande', code: './lignes.sh', sortie: 'a.c : 3 lignes\nb.c : 5 lignes\ntotal : 8 lignes' },
  depart: '#!/bin/bash\n\n', solution: R`#!/bin/bash
total=0
for f in *.c
do
    n=$(wc -l < "$f")
    echo "$f : $n lignes"
    total=$(($total + $n))
done
echo "total : $total lignes"
`,
  indices: [
    R`<p><code>for f in *.c</code> parcourt les fichiers qui finissent par <code>.c</code>, dans l'ordre alphabétique.</p>`,
    R`<p>Range le nombre dans une variable : <code>n=$(wc -l &lt; "$f")</code>. Garde un total que tu augmentes à chaque tour avec <code>$(( ))</code>.</p>`,
    R`<pre><code class="sh">total=0
for f in *.c
do
    n=$(wc -l &lt; "$f")
    echo "$f : $n lignes"
    total=...
done
echo ...</code></pre>`,
  ],
  tests: [
    { nom: 'exemple', cmd: './lignes.sh' },
    { nom: 'autres fichiers', cmd: './lignes.sh', files: { 'z.c': 'int z;\n', 'p_outils.c': '1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n' } },
  ],
});

/* ======================= Niveau 4 : scripts complets ======================= */
X.push({
  id: 'archi-tirets', niveau: 3, diff: 2, type: 'shell', mode: 'script', script: 'cadre.sh', titre: 'Une fonction : ligne_tirets',
  consigne: R`<p>Comme dans l'exercice d'Alice du cours, on encapsule un savoir-faire dans une <b>fonction</b> :</p>
<pre><code class="sh">function ma_fonction(){
    # ici, $1 $2 ... sont les arguments de la fonction
}
ma_fonction arg1 arg2</code></pre>
<p>Écris <code>cadre.sh N texte</code> qui affiche une ligne de N tirets, le texte, puis de nouveau N tirets. Définis et utilise une fonction <code>ligne_tirets</code> qui reçoit le nombre de tirets en argument.</p>`,
  exemple: { lbl: 'Commande', code: './cadre.sh 10 Bonjour', sortie: '----------\nBonjour\n----------' },
  depart: '#!/bin/bash\n\nfunction ligne_tirets(){\n    # à compléter\n    echo ""\n}\n', solution: R`#!/bin/bash

function ligne_tirets(){
    for j in $(seq 1 $1)
    do
        echo -n "-"
    done
    echo ""
}

ligne_tirets $1
echo "$2"
ligne_tirets $1
`,
  indices: [
    R`<p>Dans la fonction, <code>$1</code> est l'argument <b>de la fonction</b> (pas celui du script). On l'appelle avec <code>ligne_tirets $1</code>, ce qui lui transmet le premier argument du script.</p>`,
    R`<p><code>seq 1 N</code> affiche les nombres de 1 à N : <code>for j in $(seq 1 $1)</code> fait N tours. <code>echo -n "-"</code> affiche un tiret sans retour à la ligne ; un <code>echo ""</code> final termine la ligne.</p>`,
    R`<pre><code class="sh">function ligne_tirets(){
    for j in $(seq 1 $1)
    do
        echo -n "-"
    done
    echo ""
}</code></pre>`,
  ],
  tests: [
    { nom: './cadre.sh 10 Bonjour', cmd: './cadre.sh 10 Bonjour', requis: /ligne_tirets\s*\(\)|function\s+ligne_tirets/, message: 'Définis une fonction ligne_tirets.' },
    { nom: 'texte avec espaces', cmd: './cadre.sh 3 "Alice et Bob"' },
    { nom: 'zéro tiret', cmd: './cadre.sh 0 vide' },
  ],
});
const EXEMPLES = { 'exemples/bonjour.sh': '#!/bin/bash\necho "Bonjour $1"\n', 'exemples/somme.sh': '#!/bin/bash\necho $(($1 + $2))\n' };
X.push({
  id: 'archi-alice-fusion', niveau: 3, diff: 3, type: 'shell', mode: 'script', script: 'fusion.sh', titre: 'L\'exercice d\'Alice : fusionner les .sh',
  files: EXEMPLES,
  consigne: R`<p>Alice prépare ses documents pour l'examen : elle veut fusionner tous ses exemples de scripts en un seul fichier texte. Écris <code>fusion.sh N fichier</code> qui :</p><ul>
<li>vide (ou crée) le fichier donné en 2<sup>e</sup> argument ;</li>
<li>pour chaque fichier <code>.sh</code> du dossier <code>exemples</code>, ajoute dans ce fichier : une ligne de N tirets, le nom du fichier (tel que la boucle le donne : <code>exemples/bonjour.sh</code>), une ligne de N tirets, puis le contenu du fichier.</li></ul>
<p>Le script n'affiche rien à l'écran. Réutilise ta fonction <code>ligne_tirets</code>.</p>`,
  exemple: { lbl: 'Commandes', code: './fusion.sh 5 prep.txt\ncat prep.txt', sortie: '-----\nexemples/bonjour.sh\n-----\n#!/bin/bash\necho "Bonjour $1"\n-----\nexemples/somme.sh\n-----\n#!/bin/bash\necho $(($1 + $2))' },
  depart: '#!/bin/bash\n\nfunction ligne_tirets(){\n    for j in $(seq 1 $1)\n    do\n        echo -n "-"\n    done\n    echo ""\n}\n\n', solution: R`#!/bin/bash

function ligne_tirets(){
    for j in $(seq 1 $1)
    do
        echo -n "-"
    done
    echo ""
}

echo -n "" > "$2"
for i in exemples/*.sh
do
    ligne_tirets $1
    echo "$i"
    ligne_tirets $1
    cat "$i"
done >> "$2"
`,
  indices: [
    R`<p>Pour vider un fichier : <code>echo -n "" &gt; "$2"</code> (ou <code>&gt; "$2"</code> tout seul). Ensuite, tout doit être <b>ajouté</b> avec <code>&gt;&gt;</code>.</p>`,
    R`<p>Astuce du cours : on peut rediriger toute une boucle d'un coup en écrivant la redirection après <code>done</code> : <code>done &gt;&gt; "$2"</code>.</p>`,
    R`<pre><code class="sh">echo -n "" &gt; "$2"
for i in exemples/*.sh
do
    ligne_tirets $1
    echo "$i"
    ...
done &gt;&gt; "$2"</code></pre>`,
  ],
  tests: [
    { nom: './fusion.sh 5 prep.txt', cmd: './fusion.sh 5 prep.txt', verif: ['out', 'code', 'fs'], apres: 'cat prep.txt' },
    { nom: 'fichier déjà rempli', cmd: './fusion.sh 3 tout.txt', verif: ['out', 'code', 'fs'], apres: 'cat tout.txt', files: { 'tout.txt': 'ANCIEN CONTENU\n', 'exemples/args.sh': '#!/bin/bash\necho $#\n' } },
  ],
});
X.push({
  id: 'archi-while-read', niveau: 3, diff: 3, type: 'shell', mode: 'script', script: 'bulletin.sh', titre: 'Lire un fichier ligne par ligne', ...FDATA,
  consigne: R`<p>Écris <code>bulletin.sh fichier</code> qui lit le fichier d'étudiants ligne par ligne et affiche pour chacun : <code>Prénom Nom (groupe) : note/20 admis</code> (ou <code>ajourné</code> si la note est inférieure à 10). À la fin, affiche <code>N admis sur M</code>.</p>
<p>La boucle qui lit un fichier en découpant chaque ligne selon les <code>;</code> :</p>
<pre><code class="sh">while IFS=';' read nom prenom groupe note mail
do
    ...
done &lt; "$1"</code></pre>`,
  exemple: { lbl: 'Commande', code: './bulletin.sh etudiants.txt', sortie: 'Lucas Martin (G1) : 14/20 admis\nEmma Bernard (G2) : 9/20 ajourné\n...\n7 admis sur 11' },
  depart: '#!/bin/bash\n\n', solution: R`#!/bin/bash
admis=0
total=0
while IFS=';' read nom prenom groupe note mail
do
    if [ $note -ge 10 ]
    then
        resultat=admis
        admis=$(($admis + 1))
    else
        resultat=ajourné
    fi
    total=$(($total + 1))
    echo "$prenom $nom ($groupe) : $note/20 $resultat"
done < "$1"
echo "$admis admis sur $total"
`,
  indices: [
    R`<p><code>IFS=';'</code> indique que le séparateur est le point-virgule. <code>read</code> range chaque colonne dans une variable, dans l'ordre.</p>`,
    R`<p>Deux compteurs (<code>admis</code>, <code>total</code>) initialisés à 0 avant la boucle. Comparaison de la note : <code>[ $note -ge 10 ]</code> (≥).</p>`,
    R`<pre><code class="sh">while IFS=';' read nom prenom groupe note mail
do
    if [ $note -ge 10 ]
    then
        ...
    fi
    echo "$prenom $nom ($groupe) : $note/20 $resultat"
done &lt; "$1"</code></pre>`,
  ],
  tests: [
    { nom: 'fichier du cours', cmd: './bulletin.sh etudiants.txt' },
    { nom: 'autre fichier', cmd: './bulletin.sh etudiants.txt', files: DATA2 },
  ],
});
X.push({
  id: 'archi-menu-case', niveau: 3, diff: 3, type: 'shell', mode: 'script', script: 'menu.sh', titre: 'Un menu avec case',
  files: { 'a.txt': 'a\n', 'b.txt': 'b\n' },
  consigne: R`<p>Écris <code>menu.sh</code> qui, en boucle, affiche le menu ci-dessous, lit le choix de l'utilisateur au clavier avec <code>read</code>, et :</p><ul>
<li><code>1</code> : affiche la date au format <code>JJ/MM/AAAA</code> ;</li>
<li><code>2</code> : affiche le nombre de fichiers du dossier courant (<code>ls | wc -l</code>) ;</li>
<li><code>0</code> : affiche <code>Au revoir</code> et s'arrête ;</li>
<li>autre chose : affiche <code>Choix invalide</code>.</li></ul>
<pre class="out">1 - Afficher la date
2 - Compter les fichiers
0 - Quitter
Votre choix :</pre>
<p>Utilise <code>case</code> pour traiter le choix.</p>`,
  exemple: { lbl: 'Commande (on tape 1 puis 0)', code: './menu.sh', sortie: '1 - Afficher la date\n2 - Compter les fichiers\n0 - Quitter\nVotre choix : 11/12/2026\n1 - Afficher la date\n2 - Compter les fichiers\n0 - Quitter\nVotre choix : Au revoir', note: 'Ce qui est tapé au clavier n\'apparaît pas dans l\'affichage du correcteur.' },
  depart: '#!/bin/bash\n\n', solution: R`#!/bin/bash
choix=-1
while [ "$choix" != "0" ]
do
    echo "1 - Afficher la date"
    echo "2 - Compter les fichiers"
    echo "0 - Quitter"
    echo -n "Votre choix : "
    read choix
    case $choix in
        1) date +%d/%m/%Y ;;
        2) ls | wc -l ;;
        0) echo "Au revoir" ;;
        *) echo "Choix invalide" ;;
    esac
done
`,
  indices: [
    R`<p><code>read choix</code> attend une ligne au clavier et la range dans <code>choix</code>. <code>echo -n</code> affiche sans retour à la ligne (pour que la réponse se tape à côté de la question).</p>`,
    R`<p>Syntaxe de <code>case</code> : chaque cas se termine par <code>;;</code> et <code>*)</code> attrape tout le reste. La boucle continue tant que le choix est différent de 0 : <code>while [ "$choix" != "0" ]</code> (initialise <code>choix</code> avant).</p>`,
    R`<pre><code class="sh">case $choix in
    1) date +%d/%m/%Y ;;
    2) ls | wc -l ;;
    0) echo "Au revoir" ;;
    *) ... ;;
esac</code></pre>`,
  ],
  tests: [
    { nom: '1 puis 0', cmd: './menu.sh', stdin: '1\n0\n', normaliser: SANS_INVITE },
    { nom: '2, 7, 1, 0', cmd: './menu.sh', stdin: '2\n7\n1\n0\n', normaliser: SANS_INVITE },
    { nom: 'quitter tout de suite', cmd: './menu.sh', stdin: '0\n', normaliser: SANS_INVITE },
  ],
});
const PROJET = { 'projet/main.c': '#include "p_outils.h"\nint main(void){ return 0; }\n', 'projet/p_outils.c': 'int deux_puissance_k(int k){ return 1 << k; }\n', 'projet/p_outils.h': '#ifndef P_OUTILS_H\n#define P_OUTILS_H\nint deux_puissance_k(int k);\n#endif\n' };
X.push({
  id: 'archi-archiveur', niveau: 3, diff: 4, type: 'shell', mode: 'script', script: 'archiveur.sh', titre: 'L\'archiveur du cours',
  files: PROJET,
  consigne: R`<p>Écris <code>archiveur.sh</code> qui archive et compresse un dossier, avec des options (sans utiliser <code>getopts</code>) :</p><ul>
<li><code>-n nom</code> : le nom de l'archive (par défaut <code>archive.tgz</code>) ;</li>
<li><code>-s dossier</code> : le dossier source à archiver (par défaut le dossier courant <code>.</code>) ;</li>
<li><code>-d dossier</code> : le dossier destination où ranger l'archive (par défaut le dossier parent <code>..</code>), créé s'il n'existe pas ;</li>
<li>une option inconnue : message sur la sortie d'erreur et code 1.</li></ul>
<p>Les options peuvent être données dans n'importe quel ordre. Crée l'archive avec exactement <code>tar -czf "$destination/$nom" "$source"</code>, puis affiche <code>Archive destination/nom créée</code>.</p>`,
  exemple: { lbl: 'Commandes', code: './archiveur.sh -n p.tgz -s projet -d sauvegardes\ntar -tzf sauvegardes/p.tgz', sortie: 'Archive sauvegardes/p.tgz créée\nprojet/\nprojet/main.c\nprojet/p_outils.c\nprojet/p_outils.h' },
  depart: '#!/bin/bash\n\nnom=archive.tgz\nsource=.\ndestination=..\n\n', solution: R`#!/bin/bash

nom=archive.tgz
source=.
destination=..

while [ $# -gt 0 ]
do
    case "$1" in
        -n) nom="$2"; shift 2 ;;
        -s) source="$2"; shift 2 ;;
        -d) destination="$2"; shift 2 ;;
        *) echo "Option inconnue : $1" >&2; exit 1 ;;
    esac
done

mkdir -p "$destination"
tar -czf "$destination/$nom" "$source"
echo "Archive $destination/$nom créée"
`,
  indices: [
    R`<p>Commence par donner les valeurs par défaut aux trois variables. Ensuite, parcours les arguments : quand tu lis <code>-n</code>, l'argument <b>suivant</b> est le nom.</p>`,
    R`<p>Méthode classique : <code>while [ $# -gt 0 ]</code> avec un <code>case "$1"</code>. La commande <code>shift 2</code> décale les arguments de deux crans (<code>$3</code> devient <code>$1</code>), ce qui consomme l'option et sa valeur. (Le cours utilise une autre méthode, avec une boucle <code>for</code> et des drapeaux <code>ok</code>/<code>pas_ok</code> : elle marche aussi.)</p>`,
    R`<pre><code class="sh">while [ $# -gt 0 ]
do
    case "$1" in
        -n) nom="$2"; shift 2 ;;
        ...
        *) echo "Option inconnue : $1" &gt;&amp;2; exit 1 ;;
    esac
done
mkdir -p "$destination"
...</code></pre>`,
  ],
  tests: [
    { nom: 'toutes les options', cmd: './archiveur.sh -n p.tgz -s projet -d sauvegardes', verif: ['out', 'code', 'err', 'fs'], apres: 'tar -tzf sauvegardes/p.tgz', interdit: /getopts/, message: 'getopts est interdit dans cet exercice.' },
    { nom: 'valeurs par défaut sauf la source', cmd: './archiveur.sh -s projet', verif: ['out', 'code', 'err', 'fs'], apres: 'tar -tzf ../archive.tgz' },
    { nom: 'options dans un autre ordre', cmd: './archiveur.sh -d ../out -s projet -n x.tgz', verif: ['out', 'code', 'err', 'fs'], apres: 'tar -tzf ../out/x.tgz' },
    { nom: 'option inconnue', cmd: './archiveur.sh -z', verif: ['out', 'code', 'err', 'fs'] },
  ],
});
X.push({
  id: 'archi-archiveur-date', niveau: 3, diff: 4, type: 'shell', mode: 'script', script: 'archiveur2.sh', titre: 'Archiveur : nettoyage et date',
  files: Object.assign({}, PROJET, { 'projet/main.o': 'OBJ', 'projet/p_outils.o': 'OBJ', 'projet/main.exe': 'EXE' }),
  consigne: R`<p>Deuxième version de l'archiveur, comme dans le cours :</p><ul>
<li>mêmes options <code>-n</code>, <code>-s</code>, <code>-d</code> (mêmes valeurs par défaut, sauf le nom) ;</li>
<li><b>avant</b> d'archiver, supprime les fichiers <code>.o</code> et <code>.exe</code> du dossier source ;</li>
<li>le nom par défaut est <code>archive_AAAA_MM_JJ.tgz</code> avec la date du jour (<code>man date</code>).</li></ul>
<p>Archive toujours avec <code>tar -czf "$destination/$nom" "$source"</code> et affiche <code>Archive destination/nom créée</code>.</p>`,
  exemple: { lbl: 'Commande', code: './archiveur2.sh -s projet -d ../sauv', sortie: 'Archive ../sauv/archive_2026_12_11.tgz créée' },
  depart: '#!/bin/bash\n\nnom=archive.tgz\nsource=.\ndestination=..\n\nwhile [ $# -gt 0 ]\ndo\n    case "$1" in\n        -n) nom="$2"; shift 2 ;;\n        -s) source="$2"; shift 2 ;;\n        -d) destination="$2"; shift 2 ;;\n        *) echo "Option inconnue : $1" >&2; exit 1 ;;\n    esac\ndone\n\nmkdir -p "$destination"\ntar -czf "$destination/$nom" "$source"\necho "Archive $destination/$nom créée"\n', solution: R`#!/bin/bash

nom=archive_$(date +%Y_%m_%d).tgz
source=.
destination=..

while [ $# -gt 0 ]
do
    case "$1" in
        -n) nom="$2"; shift 2 ;;
        -s) source="$2"; shift 2 ;;
        -d) destination="$2"; shift 2 ;;
        *) echo "Option inconnue : $1" >&2; exit 1 ;;
    esac
done

rm -f "$source"/*.o "$source"/*.exe
mkdir -p "$destination"
tar -czf "$destination/$nom" "$source"
echo "Archive $destination/$nom créée"
`,
  indices: [
    R`<p>Pour la date : <code>date +%Y_%m_%d</code> affiche <code>2026_12_11</code>. On l'insère dans le nom avec <code>$(...)</code>.</p>`,
    R`<p>Le nettoyage : <code>rm -f "$source"/*.o "$source"/*.exe</code>. L'option <code>-f</code> évite une erreur s'il n'y a aucun fichier à supprimer. Attention : l'étoile doit rester <b>hors</b> des guillemets pour être développée.</p>`,
    R`<pre><code class="sh">nom=archive_$(date +%Y_%m_%d).tgz
...
rm -f "$source"/*.o "$source"/*.exe
mkdir -p "$destination"
...</code></pre>`,
  ],
  tests: [
    { nom: 'nom par défaut et nettoyage', cmd: './archiveur2.sh -s projet -d ../sauv', verif: ['out', 'code', 'err', 'fs'], apres: 'ls projet; tar -tzf ../sauv/archive_2026_12_11.tgz' },
    { nom: 'nom choisi', cmd: './archiveur2.sh -n tp.tgz -s projet -d out', verif: ['out', 'code', 'err', 'fs'], apres: 'tar -tzf out/tp.tgz' },
    { nom: 'rien à nettoyer', cmd: 'rm projet/*.o projet/*.exe; ./archiveur2.sh -s projet -d out', verif: ['out', 'code', 'err', 'fs'], apres: 'tar -tzf out/archive_2026_12_11.tgz' },
  ],
});
const KONKAT_C = R`#include <stdio.h>
#include <stdlib.h>

void afficher_fichier(char* nom){
    FILE* f = fopen(nom, "r");
    if (f == NULL){
        fprintf(stderr, "KONKAT : impossible d'ouvrir %s\n", nom);
        return;
    }
    int c = fgetc(f);
    while (c != EOF){
        putchar(c);
        c = fgetc(f);
    }
    fclose(f);
}

int main(int argc, char** argv){
    for (int i = 1; i < argc; i++){
        afficher_fichier(argv[i]);
    }
    return EXIT_SUCCESS;
}
`;
X.push({
  id: 'archi-sauvegarde', niveau: 3, diff: 2, type: 'shell', mode: 'script', script: 'sauvegarde.sh', titre: 'Sujet 2024 : le script sauvegarde.sh',
  files: { 'p_outils.c': '#include "p_outils.h"\nint deux_puissance_k(int k){ return 1 << k; }\n', 'main.c': '#include "p_outils.h"\nint main(void){ return deux_puissance_k(3); }\n', 'p_outils.h': '#ifndef P_OUTILS_H\n#define P_OUTILS_H\nint deux_puissance_k(int k);\n#endif\n', 'notes.txt': 'à ne pas sauvegarder\n' },
  programs: { './KONKAT': { c: KONKAT_C } },
  consigne: R`<p>Le programme <code>./KONKAT</code> (déjà compilé dans le dossier) affiche le contenu des fichiers dont on lui donne les noms : <code>./KONKAT a.c b.h</code>. C'est ce que fait la commande Linux <code>cat</code>.</p>
<p>Écris le script <code>sauvegarde.sh</code> qui lance <code>./KONKAT</code> avec <b>tous les fichiers source</b> (<code>.c</code>) <b>puis tous les fichiers d'en-tête</b> (<code>.h</code>) du dossier courant, et range ce qu'il affiche dans le fichier <code>sauvegarde.txt</code>. Le script affiche ensuite <code>Sauvegarde terminée</code>.</p>`,
  exemple: { lbl: 'Commande', code: 'ls *.c *.h', sortie: 'main.c\np_outils.c\np_outils.h', note: 'C\'est la commande qui liste les fichiers sources et d\'en-tête du dossier courant.' },
  depart: '#!/bin/bash\n\n', solution: '#!/bin/bash\n./KONKAT *.c *.h > sauvegarde.txt\necho "Sauvegarde terminée"\n',
  indices: [
    R`<p>Le shell remplace <code>*.c</code> par la liste des fichiers <code>.c</code> avant de lancer le programme : <code>./KONKAT</code> reçoit donc les vrais noms en arguments.</p>`,
    R`<p>Pour ranger l'affichage d'une commande dans un fichier : <code>&gt; sauvegarde.txt</code> à la fin de la commande.</p>`,
    R`<pre><code class="sh">#!/bin/bash
./KONKAT *.c *.h &gt; ...
echo "Sauvegarde terminée"</code></pre>`,
  ],
  tests: [
    { nom: 'sauvegarde', cmd: './sauvegarde.sh', verif: ['out', 'code', 'fs'], apres: 'cat sauvegarde.txt' },
    { nom: 'autres fichiers', cmd: './sauvegarde.sh', verif: ['out', 'code', 'fs'], apres: 'cat sauvegarde.txt', files: { 'zz.c': 'int zz;\n', 'a.h': '#define A 1\n' } },
  ],
});

/* ======================= Niveau 5 : programmes C et ligne de commande ======================= */
X.push({
  id: 'archi-c-quiz', niveau: 4, diff: 1, type: 'quiz', titre: 'Sujet 2024 : questions sur le C',
  consigne: R`<p>Questions de la partie « Programmation C » du sujet d'avril 2024. Un programme C commence toujours par la fonction <code>main</code> :</p>
<pre><code class="c">#include &lt;stdio.h&gt;

int main(int argc, char** argv){
    printf("%d mots sur la ligne de commande\n", argc);
    return 0;
}</code></pre>`,
  questions: [
    { q: 'Quelle directive de compilation permet d\'utiliser les types et fonctions d\'entrées/sorties (printf, FILE, fopen, fgetc…) ?', reponses: ['#include <stdio.h>'], regex: /^#\s*include\s*<\s*stdio\.h\s*>$/, pourquoi: '<code>stdio</code> = <i>standard input/output</i>.' },
    { q: 'Comment s\'appelle la fonction principale d\'un programme C ?', reponses: ['main'], pourquoi: 'C\'est par elle que le programme commence.' },
    { q: 'Quel est le type de retour de <code>main</code> ?', choix: ['void', 'int', 'char*'], bonne: 1, pourquoi: 'Un entier : le <b>code de retour</b> du programme. 0 (ou <code>EXIT_SUCCESS</code>) signifie que tout s\'est bien passé ; le shell le récupère dans <code>$?</code>.' },
    { q: 'Que contient <code>argc</code> ?', choix: ['Le nombre de mots de la ligne de commande, nom du programme compris', 'Le nombre d\'arguments sans le nom du programme', 'Le premier argument'], bonne: 0, pourquoi: 'Pour <code>./KONKAT a.txt b.txt</code>, argc vaut 3.' },
    { q: 'Pour <code>./KONKAT a.txt b.txt</code>, que vaut <code>argv[1]</code> ?', reponses: ['a.txt', '"a.txt"'], pourquoi: '<code>argv[0]</code> est le nom du programme (<code>./KONKAT</code>), <code>argv[1]</code> le premier argument.' },
    { q: 'Quel est le paramètre de <code>fgetc</code> ?', choix: ['Le nom du fichier', 'Un <code>FILE*</code>, obtenu avec <code>fopen</code>', 'Un nombre de caractères'], bonne: 1, pourquoi: 'On ouvre d\'abord le fichier avec <code>fopen(nom, "r")</code>, qui renvoie un <code>FILE*</code>.' },
    { q: 'Que renvoie <code>fgetc</code> quand il n\'y a plus rien à lire ?', reponses: ['EOF', '-1'], pourquoi: '<code>EOF</code> (<i>End Of File</i>) est une constante qui vaut -1.' },
    { q: 'Pourquoi range-t-on le résultat de <code>fgetc</code> dans un <code>int</code> plutôt que dans un <code>char</code> ?', choix: ['Pour pouvoir distinguer EOF de tous les caractères possibles', 'Parce que c\'est plus rapide', 'Parce que le type char n\'existe pas'], bonne: 0, pourquoi: 'Un <code>char</code> ne peut pas représenter les 256 octets <b>et</b> la valeur spéciale EOF.' },
    { q: 'Quelle extension porte traditionnellement un fichier source C ?', reponses: ['.c', 'c'], pourquoi: '<code>.c</code> pour les sources, <code>.h</code> pour les en-têtes.' },
  ],
  indices: [
    R`<p>Les directives commencent par <code>#</code> et sont traitées avant la compilation. Pour les entrées/sorties, la bibliothèque s'appelle <i>standard input output</i>.</p>`,
    R`<p><code>argv</code> est un tableau de chaînes ; la case 0 contient le nom du programme. <code>argc</code> est sa taille.</p>`,
    R`<p><code>fgetc</code> lit un caractère dans un fichier déjà ouvert et renvoie une valeur spéciale à la fin.</p>`,
  ],
});
X.push({
  id: 'archi-argv', niveau: 4, diff: 1, type: 'c', titre: 'Afficher argc et argv', fichier: 'arguments.c',
  consigne: R`<p>Pour récupérer la ligne de commande, on écrit <code>main</code> avec deux paramètres : <code>int main(int argc, char** argv)</code>. <code>argc</code> est le nombre de mots, <code>argv</code> le tableau de ces mots (des chaînes).</p>
<p>Écris le programme complet qui affiche <code>argc = N</code>, puis une ligne <code>argv[i] = ...</code> pour chaque case du tableau.</p>`,
  exemple: { lbl: 'Commande', lang: 'sh', code: './programme bonjour "le monde"', sortie: 'argc = 3\nargv[0] = ./programme\nargv[1] = bonjour\nargv[2] = le monde' },
  depart: '#include <stdio.h>\n\nint main(int argc, char** argv){\n\n    return 0;\n}\n',
  solution: R`#include <stdio.h>

int main(int argc, char** argv){
    printf("argc = %d\n", argc);
    for (int i = 0; i < argc; i++){
        printf("argv[%d] = %s\n", i, argv[i]);
    }
    return 0;
}
`,
  indices: [
    R`<p><code>argv[i]</code> est une chaîne : on l'affiche avec <code>%s</code>.</p>`,
    R`<p>Une boucle <code>for</code> de 0 à <code>argc - 1</code> parcourt toutes les cases.</p>`,
    R`<pre><code class="c">printf("argc = %d\n", argc);
for (int i = 0; i &lt; argc; i++){
    printf("argv[%d] = %s\n", ...);
}</code></pre>`,
  ],
  tests: [
    { nom: './programme bonjour "le monde"', args: ['bonjour', 'le monde'] },
    { nom: 'sans argument', args: [] },
    { nom: 'quatre arguments', args: ['a', 'b', 'c', 'd'], argv0: './arguments' },
  ],
});
X.push({
  id: 'archi-usage-c', niveau: 4, diff: 2, type: 'c', titre: 'Message d\'usage et code de retour', fichier: 'double.c', argv0: './double.exe',
  consigne: R`<p>Comme dans les programmes du cours, un programme vérifie ses arguments avant de travailler. Écris <code>double.c</code> :</p><ul>
<li>s'il n'y a pas exactement un argument : affiche sur la <b>sortie d'erreur</b> <code>USAGE :</code>, puis à la ligne une tabulation et <code>&lt;nom du programme&gt; &lt;nombre&gt;</code>, puis arrête immédiatement le programme avec <code>exit(EXIT_FAILURE)</code> ;</li>
<li>sinon : convertit l'argument en entier avec <code>atoi</code> et affiche son double, puis renvoie <code>EXIT_SUCCESS</code>.</li></ul>
<p><code>fprintf(stderr, ...)</code> s'utilise comme <code>printf</code>, mais écrit sur la sortie d'erreur.</p>`,
  exemple: { lbl: 'Commandes', lang: 'sh', code: './double.exe 21\n./double.exe\necho $?', sortie: '42\nUSAGE :\n\t./double.exe <nombre>\n1' },
  depart: '#include <stdio.h>\n#include <stdlib.h>\n\nint main(int argc, char** argv){\n\n    return EXIT_SUCCESS;\n}\n',
  solution: R`#include <stdio.h>
#include <stdlib.h>

int main(int argc, char** argv){
    if (argc != 2){
        fprintf(stderr, "USAGE :\n\t%s <nombre>\n", argv[0]);
        exit(EXIT_FAILURE);
    }
    int n = atoi(argv[1]);
    printf("%d\n", 2 * n);
    return EXIT_SUCCESS;
}
`,
  indices: [
    R`<p>Exactement un argument signifie <code>argc == 2</code> (le nom du programme compte).</p>`,
    R`<p><code>exit</code> (dans <code>stdlib.h</code>) arrête le programme où qu'on soit. <code>EXIT_FAILURE</code> vaut 1 et <code>EXIT_SUCCESS</code> vaut 0. <code>atoi("21")</code> renvoie l'entier 21.</p>`,
    R`<pre><code class="c">if (argc != 2){
    fprintf(stderr, "USAGE :\n\t%s &lt;nombre&gt;\n", argv[0]);
    exit(EXIT_FAILURE);
}
int n = atoi(argv[1]);
...</code></pre>`,
  ],
  tests: [
    { nom: './double.exe 21', args: ['21'], code: 0 },
    { nom: 'nombre négatif', args: ['-5'], code: 0 },
    { nom: 'sans argument', args: [], attendu: '', code: 1, verif: r => r.err.trim() ? null : 'Le message d\'usage doit être écrit sur la sortie d\'erreur : fprintf(stderr, ...).' },
    { nom: 'deux arguments', args: ['1', '2'], attendu: '', code: 1, verif: r => r.err.trim() ? null : 'Le message d\'usage doit être écrit sur la sortie d\'erreur : fprintf(stderr, ...).' },
  ],
});
const AF_FILES = { 'a.txt': 'Bonjour\nle monde\n', 'b.txt': 'deuxième fichier\n', 'vide.txt': '' };
X.push({
  id: 'archi-afficher-fichier', niveau: 4, diff: 2, type: 'c', titre: 'Sujet 2024 : afficher_fichier avec fgetc',
  prelude: INC, files: AF_FILES, montrer: ['a.txt', 'b.txt'],
  consigne: R`<p>Écris <code>void afficher_fichier(char* nom)</code> qui affiche le contenu du fichier dont le nom est donné :</p><ol>
<li>ouvre le fichier en lecture : <code>FILE* f = fopen(nom, "r");</code> ;</li>
<li>si <code>f</code> vaut <code>NULL</code> (fichier absent), affiche un message sur la sortie d'erreur et quitte la fonction ;</li>
<li>lit le fichier caractère par caractère avec <code>fgetc(f)</code> jusqu'à <code>EOF</code>, en affichant chaque caractère (<code>putchar</code>) ;</li>
<li>ferme le fichier avec <code>fclose(f)</code>.</li></ol>`,
  exemple: { code: 'afficher_fichier("a.txt");', sortie: 'Bonjour\nle monde' },
  depart: 'void afficher_fichier(char* nom){\n\n}\n',
  solution: R`void afficher_fichier(char* nom){
    FILE* f = fopen(nom, "r");
    if (f == NULL){
        fprintf(stderr, "Impossible d'ouvrir %s\n", nom);
        return;
    }
    int c = fgetc(f);
    while (c != EOF){
        putchar(c);
        c = fgetc(f);
    }
    fclose(f);
}
`,
  indices: [
    R`<p>Range le résultat de <code>fgetc</code> dans un <code>int</code> (pas un <code>char</code>) pour pouvoir le comparer à <code>EOF</code>.</p>`,
    R`<p>Schéma de lecture : lire un premier caractère, puis <b>tant que</b> ce n'est pas EOF : l'afficher et lire le suivant. Raccourci courant : <code>while ((c = fgetc(f)) != EOF)</code>.</p>`,
    R`<pre><code class="c">FILE* f = fopen(nom, "r");
if (f == NULL){
    fprintf(stderr, "Impossible d'ouvrir %s\n", nom);
    return;
}
int c = fgetc(f);
while (c != EOF){
    ...
}
fclose(f);</code></pre>`,
  ],
  tests: [
    { nom: 'a.txt', main: M('    afficher_fichier("a.txt");'), requis: /fgetc/, message: 'Utilise fgetc pour lire caractère par caractère.' },
    { nom: 'deux fichiers', main: M('    afficher_fichier("b.txt");\n    afficher_fichier("a.txt");') },
    { nom: 'fichier vide', main: M('    afficher_fichier("vide.txt");\n    printf("fin\\n");') },
    { nom: 'fichier absent', main: M('    afficher_fichier("absent.txt");\n    printf("le programme continue\\n");'), verif: r => r.err.trim() ? null : 'Quand le fichier n\'existe pas, affiche un message sur la sortie d\'erreur (stderr).' },
  ],
});
const PAS_ARGV0 = r => r.err.trim() ? 'Aucun message d\'erreur ne devrait apparaître : argv[0] est le nom du programme, pas un fichier à afficher.' : null;
X.push({
  id: 'archi-konkat', niveau: 4, diff: 2, type: 'c', titre: 'Sujet 2024 : le programme KONKAT', fichier: 'konkat.c', argv0: './KONKAT',
  prelude: INC + R`
void afficher_fichier(char* nom){
    FILE* f = fopen(nom, "r");
    if (f == NULL){
        fprintf(stderr, "KONKAT : impossible d'ouvrir %s\n", nom);
        return;
    }
    int c;
    while ((c = fgetc(f)) != EOF){
        putchar(c);
    }
    fclose(f);
}
`, files: AF_FILES, montrer: ['a.txt', 'b.txt'],
  consigne: R`<p>Écris le programme principal de <code>KONKAT</code> : il affiche à l'écran, dans l'ordre, le contenu de tous les fichiers dont les noms sont donnés sur la ligne de commande. <code>afficher_fichier</code> est fournie. Le programme renvoie <code>EXIT_SUCCESS</code>.</p>`,
  exemple: { lbl: 'Commande', lang: 'sh', code: './KONKAT b.txt a.txt', sortie: 'deuxième fichier\nBonjour\nle monde' },
  depart: 'int main(int argc, char** argv){\n\n    return EXIT_SUCCESS;\n}\n',
  solution: R`int main(int argc, char** argv){
    for (int i = 1; i < argc; i++){
        afficher_fichier(argv[i]);
    }
    return EXIT_SUCCESS;
}
`,
  indices: [
    R`<p>Les noms de fichiers sont dans <code>argv[1]</code>, <code>argv[2]</code>… jusqu'à <code>argv[argc - 1]</code>.</p>`,
    R`<p>Attention à ne pas afficher <code>argv[0]</code> : c'est le nom du programme lui-même. La boucle commence donc à 1.</p>`,
    R`<pre><code class="c">for (int i = 1; i &lt; argc; i++){
    afficher_fichier(...);
}</code></pre>`,
  ],
  tests: [
    { nom: './KONKAT b.txt a.txt', args: ['b.txt', 'a.txt'] },
    { nom: 'un seul fichier', args: ['a.txt'], verif: PAS_ARGV0 },
    { nom: 'aucun fichier', args: [], verif: PAS_ARGV0 },
    { nom: 'un fichier absent au milieu', args: ['a.txt', 'absent.txt', 'b.txt'], verif: r => r.err.trim() ? null : 'Le message d\'erreur de afficher_fichier doit apparaître.' },
  ],
});
X.push({
  id: 'archi-mon-wc', niveau: 4, diff: 4, type: 'c', titre: 'Mon propre wc', fichier: 'mon_wc.c', argv0: './mon_wc',
  files: { 'a.txt': 'Bonjour le monde\nfin\n', 'b.txt': '  des   espaces\n\n\tet une tabulation\n', 'c.txt': 'sans retour final' },
  consigne: R`<p>Écris le programme <code>mon_wc</code> qui, pour chaque fichier donné en argument, affiche <code>lignes mots octets nom</code>, comme la commande <code>wc</code> :</p><ul>
<li>lignes = nombre de caractères <code>'\n'</code> ;</li>
<li>mots = nombre de suites de caractères qui ne sont pas des espaces (espace, tabulation, retour à la ligne : <code>isspace</code> de <code>ctype.h</code>) ;</li>
<li>octets = nombre de caractères lus.</li></ul>
<p>Si un fichier ne peut pas être ouvert, affiche un message sur la sortie d'erreur et passe au suivant. Sans argument : message d'usage sur la sortie d'erreur et code 1.</p>`,
  exemple: { lbl: 'Commande', lang: 'sh', code: './mon_wc a.txt', sortie: '2 4 21 a.txt' },
  depart: '#include <stdio.h>\n#include <stdlib.h>\n#include <ctype.h>\n\nint main(int argc, char** argv){\n\n    return 0;\n}\n',
  solution: R`#include <stdio.h>
#include <stdlib.h>
#include <ctype.h>

void compter(char* nom){
    FILE* f = fopen(nom, "r");
    if (f == NULL){
        fprintf(stderr, "mon_wc : %s : fichier introuvable\n", nom);
        return;
    }
    int lignes = 0, mots = 0, octets = 0;
    int dans_un_mot = 0;
    int c;
    while ((c = fgetc(f)) != EOF){
        octets++;
        if (c == '\n'){
            lignes++;
        }
        if (isspace(c)){
            dans_un_mot = 0;
        }
        else if (!dans_un_mot){
            dans_un_mot = 1;
            mots++;
        }
    }
    fclose(f);
    printf("%d %d %d %s\n", lignes, mots, octets, nom);
}

int main(int argc, char** argv){
    if (argc < 2){
        fprintf(stderr, "USAGE :\n\t%s <fichier> ...\n", argv[0]);
        exit(EXIT_FAILURE);
    }
    for (int i = 1; i < argc; i++){
        compter(argv[i]);
    }
    return EXIT_SUCCESS;
}
`,
  indices: [
    R`<p>Écris une fonction <code>compter(char* nom)</code> pour un fichier, et appelle-la dans une boucle sur <code>argv</code>, comme pour KONKAT.</p>`,
    R`<p>Pour les mots, garde une variable <code>dans_un_mot</code> (0 ou 1). Un mot <b>commence</b> quand on lit un caractère qui n'est pas un espace alors qu'on n'était pas dans un mot : c'est là qu'on compte.</p>`,
    R`<pre><code class="c">while ((c = fgetc(f)) != EOF){
    octets++;
    if (c == '\n'){
        lignes++;
    }
    if (isspace(c)){
        dans_un_mot = 0;
    }
    else if (!dans_un_mot){
        ...
    }
}</code></pre>`,
  ],
  tests: [
    { nom: 'a.txt', args: ['a.txt'] , attendu: '2 4 21 a.txt\n' },
    { nom: 'espaces et tabulations', args: ['b.txt'], attendu: '3 5 36 b.txt\n' },
    { nom: 'sans retour à la ligne final', args: ['c.txt'], attendu: '0 3 17 c.txt\n' },
    { nom: 'plusieurs fichiers et un absent', args: ['a.txt', 'absent.txt', 'c.txt'], attendu: '2 4 21 a.txt\n0 3 17 c.txt\n', verif: r => r.err.trim() ? null : 'Un fichier introuvable doit produire un message sur la sortie d\'erreur.' },
    { nom: 'sans argument', args: [], attendu: '', code: 1, verif: r => r.err.trim() ? null : 'Sans argument, écris un message d\'usage sur la sortie d\'erreur.' },
  ],
});
})(typeof window !== 'undefined' ? window : globalThis);
