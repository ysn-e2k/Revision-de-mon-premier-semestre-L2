/* Cours résumé : Structures de données */
(function (G) {
const H = String.raw;
G.COURS = G.COURS || {};
G.COURS.sda = {
titre: 'Structures de données : le cours en une histoire',
intro: H`<p>Le fil rouge : <b>le tournoi du club</b>. Chaque nouvelle notion sert à ranger les joueurs d'une nouvelle façon.</p>`,
sections: [
{ id: 's-fil', titre: 'Le fil rouge : le tournoi du club', html: H`
<p>Le club organise un tournoi. Au départ, cinq joueurs s'inscrivent, chacun avec un score d'entraînement :</p>
<div class="tbl"><table><tr><th>Joueur</th><th>NAT</th><th>LEO</th><th>SAM</th><th>JOE</th><th>MAC</th></tr><tr><th>Score</th><td>12</td><td>7</td><td>15</td><td>9</td><td>11</td></tr></table></div>
<p>Plus tard, deux autres membres, BOB et ZOE, viennent compléter le club (pour avoir 7 personnes dans l'arbre). Voici ce que nous allons faire avec eux, chapitre après chapitre :</p>
<ol>
<li>ranger les scores dans un <b>tableau</b> et trouver le meilleur (les bases du C) ;</li>
<li>échanger deux scores grâce aux <b>pointeurs</b> ;</li>
<li>copier un nom dans une mémoire réservée avec <b>malloc</b> ;</li>
<li>regrouper le nom et le score d'un joueur dans une <b>structure</b> ;</li>
<li>noter qui a battu qui dans une <b>grille</b> ;</li>
<li>tenir la liste des inscrits avec une <b>liste chaînée</b> ;</li>
<li>faire patienter les joueurs dans une <b>file</b> et annuler des actions avec une <b>pile</b> ;</li>
<li>dessiner l'organisation du club dans un <b>arbre binaire</b>, le parcourir en profondeur et en largeur ;</li>
<li>classer les scores dans un <b>arbre binaire ordonné</b>, puis l'<b>équilibrer</b> (AVL) ;</li>
<li>écrire du code <b>générique</b> qui marche pour n'importe quel type ;</li>
<li>et enfin construire l'<b>arbre des matchs</b> du sujet d'examen « compétition ».</li></ol>
<div class="memo"><b>À retenir</b><p>Une <b>structure de données</b>, c'est une façon de ranger des informations en mémoire pour pouvoir les retrouver et les modifier facilement. Il n'y a pas de « meilleure » structure : chacune est rapide pour certaines opérations et lente pour d'autres. Tout le cours consiste à les comparer.</p></div>`},

{ id: 's-bases', titre: '1. Les bases du C', html: H`
<h3>Un programme, c'est une fonction main</h3>
<p>Un programme C commence toujours par la fonction <code>main</code>. On y écrit les instructions, une par ligne, terminées par un point-virgule. <code>printf</code> affiche du texte ; <code>%d</code> est remplacé par un entier, <code>%s</code> par une chaîne, <code>%c</code> par un caractère, <code>\n</code> passe à la ligne.</p>
<pre><code class="c">#include &lt;stdio.h&gt;

int main(void){
    int score = 12;
    printf("NAT a %d points\n", score);
    return 0;
}</code></pre>
<p>Une <b>variable</b> est une case de la mémoire qui a un nom (<code>score</code>), un <b>type</b> (<code>int</code> : un entier) et une valeur (12). Les types de base : <code>int</code> (entier), <code>double</code> (nombre à virgule), <code>char</code> (un caractère, entre apostrophes : <code>'A'</code>).</p>
<h3>Les fonctions</h3>
<p>Une fonction reçoit des <b>paramètres</b> et renvoie un résultat avec <code>return</code>. On l'écrit une fois, on l'appelle autant de fois qu'on veut.</p>
<pre><code class="c">int somme(int a, int b){
    return a + b;
}

printf("%d\n", somme(12, 7));   // affiche 19</code></pre>
<p>Attention à la division : entre deux <code>int</code>, <code>7 / 2</code> vaut <code>3</code> (on garde la partie entière). Pour obtenir 3.5, il faut qu'un des deux soit un <code>double</code> : <code>7 / 2.0</code> ou <code>(double)7 / 2</code>.</p>
<h3>Les boucles et les tableaux</h3>
<p>Un <b>tableau</b> range plusieurs valeurs du même type les unes à côté des autres. Les cases sont numérotées <b>à partir de 0</b> : un tableau de 5 cases va de la case 0 à la case 4. La boucle <code>for</code> sert à passer sur chaque case.</p>
<div class="fil"><b>Fil rouge : le meilleur score</b>
<pre><code class="c">int les_scores[5] = {12, 7, 15, 9, 11};   // NAT LEO SAM JOE MAC
int le_max = les_scores[0];                // on suppose que le premier est le meilleur
for (int i = 1; i &lt; 5; i++){
    if (les_scores[i] &gt; le_max){
        le_max = les_scores[i];
    }
}
printf("%d\n", le_max);   // 15 : c'est SAM</code></pre>
<p>Déroulement : <code>le_max</code> vaut 12 (NAT). i = 1 : 7 n'est pas plus grand. i = 2 : 15 est plus grand, <code>le_max</code> devient 15. i = 3 : 9, non. i = 4 : 11, non. Résultat : 15.</p></div>
<p>Remarque importante : un tableau ne connaît pas sa propre taille. Quand on le passe à une fonction, on passe aussi sa taille : <code>int maximum(int t[], int n)</code>.</p>
<h3>La récursivité</h3>
<p>Une fonction <b>récursive</b> s'appelle elle-même sur un problème plus petit. Elle a toujours deux parties : le <b>cas de base</b> (on connaît la réponse directement, on s'arrête) et le <b>cas général</b> (on se ramène à un problème plus petit).</p>
<div class="fil"><b>Fil rouge : combien de places dans un tableau de tournoi ?</b>
<p>Avec 0 tour, il y a 1 place (le vainqueur). Chaque tour en plus double le nombre de places. Donc avec n tours : 2 × (places avec n − 1 tours).</p>
<pre><code class="c">int places(int nb_tours){
    if (nb_tours == 0){        // cas de base
        return 1;
    }
    return 2 * places(nb_tours - 1);   // cas général
}</code></pre>
<p><code>places(3)</code> = 2 × <code>places(2)</code> = 2 × 2 × <code>places(1)</code> = 2 × 2 × 2 × <code>places(0)</code> = 2 × 2 × 2 × 1 = 8.</p></div>
<div class="memo"><b>À retenir</b><ul>
<li>Un tableau de n cases va de 0 à n − 1. Il ne connaît pas sa taille : on la passe en paramètre.</li>
<li>Entre deux entiers, la division garde la partie entière.</li>
<li>Une fonction récursive a toujours un cas de base, sinon elle ne s'arrête jamais.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-sda-somme">Exercices : bases du C</a><a class="btn" href="#ex-sda-factorielle">Exercice : récursivité</a></div>`},

{ id: 's-pointeurs', titre: '2. Adresses et pointeurs', html: H`
<p>Chaque case de la mémoire a un numéro : son <b>adresse</b>. L'opérateur <code>&amp;</code> donne l'adresse d'une variable. Un <b>pointeur</b> est une variable qui contient une adresse. On le déclare avec une étoile : <code>int* p</code> est « un pointeur vers un int ». Avec <code>*p</code>, on va voir (ou modifier) ce qu'il y a à l'adresse rangée dans <code>p</code>.</p>
<pre><code class="c">int score = 12;
int* p = &amp;score;    // p contient l'adresse de score
*p = 13;            // on modifie ce qui est à cette adresse
printf("%d\n", score);   // 13</code></pre>
<p>Pourquoi est-ce utile ? Parce qu'en C, une fonction reçoit une <b>copie</b> de ses paramètres. Si elle modifie la copie, l'original ne change pas. Pour qu'une fonction modifie une variable de l'appelant, on lui donne <b>l'adresse</b> de cette variable.</p>
<div class="fil"><b>Fil rouge : échanger les scores de NAT et LEO</b>
<p>Une erreur d'arbitrage : les scores de NAT (12) et LEO (7) ont été inversés.</p>
<pre><code class="c">void echanger(int* a, int* b){
    int temporaire = *a;   // on garde 12 de côté
    *a = *b;               // la case de NAT reçoit 7
    *b = temporaire;       // la case de LEO reçoit 12
}

echanger(&amp;les_scores[0], &amp;les_scores[1]);</code></pre>
<p>Sans les étoiles (<code>void echanger(int a, int b)</code>), la fonction échangerait ses copies, et le tableau resterait inchangé : c'est l'erreur classique.</p></div>
<p>Autre utilisation : renvoyer <b>deux résultats</b>. Une fonction n'a qu'un <code>return</code>, mais elle peut écrire d'autres résultats aux adresses qu'on lui donne : <code>void min_max(int t[], int n, int* le_min, int* le_max)</code>.</p>
<h3>Les chaînes de caractères</h3>
<p>Une chaîne, c'est un tableau de <code>char</code> terminé par le caractère spécial <code>'\0'</code> (le zéro de fin). <code>"NAT"</code> occupe donc 4 cases : <code>'N' 'A' 'T' '\0'</code>. C'est ce <code>'\0'</code> qui permet de savoir où la chaîne s'arrête : pour calculer la longueur, on avance jusqu'à le trouver.</p>
<pre><code class="c">int longueur(char* s){
    int n = 0;
    while (s[n] != '\0'){
        n++;
    }
    return n;   // longueur("NAT") vaut 3
}</code></pre>
<div class="memo"><b>À retenir</b><ul>
<li><code>&amp;x</code> = l'adresse de x. <code>*p</code> = ce qu'il y a à l'adresse p.</li>
<li>Pour qu'une fonction modifie une variable de l'appelant, on lui passe l'adresse (<code>&amp;</code>) et elle utilise l'étoile (<code>*</code>).</li>
<li>Une chaîne se termine par <code>'\0'</code> : <code>"NAT"</code> prend 4 cases.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-sda-echanger">Exercices : pointeurs et chaînes</a></div>`},

{ id: 's-malloc', titre: '3. La mémoire dynamique : malloc et free', html: H`
<p>Les variables normales disparaissent à la fin de la fonction qui les a créées. Et un tableau normal a une taille fixée à l'écriture du programme. Quand on ne connaît la taille qu'à l'exécution, ou quand une donnée doit survivre à la fonction qui la crée, on <b>réserve</b> de la mémoire avec <code>malloc</code> (dans <code>&lt;stdlib.h&gt;</code>).</p>
<pre><code class="c">int* t = malloc(n * sizeof(int));   // n cases d'entiers
if (t == NULL){
    // plus de mémoire : malloc a échoué
}
t[0] = 12;
...
free(t);    // on rend la mémoire quand on n'en a plus besoin</code></pre>
<p><code>sizeof(int)</code> donne la taille d'un entier en octets ; on multiplie par le nombre de cases. <code>malloc</code> renvoie l'adresse de la zone réservée (ou <code>NULL</code> en cas d'échec).</p>
<div class="fil"><b>Fil rouge : copier le nom d'un joueur</b>
<p>Pour garder le nom de NAT après la fin de la fonction de saisie, on en fait une copie réservée avec malloc. Il faut <b>longueur + 1</b> cases, pour le <code>'\0'</code> :</p>
<pre><code class="c">char* dupliquer(char* s){
    int n = longueur(s);
    char* copie = malloc((n + 1) * sizeof(char));
    for (int i = 0; i &lt;= n; i++){   // &lt;= pour copier aussi le '\0'
        copie[i] = s[i];
    }
    return copie;
}</code></pre>
<p>La mémoire ainsi réservée reste à nous tant qu'on ne fait pas <code>free</code>. C'est à celui qui utilise la copie de la libérer un jour.</p></div>
<p>Les trois erreurs de mémoire à connaître (le correcteur du site les détecte) :</p>
<ul>
<li><b>la fuite de mémoire</b> : on oublie le <code>free</code>. La mémoire reste réservée pour rien ;</li>
<li><b>l'utilisation après libération</b> : on utilise une zone après l'avoir libérée. Bonne habitude : remettre le pointeur à <code>NULL</code> juste après <code>free</code> ;</li>
<li><b>le débordement</b> : on écrit en dehors de la zone réservée (par exemple oublier la case du <code>'\0'</code>).</li></ul>
<div class="memo"><b>À retenir</b><ul>
<li><code>malloc(nombre * sizeof(type))</code> réserve, <code>free(pointeur)</code> rend. Un <code>free</code> pour chaque <code>malloc</code>, ni plus ni moins.</li>
<li>Pour une chaîne : longueur + 1 cases.</li>
<li>Après <code>free(p)</code>, on écrit <code>p = NULL</code>.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-sda-dupliquer">Exercice : dupliquer une chaîne</a><a class="btn" href="#ex-sda-creer-tableau">Exercice : tableau dynamique</a></div>`},

{ id: 's-struct', titre: '4. Structures, typedef et enum', html: H`
<p>Un joueur, ce n'est pas qu'un score : c'est un nom <b>et</b> un score. Une <b>structure</b> regroupe plusieurs informations (les <b>champs</b>) sous un seul nom. Le mot <code>typedef</code> donne un nom court au nouveau type. Dans le cours, les noms de types commencent par <code>t_</code>, et les champs par un article (<code>le_</code>, <code>la_</code>, <code>les_</code>, <code>l_</code>).</p>
<div class="fil"><b>Fil rouge : le type joueur</b>
<pre><code class="c">typedef struct s_joueur{
    char* le_nom;
    int le_score;
}t_joueur;

t_joueur nat = {"NAT", 12};
printf("%s : %d\n", nat.le_nom, nat.le_score);   // NAT : 12</code></pre>
<p>On accède à un champ avec un point : <code>nat.le_score</code>.</p></div>
<h3>La flèche -&gt;</h3>
<p>Très souvent, on manipule une structure par son <b>adresse</b> (pour la modifier dans une fonction, ou parce qu'elle a été réservée avec malloc). Avec un pointeur <code>p</code> vers une structure, <code>p-&gt;le_score</code> veut dire <code>(*p).le_score</code> : « le champ le_score de la structure pointée par p ».</p>
<pre><code class="c">void ajouter_points(t_joueur* p, int points){
    p-&gt;le_score = p-&gt;le_score + points;
}
ajouter_points(&amp;nat, 3);   // NAT passe à 15</code></pre>
<p>Le cours donne aussi un nom au type « pointeur vers » : <code>typedef t_maillon* a_maillon;</code> (le <code>a_</code> veut dire « adresse de »). Écrire <code>a_maillon</code> ou <code>t_maillon*</code>, c'est exactement la même chose.</p>
<h3>Les types énumérés</h3>
<p>Un <code>enum</code> donne des noms à des entiers : le premier vaut 0, le suivant 1, etc. On ajoute souvent une dernière valeur <code>NB_...</code>, qui vaut le nombre de valeurs utiles : pratique pour la taille d'un tableau de textes.</p>
<div class="fil"><b>Fil rouge : l'état du tournoi</b>
<pre><code class="c">typedef enum{
    OUVERTE,      // 0 : on peut s'inscrire
    FERMEE,       // 1 : les inscriptions sont closes
    TERMINEE,     // 2 : le vainqueur est connu
    NB_MODES      // 3
}t_mode;

char* t_mode_image[NB_MODES] = {"OUVERTE", "FERMEE", "TERMINEE"};
t_mode m = FERMEE;
printf("%s\n", t_mode_image[m]);   // FERMEE</code></pre>
<p>C'est exactement ce qu'utilise le sujet « compétition ».</p></div>
<div class="memo"><b>À retenir</b><ul>
<li><code>variable.champ</code> avec une structure, <code>pointeur-&gt;champ</code> avec une adresse de structure.</li>
<li><code>typedef</code> donne un nom court ; <code>t_</code> pour un type, <code>a_</code> pour une adresse.</li>
<li>Un <code>enum</code> numérote à partir de 0 ; la dernière valeur <code>NB_...</code> compte les autres.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-sda-point">Exercices : structures</a><a class="btn" href="#ex-sda-enum">Exercice : enum</a></div>`},

{ id: 's-ceci', titre: '5. Initialiser, finaliser, ceci et les pointeurs de fonction', html: H`
<p>Dans le cours, chaque structure vient avec deux fonctions : <code>initialiser_...</code> (mettre la structure dans un état de départ correct, réserver ce qu'il faut) et <code>finaliser_...</code> ou <code>detruire_...</code> (tout libérer). Le premier paramètre s'appelle toujours <code>ceci</code> : c'est l'adresse de la structure sur laquelle on travaille.</p>
<pre><code class="c">void initialiser_joueur(t_joueur* ceci, char* nom){
    ceci-&gt;le_nom = dupliquer(nom);   // malloc dedans
    ceci-&gt;le_score = 0;
}

void finaliser_joueur(t_joueur* ceci){
    free(ceci-&gt;le_nom);              // le free qui correspond
    ceci-&gt;le_nom = NULL;
}</code></pre>
<p>Pourquoi un pointeur <code>ceci</code> ? Pour la même raison qu'au chapitre 2 : la fonction doit modifier la structure de l'appelant, pas une copie.</p>
<h3>Les pointeurs de fonction</h3>
<p>Une fonction a elle aussi une adresse : on peut la passer en paramètre à une autre fonction. Ainsi, une même fonction peut faire des choses différentes selon la fonction qu'on lui donne.</p>
<div class="fil"><b>Fil rouge : appliquer un bonus à tous les scores</b>
<pre><code class="c">int doubler(int x){ return 2 * x; }
int plus_un(int x){ return x + 1; }

void appliquer(int t[], int n, int (*f)(int)){
    for (int i = 0; i &lt; n; i++){
        t[i] = f(t[i]);
    }
}

appliquer(les_scores, 5, plus_un);   // tout le monde gagne 1 point</code></pre>
<p><code>int (*f)(int)</code> se lit : « f est un pointeur vers une fonction qui prend un int et renvoie un int ».</p></div>
<div class="memo"><b>À retenir</b><ul>
<li><code>initialiser</code> prépare, <code>finaliser</code> libère : tout ce qui a été réservé dans l'un est libéré dans l'autre.</li>
<li><code>ceci</code> est l'adresse de la structure sur laquelle la fonction travaille.</li>
<li>Un pointeur de fonction s'écrit <code>type_retour (*nom)(types des paramètres)</code>.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-sda-initialiser">Exercice : initialiser et finaliser</a><a class="btn" href="#ex-sda-fonction-param">Exercice : pointeur de fonction</a></div>`},

{ id: 's-grille', titre: '6. Les tableaux à deux dimensions', html: H`
<p>Une grille (un tableau de lignes et de colonnes) alloué dynamiquement se fait en <b>deux étages</b> : d'abord un tableau de lignes (un tableau de pointeurs, <code>char**</code>), puis, pour chaque ligne, un tableau de cases.</p>
<div class="fil"><b>Fil rouge : qui a battu qui ?</b>
<p>Une grille 5 × 5 : à la ligne de NAT et à la colonne de LEO, on met <code>'V'</code> si NAT a battu LEO, <code>'D'</code> si elle a perdu, <code>'.'</code> si le match n'a pas eu lieu.</p>
<pre><code class="c">char** les_cases = malloc(5 * sizeof(char*));      // étage 1 : 5 lignes
for (int i = 0; i &lt; 5; i++){
    les_cases[i] = malloc(5 * sizeof(char));        // étage 2 : 5 cases par ligne
    for (int j = 0; j &lt; 5; j++){
        les_cases[i][j] = '.';
    }
}
les_cases[0][1] = 'V';   // NAT (ligne 0) a battu LEO (colonne 1)
...
for (int i = 0; i &lt; 5; i++){
    free(les_cases[i]);   // on libère d'abord chaque ligne
}
free(les_cases);          // puis le tableau des lignes</code></pre></div>
<p>L'ordre de libération est l'inverse de l'ordre de réservation : si on libérait d'abord <code>les_cases</code>, on perdrait les adresses des lignes, qui resteraient réservées (fuite).</p>
<p>Pour regarder les <b>voisins</b> d'une case (i, j), on parcourt les 8 cases autour et on vérifie avant tout qu'on ne sort pas de la grille : <code>0 &lt;= i + di &amp;&amp; i + di &lt; nb_lignes</code>, et de même pour les colonnes.</p>
<div class="memo"><b>À retenir</b><ul>
<li>Grille dynamique = un <code>malloc</code> pour les lignes + un <code>malloc</code> par ligne.</li>
<li>On libère dans l'ordre inverse : les lignes d'abord, le tableau des lignes ensuite.</li>
<li>Toujours vérifier les bords avant d'accéder à <code>t[i][j]</code>.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-sda-grille-creer">Exercices : grille</a></div>`},

{ id: 's-liste', titre: '7. Les listes chaînées', html: H`
<p>Un tableau a une taille fixe, et insérer au milieu oblige à décaler toutes les cases suivantes. Une <b>liste chaînée</b> règle ces deux problèmes : chaque élément est rangé dans un <b>maillon</b> réservé avec malloc, et chaque maillon connaît l'adresse du suivant. Le dernier maillon a pour suivant <code>NULL</code>. Une liste vide, c'est simplement le pointeur <code>NULL</code>.</p>
<pre><code class="c">typedef struct s_maillon{
    int la_valeur;
    struct s_maillon* le_suivant;
}t_maillon;

typedef t_maillon* a_maillon;</code></pre>
<div class="fil"><b>Fil rouge : la liste des inscrits</b>
<p>On range les scores des inscrits dans une liste. On part d'une liste vide, puis on <b>ajoute en tête</b> 12 (NAT), puis 7 (LEO) :</p>
<pre class="scheme">liste vide :         la_tete → NULL
ajout de 12 :        la_tete → [12] → NULL
ajout de 7 en tête : la_tete → [7] → [12] → NULL</pre>
<pre><code class="c">void ajouter_tete(a_maillon* la_tete, int valeur){
    a_maillon m = malloc(sizeof(t_maillon));
    m-&gt;la_valeur = valeur;
    m-&gt;le_suivant = *la_tete;   // le nouveau maillon pointe vers l'ancienne tête
    *la_tete = m;               // il devient la nouvelle tête
}

a_maillon liste = NULL;
ajouter_tete(&amp;liste, 12);
ajouter_tete(&amp;liste, 7);</code></pre>
<p>Pourquoi <code>a_maillon* la_tete</code>, une adresse d'adresse ? Parce que la fonction doit <b>modifier la variable</b> <code>liste</code> de l'appelant (elle change de tête). C'est encore la règle du chapitre 2 : pour modifier une variable, on passe son adresse. Ici la variable est elle-même un pointeur, d'où les deux étoiles.</p></div>
<h3>Parcourir une liste</h3>
<p>On utilise un pointeur qui avance de maillon en maillon jusqu'à <code>NULL</code> :</p>
<pre><code class="c">a_maillon courant = liste;
while (courant != NULL){
    printf("%d ", courant-&gt;la_valeur);
    courant = courant-&gt;le_suivant;
}
// affiche : 7 12</code></pre>
<p>C'est le même schéma pour calculer la longueur, la somme, chercher une valeur, ajouter en queue (on avance jusqu'au dernier maillon, celui dont le suivant est <code>NULL</code>).</p>
<h3>Supprimer et détruire</h3>
<p>Pour supprimer un maillon, on « raccroche » son précédent à son suivant, <b>puis</b> on le libère. Pour détruire toute la liste, on libère les maillons un par un, en gardant de côté l'adresse du suivant <b>avant</b> le <code>free</code> (après, on n'a plus le droit de lire le maillon) :</p>
<pre><code class="c">while (liste != NULL){
    a_maillon suivant = liste-&gt;le_suivant;   // on garde le suivant
    free(liste);
    liste = suivant;
}</code></pre>
<div class="memo"><b>À retenir</b><ul>
<li>Une liste = des maillons reliés par <code>le_suivant</code> ; la fin, c'est <code>NULL</code> ; la liste vide, c'est <code>NULL</code>.</li>
<li>Parcours : <code>while (courant != NULL){ ...; courant = courant-&gt;le_suivant; }</code>.</li>
<li>Une fonction qui change la tête reçoit l'adresse de la tête (<code>a_maillon*</code>).</li>
<li>Avant chaque <code>free</code> d'un maillon, on garde l'adresse de son suivant.</li>
<li>Ajouter en tête est immédiat ; ajouter en queue oblige à parcourir toute la liste (sauf si on garde un pointeur sur la queue, voir la file).</li></ul></div>
<div class="goto"><a class="btn" href="#ex-sda-liste-tete">Exercices : listes chaînées</a></div>`},

{ id: 's-pile-file', titre: '8. Piles et files', html: H`
<p>Une pile et une file sont des listes qui ont une <b>règle de sortie</b>. Dans une <b>pile</b>, le dernier entré est le premier sorti (LIFO, <i>Last In First Out</i>), comme une pile d'assiettes. Dans une <b>file</b>, le premier entré est le premier sorti (FIFO, <i>First In First Out</i>), comme une file d'attente.</p>
<div class="fil"><b>Fil rouge : la file d'attente de la table de jeu</b>
<p>Une seule table : les joueurs attendent leur tour dans une <b>file</b>. NAT arrive, puis LEO, puis SAM.</p>
<pre class="scheme">enfiler NAT : tête → NAT ← queue
enfiler LEO : tête → NAT → LEO ← queue
enfiler SAM : tête → NAT → LEO → SAM ← queue
défiler     : NAT joue (premier arrivé, premier servi) ; tête → LEO → SAM</pre>
<p>On garde deux pointeurs : <code>la_tete</code> (celui qui sortira) et <code>la_queue</code> (derrière lequel on ajoute). Ainsi, ajouter et retirer sont immédiats, sans parcours.</p></div>
<div class="fil"><b>Fil rouge : le bouton « annuler » de l'arbitre</b>
<p>L'arbitre note des scores : 12, puis 7, puis 15. Il veut annuler la <b>dernière</b> saisie : c'est une <b>pile</b>. Dépiler donne 15 (le dernier posé), puis 7, puis 12.</p>
<pre><code class="c">#define TAILLE_PILE 100
typedef struct s_pile{
    int les_valeurs[TAILLE_PILE];
    int le_nb_valeurs;            // aussi : l'indice de la prochaine case libre
}t_pile;

void empiler(t_pile* ceci, int v){
    ceci-&gt;les_valeurs[ceci-&gt;le_nb_valeurs] = v;
    ceci-&gt;le_nb_valeurs++;
}
int depiler(t_pile* ceci){
    ceci-&gt;le_nb_valeurs--;
    return ceci-&gt;les_valeurs[ceci-&gt;le_nb_valeurs];
}</code></pre></div>
<p>Exemple célèbre de pile : vérifier les parenthèses. À chaque <code>(</code> on empile, à chaque <code>)</code> on dépile ; si on veut dépiler une pile vide, ou s'il reste quelque chose à la fin, c'est mal parenthésé.</p>
<p>Et la file sert à parcourir un arbre niveau par niveau (chapitre 10).</p>
<div class="memo"><b>À retenir</b><ul>
<li>Pile = LIFO = on ajoute et on retire du <b>même</b> côté (le dessus).</li>
<li>File = FIFO = on ajoute d'un côté (la queue) et on retire de l'autre (la tête).</li>
<li>Avant de dépiler ou défiler, on vérifie que ce n'est pas vide.</li>
<li>Piège du cours : <code>p_fifo_contraint</code> s'appelle « fifo », mais sa fonction <code>supprimer</code> retire la dernière valeur ajoutée : elle se comporte en réalité comme une pile.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-sda-pile">Exercices : piles et files</a></div>`},

{ id: 's-arbre', titre: '9. Les arbres binaires', html: H`
<p>Un <b>arbre binaire</b> est fait de <b>nœuds</b>. Chaque nœud a une étiquette et au plus deux fils : un fils gauche et un fils droit (qui peuvent être <code>NULL</code>). Le nœud du haut s'appelle la <b>racine</b> ; un nœud sans fils est une <b>feuille</b>. C'est comme une liste chaînée, mais avec deux « suivants » au lieu d'un.</p>
<pre><code class="c">typedef char* t_element;

typedef struct s_noeud{
    t_element l_etiquette;
    struct s_noeud* la_gauche;
    struct s_noeud* la_droite;
}t_noeud;

typedef t_noeud* a_noeud;</code></pre>
<div class="fil"><b>Fil rouge : l'organisation du club</b>
<p>BOB et ZOE ont rejoint le club. NAT est présidente ; LEO et SAM sont capitaines ; LEO encadre JOE et MAC, SAM encadre BOB et ZOE :</p>
<pre class="scheme">            NAT
          /     \
       LEO       SAM
      /   \     /   \
    JOE   MAC BOB   ZOE</pre>
<pre><code class="c">a_noeud club = nouveau_noeud("NAT",
                  nouveau_noeud("LEO", nouveau_feuille("JOE"), nouveau_feuille("MAC")),
                  nouveau_noeud("SAM", nouveau_feuille("BOB"), nouveau_feuille("ZOE")));</code></pre>
<p>NAT est la racine ; JOE, MAC, BOB et ZOE sont des feuilles. L'arbre a 7 nœuds (sa <b>taille</b>) et 3 niveaux (sa <b>hauteur</b>).</p></div>
<h3>Tout se fait récursivement</h3>
<p>Un arbre, c'est une racine + un sous-arbre gauche + un sous-arbre droit. Donc presque toutes les fonctions ont la même forme : cas de base « arbre vide » (<code>NULL</code>), puis on traite la racine et on rappelle la fonction à gauche et à droite.</p>
<pre><code class="c">int taille(a_noeud ceci){
    if (ceci == NULL){
        return 0;
    }
    return 1 + taille(ceci-&gt;la_gauche) + taille(ceci-&gt;la_droite);
}

int hauteur(a_noeud ceci){
    if (ceci == NULL){
        return 0;          // une feuille aura donc une hauteur de 1
    }
    int hg = hauteur(ceci-&gt;la_gauche);
    int hd = hauteur(ceci-&gt;la_droite);
    return 1 + (hg &gt; hd ? hg : hd);
}</code></pre>
<h3>Les trois parcours en profondeur</h3>
<p>Ils diffèrent seulement par le <b>moment</b> où l'on affiche la racine par rapport à ses deux sous-arbres :</p>
<div class="tbl"><table>
<tr><th>Parcours</th><th>Ordre</th><th>Sur le club</th></tr>
<tr><td>préfixe</td><td>racine, gauche, droite</td><td>NAT LEO JOE MAC SAM BOB ZOE</td></tr>
<tr><td>infixe</td><td>gauche, racine, droite</td><td>JOE LEO MAC NAT BOB SAM ZOE</td></tr>
<tr><td>postfixe</td><td>gauche, droite, racine</td><td>JOE MAC LEO BOB ZOE SAM NAT</td></tr></table></div>
<pre><code class="c">void prefixe(a_noeud ceci){
    if (ceci == NULL){
        return;
    }
    printf("%s ", ceci-&gt;l_etiquette);   // racine
    prefixe(ceci-&gt;la_gauche);           // gauche
    prefixe(ceci-&gt;la_droite);           // droite
}</code></pre>
<p>Pour l'infixe et le postfixe, on déplace seulement la ligne du <code>printf</code>.</p>
<h3>Libérer un arbre</h3>
<p>On libère en <b>postfixe</b> : d'abord les deux sous-arbres, puis la racine (sinon, on perdrait l'adresse des fils). On passe l'adresse de la racine pour pouvoir la remettre à <code>NULL</code> :</p>
<pre><code class="c">void liberer_arbre(a_noeud* ceci){
    if (*ceci == NULL){
        return;
    }
    liberer_arbre(&amp;(*ceci)-&gt;la_gauche);
    liberer_arbre(&amp;(*ceci)-&gt;la_droite);
    free(*ceci);
    *ceci = NULL;     // cette ligne manque dans finaliser_arbre_binaire du cours
}</code></pre>
<div class="memo"><b>À retenir</b><ul>
<li>Arbre vide = <code>NULL</code> ; feuille = nœud sans fils ; racine = le nœud du haut.</li>
<li>Toute fonction sur un arbre : cas de base <code>NULL</code>, puis gauche et droite récursivement.</li>
<li>Préfixe : racine d'abord. Infixe : racine au milieu. Postfixe : racine à la fin.</li>
<li>Libérer = postfixe (les fils avant le père), puis <code>*ceci = NULL</code>.</li>
<li>Hauteur : 0 pour l'arbre vide, 1 pour une feuille. Le club a une taille de 7 et une hauteur de 3.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-sda-noeud">Exercices : arbres binaires</a><a class="btn" href="#ex-sda-arbre-parcours">Exercice : les trois parcours</a></div>`},

{ id: 's-largeur', titre: '10. Le parcours en largeur (le parcoureur)', html: H`
<p>Le parcours <b>en largeur</b> visite l'arbre <b>niveau par niveau</b>, de gauche à droite. Sur le club : NAT, puis LEO SAM, puis JOE MAC BOB ZOE. Ce n'est plus récursif : on utilise une <b>file</b> (chapitre 8). C'est le sujet d'examen « parcoureur » (2024), où la file s'appelle le parcoureur et ses éléments des <b>positions</b>.</p>
<p>L'algorithme : on met la racine dans la file ; puis, tant que la file n'est pas vide, on <b>retire</b> le premier nœud, on le traite, et on <b>ajoute à la fin</b> ses fils (gauche puis droit) s'ils existent. Cette étape s'appelle « avancer ».</p>
<div class="fil"><b>Fil rouge : le parcoureur sur le club</b>
<pre class="scheme">départ                  : NAT
avancer (NAT sort)      : LEO SAM            (on ajoute les fils de NAT)
avancer (LEO sort)      : SAM JOE MAC        (on ajoute les fils de LEO)
avancer (SAM sort)      : JOE MAC BOB ZOE
avancer (JOE sort)      : MAC BOB ZOE        (JOE est une feuille : rien à ajouter)
avancer (MAC sort)      : BOB ZOE
avancer (BOB sort)      : ZOE
avancer (ZOE sort)      : (vide) → fin
ordre de sortie         : NAT LEO SAM JOE MAC BOB ZOE</pre></div>
<p>Si on remplaçait la file par une <b>pile</b>, on obtiendrait un parcours en profondeur : c'est la file qui donne l'ordre « niveau par niveau ».</p>
<div class="memo"><b>À retenir</b><ul>
<li>Largeur = niveau par niveau = une <b>file</b> de nœuds à visiter.</li>
<li>Avancer = retirer le premier, ajouter ses fils à la fin.</li>
<li>Dans le sujet, la fonction s'appelle <code>inserer_parcourueur</code> (avec une faute de frappe) : ne t'en étonne pas.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-sda-parcoureur-quiz">Exercices : le sujet parcoureur</a></div>`},

{ id: 's-abo', titre: '11. Les arbres binaires ordonnés (ABO)', html: H`
<p>Un <b>arbre binaire ordonné</b> (ABO, aussi appelé arbre binaire de recherche) respecte une règle en chaque nœud : toutes les valeurs à <b>gauche</b> sont plus petites ou égales (≤), toutes celles à <b>droite</b> sont plus grandes (&gt;). Grâce à cette règle, pour chercher une valeur, on ne descend que dans <b>une seule</b> branche : à chaque nœud, on choisit gauche ou droite.</p>
<div class="fil"><b>Fil rouge : classer les scores</b>
<p>On insère les scores dans l'ordre d'inscription : 12 (NAT), 7 (LEO), 15 (SAM), 9 (JOE), 11 (MAC).</p>
<pre class="scheme">12 : arbre vide → 12 devient la racine
 7 : 7 ≤ 12 → à gauche de 12
15 : 15 &gt; 12 → à droite de 12
 9 : 9 ≤ 12 → à gauche ; 9 &gt; 7 → à droite de 7
11 : 11 ≤ 12 → gauche ; 11 &gt; 7 → droite ; 11 &gt; 9 → à droite de 9

          12
         /  \
        7    15
         \
          9
           \
            11</pre>
<p>Le parcours <b>infixe</b> (gauche, racine, droite) donne les scores <b>triés</b> : 7 9 11 12 15. C'est la propriété magique de l'ABO.</p></div>
<pre><code class="c">void inserer(a_noeud* ceci, int valeur){
    if (*ceci == NULL){
        *ceci = nouveau_feuille(valeur);     // on a trouvé la place
    }
    else if (valeur &lt;= (*ceci)-&gt;l_etiquette){
        inserer(&amp;(*ceci)-&gt;la_gauche, valeur);
    }
    else{
        inserer(&amp;(*ceci)-&gt;la_droite, valeur);
    }
}</code></pre>
<p>Rechercher suit le même chemin. Le <b>minimum</b>, c'est le nœud le plus à gauche ; le <b>maximum</b>, le plus à droite.</p>
<h3>Supprimer un nœud</h3>
<p>Trois cas : une feuille (on la supprime simplement) ; un nœud avec un seul fils (on le remplace par ce fils) ; un nœud avec deux fils (on le remplace par le <b>maximum de son sous-arbre gauche</b>, puis on supprime ce maximum là où il était).</p>
<div class="fil"><b>Fil rouge : NAT se désinscrit (on supprime 12)</b>
<p>12 a deux fils. Le maximum à sa gauche est 11 (le plus à droite du sous-arbre de 7). 11 prend la place de 12, et on retire l'ancien 11 :</p>
<pre class="scheme">          11
         /  \
        7    15
         \
          9</pre>
<p>La règle est toujours respectée : tout ce qui est à gauche de 11 est ≤ 11, et 15 &gt; 11.</p></div>
<div class="memo"><b>À retenir</b><ul>
<li>ABO : à gauche ≤, à droite &gt; (convention du cours).</li>
<li>Insérer et chercher : on descend d'un seul côté à chaque nœud.</li>
<li>Infixe d'un ABO = valeurs triées.</li>
<li>Supprimer un nœud à deux fils : le remplacer par le maximum de son sous-arbre gauche.</li>
<li>Problème : si on insère des valeurs déjà triées, l'arbre devient une longue branche (un « peigne ») et la recherche devient aussi lente que dans une liste. D'où les AVL.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-sda-abo-inserer">Exercices : ABO</a></div>`},

{ id: 's-avl', titre: '12. Les AVL : des arbres équilibrés', html: H`
<p>Dans notre ABO des scores, la branche 12 → 7 → 9 → 11 est longue alors que la droite ne contient que 15 : l'arbre est <b>déséquilibré</b>. Un <b>AVL</b> est un ABO qui se rééquilibre tout seul après chaque insertion, pour garder une hauteur de l'ordre de log₂(n) : avec 1000 valeurs, une dizaine de niveaux au lieu de 1000.</p>
<h3>Hauteur et déséquilibre</h3>
<p>Chaque nœud d'AVL garde sa hauteur dans un champ <code>la_hauteur</code> (1 pour une feuille). Son <b>déséquilibre</b> est : hauteur du sous-arbre gauche − hauteur du sous-arbre droit. Dans un AVL, le déséquilibre de chaque nœud vaut <b>−1, 0 ou 1</b>. S'il atteint 2 ou −2, on fait une <b>rotation</b>.</p>
<pre><code class="c">int desequilibre(a_avl ceci){
    return hauteur_avl(ceci-&gt;la_gauche) - hauteur_avl(ceci-&gt;la_droite);
}</code></pre>
<h3>Les rotations</h3>
<p>Une rotation change la forme de l'arbre sans casser la règle de l'ABO. La <b>rotation droite</b> fait monter le fils gauche ; la <b>rotation gauche</b> fait monter le fils droit.</p>
<pre class="scheme">rotation droite sur r1 :            rotation gauche sur r1 :
       r1              r2               r1                  r2
      /  \            /  \             /  \                /  \
    r2    C   →      A    r1          A    r2      →     r1    C
   /  \                  /  \             /  \           /  \
  A    B                B    C           B    C         A    B</pre>
<pre><code class="c">a_avl rotation_droite(a_avl r1){
    a_avl r2 = r1-&gt;la_gauche;
    r1-&gt;la_gauche = r2-&gt;la_droite;   // B change de père
    r2-&gt;la_droite = r1;
    mettre_a_jour_hauteur(r1);       // r1 d'abord : il est maintenant en dessous
    mettre_a_jour_hauteur(r2);
    return r2;                       // la nouvelle racine
}</code></pre>
<h3>Rééquilibrer</h3>
<ul>
<li>déséquilibre de <b>+2</b> (trop lourd à gauche) : si le fils gauche penche à droite (déséquilibre &lt; 0), on fait d'abord une rotation gauche sur ce fils ; puis une rotation droite sur le nœud ;</li>
<li>déséquilibre de <b>−2</b> (trop lourd à droite) : si le fils <b>droit</b> penche à gauche (déséquilibre &gt; 0), on fait d'abord une rotation droite sur ce fils ; puis une rotation gauche sur le nœud.</li></ul>
<div class="fil"><b>Fil rouge : les scores dans un AVL</b>
<p>On reprend les insertions 12, 7, 15, 9, 11, mais en rééquilibrant à chaque fois. Jusqu'à 9, tout va bien. Après l'insertion de 11 (à droite de 9) :</p>
<pre class="scheme">          12                    nœud 7 : gauche vide (0), droite 9→11 (2)
         /  \                   déséquilibre de 7 = 0 − 2 = −2 → trop lourd à droite
        7    15                 le fils droit 9 a un déséquilibre de −1 (pas &gt; 0)
         \                      → une seule rotation gauche sur 7
          9
           \
            11

après la rotation :      12
                        /  \
                       9    15
                      / \
                     7   11</pre>
<p>Maintenant 9 a une hauteur de 2, 15 une hauteur de 1 : le déséquilibre de 12 vaut 1. L'arbre est un AVL.</p></div>
<div class="fil"><b>Fil rouge : le cas de la double rotation</b>
<p>On insère seulement 12, 7, puis 9. 12 a un déséquilibre de +2, et son fils gauche 7 penche à droite (−1) : rotation gauche sur 7 (9 monte au-dessus de 7), puis rotation droite sur 12. Résultat : 9 à la racine, 7 à gauche, 12 à droite.</p></div>
<div class="memo"><b>À retenir</b><ul>
<li>Déséquilibre = hauteur gauche − hauteur droite ; dans un AVL il reste entre −1 et 1.</li>
<li>+2 : rotation droite (précédée d'une rotation gauche du fils gauche s'il penche à droite).</li>
<li>−2 : rotation gauche (précédée d'une rotation droite du fils droit s'il penche à gauche).</li>
<li>Après une rotation, on met à jour la hauteur du nœud descendu, puis celle du nœud monté.</li>
<li>Piège du cours : dans le cas −2, le code du cours regarde le mauvais fils. Il faut regarder <code>ceci-&gt;la_droite</code>.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-sda-avl-hauteur">Exercices : AVL</a></div>`},

{ id: 's-barbre', titre: '13. Les B-arbres (en bref)', html: H`
<p>Un <b>B-arbre</b> est un autre moyen de rester équilibré : chaque nœud contient <b>plusieurs clés</b> triées, et un nœud de k clés a k + 1 fils. Pour un B-arbre d'ordre 2 (au sens du cours), chaque nœud sauf la racine contient entre 2 et 4 clés. Les clés d'un nœud découpent les valeurs en intervalles : avec les clés 10, 20, 30, on a quatre fils pour &lt; 10, entre 10 et 20, entre 20 et 30, et &gt; 30.</p>
<p>On insère toujours dans une <b>feuille</b>. Si elle déborde (5 clés), elle <b>éclate</b> : elle se coupe en deux nœuds de 2 clés, et la clé du milieu <b>monte</b> dans le père. Si le père déborde à son tour, il éclate aussi. Quand la racine éclate, une nouvelle racine apparaît : le B-arbre grandit <b>par le haut</b>, et toutes ses feuilles restent à la même profondeur.</p>
<div class="fil"><b>Fil rouge : les scores 7, 9, 11, 12, 15 puis 13</b>
<pre class="scheme">feuille pleine : [7 9 11 12 15]  → 5 clés, ça déborde
éclatement     :      [11]
                     /    \
                [7 9]    [12 15]
insérer 13     :      [11]
                     /    \
                [7 9]    [12 13 15]</pre></div>
<div class="memo"><b>À retenir</b><ul>
<li>B-arbre : plusieurs clés par nœud, k clés → k + 1 fils.</li>
<li>Un nœud trop plein éclate et sa clé du milieu monte ; l'arbre grandit par la racine.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-sda-avl-quiz">Questions : AVL et B-arbres</a></div>`},

{ id: 's-generique', titre: '14. Le code générique : void* et pointeurs de fonction', html: H`
<p>Jusqu'ici, une liste d'<code>int</code> et une liste de noms demandaient deux codes différents. Le C permet d'écrire un code <b>générique</b> avec <code>void*</code> : « une adresse de n'importe quoi ». Comme le C ne sait pas ce qu'il y a derrière, on lui donne en plus la <b>taille</b> d'un élément (<code>sizeof</code>) et, si besoin, une <b>fonction</b> qui sait le traiter (afficher, comparer).</p>
<pre><code class="c">void echanger_generique(void* a, void* b, size_t taille){
    char temporaire[taille];          // une zone de la bonne taille
    memcpy(temporaire, a, taille);    // copie octet par octet (string.h)
    memcpy(a, b, taille);
    memcpy(b, temporaire, taille);
}</code></pre>
<div class="fil"><b>Fil rouge : un seul échange pour tout</b>
<p>La même fonction échange les scores de NAT et LEO (<code>echanger_generique(&amp;s1, &amp;s2, sizeof(int))</code>) et échange deux joueurs complets (<code>echanger_generique(&amp;j1, &amp;j2, sizeof(t_joueur))</code>). C'est la version générique de la fonction <code>echanger</code> du chapitre 2.</p></div>
<p>Pour afficher un tableau générique, on passe une fonction d'affichage : <code>void afficher_tableau(void* t, int n, size_t taille, void (*afficher)(void*))</code>. L'adresse de la case i se calcule avec <code>(char*)t + i * taille</code> (on passe par <code>char*</code> pour avancer octet par octet).</p>
<div class="memo"><b>À retenir</b><ul>
<li><code>void*</code> = adresse de n'importe quoi ; on ne peut pas faire <code>*</code> dessus directement.</li>
<li>Générique = <code>void*</code> + la taille d'un élément + une fonction qui sait le traiter.</li>
<li>Case i d'un tableau générique : <code>(char*)t + i * taille</code>.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-sda-gen-echanger">Exercices : générique</a></div>`},

{ id: 's-sujet', titre: '15. Le sujet « compétition » : tout ensemble', html: H`
<p>Le sujet d'examen rassemble presque tout le cours : un <b>enum</b> pour l'état de la compétition, des <b>structures</b> manipulées par adresse, un <b>tableau dynamique</b> d'adresses (le stock), un <b>arbre binaire</b> construit récursivement, et des <b>parcours</b>.</p>
<p>Chaque match est un <b>affrontement</b> : un nœud de l'arbre. Ses deux fils sont les affrontements d'où viennent ses deux joueurs ; les feuilles sont les places du premier tour. Le vainqueur de la racine est le vainqueur du tournoi.</p>
<pre><code class="c">typedef struct s_affrontement{
    int le_numero_affrontement;
    t_competiteur le_vainqueur;            // un nom (char*), NULL au départ
    struct s_affrontement* le_joueur_A;    // fils gauche
    struct s_affrontement* le_joueur_B;    // fils droit
}t_affrontement;</code></pre>
<div class="fil"><b>Fil rouge : le tournoi en 2 tours</b>
<p>Avec 2 tours, il y a 2<sup>2</sup> = 4 places au premier tour, et 2<sup>3</sup> − 1 = 7 affrontements en tout (un arbre parfait de hauteur 3). <code>nouveau_arbre</code> construit d'abord l'arbre du joueur A, puis celui du joueur B, puis l'affrontement qui les oppose, et le numérote dans le stock :</p>
<pre class="scheme">               finale (6)
             /          \
      demi (2)            demi (5)
      /     \             /     \
  place 0  place 1    place 3  place 4
   NAT       LEO        SAM      JOE</pre>
<p>NAT bat LEO, SAM bat JOE, puis NAT bat SAM en finale : le vainqueur de l'affrontement 6 est NAT, et le mode passe de OUVERTE à FERMEE (inscriptions closes) puis à TERMINEE.</p></div>
<p>Méthode pour l'examen : lis toutes les annexes d'abord ; repère les types (<code>t_</code>, <code>a_</code>), les fonctions déjà écrites, et le schéma initialiser/finaliser ; pour chaque fonction demandée, écris d'abord le cas de base (arbre vide, liste vide, tableau plein) ; pour chaque <code>malloc</code>, note où sera son <code>free</code>.</p>
<div class="memo"><b>À retenir</b><ul>
<li>Arbre des matchs : un nœud = un affrontement, ses fils = d'où viennent les deux joueurs.</li>
<li>Avec N tours : 2<sup>N</sup> places, 2<sup>N+1</sup> − 1 affrontements.</li>
<li>On construit récursivement : A, puis B, puis le nœud qui les relie.</li></ul></div>
<div class="goto"><a class="btn pri" href="#ex-sda-exam-quiz">Exercices : le sujet compétition</a></div>`},

{ id: 's-recap', titre: 'Récapitulatif : tout ce qu\'il faut retenir', html: H`
<p>Relis cette liste avant l'examen. Chaque ligne renvoie à un chapitre ; si une ligne ne te parle pas, relis le chapitre et refais ses exercices.</p>
<div class="memo"><b>Les bases (chapitres 1 à 6)</b><ul>
<li>Tableau de n cases : indices 0 à n − 1, on passe toujours la taille.</li>
<li>Récursivité : un cas de base, puis un appel sur plus petit.</li>
<li><code>&amp;x</code> = adresse ; <code>*p</code> = contenu ; pour modifier une variable dans une fonction, on passe son adresse.</li>
<li>Chaîne = tableau de char terminé par <code>'\0'</code> ; longueur + 1 cases.</li>
<li><code>malloc</code> réserve, <code>free</code> rend : un pour un. Après <code>free</code>, <code>p = NULL</code>.</li>
<li><code>.</code> avec une structure, <code>-&gt;</code> avec une adresse de structure.</li>
<li><code>initialiser</code> prépare, <code>finaliser</code> libère ; <code>ceci</code> = l'adresse de la structure.</li>
<li>Grille : un malloc pour les lignes, un par ligne ; on libère dans l'ordre inverse.</li></ul></div>
<div class="memo"><b>Les structures linéaires (chapitres 7 et 8)</b><ul>
<li>Liste : maillons + <code>le_suivant</code> ; fin = <code>NULL</code>.</li>
<li>Changer la tête : on passe l'adresse de la tête (<code>a_maillon*</code>).</li>
<li>Avant de libérer un maillon, on garde son suivant.</li>
<li>Pile = LIFO (même côté) ; file = FIFO (tête et queue).</li></ul></div>
<div class="memo"><b>Les arbres (chapitres 9 à 13)</b><ul>
<li>Toute fonction d'arbre : cas <code>NULL</code>, puis gauche et droite.</li>
<li>Préfixe (racine d'abord), infixe (au milieu), postfixe (à la fin) ; largeur = une file.</li>
<li>Club : préfixe NAT LEO JOE MAC SAM BOB ZOE ; largeur NAT LEO SAM JOE MAC BOB ZOE.</li>
<li>ABO : à gauche ≤, à droite &gt; ; infixe = trié ; suppression : max du sous-arbre gauche.</li>
<li>AVL : déséquilibre entre −1 et 1, sinon rotation (simple ou double).</li>
<li>B-arbre : plusieurs clés par nœud, éclatement, grandit par la racine.</li></ul></div>
<div class="memo"><b>Générique et examen (chapitres 14 et 15)</b><ul>
<li><code>void*</code> + taille + fonction de traitement.</li>
<li>Arbre des matchs : N tours, 2<sup>N+1</sup> − 1 affrontements ; on construit A, B puis le nœud.</li></ul></div>`},

{ id: 's-erreurs', titre: 'Les erreurs à connaître dans les documents du cours', html: H`
<p>En analysant les documents, quelques erreurs sont apparues. Les exercices du site utilisent les versions corrigées ; garde ces remarques en tête si tu relis les originaux :</p>
<ul>
<li><b><code>p_fifo_contraint</code></b> : la fonction <code>supprimer</code> retire la dernière valeur ajoutée. Malgré son nom, elle se comporte comme une <b>pile</b> (LIFO), pas comme une file. (Exercice <a href="#ex-sda-pile-file-quiz">LIFO ou FIFO ?</a>)</li>
<li><b>AVL, rééquilibrage</b> : dans le cas d'un déséquilibre de −2, le code teste le déséquilibre du mauvais fils ; il faut tester <code>ceci-&gt;la_droite</code>. (Exercice <a href="#ex-sda-avl-reequilibrer">rééquilibrer un nœud</a>)</li>
<li><b><code>afficher_avl</code></b> : l'affichage de la valeur est placé dans la boucle qui affiche l'indentation, ce qui répète la valeur. Il faut l'afficher une seule fois, après la boucle. (Exercice <a href="#ex-sda-arbre-afficher">affichage indenté</a>)</li>
<li><b><code>finaliser_arbre_binaire</code></b> : il manque <code>*ceci = NULL;</code> après le <code>free</code>, ce qui laisse l'appelant avec un pointeur vers une zone libérée. (Exercice <a href="#ex-sda-arbre-liberer">libérer un arbre</a>)</li>
<li><b>Sujet parcoureur</b> : <code>inserer_parcourueur</code> contient une faute de frappe dans son nom.</li></ul>`},
]};
})(typeof window !== 'undefined' ? window : globalThis);
