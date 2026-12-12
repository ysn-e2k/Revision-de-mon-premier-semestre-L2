/* Exercices de Structures de données : niveaux 1 à 5 */
(function (G) {
const R = (s, ...v) => String.raw(s, ...v).replace(/\$\\\{/g, '${').replace(/\\`/g, '`');
const M = body => `int main(void){\n${body}\n    return 0;\n}`;
const INC = '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n';
const E = (G.EXOS = G.EXOS || {});
E.sda = {
  titre: 'Structures de données', court: 'SDA',
  resume: 'Du C de base jusqu\'aux arbres AVL et au sujet d\'examen « compétition » : pointeurs, structures, listes, piles, files, arbres.',
  niveaux: [
    { titre: 'Bases du C', desc: 'Fonctions, affichage avec printf, boucles, tableaux et récursivité.' },
    { titre: 'Pointeurs et chaînes', desc: 'Passer une adresse, modifier une variable de l\'appelant, malloc et free.' },
    { titre: 'Structures et types', desc: 'struct, typedef, accès ->, enum, initialiser/finaliser, pointeurs de fonction.' },
    { titre: 'Grille', desc: 'Tableau à deux dimensions alloué dynamiquement (char**).' },
    { titre: 'Listes chaînées', desc: 'Maillons, ajout, parcours, suppression, inversion.' },
    { titre: 'Piles et files', desc: 'LIFO et FIFO, avec un tableau ou des maillons.' },
    { titre: 'Arbres binaires', desc: 'Nœuds, parcours en profondeur, en largeur (sujet « parcoureur »).' },
    { titre: 'Arbres binaires ordonnés', desc: 'Insertion, recherche, vérification et suppression dans un ABO.' },
    { titre: 'AVL et B-arbres', desc: 'Hauteur, déséquilibre, rotations, rééquilibrage, insertion équilibrée.' },
    { titre: 'Générique et examen', desc: 'void*, pointeurs de fonction, puis le sujet complet « compétition ».' },
  ],
  exos: [],
};
const X = E.sda.exos;

/* ======================= Niveau 1 : bases ======================= */
X.push({
  id: 'sda-somme', niveau: 0, diff: 1, type: 'c', titre: 'Afficher une somme',
  prelude: INC,
  consigne: R`<p>Une <b>fonction</b> est un petit bloc de code qui a un nom, reçoit des valeurs (ses <b>paramètres</b>) et fait un travail. Ici, le travail est d'afficher un calcul.</p>
<p>Écris la fonction <code>void afficher_somme(int a, int b)</code> qui affiche, sur une ligne, l'opération et son résultat sous la forme <code>a + b = résultat</code>, suivie d'un retour à la ligne.</p>
<p><code>void</code> veut dire que la fonction ne renvoie rien : elle se contente d'afficher.</p>`,
  exemple: { code: R`afficher_somme(3, 4);
afficher_somme(-2, 10);`, sortie: R`3 + 4 = 7
-2 + 10 = 8` },
  depart: R`void afficher_somme(int a, int b){
    // affiche par exemple : 3 + 4 = 7
}
`,
  solution: R`void afficher_somme(int a, int b){
    printf("%d + %d = %d\n", a, b, a + b);
}
`,
  indices: [
    R`<p>Pour afficher, on utilise <code>printf</code>. Dans le texte, <code>%d</code> est une case qui sera remplacée par un entier, et <code>\n</code> fait passer à la ligne.</p>`,
    R`<p>Il y a trois entiers à afficher (a, b et la somme), donc trois <code>%d</code>. Les valeurs se donnent après le texte, dans l'ordre, séparées par des virgules.</p>`,
    R`<pre><code class="c">printf("%d + %d = %d\n", a, ...);</code></pre><p>Il reste à compléter les deux dernières valeurs.</p>`,
  ],
  explication: R`<p><code>printf</code> remplace chaque <code>%d</code> par la valeur suivante de la liste. Le calcul <code>a + b</code> peut être écrit directement dans la liste des valeurs.</p>`,
  tests: [
    { nom: '3 + 4', main: M(`    afficher_somme(3, 4);`), attendu: '3 + 4 = 7\n' },
    { nom: 'négatifs', main: M(`    afficher_somme(-2, 10);\n    afficher_somme(-5, -5);`), attendu: '-2 + 10 = 8\n-5 + -5 = -10\n' },
    { nom: 'zéro', main: M(`    afficher_somme(0, 0);`), attendu: '0 + 0 = 0\n' },
  ],
});
X.push({
  id: 'sda-compter', niveau: 0, diff: 1, type: 'c', titre: 'Compter jusqu\'à n',
  prelude: INC,
  consigne: R`<p>Une <b>boucle</b> répète des instructions. La boucle <code>for</code> est faite pour compter : <code>for (int i = 1; i &lt;= n; i++)</code> fait prendre à <code>i</code> les valeurs 1, 2, 3… jusqu'à n.</p>
<p>Écris <code>void compter(int n)</code> qui affiche les nombres de 1 à n <b>sur une seule ligne</b>, séparés par un espace, puis un retour à la ligne.</p>
<p>Si <code>n</code> vaut 0 ou moins, la fonction affiche <code>rien</code> puis un retour à la ligne.</p>`,
  exemple: { code: R`compter(5);
compter(0);`, sortie: R`1 2 3 4 5
rien` },
  depart: R`void compter(int n){

}
`,
  solution: R`void compter(int n){
    if (n <= 0){
        printf("rien\n");
        return;
    }
    for (int i = 1; i <= n; i++){
        if (i > 1){
            printf(" ");
        }
        printf("%d", i);
    }
    printf("\n");
}
`,
  indices: [
    R`<p>Commence par traiter le cas particulier avec un <code>if (n &lt;= 0)</code>. Le mot <code>return;</code> arrête la fonction tout de suite.</p>`,
    R`<p>Attention à l'espace : il y en a <b>entre</b> les nombres, pas après le dernier. Une astuce : afficher l'espace <b>avant</b> chaque nombre sauf le premier (quand <code>i &gt; 1</code>).</p>`,
    R`<pre><code class="c">for (int i = 1; i &lt;= n; i++){
    if (i &gt; 1){
        printf(" ");
    }
    // afficher i
}
printf("\n");</code></pre>`,
  ],
  explication: R`<p>Le retour à la ligne est affiché une seule fois, après la boucle. Le test <code>i &gt; 1</code> évite l'espace en trop au début.</p>`,
  tests: [
    { nom: 'n = 5', main: M(`    compter(5);`), attendu: '1 2 3 4 5\n' },
    { nom: 'n = 1', main: M(`    compter(1);`), attendu: '1\n' },
    { nom: 'n = 0 et négatif', main: M(`    compter(0);\n    compter(-3);`), attendu: 'rien\nrien\n' },
    { nom: 'n = 12', main: M(`    compter(12);`), attendu: '1 2 3 4 5 6 7 8 9 10 11 12\n' },
  ],
});
X.push({
  id: 'sda-maximum', niveau: 0, diff: 1, type: 'c', titre: 'Maximum d\'un tableau',
  prelude: INC,
  consigne: R`<p>Un <b>tableau</b> range plusieurs valeurs côte à côte. <code>t[0]</code> est la première case, <code>t[n-1]</code> la dernière. Une fonction qui reçoit un tableau ne connaît pas sa taille : on lui donne aussi <code>n</code>, le nombre de cases.</p>
<p>Écris <code>int maximum(int t[], int n)</code> qui <b>renvoie</b> (avec <code>return</code>) la plus grande valeur du tableau. On suppose <code>n ≥ 1</code>.</p>`,
  exemple: { code: R`int notes[] = {12, 17, 9, 15};
printf("%d\n", maximum(notes, 4));`, sortie: '17' },
  depart: R`int maximum(int t[], int n){
    return 0;
}
`,
  solution: R`int maximum(int t[], int n){
    int max = t[0];
    for (int i = 1; i < n; i++){
        if (t[i] > max){
            max = t[i];
        }
    }
    return max;
}
`,
  indices: [
    R`<p>Garde dans une variable <code>max</code> la plus grande valeur vue jusqu'ici. Au départ, la seule valeur vue est <code>t[0]</code>.</p>`,
    R`<p>Parcours les cases suivantes avec une boucle de <code>i = 1</code> à <code>n - 1</code>. Si <code>t[i]</code> est plus grand que <code>max</code>, il devient le nouveau <code>max</code>.</p>`,
    R`<pre><code class="c">int max = t[0];
for (int i = 1; i &lt; n; i++){
    if (...){
        max = t[i];
    }
}
return max;</code></pre>`,
  ],
  explication: R`<p>Ne pas initialiser <code>max</code> à 0 : avec un tableau de nombres négatifs, le résultat serait faux. Partir de <code>t[0]</code> marche toujours.</p>`,
  tests: [
    { nom: 'notes', main: M(`    int notes[] = {12, 17, 9, 15};\n    printf("%d\\n", maximum(notes, 4));`), attendu: '17\n' },
    { nom: 'max au début', main: M(`    int t[] = {20, 3, 4};\n    printf("%d\\n", maximum(t, 3));`), attendu: '20\n' },
    { nom: 'max à la fin', main: M(`    int t[] = {1, 2, 3, 99};\n    printf("%d\\n", maximum(t, 4));`), attendu: '99\n' },
    { nom: 'tous négatifs', main: M(`    int t[] = {-8, -3, -12};\n    printf("%d\\n", maximum(t, 3));`), attendu: '-3\n' },
    { nom: 'une seule case', main: M(`    int t[] = {7};\n    printf("%d\\n", maximum(t, 1));`), attendu: '7\n' },
  ],
});
X.push({
  id: 'sda-moyenne', niveau: 0, diff: 2, type: 'c', titre: 'Moyenne et division',
  prelude: INC,
  consigne: R`<p>Écris <code>double moyenne(int t[], int n)</code> qui renvoie la moyenne des <code>n</code> valeurs du tableau. Si <code>n</code> vaut 0, elle renvoie <code>0</code>.</p>
<p>Piège classique : en C, <code>7 / 2</code> entre deux entiers donne <code>3</code> (division entière). Pour obtenir <code>3.5</code>, il faut qu'au moins un des deux nombres soit un <code>double</code>.</p>`,
  exemple: { code: R`int t[] = {12, 15, 8};
printf("%.2f\n", moyenne(t, 3));`, sortie: '11.67' },
  depart: R`double moyenne(int t[], int n){
    return 0;
}
`,
  solution: R`double moyenne(int t[], int n){
    if (n == 0){
        return 0;
    }
    int somme = 0;
    for (int i = 0; i < n; i++){
        somme = somme + t[i];
    }
    return (double)somme / n;
}
`,
  indices: [
    R`<p>D'abord le cas <code>n == 0</code> (sinon on diviserait par zéro). Ensuite additionne toutes les cases dans une variable <code>somme</code>.</p>`,
    R`<p>Pour forcer une division à virgule, on « convertit » un des nombres : <code>(double)somme</code>. C'est ce qu'on appelle un <b>cast</b>.</p>`,
    R`<pre><code class="c">int somme = 0;
for (int i = 0; i &lt; n; i++){
    somme = somme + t[i];
}
return (double)somme / n;</code></pre><p>Il ne manque que le test du début.</p>`,
  ],
  explication: R`<p>Sans le <code>(double)</code>, <code>35 / 3</code> vaudrait 11 et l'affichage serait <code>11.00</code> au lieu de <code>11.67</code>.</p>`,
  tests: [
    { nom: 'trois notes', main: M(`    int t[] = {12, 15, 8};\n    printf("%.2f\\n", moyenne(t, 3));`), attendu: '11.67\n' },
    { nom: 'division non entière', main: M(`    int t[] = {7, 0};\n    printf("%.2f\\n", moyenne(t, 2));`), attendu: '3.50\n' },
    { nom: 'tableau vide', main: M(`    int t[] = {1};\n    printf("%.2f\\n", moyenne(t, 0));`), attendu: '0.00\n' },
    { nom: 'négatifs', main: M(`    int t[] = {-4, 1, 0, 1};\n    printf("%.2f\\n", moyenne(t, 4));`), attendu: '-0.50\n' },
  ],
});
X.push({
  id: 'sda-factorielle', niveau: 0, diff: 2, type: 'c', titre: 'Récursivité : factorielle et puissance',
  prelude: INC,
  consigne: R`<p>Une fonction <b>récursive</b> s'appelle elle-même sur un problème plus petit. Elle a toujours un <b>cas de base</b> (on connaît la réponse directement) sans lequel elle ne s'arrêterait jamais. Tous les algorithmes sur les arbres utiliseront cette idée.</p>
<ul><li><code>int factorielle(int n)</code> : 0! = 1 et n! = n × (n−1)!</li>
<li><code>int deux_puissance_k(int k)</code> : 2⁰ = 1 et 2ᵏ = 2 × 2ᵏ⁻¹ (cette fonction existe dans la bibliothèque <code>p_outils</code> du sujet d'examen).</li></ul>
<p>Écris les deux fonctions <b>de façon récursive</b>, sans boucle.</p>`,
  exemple: { code: R`printf("%d %d\n", factorielle(5), deux_puissance_k(3));`, sortie: '120 8' },
  depart: R`int factorielle(int n){
    return 0;
}

int deux_puissance_k(int k){
    return 0;
}
`,
  solution: R`int factorielle(int n){
    if (n == 0){
        return 1;
    }
    return n * factorielle(n - 1);
}

int deux_puissance_k(int k){
    if (k == 0){
        return 1;
    }
    return 2 * deux_puissance_k(k - 1);
}
`,
  indices: [
    R`<p>Une fonction récursive a deux parties : un <code>if</code> pour le cas de base qui renvoie directement la valeur, puis un <code>return</code> qui rappelle la fonction avec un paramètre plus petit.</p>`,
    R`<p>Pour la factorielle, le cas de base est <code>n == 0</code> → 1. Sinon, on renvoie <code>n</code> multiplié par la factorielle de <code>n - 1</code>.</p>`,
    R`<pre><code class="c">int factorielle(int n){
    if (n == 0){
        return 1;
    }
    return n * factorielle(...);
}</code></pre><p>Même schéma pour la puissance de deux.</p>`,
  ],
  explication: R`<p>Déroulé : factorielle(3) = 3 × factorielle(2) = 3 × 2 × factorielle(1) = 3 × 2 × 1 × factorielle(0) = 3 × 2 × 1 × 1 = 6. Chaque appel attend le résultat du suivant.</p>`,
  tests: [
    { nom: 'factorielle', main: M(`    printf("%d %d %d %d\\n", factorielle(0), factorielle(1), factorielle(5), factorielle(10));`), attendu: '1 1 120 3628800\n' },
    { nom: 'puissance de deux', main: M(`    for (int k = 0; k <= 10; k++){\n        printf("%d ", deux_puissance_k(k));\n    }\n    printf("\\n");`), attendu: '1 2 4 8 16 32 64 128 256 512 1024 \n' },
    { nom: 'sans boucle', interdit: /\b(for|while)\s*\(/, message: 'La consigne demande une version récursive : pas de for ni de while.' },
  ],
});

/* ======================= Niveau 2 : pointeurs ======================= */
X.push({
  id: 'sda-echanger', niveau: 1, diff: 1, type: 'c', titre: 'Échanger deux variables',
  prelude: INC,
  consigne: R`<p>En C, une fonction reçoit une <b>copie</b> des valeurs. Pour qu'elle modifie les variables de celui qui l'appelle, on lui donne leur <b>adresse</b> : un <b>pointeur</b>.</p>
<ul><li><code>&amp;x</code> = l'adresse de <code>x</code> ;</li><li>si <code>p</code> contient cette adresse, <code>*p</code> = la case pointée, c'est-à-dire <code>x</code> lui-même.</li></ul>
<p>Écris <code>void echanger(int* a, int* b)</code> qui échange les valeurs des deux entiers pointés.</p>`,
  exemple: { code: R`int x = 3, y = 8;
echanger(&x, &y);
printf("x = %d, y = %d\n", x, y);`, sortie: 'x = 8, y = 3' },
  depart: R`void echanger(int* a, int* b){

}
`,
  solution: R`void echanger(int* a, int* b){
    int temporaire = *a;
    *a = *b;
    *b = temporaire;
}
`,
  indices: [
    R`<p>Pense à deux verres qu'on veut échanger : il faut un troisième verre vide. Ici, une variable <code>temporaire</code>.</p>`,
    R`<p>Écrire <code>a = b</code> échangerait les adresses (inutile). Il faut travailler sur les cases pointées : <code>*a</code> et <code>*b</code>.</p>`,
    R`<pre><code class="c">int temporaire = *a;
*a = ...;
*b = ...;</code></pre>`,
  ],
  explication: R`<p>Dans <code>main</code>, on écrit <code>echanger(&amp;x, &amp;y)</code> : la fonction reçoit les adresses et modifie directement <code>x</code> et <code>y</code>. C'est le même principe que le paramètre <code>int* nb_affrontements</code> du sujet d'examen.</p>`,
  tests: [
    { nom: '3 et 8', main: M(`    int x = 3, y = 8;\n    echanger(&x, &y);\n    printf("x = %d, y = %d\\n", x, y);`), attendu: 'x = 8, y = 3\n' },
    { nom: 'deux fois', main: M(`    int x = 1, y = 2;\n    echanger(&x, &y);\n    echanger(&x, &y);\n    printf("%d %d\\n", x, y);`), attendu: '1 2\n' },
    { nom: 'cases d\'un tableau', main: M(`    int t[] = {5, 6, 7};\n    echanger(&t[0], &t[2]);\n    printf("%d %d %d\\n", t[0], t[1], t[2]);`), attendu: '7 6 5\n' },
  ],
});
X.push({
  id: 'sda-min-max', niveau: 1, diff: 2, type: 'c', titre: 'Deux résultats d\'un coup',
  prelude: INC,
  consigne: R`<p>Une fonction ne peut renvoyer qu'une valeur avec <code>return</code>. Pour en « renvoyer » plusieurs, on lui passe des pointeurs vers des variables où elle écrira ses résultats : ce sont des <b>paramètres de sortie</b>.</p>
<p>Écris <code>void min_max(int t[], int n, int* le_min, int* le_max)</code> qui range dans <code>*le_min</code> la plus petite valeur du tableau et dans <code>*le_max</code> la plus grande. On suppose <code>n ≥ 1</code>.</p>`,
  exemple: { code: R`int t[] = {4, -2, 9, 0};
int mini, maxi;
min_max(t, 4, &mini, &maxi);
printf("%d %d\n", mini, maxi);`, sortie: '-2 9' },
  depart: R`void min_max(int t[], int n, int* le_min, int* le_max){

}
`,
  solution: R`void min_max(int t[], int n, int* le_min, int* le_max){
    *le_min = t[0];
    *le_max = t[0];
    for (int i = 1; i < n; i++){
        if (t[i] < *le_min){
            *le_min = t[i];
        }
        if (t[i] > *le_max){
            *le_max = t[i];
        }
    }
}
`,
  indices: [
    R`<p>C'est l'exercice du maximum, deux fois en même temps. La différence : au lieu d'une variable locale <code>max</code>, tu écris directement dans <code>*le_max</code>.</p>`,
    R`<p>Commence par <code>*le_min = t[0];</code> et <code>*le_max = t[0];</code>, puis une seule boucle qui met à jour les deux.</p>`,
    R`<pre><code class="c">for (int i = 1; i &lt; n; i++){
    if (t[i] &lt; *le_min){
        *le_min = t[i];
    }
    // même chose pour le max
}</code></pre>`,
  ],
  tests: [
    { nom: 'exemple', main: M(`    int t[] = {4, -2, 9, 0};\n    int mini, maxi;\n    min_max(t, 4, &mini, &maxi);\n    printf("%d %d\\n", mini, maxi);`), attendu: '-2 9\n' },
    { nom: 'une case', main: M(`    int t[] = {5};\n    int a = 100, b = -100;\n    min_max(t, 1, &a, &b);\n    printf("%d %d\\n", a, b);`), attendu: '5 5\n' },
    { nom: 'trié décroissant', main: M(`    int t[] = {9, 7, 5, 3};\n    int a, b;\n    min_max(t, 4, &a, &b);\n    printf("%d %d\\n", a, b);`), attendu: '3 9\n' },
  ],
});
X.push({
  id: 'sda-longueur', niveau: 1, diff: 2, type: 'c', titre: 'Longueur d\'une chaîne',
  prelude: INC,
  consigne: R`<p>En C, une chaîne de caractères est un tableau de <code>char</code> qui se termine par un caractère spécial, <code>'\0'</code> (le zéro de fin). <code>"LEO"</code> occupe donc 4 cases : <code>'L' 'E' 'O' '\0'</code>.</p>
<p>Écris <code>int longueur(const char* s)</code> qui renvoie le nombre de caractères avant le <code>'\0'</code>, <b>sans utiliser</b> <code>strlen</code>.</p>
<p>Le mot <code>const</code> promet que la fonction ne modifiera pas la chaîne.</p>`,
  exemple: { code: R`printf("%d\n", longueur("NAT"));
printf("%d\n", longueur(""));`, sortie: '3\n0' },
  depart: R`int longueur(const char* s){
    return 0;
}
`,
  solution: R`int longueur(const char* s){
    int n = 0;
    while (s[n] != '\0'){
        n++;
    }
    return n;
}
`,
  indices: [
    R`<p>On avance case par case tant qu'on n'a pas trouvé <code>'\0'</code>. Une boucle <code>while</code> convient bien quand on ne sait pas d'avance combien de tours faire.</p>`,
    R`<p>Utilise un compteur <code>n</code> qui sert aussi d'indice : on regarde <code>s[n]</code>, et tant que ce n'est pas <code>'\0'</code>, on fait <code>n++</code>.</p>`,
    R`<pre><code class="c">int n = 0;
while (s[n] != '\0'){
    ...
}
return n;</code></pre>`,
  ],
  tests: [
    { nom: 'NAT et vide', main: M(`    printf("%d\\n", longueur("NAT"));\n    printf("%d\\n", longueur(""));`), attendu: '3\n0\n' },
    { nom: 'phrase', main: M(`    printf("%d\\n", longueur("Bonjour le monde"));`), attendu: '16\n' },
    { nom: 'sans strlen', interdit: /\bstrlen\s*\(/, message: 'La consigne interdit strlen : compte les caractères toi-même.' },
  ],
});
X.push({
  id: 'sda-dupliquer', niveau: 1, diff: 2, type: 'c', titre: 'Dupliquer une chaîne avec malloc',
  prelude: INC, fuites: true,
  consigne: R`<p><code>malloc(n)</code> réserve <code>n</code> octets dans le <b>tas</b> et renvoie leur adresse. Cette mémoire reste réservée jusqu'à ce qu'on appelle <code>free</code> dessus. C'est ainsi qu'on crée des données qui survivent à la fin d'une fonction.</p>
<p>Écris <code>char* dupliquer(const char* s)</code> qui réserve juste assez de place pour une copie de <code>s</code>, y recopie la chaîne (zéro de fin compris) et renvoie l'adresse de la copie. Tu peux utiliser <code>strlen</code> et <code>strcpy</code>.</p>
<p>Les tests libèrent la copie avec <code>free</code> : le correcteur vérifie qu'il n'y a ni débordement ni fuite.</p>`,
  exemple: { code: R`char* c = dupliquer("SAM");
c[0] = 'P';
printf("%s\n", c);
free(c);`, sortie: 'PAM' },
  depart: R`char* dupliquer(const char* s){
    return NULL;
}
`,
  solution: R`char* dupliquer(const char* s){
    char* copie = malloc(strlen(s) + 1);
    strcpy(copie, s);
    return copie;
}
`,
  indices: [
    R`<p>Combien d'octets faut-il ? Autant que de lettres, <b>plus un</b> pour le <code>'\0'</code> de fin. <code>strlen(s)</code> donne le nombre de lettres.</p>`,
    R`<p><code>malloc</code> renvoie un pointeur vers la zone réservée. <code>strcpy(destination, source)</code> recopie toute la chaîne, zéro de fin compris.</p>`,
    R`<pre><code class="c">char* copie = malloc(strlen(s) + 1);
strcpy(..., ...);
return copie;</code></pre>`,
  ],
  explication: R`<p>Oublier le <code>+ 1</code> est l'erreur la plus fréquente : <code>strcpy</code> écrit alors le <code>'\0'</code> une case trop loin (débordement). Ne jamais renvoyer l'adresse d'un tableau local : il disparaît à la fin de la fonction ; la mémoire de <code>malloc</code>, elle, reste.</p>`,
  tests: [
    { nom: 'copie modifiable', main: M(`    char* c = dupliquer("SAM");\n    c[0] = 'P';\n    printf("%s\\n", c);\n    free(c);`), attendu: 'PAM\n' },
    { nom: 'original intact', main: M(`    char original[] = "JOE";\n    char* c = dupliquer(original);\n    c[1] = 'A';\n    printf("%s %s\\n", original, c);\n    free(c);`), attendu: 'JOE JAE\n' },
    { nom: 'chaîne vide', main: M(`    char* c = dupliquer("");\n    printf("[%s] %d\\n", c, (int)strlen(c));\n    free(c);`), attendu: '[] 0\n' },
  ],
});
X.push({
  id: 'sda-creer-tableau', niveau: 1, diff: 2, type: 'c', titre: 'Créer un tableau dynamique',
  prelude: INC, fuites: true,
  consigne: R`<p>Pour un tableau de <code>n</code> entiers, il faut <code>n * sizeof(int)</code> octets : <code>sizeof(int)</code> est la taille d'un entier (4 octets en général).</p>
<p>Écris <code>int* creer_tableau(int n, int valeur)</code> qui :</p>
<ul><li>renvoie <code>NULL</code> si <code>n</code> est inférieur ou égal à 0 ;</li><li>sinon réserve un tableau de <code>n</code> entiers, met <code>valeur</code> dans toutes les cases et renvoie son adresse.</li></ul>`,
  exemple: { code: R`int* t = creer_tableau(3, 7);
printf("%d %d %d\n", t[0], t[1], t[2]);
free(t);`, sortie: '7 7 7' },
  depart: R`int* creer_tableau(int n, int valeur){
    return NULL;
}
`,
  solution: R`int* creer_tableau(int n, int valeur){
    if (n <= 0){
        return NULL;
    }
    int* t = malloc(n * sizeof(int));
    for (int i = 0; i < n; i++){
        t[i] = valeur;
    }
    return t;
}
`,
  indices: [
    R`<p>Trois étapes : tester <code>n</code>, réserver la mémoire, remplir avec une boucle.</p>`,
    R`<p>Le résultat de <code>malloc</code> se range dans un <code>int*</code>, et s'utilise ensuite exactement comme un tableau : <code>t[i] = valeur;</code>.</p>`,
    R`<pre><code class="c">int* t = malloc(n * sizeof(int));
for (int i = 0; i &lt; n; i++){
    ...
}
return t;</code></pre>`,
  ],
  tests: [
    { nom: '3 fois 7', main: M(`    int* t = creer_tableau(3, 7);\n    printf("%d %d %d\\n", t[0], t[1], t[2]);\n    free(t);`), attendu: '7 7 7\n' },
    { nom: 'taille 0', main: M(`    int* t = creer_tableau(0, 5);\n    printf("%s\\n", t == NULL ? "NULL" : "pas NULL");`), attendu: 'NULL\n' },
    { nom: 'grand tableau', main: M(`    int* t = creer_tableau(1000, -1);\n    int s = 0;\n    for (int i = 0; i < 1000; i++){\n        s = s + t[i];\n    }\n    printf("%d\\n", s);\n    free(t);`), attendu: '-1000\n' },
  ],
});

/* ======================= Niveau 3 : structures ======================= */
X.push({
  id: 'sda-point', niveau: 2, diff: 2, type: 'c', departNonCompilable: true, titre: 'Déclarer une structure',
  prelude: INC,
  consigne: R`<p>Une <b>structure</b> regroupe plusieurs valeurs sous un seul nom. Avec <code>typedef</code>, on lui donne un nom de type court.</p>
<pre><code class="c">typedef struct s_exemple{
    int un_champ;
    char autre_champ;
}t_exemple;</code></pre>
<p>1. Déclare un type <code>t_point</code> : une structure <code>s_point</code> avec deux champs entiers <code>le_x</code> et <code>le_y</code>.</p>
<p>2. Écris <code>void afficher_point(t_point p)</code> qui affiche <code>(x, y)</code> puis un retour à la ligne.</p>
<p>3. Écris <code>t_point milieu(t_point a, t_point b)</code> qui renvoie le point dont chaque coordonnée est la moyenne entière (division entière) de celles de <code>a</code> et <code>b</code>.</p>`,
  exemple: { code: R`t_point a = {0, 4};
t_point b = {6, 10};
afficher_point(milieu(a, b));`, sortie: '(3, 7)' },
  depart: R`// 1. déclare t_point ici


void afficher_point(t_point p){

}

t_point milieu(t_point a, t_point b){

}
`,
  solution: R`typedef struct s_point{
    int le_x;
    int le_y;
}t_point;

void afficher_point(t_point p){
    printf("(%d, %d)\n", p.le_x, p.le_y);
}

t_point milieu(t_point a, t_point b){
    t_point m;
    m.le_x = (a.le_x + b.le_x) / 2;
    m.le_y = (a.le_y + b.le_y) / 2;
    return m;
}
`,
  indices: [
    R`<p>Recopie le modèle de la consigne en changeant les noms. Le nom après <code>struct</code> (ici <code>s_point</code>) et celui après l'accolade fermante (<code>t_point</code>) sont différents.</p>`,
    R`<p>Pour lire un champ d'une variable structure, on utilise le point : <code>p.le_x</code>. Pour <code>milieu</code>, crée une variable <code>t_point m;</code>, remplis ses deux champs, puis <code>return m;</code>.</p>`,
    R`<pre><code class="c">typedef struct s_point{
    int le_x;
    int le_y;
}t_point;</code></pre><p>et dans <code>milieu</code> : <code>m.le_x = (a.le_x + b.le_x) / 2;</code></p>`,
  ],
  tests: [
    { nom: 'afficher', main: M(`    t_point p = {2, -5};\n    afficher_point(p);`), attendu: '(2, -5)\n' },
    { nom: 'milieu', main: M(`    t_point a = {0, 4};\n    t_point b = {6, 10};\n    afficher_point(milieu(a, b));`), attendu: '(3, 7)\n' },
    { nom: 'division entière', main: M(`    t_point a = {1, 1};\n    t_point b = {2, 4};\n    afficher_point(milieu(a, b));`), attendu: '(1, 2)\n' },
    { nom: 'champs nommés', main: M(`    t_point p;\n    p.le_x = 8;\n    p.le_y = 9;\n    afficher_point(p);`), attendu: '(8, 9)\n' },
  ],
});
X.push({
  id: 'sda-acces', niveau: 2, diff: 2, type: 'c', titre: 'Accès à une structure (->)',
  prelude: INC + R`
typedef struct s_compte{
    char* le_titulaire;
    int le_solde;
}t_compte;

typedef t_compte* a_compte;
`,
  consigne: R`<p>Dans les cours et les sujets, un type <code>a_xxx</code> est un <b>accès</b> : un pointeur vers une structure <code>t_xxx</code>. Pour atteindre un champ à travers un pointeur, on écrit <code>ceci-&gt;le_champ</code> (c'est un raccourci de <code>(*ceci).le_champ</code>).</p>
<p>Avec le type <code>t_compte</code> déjà fourni, écris :</p>
<ul><li><code>void crediter(a_compte ceci, int montant)</code> : ajoute <code>montant</code> au solde ;</li>
<li><code>int debiter(a_compte ceci, int montant)</code> : si le solde est suffisant, retire le montant et renvoie 1 ; sinon ne change rien et renvoie 0.</li></ul>`,
  exemple: { code: R`t_compte c = {"Alice", 50};
crediter(&c, 20);
printf("%d %d\n", debiter(&c, 100), c.le_solde);`, sortie: '0 70' },
  depart: R`void crediter(a_compte ceci, int montant){

}

int debiter(a_compte ceci, int montant){
    return 0;
}
`,
  solution: R`void crediter(a_compte ceci, int montant){
    ceci->le_solde = ceci->le_solde + montant;
}

int debiter(a_compte ceci, int montant){
    if (ceci->le_solde < montant){
        return 0;
    }
    ceci->le_solde = ceci->le_solde - montant;
    return 1;
}
`,
  indices: [
    R`<p><code>ceci</code> est une adresse : on n'écrit pas <code>ceci.le_solde</code> mais <code>ceci-&gt;le_solde</code>.</p>`,
    R`<p>Comme la fonction reçoit l'adresse du compte, ses modifications touchent le vrai compte de l'appelant (comme <code>echanger</code>).</p>`,
    R`<pre><code class="c">int debiter(a_compte ceci, int montant){
    if (ceci-&gt;le_solde &lt; montant){
        return 0;
    }
    ...
}</code></pre>`,
  ],
  tests: [
    { nom: 'créditer', main: M(`    t_compte c = {"Alice", 50};\n    crediter(&c, 20);\n    printf("%s %d\\n", c.le_titulaire, c.le_solde);`), attendu: 'Alice 70\n' },
    { nom: 'débit refusé', main: M(`    t_compte c = {"Bob", 30};\n    printf("%d %d\\n", debiter(&c, 31), c.le_solde);`), attendu: '0 30\n' },
    { nom: 'débit accepté', main: M(`    t_compte c = {"Bob", 30};\n    printf("%d ", debiter(&c, 30));\n    printf("%d\\n", c.le_solde);`), attendu: '1 0\n' },
    { nom: 'à travers un a_compte', main: M(`    a_compte a = malloc(sizeof(t_compte));\n    a->le_titulaire = "Eva";\n    a->le_solde = 0;\n    crediter(a, 15);\n    debiter(a, 5);\n    printf("%d\\n", a->le_solde);\n    free(a);`), attendu: '10\n' },
  ],
});
X.push({
  id: 'sda-initialiser', niveau: 2, diff: 3, type: 'c', titre: 'Initialiser et finaliser (ceci)',
  prelude: INC + R`
typedef struct s_compteur{
    int la_valeur;
}t_compteur;

typedef t_compteur* a_compteur;
`,
  fuites: true,
  consigne: R`<p>Dans le cours, un objet alloué dynamiquement se crée avec une fonction <code>initialiser_xxx</code> et se détruit avec <code>finaliser_xxx</code>. Ces fonctions reçoivent <code>a_xxx* ceci</code> : <b>l'adresse du pointeur</b>, pour pouvoir le modifier.</p>
<p>Écris :</p>
<ul><li><code>void initialiser_compteur(a_compteur* ceci)</code> : réserve un <code>t_compteur</code>, met sa valeur à 0 et range son adresse dans <code>*ceci</code> ;</li>
<li><code>void incrementer_compteur(a_compteur ceci)</code> : ajoute 1 à la valeur ;</li>
<li><code>void finaliser_compteur(a_compteur* ceci)</code> : libère le compteur et met <code>*ceci</code> à <code>NULL</code>.</li></ul>`,
  exemple: { code: R`a_compteur c;
initialiser_compteur(&c);
incrementer_compteur(c);
printf("%d\n", c->la_valeur);
finaliser_compteur(&c);
printf("%s\n", c == NULL ? "NULL" : "pas NULL");`, sortie: '1\nNULL' },
  depart: R`void initialiser_compteur(a_compteur* ceci){

}

void incrementer_compteur(a_compteur ceci){

}

void finaliser_compteur(a_compteur* ceci){

}
`,
  solution: R`void initialiser_compteur(a_compteur* ceci){
    *ceci = malloc(sizeof(t_compteur));
    (*ceci)->la_valeur = 0;
}

void incrementer_compteur(a_compteur ceci){
    ceci->la_valeur++;
}

void finaliser_compteur(a_compteur* ceci){
    free(*ceci);
    *ceci = NULL;
}
`,
  indices: [
    R`<p><code>ceci</code> est de type <code>a_compteur*</code>, donc <code>*ceci</code> est le pointeur <code>c</code> de l'appelant. C'est lui qu'il faut faire pointer vers la nouvelle zone : <code>*ceci = malloc(...)</code>.</p>`,
    R`<p>Pour atteindre un champ à travers <code>*ceci</code>, il faut des parenthèses : <code>(*ceci)-&gt;la_valeur</code>. Sans elles, <code>*ceci-&gt;la_valeur</code> se lit <code>*(ceci-&gt;la_valeur)</code>.</p>`,
    R`<pre><code class="c">void finaliser_compteur(a_compteur* ceci){
    free(*ceci);
    *ceci = ...;
}</code></pre>`,
  ],
  explication: R`<p>Pourquoi mettre <code>*ceci = NULL</code> ? Après <code>free</code>, le pointeur contient toujours l'ancienne adresse (pointeur « pendant »). Le remettre à <code>NULL</code> évite de réutiliser une mémoire libérée. C'est exactement l'oubli présent dans <code>finaliser_arbre_binaire</code> du cours.</p>`,
  tests: [
    { nom: 'exemple', main: M(`    a_compteur c;\n    initialiser_compteur(&c);\n    incrementer_compteur(c);\n    printf("%d\\n", c->la_valeur);\n    finaliser_compteur(&c);\n    printf("%s\\n", c == NULL ? "NULL" : "pas NULL");`), attendu: '1\nNULL\n' },
    { nom: 'valeur initiale', main: M(`    a_compteur c;\n    initialiser_compteur(&c);\n    printf("%d\\n", c->la_valeur);\n    finaliser_compteur(&c);`), attendu: '0\n' },
    { nom: 'deux compteurs', main: M(`    a_compteur a, b;\n    initialiser_compteur(&a);\n    initialiser_compteur(&b);\n    for (int i = 0; i < 5; i++){\n        incrementer_compteur(a);\n    }\n    incrementer_compteur(b);\n    printf("%d %d\\n", a->la_valeur, b->la_valeur);\n    finaliser_compteur(&a);\n    finaliser_compteur(&b);`), attendu: '5 1\n' },
  ],
});
X.push({
  id: 'sda-enum', niveau: 2, diff: 2, type: 'c', departNonCompilable: true, titre: 'Type énuméré et tableau d\'images',
  prelude: INC,
  consigne: R`<p>Un <b>type énuméré</b> donne des noms à des entiers : avec <code>typedef enum {ROUGE, VERT} t_couleur;</code>, <code>ROUGE</code> vaut 0 et <code>VERT</code> vaut 1. Une dernière valeur <code>NB_...</code> donne le nombre de valeurs utiles : pratique pour la taille d'un tableau.</p>
<p>Comme dans le sujet d'examen :</p>
<ol><li>déclare <code>t_mode</code> avec les valeurs <code>OUVERTE</code>, <code>FERMEE</code>, <code>TERMINEE</code> et <code>NB_MODES</code> ;</li>
<li>déclare une variable globale <code>t_mode_image</code> : un tableau de <code>NB_MODES</code> chaînes contenant <code>"OUVERTE"</code>, <code>"FERMEE"</code>, <code>"TERMINEE"</code> ;</li>
<li>écris <code>void afficher_mode(t_mode m)</code> qui affiche l'image du mode puis un retour à la ligne, ou <code>INCONNU</code> si <code>m</code> n'est pas un mode valide.</li></ol>`,
  exemple: { code: R`afficher_mode(FERMEE);
afficher_mode(NB_MODES);`, sortie: 'FERMEE\nINCONNU' },
  depart: R`// 1. le type t_mode


// 2. le tableau t_mode_image


void afficher_mode(t_mode m){

}
`,
  solution: R`typedef enum{
    OUVERTE,
    FERMEE,
    TERMINEE,
    NB_MODES
}t_mode;

char* t_mode_image[NB_MODES] = {"OUVERTE", "FERMEE", "TERMINEE"};

void afficher_mode(t_mode m){
    if (m < 0 || m >= NB_MODES){
        printf("INCONNU\n");
        return;
    }
    printf("%s\n", t_mode_image[m]);
}
`,
  indices: [
    R`<p>La syntaxe : <code>typedef enum { VAL1, VAL2, ... } t_nom;</code>. Les valeurs sont séparées par des virgules.</p>`,
    R`<p>Un tableau de chaînes se déclare <code>char* nom[TAILLE] = {"...", "..."};</code>. Comme <code>OUVERTE</code> vaut 0, <code>t_mode_image[OUVERTE]</code> est la case 0.</p>`,
    R`<pre><code class="c">char* t_mode_image[NB_MODES] = {"OUVERTE", "FERMEE", "TERMINEE"};

void afficher_mode(t_mode m){
    if (m &lt; 0 || m &gt;= NB_MODES){
        ...
    }
    printf("%s\n", t_mode_image[m]);
}</code></pre>`,
  ],
  explication: R`<p>Dans un vrai projet, ce tableau est <b>défini une seule fois</b> dans le <code>.c</code> de la bibliothèque, et le <code>.h</code> contient seulement <code>extern char* t_mode_image[NB_MODES];</code> pour que les autres fichiers y aient accès (questions 7 et 8 du sujet).</p>`,
  tests: [
    { nom: 'valeurs de l\'enum', main: M(`    printf("%d %d %d %d\\n", OUVERTE, FERMEE, TERMINEE, NB_MODES);`), attendu: '0 1 2 3\n' },
    { nom: 'images', main: M(`    for (int m = 0; m < NB_MODES; m++){\n        afficher_mode(m);\n    }`), attendu: 'OUVERTE\nFERMEE\nTERMINEE\n' },
    { nom: 'mode invalide', main: M(`    afficher_mode(NB_MODES);\n    afficher_mode(-1);\n    afficher_mode(42);`), attendu: 'INCONNU\nINCONNU\nINCONNU\n' },
    { nom: 'tableau global', main: M(`    printf("%s\\n", t_mode_image[TERMINEE]);`), attendu: 'TERMINEE\n' },
  ],
});
X.push({
  id: 'sda-fonction-param', niveau: 2, diff: 3, type: 'c', titre: 'Pointeur de fonction',
  prelude: INC,
  consigne: R`<p>On peut passer une <b>fonction en paramètre</b> d'une autre. Le paramètre <code>int (*f)(int)</code> se lit : « <code>f</code> est un pointeur vers une fonction qui prend un <code>int</code> et renvoie un <code>int</code> ». On l'appelle comme une fonction normale : <code>f(3)</code>.</p>
<p>C'est ce que fait <code>afficher_affrontement</code> dans le sujet d'examen avec son paramètre <code>void (*afficher)(t_competiteur)</code>.</p>
<p>Écris :</p><ul><li><code>int doubler(int x)</code> et <code>int carre(int x)</code> ;</li>
<li><code>void appliquer(int t[], int n, int (*f)(int))</code> qui remplace chaque case <code>t[i]</code> par <code>f(t[i])</code>.</li></ul>`,
  exemple: { code: R`int t[] = {1, 2, 3};
appliquer(t, 3, doubler);
appliquer(t, 3, carre);
printf("%d %d %d\n", t[0], t[1], t[2]);`, sortie: '4 16 36' },
  depart: R`int doubler(int x){
    return 0;
}

int carre(int x){
    return 0;
}

void appliquer(int t[], int n, int (*f)(int)){

}
`,
  solution: R`int doubler(int x){
    return 2 * x;
}

int carre(int x){
    return x * x;
}

void appliquer(int t[], int n, int (*f)(int)){
    for (int i = 0; i < n; i++){
        t[i] = f(t[i]);
    }
}
`,
  indices: [
    R`<p><code>doubler</code> et <code>carre</code> sont des fonctions ordinaires d'une ligne chacune.</p>`,
    R`<p>Dans <code>appliquer</code>, <code>f</code> s'utilise comme le nom d'une fonction. Au moment de l'appel, on passe le <b>nom</b> d'une fonction sans parenthèses : <code>appliquer(t, 3, doubler)</code>.</p>`,
    R`<pre><code class="c">for (int i = 0; i &lt; n; i++){
    t[i] = f(...);
}</code></pre>`,
  ],
  tests: [
    { nom: 'doubler et carré', main: M(`    printf("%d %d %d\\n", doubler(5), carre(5), carre(-3));`), attendu: '10 25 9\n' },
    { nom: 'appliquer', main: M(`    int t[] = {1, 2, 3};\n    appliquer(t, 3, doubler);\n    appliquer(t, 3, carre);\n    printf("%d %d %d\\n", t[0], t[1], t[2]);`), attendu: '4 16 36\n' },
    { nom: 'avec une autre fonction', main: `int plus_un(int x){\n    return x + 1;\n}\n\n` + M(`    int t[] = {9, -1, 0, 4};\n    appliquer(t, 4, plus_un);\n    for (int i = 0; i < 4; i++){\n        printf("%d ", t[i]);\n    }\n    printf("\\n");`), attendu: '10 0 1 5 \n' },
  ],
});

/* ======================= Niveau 4 : grille ======================= */
const GRILLE = INC + R`
typedef struct s_grille{
    int le_nb_lignes;
    int le_nb_colonnes;
    char** les_cases;
}t_grille;
`;
const GRILLE_OK = R`void initialiser_grille(t_grille* ceci, int nb_lignes, int nb_colonnes){
    ceci->le_nb_lignes = nb_lignes;
    ceci->le_nb_colonnes = nb_colonnes;
    ceci->les_cases = malloc(nb_lignes * sizeof(char*));
    for (int l = 0; l < nb_lignes; l++){
        ceci->les_cases[l] = malloc(nb_colonnes * sizeof(char));
        for (int c = 0; c < nb_colonnes; c++){
            ceci->les_cases[l][c] = '.';
        }
    }
}

void finaliser_grille(t_grille* ceci){
    for (int l = 0; l < ceci->le_nb_lignes; l++){
        free(ceci->les_cases[l]);
    }
    free(ceci->les_cases);
    ceci->les_cases = NULL;
}
`;
X.push({
  id: 'sda-grille-creer', niveau: 3, diff: 3, type: 'c', titre: 'Créer et détruire une grille',
  prelude: GRILLE, fuites: true,
  consigne: R`<p>Une grille de <code>L</code> lignes et <code>C</code> colonnes se représente par un <code>char**</code> : un tableau de <code>L</code> pointeurs, chacun pointant vers une ligne de <code>C</code> caractères. <code>les_cases[l][c]</code> est la case de la ligne <code>l</code>, colonne <code>c</code>.</p>
<p>Écris :</p><ul><li><code>void initialiser_grille(t_grille* ceci, int nb_lignes, int nb_colonnes)</code> : remplit les deux tailles, réserve le tableau de lignes puis chaque ligne, et met <code>'.'</code> dans toutes les cases ;</li>
<li><code>void finaliser_grille(t_grille* ceci)</code> : libère chaque ligne, puis le tableau de lignes, puis met <code>les_cases</code> à <code>NULL</code>.</li></ul>`,
  exemple: { avant: 'Le test affiche la grille 2 × 3 juste après sa création :', sortie: '...\n...' },
  depart: R`void initialiser_grille(t_grille* ceci, int nb_lignes, int nb_colonnes){

}

void finaliser_grille(t_grille* ceci){

}
`,
  solution: GRILLE_OK,
  indices: [
    R`<p>Il y a <b>deux niveaux</b> de <code>malloc</code> : un pour le tableau de lignes (<code>nb_lignes * sizeof(char*)</code>), puis un par ligne (<code>nb_colonnes * sizeof(char)</code>).</p>`,
    R`<p>Pour libérer, on fait l'inverse : d'abord chaque ligne (dans une boucle), puis le tableau de lignes. Si on libérait le tableau en premier, on perdrait les adresses des lignes.</p>`,
    R`<pre><code class="c">ceci-&gt;les_cases = malloc(nb_lignes * sizeof(char*));
for (int l = 0; l &lt; nb_lignes; l++){
    ceci-&gt;les_cases[l] = malloc(...);
    for (int c = 0; c &lt; nb_colonnes; c++){
        ...
    }
}</code></pre>`,
  ],
  tests: [
    { nom: 'grille 2 × 3', main: M(`    t_grille g;\n    initialiser_grille(&g, 2, 3);\n    for (int l = 0; l < g.le_nb_lignes; l++){\n        for (int c = 0; c < g.le_nb_colonnes; c++){\n            printf("%c", g.les_cases[l][c]);\n        }\n        printf("\\n");\n    }\n    finaliser_grille(&g);`), attendu: '...\n...\n' },
    { nom: 'tailles', main: M(`    t_grille g;\n    initialiser_grille(&g, 4, 7);\n    printf("%d %d\\n", g.le_nb_lignes, g.le_nb_colonnes);\n    g.les_cases[3][6] = '#';\n    printf("%c\\n", g.les_cases[3][6]);\n    finaliser_grille(&g);\n    printf("%s\\n", g.les_cases == NULL ? "NULL" : "pas NULL");`), attendu: '4 7\n#\nNULL\n' },
    { nom: 'grande grille sans fuite', main: M(`    t_grille g;\n    initialiser_grille(&g, 30, 40);\n    int n = 0;\n    for (int l = 0; l < 30; l++){\n        for (int c = 0; c < 40; c++){\n            if (g.les_cases[l][c] == '.'){\n                n++;\n            }\n        }\n    }\n    printf("%d\\n", n);\n    finaliser_grille(&g);`), attendu: '1200\n' },
  ],
});
X.push({
  id: 'sda-grille-afficher', niveau: 3, diff: 2, type: 'c', titre: 'Poser des pions et afficher',
  prelude: GRILLE + '\n' + GRILLE_OK, fuites: true,
  consigne: R`<p>La création et la destruction de la grille sont fournies (voir « Déjà fourni »). Écris :</p>
<ul><li><code>void poser(t_grille* ceci, int l, int c, char pion)</code> : met <code>pion</code> dans la case (l, c) ; si la case est en dehors de la grille, ne fait rien ;</li>
<li><code>void afficher_grille(const t_grille* ceci)</code> : affiche chaque ligne de la grille, caractère par caractère, avec un retour à la ligne à la fin de chaque ligne.</li></ul>`,
  exemple: { code: R`t_grille g;
initialiser_grille(&g, 3, 4);
poser(&g, 0, 0, 'X');
poser(&g, 2, 3, 'O');
poser(&g, 5, 1, 'Z');   // hors grille : ignoré
afficher_grille(&g);`, sortie: 'X...\n....\n...O' },
  depart: R`void poser(t_grille* ceci, int l, int c, char pion){

}

void afficher_grille(const t_grille* ceci){

}
`,
  solution: R`void poser(t_grille* ceci, int l, int c, char pion){
    if (l < 0 || l >= ceci->le_nb_lignes || c < 0 || c >= ceci->le_nb_colonnes){
        return;
    }
    ceci->les_cases[l][c] = pion;
}

void afficher_grille(const t_grille* ceci){
    for (int l = 0; l < ceci->le_nb_lignes; l++){
        for (int c = 0; c < ceci->le_nb_colonnes; c++){
            printf("%c", ceci->les_cases[l][c]);
        }
        printf("\n");
    }
}
`,
  indices: [
    R`<p>Une case est valide si <code>0 ≤ l &lt; le_nb_lignes</code> et <code>0 ≤ c &lt; le_nb_colonnes</code>. Teste le contraire pour sortir tout de suite.</p>`,
    R`<p>Pour afficher, deux boucles imbriquées : la boucle des lignes à l'extérieur, celle des colonnes à l'intérieur. <code>%c</code> affiche un caractère.</p>`,
    R`<pre><code class="c">for (int l = 0; l &lt; ceci-&gt;le_nb_lignes; l++){
    for (int c = 0; c &lt; ceci-&gt;le_nb_colonnes; c++){
        printf("%c", ...);
    }
    printf("\n");
}</code></pre>`,
  ],
  tests: [
    { nom: 'exemple', main: M(`    t_grille g;\n    initialiser_grille(&g, 3, 4);\n    poser(&g, 0, 0, 'X');\n    poser(&g, 2, 3, 'O');\n    poser(&g, 5, 1, 'Z');\n    afficher_grille(&g);\n    finaliser_grille(&g);`), attendu: 'X...\n....\n...O\n' },
    { nom: 'bords et hors grille', main: M(`    t_grille g;\n    initialiser_grille(&g, 2, 2);\n    poser(&g, -1, 0, 'A');\n    poser(&g, 0, 2, 'B');\n    poser(&g, 2, 0, 'C');\n    poser(&g, 1, 1, 'D');\n    afficher_grille(&g);\n    finaliser_grille(&g);`), attendu: '..\n.D\n' },
    { nom: 'une ligne', main: M(`    t_grille g;\n    initialiser_grille(&g, 1, 5);\n    for (int c = 0; c < 5; c += 2){\n        poser(&g, 0, c, '#');\n    }\n    afficher_grille(&g);\n    finaliser_grille(&g);`), attendu: '#.#.#\n' },
  ],
});
X.push({
  id: 'sda-grille-voisins', niveau: 3, diff: 3, type: 'c', titre: 'Compter les voisins',
  prelude: GRILLE + '\n' + GRILLE_OK + R`
void remplir(t_grille* ceci, char* lignes[]){
    for (int l = 0; l < ceci->le_nb_lignes; l++){
        for (int c = 0; c < ceci->le_nb_colonnes; c++){
            ceci->les_cases[l][c] = lignes[l][c];
        }
    }
}
`, fuites: true,
  consigne: R`<p>Chaque case a jusqu'à 8 voisines (haut, bas, gauche, droite et les 4 diagonales). Sur les bords, certaines voisines n'existent pas.</p>
<p>Écris <code>int nb_voisins(const t_grille* ceci, int l, int c)</code> qui renvoie le nombre de voisines de la case (l, c) qui contiennent <code>'#'</code>. La case elle-même ne compte pas.</p>
<p>La fonction <code>remplir</code> fournie copie un dessin dans la grille.</p>`,
  exemple: { code: R`char* dessin[] = {"#.#",
                  ".#.",
                  "##."};
// grille 3 x 3 remplie avec ce dessin
printf("%d %d\n", nb_voisins(&g, 1, 1), nb_voisins(&g, 0, 0));`, sortie: '4 1' },
  depart: R`int nb_voisins(const t_grille* ceci, int l, int c){
    return 0;
}
`,
  solution: R`int nb_voisins(const t_grille* ceci, int l, int c){
    int n = 0;
    for (int dl = -1; dl <= 1; dl++){
        for (int dc = -1; dc <= 1; dc++){
            int vl = l + dl;
            int vc = c + dc;
            if (dl == 0 && dc == 0){
                continue;
            }
            if (vl < 0 || vl >= ceci->le_nb_lignes || vc < 0 || vc >= ceci->le_nb_colonnes){
                continue;
            }
            if (ceci->les_cases[vl][vc] == '#'){
                n++;
            }
        }
    }
    return n;
}
`,
  indices: [
    R`<p>Les voisines de (l, c) sont les cases (l + dl, c + dc) avec <code>dl</code> et <code>dc</code> qui valent -1, 0 ou 1. Deux petites boucles de -1 à 1 font le tour.</p>`,
    R`<p>Il faut sauter deux sortes de cases : la case elle-même (<code>dl == 0 &amp;&amp; dc == 0</code>) et celles hors de la grille. Le mot-clé <code>continue</code> passe directement au tour suivant de la boucle.</p>`,
    R`<pre><code class="c">for (int dl = -1; dl &lt;= 1; dl++){
    for (int dc = -1; dc &lt;= 1; dc++){
        int vl = l + dl;
        int vc = c + dc;
        // sauter la case elle-même et les cases hors grille
        ...
    }
}</code></pre>`,
  ],
  tests: [
    { nom: 'exemple', main: M(`    char* dessin[] = {"#.#", ".#.", "##."};\n    t_grille g;\n    initialiser_grille(&g, 3, 3);\n    remplir(&g, dessin);\n    printf("%d %d\\n", nb_voisins(&g, 1, 1), nb_voisins(&g, 0, 0));\n    finaliser_grille(&g);`), attendu: '4 1\n' },
    { nom: 'carte des voisins', main: M(`    char* dessin[] = {"#..#", "....", ".##.", "#..#"};\n    t_grille g;\n    initialiser_grille(&g, 4, 4);\n    remplir(&g, dessin);\n    for (int l = 0; l < 4; l++){\n        for (int c = 0; c < 4; c++){\n            printf("%d", nb_voisins(&g, l, c));\n        }\n        printf("\\n");\n    }\n    finaliser_grille(&g);`), attendu: '0110\n2332\n2222\n1331\n' },
    { nom: 'grille pleine', main: M(`    char* dessin[] = {"###", "###"};\n    t_grille g;\n    initialiser_grille(&g, 2, 3);\n    remplir(&g, dessin);\n    printf("%d %d %d\\n", nb_voisins(&g, 0, 0), nb_voisins(&g, 0, 1), nb_voisins(&g, 1, 2));\n    finaliser_grille(&g);`), attendu: '3 5 3\n' },
  ],
});

/* ======================= Niveau 5 : listes chaînées ======================= */
const LISTE = INC + R`
typedef struct s_maillon{
    int la_valeur;
    struct s_maillon* le_suivant;
}t_maillon;

typedef t_maillon* a_maillon;
`;
const L_AFF = R`
void afficher_liste(a_maillon ceci){
    printf("[");
    while (ceci != NULL){
        printf("%d", ceci->la_valeur);
        if (ceci->le_suivant != NULL){
            printf(", ");
        }
        ceci = ceci->le_suivant;
    }
    printf("]\n");
}
`;
const L_TETE = R`
void ajouter_en_tete(a_maillon* ceci, int valeur){
    a_maillon nouveau = malloc(sizeof(t_maillon));
    nouveau->la_valeur = valeur;
    nouveau->le_suivant = *ceci;
    *ceci = nouveau;
}
`;
const L_DETR = R`
void detruire_liste(a_maillon* ceci){
    while (*ceci != NULL){
        a_maillon suivant = (*ceci)->le_suivant;
        free(*ceci);
        *ceci = suivant;
    }
}
`;
const L_BASE = LISTE + L_AFF + L_TETE + L_DETR;
const LM = body => M(`    a_maillon l = NULL;\n${body}\n    detruire_liste(&l);`);
X.push({
  id: 'sda-liste-tete', niveau: 4, diff: 2, type: 'c', titre: 'Ajouter en tête de liste',
  prelude: LISTE + L_AFF, cache: L_DETR, fuites: true,
  consigne: R`<p>Une <b>liste chaînée</b> est une suite de <b>maillons</b>. Chaque maillon contient une valeur et l'adresse du maillon suivant (<code>le_suivant</code>). Le dernier a <code>NULL</code> comme suivant. La liste elle-même est l'adresse du premier maillon : une liste vide vaut <code>NULL</code>.</p>
<p>Écris <code>void ajouter_en_tete(a_maillon* ceci, int valeur)</code> qui crée un nouveau maillon contenant <code>valeur</code> et le place <b>au début</b> de la liste <code>*ceci</code>.</p>
<p>La fonction <code>afficher_liste</code> est fournie ; une fonction cachée libère la liste à la fin des tests.</p>`,
  exemple: { code: R`a_maillon l = NULL;
ajouter_en_tete(&l, 3);
ajouter_en_tete(&l, 2);
ajouter_en_tete(&l, 1);
afficher_liste(l);`, sortie: '[1, 2, 3]' },
  depart: R`void ajouter_en_tete(a_maillon* ceci, int valeur){

}
`,
  solution: L_TETE.trim() + '\n',
  indices: [
    R`<p>Trois étapes : créer le maillon avec <code>malloc(sizeof(t_maillon))</code>, le remplir, puis faire de lui le nouveau début de la liste.</p>`,
    R`<p>Le nouveau maillon doit pointer vers l'ancien premier maillon : <code>nouveau-&gt;le_suivant = *ceci;</code>. Ensuite seulement, <code>*ceci</code> peut pointer vers le nouveau.</p>`,
    R`<pre><code class="c">a_maillon nouveau = malloc(sizeof(t_maillon));
nouveau-&gt;la_valeur = valeur;
nouveau-&gt;le_suivant = ...;
*ceci = ...;</code></pre>`,
  ],
  explication: R`<p>L'ordre des deux dernières lignes compte : si on écrit d'abord <code>*ceci = nouveau</code>, on perd l'adresse de l'ancienne liste. Ça marche aussi sur une liste vide : le nouveau maillon a alors <code>NULL</code> comme suivant.</p>`,
  tests: [
    { nom: 'trois ajouts', main: LM(`    ajouter_en_tete(&l, 3);\n    ajouter_en_tete(&l, 2);\n    ajouter_en_tete(&l, 1);\n    afficher_liste(l);`), attendu: '[1, 2, 3]\n' },
    { nom: 'liste vide puis un', main: LM(`    afficher_liste(l);\n    ajouter_en_tete(&l, 42);\n    afficher_liste(l);\n    printf("%s\\n", l->le_suivant == NULL ? "fin" : "suite");`), attendu: '[]\n[42]\nfin\n' },
    { nom: 'dix valeurs', main: LM(`    for (int i = 0; i < 10; i++){\n        ajouter_en_tete(&l, i);\n    }\n    afficher_liste(l);`), attendu: '[9, 8, 7, 6, 5, 4, 3, 2, 1, 0]\n' },
  ],
});
X.push({
  id: 'sda-liste-afficher', niveau: 4, diff: 2, type: 'c', titre: 'Parcourir et afficher une liste',
  prelude: LISTE + L_TETE + L_DETR,
  consigne: R`<p>Pour parcourir une liste, on utilise un pointeur qui avance de maillon en maillon : <code>p = p-&gt;le_suivant</code>, jusqu'à ce qu'il vaille <code>NULL</code>.</p>
<p>Écris <code>void afficher_liste(a_maillon ceci)</code> qui affiche les valeurs entre crochets, séparées par une virgule et un espace, puis un retour à la ligne. Une liste vide s'affiche <code>[]</code>.</p>`,
  exemple: { code: R`afficher_liste(l);   // l contient 5, 8, 13`, sortie: '[5, 8, 13]' },
  depart: R`void afficher_liste(a_maillon ceci){

}
`,
  solution: L_AFF.trim() + '\n',
  indices: [
    R`<p>Le paramètre <code>ceci</code> est une copie de l'adresse du premier maillon : tu peux le faire avancer sans abîmer la liste de l'appelant.</p>`,
    R`<p>La virgule se met seulement s'il y a un maillon après : teste <code>ceci-&gt;le_suivant != NULL</code> avant de l'afficher.</p>`,
    R`<pre><code class="c">printf("[");
while (ceci != NULL){
    printf("%d", ceci-&gt;la_valeur);
    ...
    ceci = ceci-&gt;le_suivant;
}
printf("]\n");</code></pre>`,
  ],
  tests: [
    { nom: 'trois valeurs', main: LM(`    ajouter_en_tete(&l, 13);\n    ajouter_en_tete(&l, 8);\n    ajouter_en_tete(&l, 5);\n    afficher_liste(l);`), attendu: '[5, 8, 13]\n' },
    { nom: 'liste vide', main: LM(`    afficher_liste(l);`), attendu: '[]\n' },
    { nom: 'un seul maillon', main: LM(`    ajouter_en_tete(&l, -7);\n    afficher_liste(l);`), attendu: '[-7]\n' },
    { nom: 'la liste n\'est pas modifiée', main: LM(`    ajouter_en_tete(&l, 2);\n    ajouter_en_tete(&l, 1);\n    afficher_liste(l);\n    afficher_liste(l);`), attendu: '[1, 2]\n[1, 2]\n' },
  ],
});
X.push({
  id: 'sda-liste-longueur', niveau: 4, diff: 2, type: 'c', titre: 'Longueur, somme et recherche',
  prelude: L_BASE,
  consigne: R`<p>Toujours avec un parcours de la liste, écris :</p>
<ul><li><code>int longueur_liste(a_maillon ceci)</code> : le nombre de maillons ;</li>
<li><code>int somme_liste(a_maillon ceci)</code> : la somme des valeurs (0 pour une liste vide) ;</li>
<li><code>a_maillon rechercher(a_maillon ceci, int valeur)</code> : l'adresse du premier maillon qui contient <code>valeur</code>, ou <code>NULL</code> s'il n'y en a pas.</li></ul>`,
  exemple: { code: R`// l = [4, 7, 1, 7]
printf("%d %d\n", longueur_liste(l), somme_liste(l));
printf("%s\n", rechercher(l, 9) == NULL ? "absent" : "trouvé");`, sortie: '4 19\nabsent' },
  depart: R`int longueur_liste(a_maillon ceci){
    return 0;
}

int somme_liste(a_maillon ceci){
    return 0;
}

a_maillon rechercher(a_maillon ceci, int valeur){
    return NULL;
}
`,
  solution: R`int longueur_liste(a_maillon ceci){
    int n = 0;
    while (ceci != NULL){
        n++;
        ceci = ceci->le_suivant;
    }
    return n;
}

int somme_liste(a_maillon ceci){
    int s = 0;
    while (ceci != NULL){
        s = s + ceci->la_valeur;
        ceci = ceci->le_suivant;
    }
    return s;
}

a_maillon rechercher(a_maillon ceci, int valeur){
    while (ceci != NULL){
        if (ceci->la_valeur == valeur){
            return ceci;
        }
        ceci = ceci->le_suivant;
    }
    return NULL;
}
`,
  indices: [
    R`<p>Les trois fonctions ont la même boucle : <code>while (ceci != NULL) { ...; ceci = ceci-&gt;le_suivant; }</code>. Seul ce qu'on fait à chaque maillon change.</p>`,
    R`<p>Pour <code>rechercher</code>, dès qu'on trouve la valeur, on fait <code>return ceci;</code> (on s'arrête au premier). Si la boucle se termine, c'est qu'on n'a rien trouvé.</p>`,
    R`<pre><code class="c">a_maillon rechercher(a_maillon ceci, int valeur){
    while (ceci != NULL){
        if (ceci-&gt;la_valeur == valeur){
            ...
        }
        ceci = ceci-&gt;le_suivant;
    }
    return NULL;
}</code></pre>`,
  ],
  tests: [
    { nom: 'exemple', main: LM(`    int v[] = {7, 1, 7, 4};\n    for (int i = 0; i < 4; i++){\n        ajouter_en_tete(&l, v[i]);\n    }\n    printf("%d %d\\n", longueur_liste(l), somme_liste(l));\n    printf("%s\\n", rechercher(l, 9) == NULL ? "absent" : "trouvé");`), attendu: '4 19\nabsent\n' },
    { nom: 'liste vide', main: LM(`    printf("%d %d %s\\n", longueur_liste(l), somme_liste(l), rechercher(l, 0) == NULL ? "NULL" : "?");`), attendu: '0 0 NULL\n' },
    { nom: 'premier trouvé', main: LM(`    ajouter_en_tete(&l, 7);\n    ajouter_en_tete(&l, 3);\n    ajouter_en_tete(&l, 7);\n    a_maillon m = rechercher(l, 7);\n    printf("%s\\n", m == l ? "c'est le premier maillon" : "mauvais maillon");\n    m = rechercher(l, 3);\n    printf("%d\\n", m->le_suivant->la_valeur);`), attendu: 'c\'est le premier maillon\n7\n' },
  ],
});
X.push({
  id: 'sda-liste-queue', niveau: 4, diff: 3, type: 'c', titre: 'Ajouter en queue de liste',
  prelude: LISTE + L_AFF + L_DETR, fuites: true,
  consigne: R`<p>Écris <code>void ajouter_en_queue(a_maillon* ceci, int valeur)</code> qui ajoute un nouveau maillon <b>à la fin</b> de la liste.</p>
<p>Deux cas : si la liste est vide, le nouveau maillon devient le premier ; sinon, il faut aller jusqu'au dernier maillon (celui dont <code>le_suivant</code> vaut <code>NULL</code>) et l'accrocher derrière.</p>`,
  exemple: { code: R`a_maillon l = NULL;
ajouter_en_queue(&l, 1);
ajouter_en_queue(&l, 2);
ajouter_en_queue(&l, 3);
afficher_liste(l);`, sortie: '[1, 2, 3]' },
  depart: R`void ajouter_en_queue(a_maillon* ceci, int valeur){

}
`,
  solution: R`void ajouter_en_queue(a_maillon* ceci, int valeur){
    a_maillon nouveau = malloc(sizeof(t_maillon));
    nouveau->la_valeur = valeur;
    nouveau->le_suivant = NULL;
    if (*ceci == NULL){
        *ceci = nouveau;
        return;
    }
    a_maillon dernier = *ceci;
    while (dernier->le_suivant != NULL){
        dernier = dernier->le_suivant;
    }
    dernier->le_suivant = nouveau;
}
`,
  indices: [
    R`<p>Le nouveau maillon sera le dernier : son <code>le_suivant</code> vaut <code>NULL</code>. Crée-le en premier, puis traite le cas <code>*ceci == NULL</code>.</p>`,
    R`<p>Pour trouver le dernier maillon, la condition de la boucle n'est pas <code>p != NULL</code> (on dépasserait la fin) mais <code>p-&gt;le_suivant != NULL</code> : on s'arrête <b>sur</b> le dernier.</p>`,
    R`<pre><code class="c">a_maillon dernier = *ceci;
while (dernier-&gt;le_suivant != NULL){
    dernier = ...;
}
dernier-&gt;le_suivant = nouveau;</code></pre>`,
  ],
  tests: [
    { nom: '1, 2, 3', main: LM(`    ajouter_en_queue(&l, 1);\n    ajouter_en_queue(&l, 2);\n    ajouter_en_queue(&l, 3);\n    afficher_liste(l);`), attendu: '[1, 2, 3]\n' },
    { nom: 'liste vide', main: LM(`    ajouter_en_queue(&l, 9);\n    afficher_liste(l);`), attendu: '[9]\n' },
    { nom: 'vingt valeurs', main: LM(`    for (int i = 1; i <= 20; i++){\n        ajouter_en_queue(&l, i * i);\n    }\n    afficher_liste(l);`), attendu: '[1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196, 225, 256, 289, 324, 361, 400]\n' },
  ],
});
X.push({
  id: 'sda-liste-detruire', niveau: 4, diff: 3, type: 'c', titre: 'Détruire une liste sans fuite',
  prelude: LISTE + L_AFF + L_TETE, fuites: true,
  consigne: R`<p>Chaque maillon a été créé par un <code>malloc</code> : il faut un <code>free</code> par maillon. Mais attention, après <code>free(p)</code>, on n'a plus le droit de lire <code>p-&gt;le_suivant</code>.</p>
<p>Écris <code>void detruire_liste(a_maillon* ceci)</code> qui libère tous les maillons et laisse <code>*ceci</code> à <code>NULL</code>.</p>
<p>Le correcteur détecte les fuites de mémoire et les lectures dans une mémoire déjà libérée.</p>`,
  exemple: { code: R`detruire_liste(&l);
afficher_liste(l);`, sortie: '[]' },
  depart: R`void detruire_liste(a_maillon* ceci){

}
`,
  solution: L_DETR.trim() + '\n',
  indices: [
    R`<p>Avant de libérer un maillon, mets de côté l'adresse du suivant dans une variable : c'est la seule façon de continuer après le <code>free</code>.</p>`,
    R`<p>Tu peux travailler directement sur <code>*ceci</code> : on libère le premier maillon et on fait de son suivant le nouveau premier, jusqu'à ce que la liste soit vide.</p>`,
    R`<pre><code class="c">while (*ceci != NULL){
    a_maillon suivant = (*ceci)-&gt;le_suivant;
    free(...);
    *ceci = ...;
}</code></pre>`,
  ],
  explication: R`<p>À la fin de la boucle, <code>*ceci</code> vaut automatiquement <code>NULL</code> (c'était le suivant du dernier maillon).</p>`,
  tests: [
    { nom: 'trois maillons', main: M(`    a_maillon l = NULL;\n    ajouter_en_tete(&l, 3);\n    ajouter_en_tete(&l, 2);\n    ajouter_en_tete(&l, 1);\n    detruire_liste(&l);\n    afficher_liste(l);`), attendu: '[]\n' },
    { nom: 'liste vide', main: M(`    a_maillon l = NULL;\n    detruire_liste(&l);\n    printf("ok\\n");`), attendu: 'ok\n' },
    { nom: 'cent maillons', main: M(`    a_maillon l = NULL;\n    for (int i = 0; i < 100; i++){\n        ajouter_en_tete(&l, i);\n    }\n    detruire_liste(&l);\n    printf("%s\\n", l == NULL ? "NULL" : "pas NULL");`), attendu: 'NULL\n' },
  ],
});
X.push({
  id: 'sda-liste-supprimer', niveau: 4, diff: 4, type: 'c', titre: 'Supprimer un maillon',
  prelude: L_BASE, fuites: true,
  consigne: R`<p>Écris <code>int supprimer_premier(a_maillon* ceci, int valeur)</code> qui retire de la liste le <b>premier</b> maillon contenant <code>valeur</code>, le libère, et renvoie 1. Si la valeur n'est pas dans la liste, la fonction ne change rien et renvoie 0.</p>
<p>Pour décrocher un maillon, il faut que son <b>précédent</b> pointe directement vers son suivant. Cas particulier : le maillon à supprimer est le premier (il n'a pas de précédent).</p>`,
  exemple: { code: R`// l = [4, 7, 1, 7]
supprimer_premier(&l, 7);
afficher_liste(l);`, sortie: '[4, 1, 7]' },
  depart: R`int supprimer_premier(a_maillon* ceci, int valeur){
    return 0;
}
`,
  solution: R`int supprimer_premier(a_maillon* ceci, int valeur){
    if (*ceci == NULL){
        return 0;
    }
    if ((*ceci)->la_valeur == valeur){
        a_maillon a_supprimer = *ceci;
        *ceci = a_supprimer->le_suivant;
        free(a_supprimer);
        return 1;
    }
    a_maillon precedent = *ceci;
    while (precedent->le_suivant != NULL){
        if (precedent->le_suivant->la_valeur == valeur){
            a_maillon a_supprimer = precedent->le_suivant;
            precedent->le_suivant = a_supprimer->le_suivant;
            free(a_supprimer);
            return 1;
        }
        precedent = precedent->le_suivant;
    }
    return 0;
}
`,
  indices: [
    R`<p>Traite d'abord deux cas simples : la liste vide (renvoie 0), puis le cas où le <b>premier</b> maillon contient la valeur (on change alors <code>*ceci</code>).</p>`,
    R`<p>Pour les autres maillons, avance avec un pointeur <code>precedent</code> et regarde le maillon <b>d'après</b> : <code>precedent-&gt;le_suivant-&gt;la_valeur</code>. Ainsi, quand tu trouves, tu as sous la main celui qu'il faut raccrocher.</p>`,
    R`<pre><code class="c">a_maillon precedent = *ceci;
while (precedent-&gt;le_suivant != NULL){
    if (precedent-&gt;le_suivant-&gt;la_valeur == valeur){
        a_maillon a_supprimer = precedent-&gt;le_suivant;
        precedent-&gt;le_suivant = ...;
        free(a_supprimer);
        return 1;
    }
    precedent = precedent-&gt;le_suivant;
}
return 0;</code></pre>`,
  ],
  tests: [
    { nom: 'au milieu', main: LM(`    int v[] = {7, 1, 7, 4};\n    for (int i = 0; i < 4; i++){\n        ajouter_en_tete(&l, v[i]);\n    }\n    printf("%d ", supprimer_premier(&l, 7));\n    afficher_liste(l);`), attendu: '1 [4, 1, 7]\n' },
    { nom: 'en tête', main: LM(`    ajouter_en_tete(&l, 2);\n    ajouter_en_tete(&l, 1);\n    printf("%d ", supprimer_premier(&l, 1));\n    afficher_liste(l);`), attendu: '1 [2]\n' },
    { nom: 'en queue', main: LM(`    ajouter_en_tete(&l, 3);\n    ajouter_en_tete(&l, 2);\n    ajouter_en_tete(&l, 1);\n    printf("%d ", supprimer_premier(&l, 3));\n    afficher_liste(l);`), attendu: '1 [1, 2]\n' },
    { nom: 'absent et vide', main: LM(`    printf("%d ", supprimer_premier(&l, 5));\n    ajouter_en_tete(&l, 1);\n    printf("%d ", supprimer_premier(&l, 5));\n    afficher_liste(l);`), attendu: '0 0 [1]\n' },
    { nom: 'tout supprimer', main: LM(`    for (int i = 0; i < 5; i++){\n        ajouter_en_tete(&l, 8);\n    }\n    int n = 0;\n    while (supprimer_premier(&l, 8)){\n        n++;\n    }\n    printf("%d ", n);\n    afficher_liste(l);`), attendu: '5 []\n' },
  ],
});
X.push({
  id: 'sda-liste-inserer-trie', niveau: 4, diff: 3, type: 'c', titre: 'Insérer dans une liste triée',
  prelude: L_BASE, fuites: true,
  consigne: R`<p>Une liste est <b>triée</b> si ses valeurs sont dans l'ordre croissant. Écris <code>void inserer_trie(a_maillon* ceci, int valeur)</code> qui insère un nouveau maillon à la bonne place, pour que la liste reste triée.</p>
<p>Si la valeur existe déjà, le nouveau maillon se place avant les maillons de même valeur ou après, peu importe : l'affichage est le même.</p>`,
  exemple: { code: R`int v[] = {5, 2, 8, 1, 5};
for (int i = 0; i < 5; i++){
    inserer_trie(&l, v[i]);
}
afficher_liste(l);`, sortie: '[1, 2, 5, 5, 8]' },
  depart: R`void inserer_trie(a_maillon* ceci, int valeur){

}
`,
  solution: R`void inserer_trie(a_maillon* ceci, int valeur){
    if (*ceci == NULL || valeur <= (*ceci)->la_valeur){
        ajouter_en_tete(ceci, valeur);
        return;
    }
    a_maillon p = *ceci;
    while (p->le_suivant != NULL && p->le_suivant->la_valeur < valeur){
        p = p->le_suivant;
    }
    a_maillon nouveau = malloc(sizeof(t_maillon));
    nouveau->la_valeur = valeur;
    nouveau->le_suivant = p->le_suivant;
    p->le_suivant = nouveau;
}
`,
  indices: [
    R`<p>Si la liste est vide, ou si la valeur est plus petite que la première, on ajoute en tête : la fonction <code>ajouter_en_tete</code> est fournie, réutilise-la.</p>`,
    R`<p>Sinon, avance un pointeur <code>p</code> tant que le maillon <b>suivant</b> existe et contient une valeur plus petite. On insère alors juste après <code>p</code>.</p>`,
    R`<pre><code class="c">a_maillon p = *ceci;
while (p-&gt;le_suivant != NULL &amp;&amp; p-&gt;le_suivant-&gt;la_valeur &lt; valeur){
    p = p-&gt;le_suivant;
}
// créer le maillon et l'accrocher entre p et p-&gt;le_suivant</code></pre>`,
  ],
  explication: R`<p>L'ordre des conditions dans le <code>while</code> est important : <code>p-&gt;le_suivant != NULL</code> est testé en premier ; s'il est faux, le C ne regarde pas la suite (évaluation paresseuse de <code>&amp;&amp;</code>), ce qui évite de lire dans <code>NULL</code>.</p>`,
  tests: [
    { nom: 'exemple', main: LM(`    int v[] = {5, 2, 8, 1, 5};\n    for (int i = 0; i < 5; i++){\n        inserer_trie(&l, v[i]);\n    }\n    afficher_liste(l);`), attendu: '[1, 2, 5, 5, 8]\n' },
    { nom: 'déjà triée', main: LM(`    for (int i = 1; i <= 6; i++){\n        inserer_trie(&l, i);\n    }\n    afficher_liste(l);`), attendu: '[1, 2, 3, 4, 5, 6]\n' },
    { nom: 'ordre décroissant', main: LM(`    for (int i = 6; i >= 1; i--){\n        inserer_trie(&l, i * 10);\n    }\n    afficher_liste(l);`), attendu: '[10, 20, 30, 40, 50, 60]\n' },
    { nom: 'négatifs', main: LM(`    int v[] = {0, -5, 3, -1};\n    for (int i = 0; i < 4; i++){\n        inserer_trie(&l, v[i]);\n    }\n    afficher_liste(l);`), attendu: '[-5, -1, 0, 3]\n' },
  ],
});
X.push({
  id: 'sda-liste-inverser', niveau: 4, diff: 4, type: 'c', titre: 'Inverser une liste sur place',
  prelude: L_BASE, fuites: true,
  consigne: R`<p>Écris <code>void inverser_liste(a_maillon* ceci)</code> qui renverse l'ordre des maillons <b>sans créer de nouveau maillon</b> (pas de <code>malloc</code>) : on change seulement les flèches <code>le_suivant</code>.</p>
<p>Idée : on parcourt la liste en retournant chaque flèche. Il faut trois pointeurs : le maillon <code>precedent</code> (déjà retourné), le maillon <code>courant</code>, et son <code>suivant</code> (pour ne pas le perdre).</p>`,
  exemple: { code: R`// l = [1, 2, 3, 4]
inverser_liste(&l);
afficher_liste(l);`, sortie: '[4, 3, 2, 1]' },
  depart: R`void inverser_liste(a_maillon* ceci){

}
`,
  solution: R`void inverser_liste(a_maillon* ceci){
    a_maillon precedent = NULL;
    a_maillon courant = *ceci;
    while (courant != NULL){
        a_maillon suivant = courant->le_suivant;
        courant->le_suivant = precedent;
        precedent = courant;
        courant = suivant;
    }
    *ceci = precedent;
}
`,
  indices: [
    R`<p>Dessine une liste de 3 maillons sur papier et retourne les flèches une à une. Au début, <code>precedent</code> vaut <code>NULL</code> (le premier maillon deviendra le dernier, donc son suivant sera <code>NULL</code>).</p>`,
    R`<p>À chaque tour : on sauve le suivant, on retourne la flèche du courant vers le précédent, puis on avance les deux pointeurs d'un cran. À la fin, <code>precedent</code> est le nouveau premier maillon.</p>`,
    R`<pre><code class="c">a_maillon precedent = NULL;
a_maillon courant = *ceci;
while (courant != NULL){
    a_maillon suivant = courant-&gt;le_suivant;
    courant-&gt;le_suivant = ...;
    precedent = ...;
    courant = ...;
}
*ceci = precedent;</code></pre>`,
  ],
  tests: [
    { nom: '[1, 2, 3, 4]', main: LM(`    for (int i = 4; i >= 1; i--){\n        ajouter_en_tete(&l, i);\n    }\n    inverser_liste(&l);\n    afficher_liste(l);`), attendu: '[4, 3, 2, 1]\n' },
    { nom: 'vide et un seul', main: LM(`    inverser_liste(&l);\n    afficher_liste(l);\n    ajouter_en_tete(&l, 5);\n    inverser_liste(&l);\n    afficher_liste(l);`), attendu: '[]\n[5]\n' },
    { nom: 'deux fois', main: LM(`    for (int i = 0; i < 6; i++){\n        ajouter_en_tete(&l, i);\n    }\n    inverser_liste(&l);\n    afficher_liste(l);\n    inverser_liste(&l);\n    afficher_liste(l);`), attendu: '[0, 1, 2, 3, 4, 5]\n[5, 4, 3, 2, 1, 0]\n' },
    { nom: 'sans malloc', interdit: /\bmalloc\s*\(/, message: 'La consigne demande d\'inverser sans créer de maillon : pas de malloc.' },
  ],
});
})(typeof window !== 'undefined' ? window : globalThis);
