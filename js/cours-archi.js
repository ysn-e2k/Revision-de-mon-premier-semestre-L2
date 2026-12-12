/* Cours résumé : Architecture système */
(function (G) {
const H = String.raw;
G.COURS = G.COURS || {};

const SVG_FORK = H`<figure class="diag"><svg viewBox="0 0 640 300" role="img" aria-label="fork copie le processus : le père reçoit le pid du fils, le fils reçoit 0 ; le fils exécute KONKAT avec execv, le père attend avec wait" font-family="Inter, sans-serif" font-size="13">
<defs><marker id="fk-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>
<g stroke="currentColor" stroke-width="1.6" fill="none">
<rect x="230" y="14" width="180" height="40" rx="10"/>
<line x1="320" y1="54" x2="320" y2="84" marker-end="url(#fk-a)"/>
<rect x="230" y="86" width="180" height="36" rx="18"/>
<line x1="290" y1="122" x2="160" y2="166" marker-end="url(#fk-a)"/>
<line x1="350" y1="122" x2="480" y2="166" marker-end="url(#fk-a)"/>
<rect x="40" y="168" width="240" height="40" rx="10"/>
<rect x="360" y="168" width="240" height="40" rx="10"/>
<line x1="160" y1="208" x2="160" y2="238" marker-end="url(#fk-a)"/>
<line x1="480" y1="208" x2="480" y2="238" marker-end="url(#fk-a)"/>
<rect x="40" y="240" width="240" height="40" rx="10"/>
<rect x="360" y="240" width="240" height="40" rx="10"/>
<line x1="280" y1="260" x2="358" y2="260" stroke-dasharray="5 4" marker-end="url(#fk-a)"/>
</g>
<g fill="currentColor" text-anchor="middle">
<text x="320" y="39">lanceur (pid 4200)</text>
<text x="320" y="109">pid_t p = fork();</text>
<text x="222" y="140" font-size="12" text-anchor="end">fils : p == 0</text>
<text x="418" y="140" font-size="12" text-anchor="start">père : p == 4201</text>
<text x="160" y="193">fils (pid 4201)</text>
<text x="480" y="193">père (pid 4200)</text>
<text x="160" y="265">execv("./KONKAT", …)</text>
<text x="480" y="265">wait(&amp;statut)</text>
<text x="319" y="252" font-size="11">fin du fils</text>
</g></svg><figcaption>Après fork, deux processus exécutent la suite du même code ; la valeur de retour de fork dit à chacun qui il est.</figcaption></figure>`;

const SVG_TUBE = H`<figure class="diag"><svg viewBox="0 0 640 170" role="img" aria-label="Un tube : le père écrit dans mon_tube[1], les octets traversent le tube dans l'ordre, le fils lit dans mon_tube[0]" font-family="Inter, sans-serif" font-size="13">
<defs><marker id="tb-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>
<g stroke="currentColor" stroke-width="1.6" fill="none">
<rect x="20" y="50" width="140" height="56" rx="10"/>
<rect x="480" y="50" width="140" height="56" rx="10"/>
<rect x="210" y="60" width="220" height="36" rx="18"/>
<line x1="160" y1="78" x2="208" y2="78" marker-end="url(#tb-a)"/>
<line x1="432" y1="78" x2="478" y2="78" marker-end="url(#tb-a)"/>
</g>
<g fill="currentColor" text-anchor="middle">
<text x="90" y="74">père</text>
<text x="90" y="94" font-size="12">write(mon_tube[1], …)</text>
<text x="550" y="74">fils</text>
<text x="550" y="94" font-size="12">read(mon_tube[0], …)</text>
<text x="320" y="83" font-family="JetBrains Mono, monospace" font-size="12">B o n j o u r →</text>
<text x="184" y="66" font-size="11">[1]</text>
<text x="455" y="66" font-size="11">[0]</text>
<text x="320" y="132" font-size="12">sens unique : on écrit par la case 1, on lit par la case 0, dans l'ordre d'écriture</text>
</g></svg><figcaption>Un tube est un canal à sens unique ; read renvoie 0 quand plus aucune extrémité d'écriture n'est ouverte.</figcaption></figure>`;

G.COURS.archi = {
titre: 'Architecture système : le cours en une histoire',
intro: H`<p>Le fil rouge : <b>Alice</b>, étudiante de L2, qui prépare son projet <b>KONKAT</b> (un petit programme qui affiche le contenu de fichiers, comme la commande <code>cat</code>). À chaque chapitre, Alice a besoin d'un nouvel outil.</p>`,
sections: [
{ id: 'a-fil', titre: 'Le fil rouge : Alice et KONKAT', html: H`
<p>Alice travaille sur une machine Linux. Son compte s'appelle <code>alice</code>, son dossier personnel est <code>/home/alice</code>, et elle range son travail d'architecture système dans <code>/home/alice/archi_sys</code>. Voici son parcours, chapitre par chapitre :</p>
<ol>
<li>elle organise ses dossiers et protège ses fichiers dans le <b>terminal</b> ;</li>
<li>elle cherche dans le journal du serveur pourquoi sa connexion a échoué, avec <b>grep</b> et les <b>tubes du shell</b> ;</li>
<li>elle automatise ses tâches avec des <b>scripts bash</b> ;</li>
<li>elle écrit des scripts complets : fusion de ses exemples, <b>archiveur</b>, sauvegarde ;</li>
<li>elle écrit <b>KONKAT</b> en C, qui lit ses fichiers grâce à <code>argc</code> et <code>argv</code> ;</li>
<li>elle le compile proprement avec un <b>makefile</b> ;</li>
<li>elle écrit un lanceur qui exécute KONKAT dans un <b>processus fils</b> (<code>fork</code>, <code>exec</code>, <code>wait</code>) ;</li>
<li>elle envoie ce qu'affiche KONKAT à un autre programme par un <b>tube</b> (<code>pipe</code>) ;</li>
<li>et elle dessine le <b>diagramme d'activités</b> de son lanceur pour son rapport.</li></ol>
<div class="memo"><b>À retenir</b><p>Le système d'exploitation (Linux) gère les <b>fichiers</b> et les <b>processus</b> (les programmes en train de tourner). Le <b>shell</b> (bash) est le programme qui lit les commandes qu'on tape et demande au système de les exécuter. Tout le cours consiste à parler au système : d'abord en tapant des commandes, ensuite en écrivant des programmes C qui font les mêmes demandes.</p></div>`},

{ id: 'a-terminal', titre: '1. Le terminal, les chemins et les droits', html: H`
<h3>Où suis-je ? Se déplacer</h3>
<p>Le terminal a toujours un <b>dossier courant</b>. <code>pwd</code> l'affiche, <code>ls</code> liste son contenu, <code>cd</code> en change. Un <b>chemin absolu</b> part de la racine <code>/</code> (<code>/home/alice/archi_sys</code>) ; un <b>chemin relatif</b> part du dossier courant (<code>archi_sys/projet</code>). Trois raccourcis : <code>.</code> = le dossier courant, <code>..</code> = le dossier parent, <code>~</code> = le dossier personnel.</p>
<div class="fil"><b>Fil rouge : Alice range son projet</b>
<pre><code class="sh">cd ~/archi_sys          # aller dans le dossier du cours
pwd                     # /home/alice/archi_sys
mkdir -p projet/src     # crée projet ET projet/src d'un coup (-p)
cp konkat.c projet/src/ # copie
mv notes.txt brouillon.txt   # renomme (mv sert aussi à déplacer)
rm brouillon.txt        # supprime (définitivement : pas de corbeille)
rm -r vieux_dossier     # -r pour supprimer un dossier et son contenu
cd ..                   # remonte dans /home/alice</code></pre></div>
<h3>Les droits rwx</h3>
<p><code>ls -l</code> affiche les droits de chaque fichier, par exemple <code>-rwxr-xr--</code>. Le premier caractère est le type (<code>-</code> fichier, <code>d</code> dossier). Viennent ensuite trois groupes de trois lettres : pour le <b>propriétaire</b> (u), pour le <b>groupe</b> (g), pour les <b>autres</b> (o). <code>r</code> = lire, <code>w</code> = écrire, <code>x</code> = exécuter (pour un dossier : y entrer).</p>
<p>En chiffres : r = 4, w = 2, x = 1, et on additionne dans chaque groupe. <code>rwx</code> = 7, <code>r-x</code> = 5, <code>r--</code> = 4. Donc <code>chmod 754 fichier</code> donne <code>rwxr-xr--</code>. On peut aussi écrire <code>chmod u+x fichier</code> (ajouter x au propriétaire) ou <code>chmod go-w fichier</code> (retirer w au groupe et aux autres).</p>
<div class="fil"><b>Fil rouge : rendre un script exécutable</b>
<pre><code class="sh">ls -l bonjour.sh        # -rw-r--r-- : personne ne peut l'exécuter
chmod u+x bonjour.sh    # ou chmod 744 bonjour.sh
ls -l bonjour.sh        # -rwxr--r--
./bonjour.sh            # maintenant Alice peut le lancer</code></pre></div>
<div class="memo"><b>À retenir</b><ul>
<li><code>pwd</code> où je suis, <code>ls</code> ce qu'il y a, <code>cd</code> j'y vais ; <code>.</code> ici, <code>..</code> au-dessus, <code>~</code> chez moi.</li>
<li>Absolu = commence par <code>/</code> ; relatif = part du dossier courant.</li>
<li><code>mkdir -p</code>, <code>cp</code>, <code>mv</code> (renommer ou déplacer), <code>rm</code> (<code>-r</code> pour un dossier).</li>
<li>Droits : u g o × r w x ; r = 4, w = 2, x = 1 ; <code>chmod 755</code> = <code>rwxr-xr-x</code>.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-archi-terminal-quiz">Exercices : terminal et droits</a></div>`},

{ id: 'a-filtrer', titre: '2. Lire et filtrer : grep, cut, sort et les tubes du shell', html: H`
<h3>Lire un fichier</h3>
<p><code>cat f</code> affiche tout le fichier ; <code>head -n 3 f</code> les 3 premières lignes ; <code>tail -n 3 f</code> les 3 dernières ; <code>wc -l f</code> compte les lignes (<code>-w</code> les mots, <code>-c</code> les octets).</p>
<h3>grep : garder les lignes qui contiennent un motif</h3>
<p><code>grep motif fichier</code> affiche les lignes où le motif apparaît. Les options importantes : <code>-i</code> (ignorer majuscules et minuscules), <code>-v</code> (garder les lignes qui ne contiennent <b>pas</b> le motif), <code>-c</code> (compter les lignes au lieu de les afficher), <code>-n</code> (afficher les numéros de ligne), <code>-o</code> (n'afficher que le morceau trouvé), <code>-E</code> (expressions régulières étendues).</p>
<p>Le motif est une <b>expression régulière</b> : <code>^</code> = début de ligne, <code>$</code> = fin de ligne, <code>.</code> = n'importe quel caractère, <code>*</code> = répété 0 fois ou plus, <code>[0-9]</code> = un chiffre ; avec <code>-E</code> : <code>+</code> = 1 fois ou plus, <code>a|b</code> = a ou b, <code>{2}</code> = exactement 2 fois.</p>
<div class="fil"><b>Fil rouge : pourquoi Alice n'a pas pu se connecter ?</b>
<p>Le fichier <code>server.log</code> contient le journal du serveur, une ligne par événement.</p>
<pre><code class="sh">grep "alice" server.log
# 2026-09-20 08:17:45 ERROR Échec de connexion de l'utilisateur alice depuis 192.168.1.42
# 2026-09-20 08:17:50 ERROR Échec de connexion de l'utilisateur alice depuis 192.168.1.42
# 2026-09-20 08:18:01 INFO  Connexion de l'utilisateur alice depuis 192.168.1.42

grep -c "Échec.*alice" server.log     # 2 : deux échecs avant de réussir
grep -E "ERROR|CRITICAL" server.log   # toutes les lignes graves
grep -v "INFO" server.log             # tout sauf les informations</code></pre></div>
<h3>cut, sort, uniq</h3>
<p><code>cut -d";" -f3 f</code> découpe chaque ligne selon le séparateur <code>;</code> et garde la 3<sup>e</sup> colonne. <code>sort</code> trie les lignes (<code>-n</code> numériquement, <code>-r</code> à l'envers, <code>-t";" -k4</code> selon la 4<sup>e</sup> colonne). <code>uniq</code> supprime les lignes identiques <b>qui se suivent</b> (d'où le <code>sort</code> avant) ; <code>uniq -c</code> les compte.</p>
<h3>Le tube | et les redirections</h3>
<p>Le symbole <code>|</code> (le <b>tube</b>) envoie ce qu'affiche une commande à l'entrée de la suivante. On enchaîne ainsi de petites commandes simples pour faire un traitement complet. Les <b>redirections</b> envoient l'affichage dans un fichier : <code>&gt; f</code> (remplace le contenu), <code>&gt;&gt; f</code> (ajoute à la fin), <code>&lt; f</code> (lit l'entrée dans f), <code>2&gt; f</code> (les messages d'<b>erreur</b>), <code>2&gt;&amp;1</code> (les erreurs au même endroit que la sortie normale).</p>
<div class="fil"><b>Fil rouge : d'où viennent les connexions ?</b>
<pre><code class="sh">grep -oE "[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+" server.log | sort | uniq -c | sort -nr
#       3 192.168.1.42
#       1 10.0.0.7</code></pre>
<p>Étape par étape : <code>grep -o</code> n'affiche que les adresses IP (une par ligne) ; <code>sort</code> regroupe les adresses identiques ; <code>uniq -c</code> compte chaque groupe ; <code>sort -nr</code> met la plus fréquente en premier. L'adresse d'Alice (192.168.1.42) apparaît 3 fois : 2 échecs et 1 réussite.</p></div>
<p>Autre exemple avec la liste des étudiants (<code>Nom;Prénom;Groupe;Note;Mail</code>) : <code>cut -d";" -f3 etudiants.txt | sort | uniq -c</code> donne le nombre d'étudiants par groupe (4 en G1, 4 en G2, 3 en G3).</p>
<div class="memo"><b>À retenir</b><ul>
<li><code>grep</code> : <code>-i</code> sans casse, <code>-v</code> inverse, <code>-c</code> compte, <code>-n</code> numéros, <code>-o</code> morceau trouvé, <code>-E</code> étendu.</li>
<li><code>^</code> début, <code>$</code> fin, <code>.</code> un caractère, <code>*</code> 0 ou plus, <code>+</code> 1 ou plus, <code>[0-9]</code> un chiffre, <code>a|b</code> l'un ou l'autre.</li>
<li><code>sort | uniq -c</code> pour compter des lignes identiques (toujours trier avant uniq).</li>
<li><code>|</code> relie deux commandes ; <code>&gt;</code> remplace, <code>&gt;&gt;</code> ajoute, <code>2&gt;</code> redirige les erreurs.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-archi-cat-head">Exercices : rechercher et filtrer</a><a class="btn" href="#ex-archi-enquete">Exercice : l'enquête d'Alice</a></div>`},

{ id: 'a-scripts', titre: '3. Les scripts bash', html: H`
<p>Un <b>script</b> est un fichier texte qui contient des commandes, exécutées l'une après l'autre. La première ligne, le <b>shebang</b> <code>#!/bin/bash</code>, dit quel programme doit lire le fichier. Pour le lancer : <code>chmod u+x script.sh</code> une fois, puis <code>./script.sh</code>.</p>
<h3>Variables et arguments</h3>
<p>On crée une variable avec <code>nom=valeur</code>, <b>sans espaces</b> autour du <code>=</code>, et on lit sa valeur avec <code>$nom</code>. Les arguments donnés au script sont dans des variables spéciales :</p>
<div class="tbl"><table>
<tr><th>Variable</th><th>Contenu</th><th>Avec <code>./bonjour.sh Alice Bob</code></th></tr>
<tr><td><code>$0</code></td><td>le nom du script</td><td><code>./bonjour.sh</code></td></tr>
<tr><td><code>$1</code>, <code>$2</code>…</td><td>le 1<sup>er</sup>, le 2<sup>e</sup> argument…</td><td><code>Alice</code>, <code>Bob</code></td></tr>
<tr><td><code>$#</code></td><td>le nombre d'arguments</td><td><code>2</code></td></tr>
<tr><td><code>"$@"</code></td><td>tous les arguments, chacun séparé</td><td><code>"Alice" "Bob"</code></td></tr>
<tr><td><code>"$*"</code></td><td>tous les arguments en un seul mot</td><td><code>"Alice Bob"</code></td></tr>
<tr><td><code>$?</code></td><td>le code de retour de la dernière commande</td><td><code>0</code> si elle a réussi</td></tr></table></div>
<p>Les guillemets doubles <code>"..."</code> gardent les espaces et remplacent les variables ; les apostrophes <code>'...'</code> ne remplacent rien. <code>$(commande)</code> est remplacé par ce qu'affiche la commande ; <code>$((calcul))</code> par le résultat d'un calcul entier.</p>
<h3>Tests et boucles</h3>
<pre><code class="sh">if [ $# -ne 1 ]; then              # -eq -ne -lt -le -gt -ge pour les nombres
    echo "usage : $0 nom" &gt;&amp;2      # message d'erreur sur la sortie d'erreur
    exit 1                         # code de retour 1 = échec
fi
if [ -f "$1" ]; then echo "fichier"; elif [ -d "$1" ]; then echo "dossier"; fi

for f in *.c; do                   # pour chaque fichier .c du dossier
    echo "$f : $(wc -l &lt; "$f") lignes"
done

i=1
while [ $i -le 3 ]; do
    echo $i
    i=$((i + 1))
done</code></pre>
<p>Attention aux espaces dans les crochets : <code>[ $a -eq 1 ]</code>, jamais <code>[$a -eq 1]</code>. Pour comparer des textes : <code>=</code> et <code>!=</code>.</p>
<div class="fil"><b>Fil rouge : le premier script d'Alice</b>
<pre><code class="sh">#!/bin/bash
if [ $# -eq 0 ]; then
    echo "usage : $0 prénom..." &gt;&amp;2
    exit 1
fi
for p in "$@"; do
    echo "Bonjour $p"
done</code></pre>
<p><code>./bonjour.sh Alice Bob</code> affiche deux lignes : Bonjour Alice, puis Bonjour Bob. Avec <code>"$*"</code> à la place de <code>"$@"</code>, la boucle ne tournerait qu'une fois, avec « Alice Bob » (c'est la différence montrée par <code>ligne_cmd.sh</code> dans le cours).</p></div>
<div class="memo"><b>À retenir</b><ul>
<li>Shebang <code>#!/bin/bash</code>, puis <code>chmod u+x</code>, puis <code>./script.sh</code>.</li>
<li><code>x=5</code> sans espaces ; <code>$x</code> pour lire.</li>
<li><code>$0</code> nom, <code>$1</code> premier argument, <code>$#</code> nombre, <code>"$@"</code> tous séparés, <code>$?</code> dernier code.</li>
<li><code>[ ... ]</code> avec des espaces ; <code>-eq -lt -gt</code> pour les nombres, <code>=</code> pour les textes, <code>-f</code> fichier, <code>-d</code> dossier.</li>
<li>Erreur : <code>echo "..." &gt;&amp;2</code> puis <code>exit 1</code>.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-archi-script-bonjour">Exercices : premiers scripts</a><a class="btn" href="#ex-archi-dollar-quiz">Exercice : $* ou $@</a></div>`},

{ id: 'a-scripts2', titre: '4. Scripts complets : fonctions, lecture, menu, archiveur', html: H`
<h3>Les fonctions</h3>
<p>Une fonction bash se déclare avec <code>function nom(){ ... }</code>. À l'intérieur, <code>$1</code>, <code>$2</code>… sont les arguments <b>de la fonction</b> (pas ceux du script).</p>
<div class="fil"><b>Fil rouge : Alice fusionne ses exemples</b>
<p>Pour réviser, Alice veut un seul fichier avec tous ses scripts d'exemple, chacun précédé de son nom encadré de tirets.</p>
<pre><code class="sh">#!/bin/bash
function ligne_tirets(){
    for j in $(seq 1 $1); do
        echo -n "-"          # -n : pas de retour à la ligne
    done
    echo ""
}

&gt; "$2"                       # vide (ou crée) le fichier de sortie
for f in exemples/*.sh; do
    ligne_tirets $1 &gt;&gt; "$2"
    echo "$f" &gt;&gt; "$2"
    ligne_tirets $1 &gt;&gt; "$2"
    cat "$f" &gt;&gt; "$2"
done</code></pre>
<p><code>./fusion.sh 5 prep.txt</code> : dans la fonction, <code>$1</code> vaut 5 (l'argument passé à la fonction) ; dans le script, <code>$2</code> vaut prep.txt.</p></div>
<h3>Lire un fichier ligne par ligne, faire un menu</h3>
<pre><code class="sh">while read ligne; do
    echo "&gt; $ligne"
done &lt; etudiants.txt

read -p "Votre choix : " choix
case $choix in
    1) echo "lister" ;;
    2) echo "archiver" ;;
    q) exit 0 ;;
    *) echo "choix inconnu" &gt;&amp;2 ;;
esac</code></pre>
<h3>L'archiveur du cours</h3>
<p>Le script <code>archiveur.sh</code> range un dossier dans une archive compressée avec <code>tar -czf archive.tgz dossier</code> (c = créer, z = compresser, f = nom du fichier). Il accepte des options : <code>-n nom</code>, <code>-s source</code>, <code>-d destination</code>, avec des valeurs par défaut. On parcourt les arguments un par un ; quand on lit <code>-n</code>, l'argument suivant est le nom.</p>
<pre><code class="sh">nom=archive.tgz ; source=. ; destination=..
while [ $# -gt 0 ]; do
    case $1 in
        -n) nom=$2 ; shift ;;
        -s) source=$2 ; shift ;;
        -d) destination=$2 ; shift ;;
        *) echo "option $1 inconnue" &gt;&amp;2 ; exit 1 ;;
    esac
    shift                     # décale : $2 devient $1
done
tar -czf "$destination/$nom" "$source"</code></pre>
<p>La deuxième version ajoute la date dans le nom : <code>$(date +%Y_%m_%d)</code> donne par exemple <code>2026_12_11</code>.</p>
<div class="fil"><b>Fil rouge : la sauvegarde du projet KONKAT (sujet 2024)</b>
<pre><code class="sh">#!/bin/bash
./KONKAT *.c *.h &gt; sauvegarde.txt
echo "Sauvegarde terminée"</code></pre>
<p>Le shell remplace <code>*.c *.h</code> par la liste des vrais noms de fichiers <b>avant</b> de lancer KONKAT : le programme reçoit donc ces noms dans ses arguments. C'est le pont avec le chapitre suivant.</p></div>
<div class="memo"><b>À retenir</b><ul>
<li>Dans une fonction, <code>$1</code> est l'argument de la fonction.</li>
<li><code>while read ligne; do ...; done &lt; fichier</code> pour lire ligne par ligne.</li>
<li><code>case $x in motif) ... ;; *) ... ;; esac</code> pour un menu.</li>
<li><code>shift</code> décale les arguments ; <code>tar -czf archive.tgz dossier</code> archive et compresse.</li>
<li>Les jokers (<code>*.c</code>) sont remplacés par le shell avant le lancement du programme.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-archi-tirets">Exercices : scripts complets</a><a class="btn" href="#ex-archi-archiveur">Exercice : l'archiveur</a></div>`},

{ id: 'a-c', titre: '5. Programmes C et ligne de commande', html: H`
<p>Un programme C reçoit sa ligne de commande dans les paramètres de <code>main</code> : <code>int main(int argc, char** argv)</code>. <code>argc</code> est le nombre de mots (le nom du programme compris), <code>argv</code> est le tableau de ces mots. Avec <code>./KONKAT a.txt b.txt</code> : <code>argc</code> vaut 3, <code>argv[0]</code> = <code>"./KONKAT"</code>, <code>argv[1]</code> = <code>"a.txt"</code>, <code>argv[2]</code> = <code>"b.txt"</code>. C'est l'équivalent de <code>$0 $1 $2</code> en bash, et <code>argc − 1</code> correspond à <code>$#</code>.</p>
<p>Trois flux sont ouverts au démarrage : l'entrée standard (<code>stdin</code>, numéro 0), la sortie standard (<code>stdout</code>, numéro 1, où écrit <code>printf</code>) et la <b>sortie d'erreur</b> (<code>stderr</code>, numéro 2). Les messages d'erreur vont sur <code>stderr</code> avec <code>fprintf(stderr, ...)</code>. La valeur renvoyée par <code>main</code> (ou passée à <code>exit</code>) est le <b>code de retour</b> : 0 (<code>EXIT_SUCCESS</code>) si tout va bien, autre chose (<code>EXIT_FAILURE</code>) sinon. Le shell la range dans <code>$?</code>.</p>
<h3>Lire un fichier</h3>
<p><code>fopen(nom, "r")</code> ouvre un fichier en lecture et renvoie un <code>FILE*</code> (ou <code>NULL</code> s'il n'existe pas) ; <code>fgetc(f)</code> lit un caractère (et renvoie <code>EOF</code> à la fin) ; <code>fclose(f)</code> ferme.</p>
<div class="fil"><b>Fil rouge : le programme KONKAT</b>
<pre><code class="c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

void afficher_fichier(char* nom){
    FILE* f = fopen(nom, "r");
    if (f == NULL){
        fprintf(stderr, "KONKAT : impossible d'ouvrir %s\n", nom);
        return;
    }
    int c;                              // int, pour pouvoir recevoir EOF
    while ((c = fgetc(f)) != EOF){
        putchar(c);
    }
    fclose(f);
}

int main(int argc, char** argv){
    for (int i = 1; i &lt; argc; i++){     // à partir de 1 : argv[0] est le nom du programme
        afficher_fichier(argv[i]);
    }
    return EXIT_SUCCESS;
}</code></pre>
<p>Déroulement de <code>./KONKAT a.txt absent.txt</code> : <code>argc</code> = 3. i = 1 : le contenu de a.txt s'affiche. i = 2 : fopen renvoie NULL, le message d'erreur part sur stderr (on le verrait même avec <code>&gt; resultat.txt</code>, qui ne redirige que stdout).</p></div>
<div class="memo"><b>À retenir</b><ul>
<li><code>argc</code> compte le nom du programme ; les vrais arguments vont de <code>argv[1]</code> à <code>argv[argc - 1]</code>.</li>
<li>Erreurs : <code>fprintf(stderr, ...)</code> ; code de retour : <code>return</code> de main ou <code>exit(code)</code>, visible avec <code>$?</code>.</li>
<li><code>fopen</code> / <code>fgetc</code> (jusqu'à <code>EOF</code>) / <code>fclose</code> ; on vérifie toujours que fopen n'a pas renvoyé NULL.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-archi-argv">Exercices : programmes C</a><a class="btn" href="#ex-archi-konkat">Exercice : KONKAT</a></div>`},

{ id: 'a-compil', titre: '6. Compilation séparée et makefile', html: H`
<h3>Du .c à l'exécutable</h3>
<p>Un projet est découpé en plusieurs fichiers : les <code>.h</code> (en-têtes) contiennent les <b>déclarations</b> (types, prototypes, <code>extern</code>), les <code>.c</code> contiennent les <b>définitions</b> (le code). La construction se fait en deux étapes :</p>
<ol><li><b>compilation</b> de chaque <code>.c</code> séparément : <code>gcc -c -Wall -Wextra konkat.c</code> donne <code>konkat.o</code>. Avant, le <b>préprocesseur</b> traite les lignes en <code>#</code> : <code>#include</code> recopie le .h, <code>#define</code> remplace un nom par une valeur ;</li>
<li><b>édition de liens</b> : <code>gcc -o konkat.exe konkat.o outils.o</code> rassemble les <code>.o</code> en un exécutable.</li></ol>
<p><code>-Wall -Wextra</code> active le maximum d'avertissements. <code>-c</code> = compiler sans édition de liens. <code>-o nom</code> = nom du fichier produit.</p>
<h3>Gardes d'inclusion et extern</h3>
<pre><code class="c">#ifndef P_LABEL_H        // si P_LABEL_H n'est pas encore défini…
#define P_LABEL_H        // …on le définit, et on lit la suite
typedef enum e_label{ ESPACE, LETTRE, CHIFFRE, NB_LABELS }t_label;
extern char* t_label_image[NB_LABELS];   // défini dans p_label.c
t_label label_de(char c);                // prototype
#endif                   // fin du bloc</code></pre>
<p>Les gardes empêchent qu'un fichier inclus deux fois définisse deux fois ses types. <code>extern</code> annonce une variable définie dans un autre fichier : sa définition (avec les valeurs) est écrite <b>une seule fois</b>, dans le <code>.c</code>.</p>
<h3>make et le makefile</h3>
<p><code>make</code> lit le fichier <code>makefile</code> et ne refait <b>que ce qui est nécessaire</b> : une cible est refaite si elle n'existe pas ou si une de ses dépendances est plus récente qu'elle. Une règle s'écrit :</p>
<pre><code class="make">cible : dépendances
	commande       # cette ligne commence par une TABULATION</code></pre>
<div class="fil"><b>Fil rouge : le makefile de KONKAT (sujet 2024)</b>
<pre><code class="make">OPT = -c -Wall -Wextra

konkat.exe : konkat.o
	gcc -o konkat.exe konkat.o

konkat.o : konkat.c
	gcc $(OPT) konkat.c

clean :
	rm -f *.o</code></pre>
<p>Premier <code>make</code> : konkat.o n'existe pas, il est compilé ; puis konkat.exe. Deuxième <code>make</code> : rien à faire. Alice modifie konkat.c (<code>touch konkat.c</code>) : <code>make</code> refait konkat.o puis konkat.exe. <code>make clean</code> efface les objets.</p></div>
<p>Si un <code>.c</code> inclut un <code>.h</code>, le <code>.o</code> dépend <b>aussi</b> du <code>.h</code> : <code>regroupeur.o : regroupeur.c p_label.h</code>. Une cible <code>all</code> sans commande, qui dépend de tous les exécutables, permet de tout construire d'un coup.</p>
<div class="memo"><b>À retenir</b><ul>
<li><code>gcc -c</code> : un .c → un .o ; <code>gcc -o prog</code> : des .o → un exécutable.</li>
<li><code>#ifndef X / #define X / ... / #endif</code> = gardes d'inclusion ; <code>extern</code> = défini ailleurs.</li>
<li>Règle make : <code>cible : dépendances</code> puis une ligne qui commence par une <b>tabulation</b>.</li>
<li>Un .o dépend de son .c et des .h qu'il inclut ; la première cible est celle par défaut ; <code>clean</code> nettoie.</li>
<li>Les options dans une variable : <code>OPT = -c -Wall -Wextra</code>, utilisée avec <code>$(OPT)</code>.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-archi-compil-quiz">Exercices : compilation et makefile</a></div>`},

{ id: 'a-fork', titre: '7. Les processus : fork et wait', html: H`
<p>Un <b>processus</b> est un programme en train de s'exécuter. Chacun a un numéro unique, le <b>pid</b> (type <code>pid_t</code>), et un père (celui qui l'a créé). <code>ps</code> liste les processus, <code>kill pid</code> en arrête un. En C, <code>getpid()</code> donne son propre pid et <code>getppid()</code> celui du père.</p>
<p><code>fork()</code> crée un nouveau processus, le <b>fils</b>, qui est une <b>copie</b> du père (même code, mêmes valeurs des variables) et qui continue juste après le fork. Les deux processus reçoivent une valeur différente : <b>0 dans le fils</b>, <b>le pid du fils dans le père</b>, et −1 si la création a échoué.</p>
${SVG_FORK}
<pre><code class="c">pid_t mon_pid = fork();
if (mon_pid &lt; 0){
    fprintf(stderr, "Creation de processus échouée\n");
    exit(EXIT_FAILURE);
}
if (mon_pid == 0){
    // le fils
    printf("Je suis le fils\n");
    exit(3);                        // le fils s'arrête ici, avec le code 3
}
// le père
int statut;
waitpid(mon_pid, &amp;statut, 0);      // ou wait(&amp;statut) : attend la fin du fils
printf("code du fils : %d\n", WEXITSTATUS(statut));   // 3</code></pre>
<p>Deux pièges : si le fils ne termine pas par <code>exit</code>, il continue et exécute aussi le code du père ; et après le fork, chacun a sa propre mémoire (une modification faite par le fils n'est pas vue par le père). Pour se transmettre des données, il faudra un tube (chapitre 9) ; le code de retour (entre 0 et 255) ne sert qu'à dire « ça s'est bien passé » ou non.</p>
<div class="fil"><b>Fil rouge : Alice compte ses processus</b>
<p>Avec deux <code>fork();</code> à la suite, combien de processus ? Le premier fork en donne 2 ; chacun des deux exécute le second fork : 4. Pour créer exactement N fils, on met le fork dans une boucle et le fils fait <code>exit</code> tout de suite, pour que seul le père continue à boucler ; puis le père fait N <code>wait</code>.</p></div>
<div class="memo"><b>À retenir</b><ul>
<li><code>fork()</code> renvoie 0 au fils, le pid du fils au père, −1 en cas d'échec.</li>
<li>Le fils termine par <code>exit</code> ; le père attend avec <code>wait</code> ou <code>waitpid</code>.</li>
<li><code>WEXITSTATUS(statut)</code> donne le code de retour du fils.</li>
<li>Père et fils ont chacun leur mémoire : pas de variables partagées.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-archi-processus-quiz">Exercices : fork et wait</a></div>`},

{ id: 'a-exec', titre: '8. Lancer un programme : la famille exec', html: H`
<p>Les fonctions <code>exec</code> <b>remplacent</b> le programme du processus par un autre programme. Le pid ne change pas ; le code qui suit l'appel n'est exécuté que si <code>exec</code> a <b>échoué</b>. C'est pourquoi on fait presque toujours <b>fork puis exec dans le fils</b> : le fils devient l'autre programme, le père continue et attend.</p>
<div class="tbl"><table>
<tr><th>Fonction</th><th>Paramètres</th><th>Exemple</th></tr>
<tr><td><code>execl</code></td><td>chemin, puis les mots un par un, puis NULL</td><td><code>execl("/bin/ls", "ls", "-l", NULL)</code></td></tr>
<tr><td><code>execlp</code></td><td>comme execl, programme cherché dans le PATH</td><td><code>execlp("ls", "ls", "-l", NULL)</code></td></tr>
<tr><td><code>execv</code></td><td>chemin, puis un tableau terminé par NULL</td><td><code>execv(t[0], t)</code></td></tr>
<tr><td><code>execvp</code></td><td>comme execv, cherché dans le PATH</td><td><code>execvp(mots[0], mots)</code></td></tr></table></div>
<p>l = liste, v = vecteur (tableau), p = PATH. Dans tous les cas, le premier mot de la liste est le nom du programme lui-même (il deviendra son <code>argv[0]</code>), et la liste se termine par <code>NULL</code>.</p>
<div class="fil"><b>Fil rouge : le lanceur de KONKAT</b>
<p>Alice veut lancer <code>./KONKAT a.txt</code> depuis un programme C, et savoir s'il s'est bien terminé.</p>
<pre><code class="c">char* mes_parametres[3] = {"./KONKAT", "a.txt", NULL};
pid_t mon_pid = fork();
if (mon_pid == 0){
    execv(mes_parametres[0], mes_parametres);
    perror("execv");          // seulement si execv a échoué
    exit(EXIT_FAILURE);
}
int statut;
waitpid(mon_pid, &amp;statut, 0);
printf("KONKAT a terminé avec le code %d\n", WEXITSTATUS(statut));</code></pre>
<p>Dans le fils, KONKAT démarre à son propre <code>main</code> avec <code>argc</code> = 2, <code>argv[0]</code> = "./KONKAT", <code>argv[1]</code> = "a.txt".</p></div>
<p>Pour passer un <b>nombre</b> à un programme, on l'écrit d'abord en texte, car les paramètres sont toujours des chaînes : <code>sprintf(nombre_en_chaine, "%d", 42);</code>. Le programme lancé le relit avec <code>atoi(argv[1])</code>. C'est exactement ce que font les sujets 2023 et 2025 pour transmettre le numéro d'un tube.</p>
<p>Un <b>shell</b> n'est rien d'autre qu'une boucle : afficher une invite, lire une ligne, la découper en mots, puis fork + execvp + waitpid (sauf pour les commandes internes comme <code>exit</code> ou <code>cd</code>). C'est le projet « mini-shell ».</p>
<div class="memo"><b>À retenir</b><ul>
<li>exec remplace le programme ; seul un échec revient ; donc fork, puis exec dans le fils, puis wait dans le père.</li>
<li>l = liste, v = tableau, p = cherché dans le PATH ; toujours terminé par NULL ; le premier mot est le nom du programme.</li>
<li>Un nombre se passe en texte : <code>sprintf</code> d'un côté, <code>atoi</code> de l'autre.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-archi-exec-quiz">Exercices : exec</a><a class="btn" href="#ex-archi-mini-shell">Projet : mini-shell</a></div>`},

{ id: 'a-tubes', titre: '9. Les tubes : pipe, read, write, dup2', html: H`
<p>Un <b>tube</b> (<i>pipe</i>) est un canal à sens unique entre processus : ce qui est écrit d'un côté se lit de l'autre, dans le même ordre. <code>pipe(mon_tube)</code> remplit un tableau de deux entiers : <code>mon_tube[0]</code> est l'extrémité de <b>lecture</b>, <code>mon_tube[1]</code> celle d'<b>écriture</b> (0 comme l'entrée standard, 1 comme la sortie standard).</p>
${SVG_TUBE}
<p>On crée le tube <b>avant</b> le fork : le fils hérite des deux extrémités. Puis chacun ferme celle qu'il n'utilise pas. <code>write(fd, adresse, nb_octets)</code> écrit ; <code>read(fd, adresse, taille_max)</code> lit et renvoie le nombre d'octets lus, ou <b>0</b> quand le tube est vide et que plus personne ne peut y écrire.</p>
<div class="fil"><b>Fil rouge : Alice envoie un message à son fils</b>
<pre><code class="c">int mon_tube[2];
pipe(mon_tube);
if (fork() == 0){
    close(mon_tube[1]);                       // le fils ne fait que lire
    char mon_buffer[100];
    int n = read(mon_tube[0], mon_buffer, 99);
    mon_buffer[n] = '\0';                     // read ne met pas de '\0'
    printf("[%s]\n", mon_buffer);             // [transmission_ok]
    exit(0);
}
close(mon_tube[0]);                           // le père ne fait qu'écrire
write(mon_tube[1], "transmission_ok", 15);
close(mon_tube[1]);
wait(NULL);</code></pre></div>
<h3>Pourquoi fermer les extrémités inutiles</h3>
<p>Tant qu'une extrémité d'écriture reste ouverte quelque part (même chez le lecteur lui-même), <code>read</code> ne peut pas savoir que c'est fini : il attend pour toujours. C'est un <b>interblocage</b>. Le correcteur du site le détecte et indique quel processus attend.</p>
<h3>dup2 : brancher un tube sur stdin ou stdout</h3>
<p><code>dup2(mon_tube[1], 1)</code> fait de la sortie standard une copie de l'extrémité d'écriture : tout ce que le processus affiche (et tout programme lancé ensuite par exec) part dans le tube. C'est ainsi que le shell réalise <code>commande1 | commande2</code>.</p>
<div class="fil"><b>Fil rouge : KONKAT a.txt b.txt | wc -l, en C</b>
<pre><code class="c">int t[2];
pipe(t);
if (fork() == 0){                 // premier fils : KONKAT écrit dans le tube
    dup2(t[1], 1);
    close(t[0]); close(t[1]);
    execl("./KONKAT", "./KONKAT", "a.txt", "b.txt", NULL);
    exit(1);
}
if (fork() == 0){                 // second fils : wc lit le tube
    dup2(t[0], 0);
    close(t[0]); close(t[1]);
    execlp("wc", "wc", "-l", NULL);
    exit(1);
}
close(t[0]); close(t[1]);         // indispensable : sinon wc attend pour toujours
wait(NULL); wait(NULL);</code></pre></div>
<p>Quand le programme lancé par exec doit utiliser un tube sans dup2, on lui donne le <b>numéro</b> de l'extrémité en paramètre (avec sprintf), comme dans <code>exo_transmission</code> du cours et dans les sujets. On peut aussi envoyer des structures : <code>write(fd, &amp;ma_structure, sizeof(t_ma_structure))</code>, et les relire avec read et la même taille.</p>
<div class="memo"><b>À retenir</b><ul>
<li><code>pipe(t)</code> avant <code>fork</code> ; <code>t[0]</code> lecture, <code>t[1]</code> écriture.</li>
<li>Chacun ferme l'extrémité qu'il n'utilise pas ; sinon read ne voit jamais la fin.</li>
<li><code>read</code> renvoie le nombre d'octets lus, 0 à la fin ; il n'ajoute pas de <code>'\0'</code>.</li>
<li><code>dup2(t[1], 1)</code> : la sortie standard va dans le tube ; <code>dup2(t[0], 0)</code> : l'entrée standard vient du tube.</li>
<li>Pour un programme lancé par exec : passer le numéro de l'extrémité en texte (sprintf / atoi).</li></ul></div>
<div class="goto"><a class="btn" href="#ex-archi-tube-quiz">Exercices : tubes</a><a class="btn" href="#ex-archi-pipe-exec">Exercice : exo_transmission</a></div>`},

{ id: 'a-uml', titre: '10. Les diagrammes d\'activités', html: H`
<p>Le <b>diagramme d'activités</b> UML décrit le déroulement d'un programme, comme un organigramme amélioré. On le demande dans les rapports et à l'examen.</p>
<div class="tbl"><table>
<tr><th>Symbole</th><th>Signification</th><th>En C</th></tr>
<tr><td>rond noir plein</td><td>début (état initial)</td><td>entrée dans main</td></tr>
<tr><td>rond noir entouré d'un cercle</td><td>fin de toute l'activité</td><td><code>return</code> de main, <code>exit</code></td></tr>
<tr><td>rond barré d'une croix</td><td>fin d'un seul flot (une branche)</td><td>fin d'un fils</td></tr>
<tr><td>boîte aux coins arrondis</td><td>une activité (une action)</td><td>une instruction, un appel</td></tr>
<tr><td>losange</td><td>décision ; gardes <code>[condition]</code> sur les flèches</td><td><code>if</code>, <code>while</code>, <code>for</code></td></tr>
<tr><td>barre noire épaisse</td><td>bifurcation (une flèche entre, plusieurs sortent) ou union (plusieurs entrent)</td><td><code>fork</code> ; <code>wait</code></td></tr>
<tr><td>sablier</td><td>attente d'une durée</td><td><code>sleep</code></td></tr>
<tr><td>rectangle au coin corné</td><td>commentaire (post-it)</td><td>un commentaire</td></tr></table></div>
<div class="fil"><b>Fil rouge : le diagramme du lanceur de KONKAT</b>
<p>Début (rond plein) → activité « préparer mes_parametres » → activité « fork » → losange : <code>[échec]</code> mène à « afficher l'erreur » puis à une fin ; <code>[réussite]</code> mène à une <b>barre de bifurcation</b>. À gauche, la branche du fils : « execv KONKAT ». À droite, la branche du père. Les deux branches se rejoignent sur une <b>barre d'union</b> (le <code>wait</code>), puis « afficher le code » et la fin (rond entouré).</p></div>
<div class="memo"><b>À retenir</b><ul>
<li>Début = rond plein (un seul) ; fin = rond entouré ; fin de flot = rond barré.</li>
<li>Action = boîte arrondie ; décision = losange avec des gardes entre crochets.</li>
<li>Barre épaisse = fork (bifurcation) ou wait (union) ; sablier = attente.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-archi-uml-quiz">Exercices : diagrammes d'activités</a></div>`},

{ id: 'a-sujets', titre: '11. Les sujets d\'examen', html: H`
<p>Les trois sujets réutilisent exactement les outils du cours. Les voici, résumés pour que tu reconnaisses leur structure :</p>
<h3>Décembre 2023 : le regroupeur de caractères</h3>
<p>Trois programmes reliés par deux tubes : <code>lecteur.exe</code> lit un texte et envoie chaque caractère avec son <b>label</b> (ESPACE, LETTRE, CHIFFRE…) ; <code>regroupeur.exe</code> regroupe les caractères consécutifs de même label et envoie des messages (label, taille, texte) ; <code>traiteur.exe</code> les reçoit. Questions typiques : écrire <code>p_label.h</code> avec gardes d'inclusion, compléter la boucle de lecture (<code>read</code> d'une structure), lancer un programme avec <code>execv</code> et <code>sprintf</code>, écrire le makefile, citer les limites (tableau de 50 caractères sans vérification).</p>
<h3>2024 : KONKAT et la sauvegarde</h3>
<p>Questions de C sur KONKAT (argc, argv, fgetc, stderr), le script <code>sauvegarde.sh</code> (<code>./KONKAT *.c *.h &gt; sauvegarde.txt</code>) et le makefile avec une variable d'options et une cible <code>clean</code>. C'est le fil rouge de ce cours.</p>
<h3>Avril 2025 : le projet carte</h3>
<p>Un contrôleur (menu au clavier) envoie des ordres de déplacement (HAUT, GAUCHE, BAS, DROITE) à un exécuteur qui met à jour une position. <code>application.c</code> crée le tube (<code>initialiser_comm</code>), fait un <code>fork</code>, puis lance l'exécuteur dans le fils et le contrôleur dans le père, chacun par <code>execv</code>, avec le numéro de son extrémité du tube en paramètre. Questions : le makefile de trois programmes et deux bibliothèques, les lignes de gestion d'erreur du fork, <code>extern</code>, write/read avec <code>TAILLE_BUFFER</code>.</p>
<div class="memo"><b>À retenir</b><p>Méthode : lis les annexes en entier ; repère qui écrit et qui lit dans chaque tube ; pour chaque programme lancé, repère comment il reçoit le numéro de son tube (argv, atoi) ; pour le makefile, écris d'abord la liste des .o et des .h inclus par chaque .c.</p></div>
<div class="goto"><a class="btn" href="#ex-archi-regroupeur">Sujet 2023</a><a class="btn" href="#ex-archi-konkat">Sujet 2024</a><a class="btn pri" href="#ex-archi-carte-quiz">Sujet 2025</a></div>`},

{ id: 'a-recap', titre: 'Récapitulatif : tout ce qu\'il faut retenir', html: H`
<p>Relis cette liste avant l'examen. Si une ligne ne te parle plus, retourne au chapitre et refais ses exercices.</p>
<div class="memo"><b>Le shell (chapitres 1 à 4)</b><ul>
<li><code>pwd</code>, <code>ls</code>, <code>cd</code> ; <code>.</code> <code>..</code> <code>~</code> ; absolu = commence par <code>/</code>.</li>
<li>Droits u g o × r w x ; 4 + 2 + 1 ; <code>chmod 755</code>, <code>chmod u+x</code>.</li>
<li><code>grep -i -v -c -n -o -E</code> ; <code>^ $ . * + [0-9] a|b</code>.</li>
<li><code>sort | uniq -c</code> ; <code>cut -d";" -f3</code> ; <code>|</code> relie, <code>&gt;</code> remplace, <code>&gt;&gt;</code> ajoute, <code>2&gt;</code> erreurs.</li>
<li>Script : shebang, <code>x=5</code> sans espaces, <code>$0 $1 $# "$@" $?</code>, <code>[ ... ]</code> avec espaces, erreur <code>&gt;&amp;2</code> et <code>exit 1</code>.</li>
<li>Fonctions (<code>$1</code> = argument de la fonction), <code>while read</code>, <code>case</code>, <code>shift</code>, <code>tar -czf</code>.</li></ul></div>
<div class="memo"><b>Le C et la compilation (chapitres 5 et 6)</b><ul>
<li><code>argc</code> compte le nom du programme ; arguments dans <code>argv[1]</code> à <code>argv[argc - 1]</code>.</li>
<li><code>fprintf(stderr, ...)</code> ; <code>return</code> / <code>exit</code> = code de retour.</li>
<li><code>fopen</code> (vérifier NULL), <code>fgetc</code> jusqu'à EOF, <code>fclose</code>.</li>
<li><code>gcc -c</code> puis <code>gcc -o</code> ; gardes d'inclusion ; <code>extern</code>.</li>
<li>make : <code>cible : dépendances</code>, tabulation, variable <code>$(OPT)</code>, <code>clean</code>, <code>all</code>.</li></ul></div>
<div class="memo"><b>Les processus (chapitres 7 à 9)</b><ul>
<li><code>fork</code> : 0 au fils, pid du fils au père, −1 si échec ; le fils finit par <code>exit</code>.</li>
<li><code>wait</code> / <code>waitpid</code> + <code>WEXITSTATUS</code>.</li>
<li>exec remplace ; fork + exec dans le fils + wait dans le père ; liste terminée par NULL.</li>
<li>Nombre en paramètre : sprintf puis atoi.</li>
<li><code>pipe</code> avant <code>fork</code> ; [0] lecture, [1] écriture ; fermer ce qui ne sert pas ; read = 0 à la fin ; <code>dup2</code>.</li></ul></div>
<div class="memo"><b>Les diagrammes (chapitre 10)</b><ul>
<li>Rond plein début, rond entouré fin, losange décision, barre fork/wait, sablier attente.</li></ul></div>`},

{ id: 'a-erreurs', titre: 'Les erreurs à connaître dans les documents du cours', html: H`
<p>En analysant les sujets, deux incohérences sont apparues. Les exercices du site en tiennent compte :</p>
<ul>
<li><b>Sujet de décembre 2023</b> : le code du regroupeur utilise l'étiquette <code>FIN</code>, mais l'énumération de l'annexe <code>p_label.h</code> ne la contient pas. Il faut l'ajouter (avant <code>NB_LABELS</code>) pour que le programme compile. (Exercice <a href="#ex-archi-regroupeur">la boucle du regroupeur</a>)</li>
<li><b>Sujet d'avril 2025</b> : dans <code>deplacer</code>, GAUCHE augmente l'abscisse et DROITE la diminue, l'inverse de la convention habituelle (x grandit vers la droite). Ce n'est pas une erreur de C, mais il faut en tenir compte pour calculer les positions. (Exercice <a href="#ex-archi-carte-quiz">questions du sujet 2025</a>)</li></ul>`},
]};
})(typeof window !== 'undefined' ? window : globalThis);
