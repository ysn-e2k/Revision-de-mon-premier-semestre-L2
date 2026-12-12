/* Exercices de Structures de données : niveaux 6 à 10 */
(function (G) {
const R = (s, ...v) => String.raw(s, ...v).replace(/\$\\\{/g, '${').replace(/\\`/g, '`');
const M = body => `int main(void){\n${body}\n    return 0;\n}`;
const INC = '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n';
const X = G.EXOS.sda.exos;

/* ======================= Niveau 6 : piles et files ======================= */
const PILE = INC + R`
#define TAILLE_PILE 100

typedef struct s_pile{
    int les_valeurs[TAILLE_PILE];
    int le_nb_valeurs;
}t_pile;
`;
X.push({
  id: 'sda-pile', niveau: 5, diff: 2, type: 'c', titre: 'Pile dans un tableau',
  prelude: PILE,
  consigne: R`<p>Une <b>pile</b> fonctionne comme une pile d'assiettes : on pose (on <b>empile</b>) sur le dessus, et on retire (on <b>dépile</b>) aussi par le dessus. Le dernier arrivé est le premier sorti : c'est le principe <b>LIFO</b> (Last In, First Out).</p>
<p>Avec un tableau, on range les valeurs de la case 0 vers le haut ; <code>le_nb_valeurs</code> indique combien de cases sont occupées. Le sommet est donc la case <code>le_nb_valeurs - 1</code>.</p>
<p>Écris :</p><ul>
<li><code>void initialiser_pile(t_pile* ceci)</code> : pile vide ;</li>
<li><code>int est_vide_pile(const t_pile* ceci)</code> : 1 si vide, 0 sinon ;</li>
<li><code>int empiler(t_pile* ceci, int valeur)</code> : ajoute au sommet et renvoie 1, ou renvoie 0 si la pile est pleine (<code>TAILLE_PILE</code> valeurs) ;</li>
<li><code>int sommet_pile(const t_pile* ceci)</code> : la valeur du sommet (pile non vide) ;</li>
<li><code>int depiler(t_pile* ceci)</code> : retire le sommet et renvoie sa valeur (pile non vide).</li></ul>`,
  exemple: { code: R`t_pile p;
initialiser_pile(&p);
empiler(&p, 1);
empiler(&p, 2);
empiler(&p, 3);
printf("%d ", depiler(&p));
printf("%d\n", sommet_pile(&p));`, sortie: '3 2' },
  depart: R`void initialiser_pile(t_pile* ceci){

}

int est_vide_pile(const t_pile* ceci){
    return 1;
}

int empiler(t_pile* ceci, int valeur){
    return 0;
}

int sommet_pile(const t_pile* ceci){
    return 0;
}

int depiler(t_pile* ceci){
    return 0;
}
`,
  solution: R`void initialiser_pile(t_pile* ceci){
    ceci->le_nb_valeurs = 0;
}

int est_vide_pile(const t_pile* ceci){
    return ceci->le_nb_valeurs == 0;
}

int empiler(t_pile* ceci, int valeur){
    if (ceci->le_nb_valeurs == TAILLE_PILE){
        return 0;
    }
    ceci->les_valeurs[ceci->le_nb_valeurs] = valeur;
    ceci->le_nb_valeurs++;
    return 1;
}

int sommet_pile(const t_pile* ceci){
    return ceci->les_valeurs[ceci->le_nb_valeurs - 1];
}

int depiler(t_pile* ceci){
    ceci->le_nb_valeurs--;
    return ceci->les_valeurs[ceci->le_nb_valeurs];
}
`,
  indices: [
    R`<p>Tout tourne autour de <code>le_nb_valeurs</code> : c'est à la fois le nombre de valeurs et l'indice de la <b>prochaine case libre</b>.</p>`,
    R`<p>Empiler : écrire dans la case <code>le_nb_valeurs</code>, puis augmenter <code>le_nb_valeurs</code>. Dépiler : faire l'inverse (diminuer, puis lire la case).</p>`,
    R`<pre><code class="c">int empiler(t_pile* ceci, int valeur){
    if (ceci-&gt;le_nb_valeurs == TAILLE_PILE){
        return 0;
    }
    ceci-&gt;les_valeurs[ceci-&gt;le_nb_valeurs] = valeur;
    ...
}</code></pre>`,
  ],
  tests: [
    { nom: 'exemple', main: M(`    t_pile p;\n    initialiser_pile(&p);\n    empiler(&p, 1);\n    empiler(&p, 2);\n    empiler(&p, 3);\n    printf("%d ", depiler(&p));\n    printf("%d\\n", sommet_pile(&p));`), attendu: '3 2\n' },
    { nom: 'vide ou pas', main: M(`    t_pile p;\n    initialiser_pile(&p);\n    printf("%d ", est_vide_pile(&p));\n    empiler(&p, 8);\n    printf("%d ", est_vide_pile(&p));\n    depiler(&p);\n    printf("%d\\n", est_vide_pile(&p));`), attendu: '1 0 1\n' },
    { nom: 'ordre LIFO', main: M(`    t_pile p;\n    initialiser_pile(&p);\n    for (int i = 1; i <= 5; i++){\n        empiler(&p, i * 10);\n    }\n    while (!est_vide_pile(&p)){\n        printf("%d ", depiler(&p));\n    }\n    printf("\\n");`), attendu: '50 40 30 20 10 \n' },
    { nom: 'pile pleine', main: M(`    t_pile p;\n    initialiser_pile(&p);\n    int ok = 0;\n    for (int i = 0; i < 105; i++){\n        ok = ok + empiler(&p, i);\n    }\n    printf("%d %d\\n", ok, sommet_pile(&p));`), attendu: '100 99\n' },
  ],
});
X.push({
  id: 'sda-parentheses', niveau: 5, diff: 3, type: 'c', titre: 'Parenthèses bien équilibrées',
  prelude: INC + R`
typedef struct s_pile_car{
    char les_valeurs[100];
    int le_nb_valeurs;
}t_pile_car;

void initialiser_pile_car(t_pile_car* ceci){ ceci->le_nb_valeurs = 0; }
int est_vide_pile_car(const t_pile_car* ceci){ return ceci->le_nb_valeurs == 0; }
void empiler_car(t_pile_car* ceci, char c){ ceci->les_valeurs[ceci->le_nb_valeurs++] = c; }
char depiler_car(t_pile_car* ceci){ return ceci->les_valeurs[--ceci->le_nb_valeurs]; }
`,
  consigne: R`<p>Une expression est <b>bien parenthésée</b> si chaque <code>(</code>, <code>[</code> ou <code>{</code> est refermé par le bon caractère, dans le bon ordre : <code>{a[b(c)]}</code> est correct, <code>(]</code> et <code>([)]</code> ne le sont pas.</p>
<p>La pile est l'outil idéal : à chaque ouvrante, on l'empile ; à chaque fermante, on dépile et on vérifie que l'ouvrante dépilée correspond. À la fin, la pile doit être vide.</p>
<p>Avec la pile de caractères fournie, écris <code>int est_bien_parenthesee(const char* s)</code> qui renvoie 1 ou 0. Les autres caractères sont ignorés.</p>`,
  exemple: { code: R`printf("%d %d %d\n", est_bien_parenthesee("{a[b(c)]}"),
       est_bien_parenthesee("([)]"), est_bien_parenthesee("(("));`, sortie: '1 0 0' },
  depart: R`int est_bien_parenthesee(const char* s){
    return 1;
}
`,
  solution: R`int est_bien_parenthesee(const char* s){
    t_pile_car p;
    initialiser_pile_car(&p);
    for (int i = 0; s[i] != '\0'; i++){
        char c = s[i];
        if (c == '(' || c == '[' || c == '{'){
            empiler_car(&p, c);
        }
        else if (c == ')' || c == ']' || c == '}'){
            if (est_vide_pile_car(&p)){
                return 0;
            }
            char o = depiler_car(&p);
            if ((c == ')' && o != '(') || (c == ']' && o != '[') || (c == '}' && o != '{')){
                return 0;
            }
        }
    }
    return est_vide_pile_car(&p);
}
`,
  indices: [
    R`<p>Parcours la chaîne caractère par caractère avec une boucle qui s'arrête sur <code>'\0'</code>. Déclare une pile locale <code>t_pile_car p;</code> et initialise-la.</p>`,
    R`<p>Trois façons d'échouer : une fermante alors que la pile est vide ; une fermante qui ne correspond pas à l'ouvrante dépilée ; des ouvrantes restées dans la pile à la fin.</p>`,
    R`<pre><code class="c">if (c == '(' || c == '[' || c == '{'){
    empiler_car(&amp;p, c);
}
else if (c == ')' || c == ']' || c == '}'){
    if (est_vide_pile_car(&amp;p)){
        return 0;
    }
    char o = depiler_car(&amp;p);
    // vérifier que o correspond à c
}</code></pre>`,
  ],
  tests: [
    { nom: 'exemple', main: M(`    printf("%d %d %d\\n", est_bien_parenthesee("{a[b(c)]}"), est_bien_parenthesee("([)]"), est_bien_parenthesee("(("));`), attendu: '1 0 0\n' },
    { nom: 'fermante en trop', main: M(`    printf("%d %d\\n", est_bien_parenthesee("())"), est_bien_parenthesee(")("));`), attendu: '0 0\n' },
    { nom: 'code C', main: M(`    printf("%d\\n", est_bien_parenthesee("int main(void){ if (t[i] > 0) { f(t[0]); } }"));\n    printf("%d\\n", est_bien_parenthesee("printf(\\"%d\\", t[i);"));`), attendu: '1\n0\n' },
    { nom: 'vide', main: M(`    printf("%d\\n", est_bien_parenthesee(""));`), attendu: '1\n' },
  ],
});
X.push({
  id: 'sda-file', niveau: 5, diff: 3, type: 'c', titre: 'File avec des maillons',
  prelude: INC + R`
typedef struct s_maillon{
    int la_valeur;
    struct s_maillon* le_suivant;
}t_maillon;

typedef t_maillon* a_maillon;

typedef struct s_file{
    a_maillon la_tete;
    a_maillon la_queue;
}t_file;
`, fuites: true,
  consigne: R`<p>Une <b>file</b> fonctionne comme une file d'attente : on entre par la queue (<b>enfiler</b>) et on sort par la tête (<b>défiler</b>). Premier arrivé, premier servi : <b>FIFO</b> (First In, First Out).</p>
<p>On garde deux pointeurs : <code>la_tete</code> (premier maillon, celui qui sortira) et <code>la_queue</code> (dernier maillon, derrière lequel on ajoute). Ainsi on ajoute sans parcourir toute la liste.</p>
<p>Écris <code>initialiser_file</code>, <code>est_vide_file</code> (1 ou 0), <code>enfiler(t_file* ceci, int valeur)</code>, <code>int defiler(t_file* ceci)</code> (file non vide : retire la tête et renvoie sa valeur) et <code>finaliser_file</code> (libère tout ce qui reste).</p>`,
  exemple: { code: R`t_file f;
initialiser_file(&f);
enfiler(&f, 1);
enfiler(&f, 2);
enfiler(&f, 3);
printf("%d ", defiler(&f));
printf("%d\n", defiler(&f));
finaliser_file(&f);`, sortie: '1 2' },
  depart: R`void initialiser_file(t_file* ceci){

}

int est_vide_file(const t_file* ceci){
    return 1;
}

void enfiler(t_file* ceci, int valeur){

}

int defiler(t_file* ceci){
    return 0;
}

void finaliser_file(t_file* ceci){

}
`,
  solution: R`void initialiser_file(t_file* ceci){
    ceci->la_tete = NULL;
    ceci->la_queue = NULL;
}

int est_vide_file(const t_file* ceci){
    return ceci->la_tete == NULL;
}

void enfiler(t_file* ceci, int valeur){
    a_maillon nouveau = malloc(sizeof(t_maillon));
    nouveau->la_valeur = valeur;
    nouveau->le_suivant = NULL;
    if (ceci->la_tete == NULL){
        ceci->la_tete = nouveau;
    }
    else{
        ceci->la_queue->le_suivant = nouveau;
    }
    ceci->la_queue = nouveau;
}

int defiler(t_file* ceci){
    a_maillon premier = ceci->la_tete;
    int valeur = premier->la_valeur;
    ceci->la_tete = premier->le_suivant;
    if (ceci->la_tete == NULL){
        ceci->la_queue = NULL;
    }
    free(premier);
    return valeur;
}

void finaliser_file(t_file* ceci){
    while (!est_vide_file(ceci)){
        defiler(ceci);
    }
}
`,
  indices: [
    R`<p>Enfiler : le nouveau maillon est toujours le dernier (son suivant vaut <code>NULL</code>) et devient <code>la_queue</code>. Si la file était vide, il devient aussi <code>la_tete</code> ; sinon on l'accroche derrière l'ancienne queue.</p>`,
    R`<p>Défiler : garde la valeur du premier maillon, avance <code>la_tete</code>, libère l'ancien premier. Si la file devient vide, remets aussi <code>la_queue</code> à <code>NULL</code>. Finaliser = défiler tant que ce n'est pas vide.</p>`,
    R`<pre><code class="c">void enfiler(t_file* ceci, int valeur){
    a_maillon nouveau = malloc(sizeof(t_maillon));
    nouveau-&gt;la_valeur = valeur;
    nouveau-&gt;le_suivant = NULL;
    if (ceci-&gt;la_tete == NULL){
        ceci-&gt;la_tete = nouveau;
    }
    else{
        ...
    }
    ceci-&gt;la_queue = nouveau;
}</code></pre>`,
  ],
  tests: [
    { nom: 'exemple', main: M(`    t_file f;\n    initialiser_file(&f);\n    enfiler(&f, 1);\n    enfiler(&f, 2);\n    enfiler(&f, 3);\n    printf("%d ", defiler(&f));\n    printf("%d\\n", defiler(&f));\n    finaliser_file(&f);`), attendu: '1 2\n' },
    { nom: 'ordre FIFO', main: M(`    t_file f;\n    initialiser_file(&f);\n    for (int i = 1; i <= 5; i++){\n        enfiler(&f, i);\n    }\n    while (!est_vide_file(&f)){\n        printf("%d ", defiler(&f));\n    }\n    printf("\\n");`), attendu: '1 2 3 4 5 \n' },
    { nom: 'vider puis réutiliser', main: M(`    t_file f;\n    initialiser_file(&f);\n    enfiler(&f, 7);\n    defiler(&f);\n    printf("%d ", est_vide_file(&f));\n    enfiler(&f, 8);\n    enfiler(&f, 9);\n    printf("%d ", defiler(&f));\n    printf("%d\\n", defiler(&f));`), attendu: '1 8 9\n' },
    { nom: 'finaliser sans fuite', main: M(`    t_file f;\n    initialiser_file(&f);\n    for (int i = 0; i < 50; i++){\n        enfiler(&f, i);\n    }\n    finaliser_file(&f);\n    printf("%d\\n", est_vide_file(&f));`), attendu: '1\n' },
  ],
});
X.push({
  id: 'sda-pile-file-quiz', niveau: 5, diff: 2, type: 'quiz', titre: 'LIFO ou FIFO ?',
  consigne: R`<p>Quelques questions pour vérifier que la différence entre pile et file est claire. La dernière reprend un piège présent dans le code du cours (<code>p_fifo_contraint</code>) : lis le code attentivement.</p>`,
  questions: [
    { q: 'On empile 1, puis 2, puis 3 dans une pile, puis on dépile une fois. Quelle valeur sort ?', choix: ['1', '2', '3'], bonne: 2, pourquoi: 'Pile = LIFO : le dernier entré (3) sort en premier.' },
    { q: 'On enfile 1, puis 2, puis 3 dans une file, puis on défile une fois. Quelle valeur sort ?', choix: ['1', '2', '3'], bonne: 0, pourquoi: 'File = FIFO : le premier entré (1) sort en premier.' },
    { q: 'Quelle structure utiliser pour annuler les dernières actions d\'un éditeur (Ctrl + Z) ?', choix: ['Une pile', 'Une file'], bonne: 0, pourquoi: 'On annule d\'abord la dernière action faite : c\'est du LIFO.' },
    { q: 'Quelle structure permet de parcourir un arbre « en largeur d\'abord » (niveau par niveau) ?', choix: ['Une pile', 'Une file'], bonne: 1, pourquoi: 'Les nœuds sont traités dans l\'ordre où on les a découverts : FIFO. C\'est le principe du parcoureur du sujet de décembre 2024.' },
    { q: 'Cette « file » est rangée dans un tableau. Sa fonction <code>supprimer</code> respecte-t-elle le principe FIFO ?', code: R`void ajouter(t_file_tab* ceci, int v){
    ceci->les_valeurs[ceci->le_nb] = v;
    ceci->le_nb++;
}

int supprimer(t_file_tab* ceci){
    ceci->le_nb--;
    return ceci->les_valeurs[ceci->le_nb];
}`, choix: ['Oui, elle retire la première valeur ajoutée', 'Non, elle retire la dernière valeur ajoutée : c\'est une pile (LIFO)'], bonne: 1, pourquoi: 'Elle lit la case <code>le_nb - 1</code>, la plus récente. Pour une vraie file, il faut retirer la case 0 (et décaler), ou garder un indice de tête.' },
  ],
  indices: [
    R`<p>LIFO = Last In, First Out (dernier entré, premier sorti). FIFO = First In, First Out (premier entré, premier sorti).</p>`,
    R`<p>Une pile d'assiettes est LIFO ; une file d'attente à la boulangerie est FIFO. Le parcours en largeur traite les nœuds dans leur ordre de découverte.</p>`,
    R`<p>Pour la dernière question, regarde quelle case est lue par <code>supprimer</code> : celle qui vient d'être écrite par le dernier <code>ajouter</code>, ou la toute première ?</p>`,
  ],
});

/* ======================= Niveau 7 : arbres binaires ======================= */
const NOEUD = INC + R`
typedef char* t_element;

typedef struct s_noeud{
    t_element l_etiquette;
    struct s_noeud* la_gauche;
    struct s_noeud* la_droite;
}t_noeud;

typedef t_noeud* a_noeud;
`;
const N_OK = R`
a_noeud nouveau_noeud(t_element etiquette, a_noeud gauche, a_noeud droite){
    a_noeud n = malloc(sizeof(t_noeud));
    n->l_etiquette = etiquette;
    n->la_gauche = gauche;
    n->la_droite = droite;
    return n;
}

a_noeud nouveau_feuille(t_element etiquette){
    return nouveau_noeud(etiquette, NULL, NULL);
}

int est_feuille(a_noeud ceci){
    return ceci != NULL && ceci->la_gauche == NULL && ceci->la_droite == NULL;
}
`;
const N_LIB = R`
void liberer_arbre(a_noeud* ceci){
    if (*ceci == NULL){
        return;
    }
    liberer_arbre(&(*ceci)->la_gauche);
    liberer_arbre(&(*ceci)->la_droite);
    free(*ceci);
    *ceci = NULL;
}
`;
const N_EX = R`
/* NAT
   ├── LEO
   │   ├── JOE
   │   └── MAC
   └── SAM
       ├── BOB
       └── ZOE      */
a_noeud arbre_exemple(void){
    return nouveau_noeud("NAT",
               nouveau_noeud("LEO", nouveau_feuille("JOE"), nouveau_feuille("MAC")),
               nouveau_noeud("SAM", nouveau_feuille("BOB"), nouveau_feuille("ZOE")));
}

/* LEO -> gauche : EVA -> droite : JOE (un arbre en « peigne ») */
a_noeud arbre_peigne(void){
    return nouveau_noeud("LEO", nouveau_noeud("EVA", NULL, nouveau_feuille("JOE")), NULL);
}
`;
const NM = body => M(`    a_noeud a = arbre_exemple();\n    a_noeud p = arbre_peigne();\n    a_noeud v = NULL;\n${body}\n    liberer_arbre(&a);\n    liberer_arbre(&p);`);
X.push({
  id: 'sda-noeud', niveau: 6, diff: 2, type: 'c', titre: 'Créer des nœuds',
  prelude: NOEUD, cache: N_LIB, fuites: true,
  consigne: R`<p>Un <b>arbre binaire</b> est fait de <b>nœuds</b>. Chaque nœud a une étiquette et deux fils, <code>la_gauche</code> et <code>la_droite</code>, qui sont eux-mêmes des arbres (ou <code>NULL</code> pour un arbre vide). Un nœud sans fils est une <b>feuille</b>. Le nœud du haut est la <b>racine</b>.</p>
<p>Comme dans l'annexe <code>p_noeud.h</code> du sujet de décembre 2024, écris :</p><ul>
<li><code>a_noeud nouveau_noeud(t_element etiquette, a_noeud gauche, a_noeud droite)</code> : réserve un nœud, remplit ses trois champs et renvoie son adresse ;</li>
<li><code>a_noeud nouveau_feuille(t_element etiquette)</code> : un nœud sans fils (réutilise la fonction précédente) ;</li>
<li><code>int est_feuille(a_noeud ceci)</code> : 1 si <code>ceci</code> est un nœud sans fils, 0 sinon (et 0 pour un arbre vide).</li></ul>
<p>Ici <code>t_element</code> est une chaîne (<code>char*</code>) : les étiquettes sont des prénoms de trois lettres.</p>`,
  exemple: { code: R`a_noeud a = nouveau_noeud("NAT", nouveau_feuille("LEO"), nouveau_feuille("SAM"));
printf("%s %s %s\n", a->l_etiquette, a->la_gauche->l_etiquette, a->la_droite->l_etiquette);
printf("%d %d\n", est_feuille(a), est_feuille(a->la_gauche));`, sortie: 'NAT LEO SAM\n0 1' },
  depart: R`a_noeud nouveau_noeud(t_element etiquette, a_noeud gauche, a_noeud droite){
    return NULL;
}

a_noeud nouveau_feuille(t_element etiquette){
    return NULL;
}

int est_feuille(a_noeud ceci){
    return 0;
}
`,
  solution: N_OK.trim() + '\n',
  indices: [
    R`<p>C'est le même travail que pour un maillon : <code>malloc(sizeof(t_noeud))</code>, puis remplir les champs avec <code>-&gt;</code>.</p>`,
    R`<p>Une feuille est un nœud dont les deux fils valent <code>NULL</code> : <code>nouveau_feuille(e)</code> peut simplement renvoyer <code>nouveau_noeud(e, NULL, NULL)</code>.</p>`,
    R`<pre><code class="c">int est_feuille(a_noeud ceci){
    return ceci != NULL &amp;&amp; ceci-&gt;la_gauche == NULL &amp;&amp; ...;
}</code></pre>`,
  ],
  tests: [
    { nom: 'exemple', main: M(`    a_noeud a = nouveau_noeud("NAT", nouveau_feuille("LEO"), nouveau_feuille("SAM"));\n    printf("%s %s %s\\n", a->l_etiquette, a->la_gauche->l_etiquette, a->la_droite->l_etiquette);\n    printf("%d %d\\n", est_feuille(a), est_feuille(a->la_gauche));\n    liberer_arbre(&a);`), attendu: 'NAT LEO SAM\n0 1\n' },
    { nom: 'feuille', main: M(`    a_noeud f = nouveau_feuille("JOE");\n    printf("%s %s %s\\n", f->l_etiquette, f->la_gauche == NULL ? "NULL" : "?", f->la_droite == NULL ? "NULL" : "?");\n    liberer_arbre(&f);`), attendu: 'JOE NULL NULL\n' },
    { nom: 'arbre vide et un seul fils', main: M(`    a_noeud a = nouveau_noeud("EVA", NULL, nouveau_feuille("BOB"));\n    printf("%d %d %d\\n", est_feuille(NULL), est_feuille(a), est_feuille(a->la_droite));\n    liberer_arbre(&a);`), attendu: '0 0 1\n' },
  ],
});
X.push({
  id: 'sda-arbre-taille', niveau: 6, diff: 2, type: 'c', titre: 'Taille et hauteur',
  prelude: NOEUD + N_OK + N_EX, cache: N_LIB, fuites: true,
  consigne: R`<p>Presque tout se fait récursivement sur un arbre : on traite la racine, puis on rappelle la fonction sur le fils gauche et sur le fils droit. Le cas de base est l'arbre vide (<code>NULL</code>).</p>
<ul><li><code>int taille(a_noeud ceci)</code> : le nombre de nœuds (0 pour un arbre vide) ;</li>
<li><code>int hauteur(a_noeud ceci)</code> : 0 pour un arbre vide, sinon 1 + la plus grande des hauteurs des deux fils. Une feuille a donc une hauteur de 1 (comme dans le cours AVL : un arbre équilibré de hauteur h a 2<sup>h</sup> − 1 nœuds).</li></ul>
<p>Deux arbres sont fournis : <code>arbre_exemple()</code> (7 nœuds, voir le dessin dans « Déjà fourni ») et <code>arbre_peigne()</code>.</p>`,
  exemple: { code: R`a_noeud a = arbre_exemple();
printf("%d %d\n", taille(a), hauteur(a));`, sortie: '7 3' },
  depart: R`int taille(a_noeud ceci){
    return 0;
}

int hauteur(a_noeud ceci){
    return 0;
}
`,
  solution: R`int taille(a_noeud ceci){
    if (ceci == NULL){
        return 0;
    }
    return 1 + taille(ceci->la_gauche) + taille(ceci->la_droite);
}

int hauteur(a_noeud ceci){
    if (ceci == NULL){
        return 0;
    }
    int hg = hauteur(ceci->la_gauche);
    int hd = hauteur(ceci->la_droite);
    if (hg > hd){
        return 1 + hg;
    }
    return 1 + hd;
}
`,
  indices: [
    R`<p>Commence les deux fonctions par <code>if (ceci == NULL) return 0;</code>. C'est le cas de base qui arrête la récursion.</p>`,
    R`<p>Taille d'un arbre = 1 (la racine) + taille du fils gauche + taille du fils droit. Pour la hauteur, calcule d'abord les hauteurs des deux fils dans deux variables, puis garde la plus grande.</p>`,
    R`<pre><code class="c">int hg = hauteur(ceci-&gt;la_gauche);
int hd = hauteur(ceci-&gt;la_droite);
if (hg &gt; hd){
    return 1 + hg;
}
return ...;</code></pre>`,
  ],
  explication: R`<p>Appeler <code>hauteur</code> deux fois sur chaque fils (une fois pour comparer, une fois pour renvoyer) donnerait le bon résultat mais un temps exponentiel : les variables <code>hg</code> et <code>hd</code> évitent ce gaspillage.</p>`,
  tests: [
    { nom: 'arbre exemple', main: NM(`    printf("%d %d\\n", taille(a), hauteur(a));`), attendu: '7 3\n' },
    { nom: 'peigne', main: NM(`    printf("%d %d\\n", taille(p), hauteur(p));`), attendu: '3 3\n' },
    { nom: 'vide et feuille', main: NM(`    a_noeud f = nouveau_feuille("BOB");\n    printf("%d %d %d %d\\n", taille(v), hauteur(v), taille(f), hauteur(f));\n    liberer_arbre(&f);`), attendu: '0 0 1 1\n' },
    { nom: 'sous-arbres', main: NM(`    printf("%d %d\\n", taille(a->la_gauche), hauteur(a->la_droite->la_droite));`), attendu: '3 1\n' },
  ],
});
X.push({
  id: 'sda-arbre-parcours', niveau: 6, diff: 3, type: 'c', titre: 'Parcours en profondeur',
  prelude: NOEUD + N_OK + N_EX, cache: N_LIB, fuites: true,
  consigne: R`<p>Un parcours en profondeur visite la racine et ses deux sous-arbres ; seul le <b>moment</b> où on affiche la racine change :</p>
<ul><li><b>préfixe</b> : racine, puis gauche, puis droite ;</li><li><b>infixe</b> : gauche, puis racine, puis droite ;</li><li><b>postfixe</b> : gauche, puis droite, puis racine.</li></ul>
<p>Écris <code>void afficher_prefixe(a_noeud ceci)</code>, <code>afficher_infixe</code> et <code>afficher_postfixe</code>. Chaque étiquette est affichée suivie d'un espace ; pas de retour à la ligne (les tests l'ajoutent).</p>`,
  exemple: { code: R`afficher_prefixe(arbre_exemple());`, sortie: 'NAT LEO JOE MAC SAM BOB ZOE ' },
  depart: R`void afficher_prefixe(a_noeud ceci){

}

void afficher_infixe(a_noeud ceci){

}

void afficher_postfixe(a_noeud ceci){

}
`,
  solution: R`void afficher_prefixe(a_noeud ceci){
    if (ceci == NULL){
        return;
    }
    printf("%s ", ceci->l_etiquette);
    afficher_prefixe(ceci->la_gauche);
    afficher_prefixe(ceci->la_droite);
}

void afficher_infixe(a_noeud ceci){
    if (ceci == NULL){
        return;
    }
    afficher_infixe(ceci->la_gauche);
    printf("%s ", ceci->l_etiquette);
    afficher_infixe(ceci->la_droite);
}

void afficher_postfixe(a_noeud ceci){
    if (ceci == NULL){
        return;
    }
    afficher_postfixe(ceci->la_gauche);
    afficher_postfixe(ceci->la_droite);
    printf("%s ", ceci->l_etiquette);
}
`,
  indices: [
    R`<p>Les trois fonctions commencent pareil : si l'arbre est vide, il n'y a rien à afficher, on fait <code>return;</code>.</p>`,
    R`<p>Chaque fonction contient exactement trois lignes utiles : un <code>printf</code> de l'étiquette et deux appels récursifs. Seul leur ordre change.</p>`,
    R`<pre><code class="c">void afficher_infixe(a_noeud ceci){
    if (ceci == NULL){
        return;
    }
    afficher_infixe(ceci-&gt;la_gauche);
    printf("%s ", ceci-&gt;l_etiquette);
    ...
}</code></pre>`,
  ],
  tests: [
    { nom: 'préfixe', main: NM(`    afficher_prefixe(a);\n    printf("\\n");`), attendu: 'NAT LEO JOE MAC SAM BOB ZOE \n' },
    { nom: 'infixe', main: NM(`    afficher_infixe(a);\n    printf("\\n");`), attendu: 'JOE LEO MAC NAT BOB SAM ZOE \n' },
    { nom: 'postfixe', main: NM(`    afficher_postfixe(a);\n    printf("\\n");`), attendu: 'JOE MAC LEO BOB ZOE SAM NAT \n' },
    { nom: 'peigne et vide', main: NM(`    afficher_prefixe(p);\n    printf("| ");\n    afficher_infixe(p);\n    printf("| ");\n    afficher_postfixe(p);\n    afficher_prefixe(v);\n    printf("\\n");`), attendu: 'LEO EVA JOE | EVA JOE LEO | JOE EVA LEO \n' },
  ],
});
X.push({
  id: 'sda-arbre-compter', niveau: 6, diff: 3, type: 'c', titre: 'Feuilles et occurrences',
  prelude: NOEUD + N_OK + N_EX, cache: N_LIB, fuites: true,
  consigne: R`<p>Écris deux fonctions récursives :</p><ul>
<li><code>int nb_feuilles(a_noeud ceci)</code> : le nombre de feuilles de l'arbre (<code>est_feuille</code> est fournie) ;</li>
<li><code>int nb_occurrences(a_noeud ceci, t_element quoi)</code> : le nombre de nœuds dont l'étiquette est égale à <code>quoi</code>.</li></ul>
<p>Les étiquettes sont des chaînes : on les compare avec <code>strcmp(a, b)</code>, qui renvoie 0 quand elles sont égales. <code>==</code> comparerait les adresses, pas le texte.</p>`,
  exemple: { code: R`printf("%d %d\n", nb_feuilles(arbre_exemple()), nb_occurrences(arbre_exemple(), "SAM"));`, sortie: '4 1' },
  depart: R`int nb_feuilles(a_noeud ceci){
    return 0;
}

int nb_occurrences(a_noeud ceci, t_element quoi){
    return 0;
}
`,
  solution: R`int nb_feuilles(a_noeud ceci){
    if (ceci == NULL){
        return 0;
    }
    if (est_feuille(ceci)){
        return 1;
    }
    return nb_feuilles(ceci->la_gauche) + nb_feuilles(ceci->la_droite);
}

int nb_occurrences(a_noeud ceci, t_element quoi){
    if (ceci == NULL){
        return 0;
    }
    int ici = 0;
    if (strcmp(ceci->l_etiquette, quoi) == 0){
        ici = 1;
    }
    return ici + nb_occurrences(ceci->la_gauche, quoi) + nb_occurrences(ceci->la_droite, quoi);
}
`,
  indices: [
    R`<p>Pour les feuilles, il y a deux cas de base : l'arbre vide (0 feuille) et la feuille elle-même (1).</p>`,
    R`<p>Pour les occurrences, regarde si la racine compte (1 ou 0), puis ajoute les occurrences des deux sous-arbres.</p>`,
    R`<pre><code class="c">int ici = 0;
if (strcmp(ceci-&gt;l_etiquette, quoi) == 0){
    ici = 1;
}
return ici + ...;</code></pre>`,
  ],
  tests: [
    { nom: 'feuilles', main: NM(`    printf("%d %d %d\\n", nb_feuilles(a), nb_feuilles(p), nb_feuilles(v));`), attendu: '4 1 0\n' },
    { nom: 'occurrences', main: NM(`    printf("%d %d %d\\n", nb_occurrences(a, "SAM"), nb_occurrences(a, "ZZZ"), nb_occurrences(v, "NAT"));`), attendu: '1 0 0\n' },
    { nom: 'doublons', main: NM(`    a_noeud d = nouveau_noeud("JOE", nouveau_feuille("JOE"), nouveau_noeud("ANA", nouveau_feuille("JOE"), NULL));\n    char nom[4] = "JOE";\n    printf("%d %d\\n", nb_occurrences(d, nom), nb_feuilles(d));\n    liberer_arbre(&d);`), attendu: '3 2\n' },
  ],
});
X.push({
  id: 'sda-arbre-afficher', niveau: 6, diff: 3, type: 'c', titre: 'Affichage indenté',
  prelude: NOEUD + N_OK + N_EX + R`
/* affiche <decalage> fois 4 espaces (dans le sujet : des tabulations) */
void afficher_decalage(int decalage){
    for (int i = 0; i < decalage; i++){
        printf("    ");
    }
}
`, cache: N_LIB, fuites: true,
  consigne: R`<p>Pour voir la forme d'un arbre, on affiche chaque nœud sur sa ligne, décalé vers la droite selon sa profondeur : la racine à 0, ses fils à 1, leurs fils à 2…</p>
<p>Écris <code>void afficher_indente(a_noeud ceci, int decalage)</code> qui, si l'arbre n'est pas vide, affiche le décalage (avec <code>afficher_decalage</code>, fournie), l'étiquette et un retour à la ligne, puis le sous-arbre gauche et le sous-arbre droit avec un décalage de plus.</p>`,
  exemple: { code: R`afficher_indente(arbre_exemple(), 0);`, sortie: 'NAT\n    LEO\n        JOE\n        MAC\n    SAM\n        BOB\n        ZOE' },
  depart: R`void afficher_indente(a_noeud ceci, int decalage){

}
`,
  solution: R`void afficher_indente(a_noeud ceci, int decalage){
    if (ceci == NULL){
        return;
    }
    afficher_decalage(decalage);
    printf("%s\n", ceci->l_etiquette);
    afficher_indente(ceci->la_gauche, decalage + 1);
    afficher_indente(ceci->la_droite, decalage + 1);
}
`,
  indices: [
    R`<p>C'est un parcours <b>préfixe</b> : on affiche la racine avant ses fils.</p>`,
    R`<p>Le décalage grandit de 1 à chaque descente : les appels récursifs reçoivent <code>decalage + 1</code>.</p>`,
    R`<pre><code class="c">afficher_decalage(decalage);
printf("%s\n", ceci-&gt;l_etiquette);
afficher_indente(ceci-&gt;la_gauche, ...);</code></pre>`,
  ],
  explication: R`<p>Le décalage s'affiche <b>une seule fois</b>, avant l'étiquette. Le code du cours (<code>afficher_avl</code>) plaçait l'affichage de la valeur à l'intérieur de la boucle d'indentation, ce qui répète la valeur autant de fois que la profondeur.</p>`,
  tests: [
    { nom: 'arbre exemple', main: NM(`    afficher_indente(a, 0);`), attendu: 'NAT\n    LEO\n        JOE\n        MAC\n    SAM\n        BOB\n        ZOE\n' },
    { nom: 'peigne décalé', main: NM(`    afficher_indente(p, 1);`), attendu: '    LEO\n        EVA\n            JOE\n' },
    { nom: 'vide', main: NM(`    afficher_indente(v, 0);\n    printf("fin\\n");`), attendu: 'fin\n' },
  ],
});
X.push({
  id: 'sda-arbre-liberer', niveau: 6, diff: 3, type: 'c', titre: 'Libérer un arbre',
  prelude: NOEUD + N_OK + N_EX, fuites: true,
  consigne: R`<p>Chaque nœud vient d'un <code>malloc</code>. Pour libérer un arbre, il faut libérer ses deux sous-arbres <b>avant</b> la racine (sinon on perd l'accès aux fils) : c'est un parcours <b>postfixe</b>.</p>
<p>Écris <code>void liberer_arbre(a_noeud* ceci)</code> qui libère tous les nœuds de <code>*ceci</code> et met <code>*ceci</code> à <code>NULL</code>.</p>
<p>Les étiquettes sont des chaînes écrites en dur (<code>"NAT"</code>) : elles ne viennent pas de <code>malloc</code>, il ne faut pas les libérer.</p>`,
  exemple: { code: R`a_noeud a = arbre_exemple();
liberer_arbre(&a);
printf("%s\n", a == NULL ? "NULL" : "pas NULL");`, sortie: 'NULL' },
  depart: R`void liberer_arbre(a_noeud* ceci){

}
`,
  solution: N_LIB.trim() + '\n',
  indices: [
    R`<p>Cas de base : si <code>*ceci</code> vaut <code>NULL</code>, il n'y a rien à faire.</p>`,
    R`<p>Les appels récursifs ont besoin de l'<b>adresse</b> du pointeur vers chaque fils : <code>&amp;(*ceci)-&gt;la_gauche</code> (l'adresse du champ <code>la_gauche</code> du nœud).</p>`,
    R`<pre><code class="c">liberer_arbre(&amp;(*ceci)-&gt;la_gauche);
liberer_arbre(&amp;(*ceci)-&gt;la_droite);
free(*ceci);
*ceci = NULL;</code></pre><p>Il manque le cas de base.</p>`,
  ],
  explication: R`<p>Le <code>*ceci = NULL</code> final est exactement ce qui manque dans <code>finaliser_arbre_binaire</code> du cours : sans lui, l'appelant garde un pointeur vers une zone libérée.</p>`,
  tests: [
    { nom: 'arbre exemple', main: M(`    a_noeud a = arbre_exemple();\n    liberer_arbre(&a);\n    printf("%s\\n", a == NULL ? "NULL" : "pas NULL");`), attendu: 'NULL\n' },
    { nom: 'peigne', main: M(`    a_noeud p = arbre_peigne();\n    liberer_arbre(&p);\n    printf("ok\\n");`), attendu: 'ok\n' },
    { nom: 'vide', main: M(`    a_noeud v = NULL;\n    liberer_arbre(&v);\n    printf("ok\\n");`), attendu: 'ok\n' },
    { nom: 'un sous-arbre seulement', main: M(`    a_noeud a = arbre_exemple();\n    liberer_arbre(&a->la_gauche);\n    printf("%s %d\\n", a->la_gauche == NULL ? "NULL" : "pas NULL", est_feuille(a->la_droite->la_droite));\n    liberer_arbre(&a);`), attendu: 'NULL 1\n' },
  ],
});
X.push({
  id: 'sda-parcoureur-quiz', niveau: 6, diff: 2, type: 'quiz', titre: 'Sujet 2024 : le parcoureur (questions)',
  consigne: R`<p>Le sujet de décembre 2024 construit un <b>parcoureur en largeur</b> : une file de positions (des maillons qui pointent vers des nœuds de l'arbre). On consomme la position du début, et on ajoute à la fin les positions de ses fils.</p>
<p>Arbre utilisé : <code>NAT</code> a pour fils <code>LEO</code> et <code>SAM</code> ; <code>LEO</code> a pour fils <code>JOE</code> et <code>MAC</code> ; <code>SAM</code> a pour fils <code>BOB</code> et <code>ZOE</code>.</p>`,
  questions: [
    { q: 'Quelle bibliothèque inclure pour utiliser <code>NULL</code>, <code>malloc</code> et <code>free</code> ?', choix: ['&lt;stdio.h&gt;', '&lt;stdlib.h&gt;', '&lt;string.h&gt;', '&lt;malloc.h&gt; uniquement'], bonne: 1, pourquoi: '<code>stdlib.h</code> déclare malloc, free, et définit NULL (comme beaucoup d\'autres en-têtes).' },
    { q: 'À quoi servent les lignes 1, 2 et 24 de <code>p_noeud.h</code> ?', code: R`#ifndef P_NOEUD_H
#define P_NOEUD_H
/* ... types et prototypes ... */
#endif`, choix: ['À accélérer la compilation en ignorant le fichier', 'À empêcher que le contenu du .h soit inclus deux fois dans un même fichier (gardes d\'inclusion)', 'À définir la fonction main'], bonne: 1, pourquoi: 'La première inclusion définit <code>P_NOEUD_H</code> ; une deuxième inclusion trouve la macro déjà définie et saute tout jusqu\'au <code>#endif</code>. Sans cela, les types seraient déclarés deux fois.' },
    { q: 'Le parcoureur vient d\'être initialisé sur la racine. Que contient-il ?', choix: ['NAT', 'LEO SAM', 'rien'], bonne: 0, pourquoi: 'Une seule position, celle de la racine : le_debut et la_fin pointent toutes deux vers elle.' },
    { q: 'Le parcoureur contient <code>SAM JOE MAC</code> (SAM au début). On avance une fois. Que contient-il ?', choix: ['JOE MAC BOB ZOE', 'BOB ZOE JOE MAC', 'JOE MAC'], bonne: 0, pourquoi: 'SAM est retiré du début, ses fils BOB et ZOE sont ajoutés à la fin.' },
    { q: 'On avance encore une fois à partir de <code>JOE MAC BOB ZOE</code>. Que contient le parcoureur ? (écris les noms séparés par des espaces)', reponses: ['MAC BOB ZOE'], pourquoi: 'JOE est une feuille : on le retire sans rien ajouter.' },
    { q: 'Dans quel ordre le parcoureur visite-t-il tous les nœuds ?', choix: ['NAT LEO JOE MAC SAM BOB ZOE', 'NAT LEO SAM JOE MAC BOB ZOE', 'JOE LEO MAC NAT BOB SAM ZOE'], bonne: 1, pourquoi: 'Niveau par niveau : c\'est le parcours en largeur d\'abord. La première réponse est le préfixe (profondeur d\'abord), la troisième l\'infixe.' },
  ],
  indices: [
    R`<p>Les gardes d'inclusion se reconnaissent au trio <code>#ifndef</code> / <code>#define</code> / <code>#endif</code>.</p>`,
    R`<p>Le parcoureur est une <b>file</b> : on retire au début, on ajoute à la fin, et on ajoute les fils gauche puis droit.</p>`,
    R`<p>Une feuille n'ajoute rien quand on la consomme. Fais les étapes sur papier : NAT → LEO SAM → SAM JOE MAC → …</p>`,
  ],
});
const POS_TYPES = R`
typedef struct s_position{
    a_noeud la_position;
    struct s_position* le_suivant;
}t_position;

typedef t_position* a_position;

typedef struct s_parcoureur{
    a_position le_debut;
    a_position la_fin;
}t_parcoureur;
`;
const POS_INIT = R`
void initialiser_parcoureur(t_parcoureur* ceci, a_noeud racine){
    if (racine == NULL){
        ceci->le_debut = NULL;
        ceci->la_fin = NULL;
        return;
    }
    a_position p = malloc(sizeof(t_position));
    p->la_position = racine;
    p->le_suivant = NULL;
    ceci->le_debut = p;
    ceci->la_fin = p;
}

int est_en_fin_parcoureur(t_parcoureur* ceci){
    return ceci->le_debut == NULL;
}

a_noeud position_courante_parcoureur(t_parcoureur* ceci){
    return ceci->le_debut->la_position;
}
`;
X.push({
  id: 'sda-parcoureur-init', niveau: 6, diff: 3, type: 'c', titre: 'Sujet 2024 : types et initialisation', departNonCompilable: true,
  prelude: NOEUD + N_OK + N_EX, cache: N_LIB + R`
void liberer_positions(t_parcoureur* ceci){
    while (ceci->le_debut != NULL){
        a_position s = ceci->le_debut->le_suivant;
        free(ceci->le_debut);
        ceci->le_debut = s;
    }
}
`, fuites: true,
  consigne: R`<p>Questions 4 à 10 du sujet :</p><ol>
<li>Définis <code>t_position</code> : une structure <code>s_position</code> avec un champ <code>la_position</code> de type <code>a_noeud</code> et un champ <code>le_suivant</code> qui pointe vers une <code>struct s_position</code>.</li>
<li>Définis <code>a_position</code>, pointeur vers <code>t_position</code>.</li>
<li>Définis <code>t_parcoureur</code> : une structure <code>s_parcoureur</code> avec deux champs <code>a_position</code>, <code>le_debut</code> et <code>la_fin</code>.</li>
<li><code>void initialiser_parcoureur(t_parcoureur* ceci, a_noeud racine)</code> : si <code>racine</code> n'est pas vide, alloue une position contenant <code>racine</code> et sans suivant, et fais pointer <code>le_debut</code> et <code>la_fin</code> dessus ; sinon les deux valent <code>NULL</code>.</li>
<li><code>int est_en_fin_parcoureur(t_parcoureur* ceci)</code> : VRAI (1) si <code>le_debut</code> vaut <code>NULL</code>, FAUX (0) sinon.</li>
<li><code>a_noeud position_courante_parcoureur(t_parcoureur* ceci)</code> : le nœud rangé dans la position de tête.</li></ol>`,
  exemple: { code: R`t_parcoureur p;
initialiser_parcoureur(&p, arbre_exemple());
printf("%s %d\n", position_courante_parcoureur(&p)->l_etiquette, est_en_fin_parcoureur(&p));`, sortie: 'NAT 0' },
  depart: R`// types t_position, a_position, t_parcoureur


void initialiser_parcoureur(t_parcoureur* ceci, a_noeud racine){

}

int est_en_fin_parcoureur(t_parcoureur* ceci){
    return 1;
}

a_noeud position_courante_parcoureur(t_parcoureur* ceci){
    return NULL;
}
`,
  solution: (POS_TYPES + POS_INIT).trim() + '\n',
  indices: [
    R`<p>Les types ressemblent à ceux d'une liste chaînée : <code>t_position</code> est un maillon dont la valeur est un <code>a_noeud</code>. À l'intérieur de la structure, le type <code>t_position</code> n'existe pas encore : il faut écrire <code>struct s_position* le_suivant;</code>.</p>`,
    R`<p>Dans <code>initialiser_parcoureur</code>, <code>ceci</code> est un pointeur vers le parcoureur : on écrit <code>ceci-&gt;le_debut</code>. La position allouée doit avoir <code>le_suivant</code> à <code>NULL</code>.</p>`,
    R`<pre><code class="c">typedef struct s_position{
    a_noeud la_position;
    struct s_position* le_suivant;
}t_position;

typedef t_position* a_position;</code></pre><p>Et pour la position courante : <code>return ceci-&gt;le_debut-&gt;la_position;</code></p>`,
  ],
  tests: [
    { nom: 'exemple', main: M(`    a_noeud a = arbre_exemple();\n    t_parcoureur p;\n    initialiser_parcoureur(&p, a);\n    printf("%s %d\\n", position_courante_parcoureur(&p)->l_etiquette, est_en_fin_parcoureur(&p));\n    liberer_positions(&p);\n    liberer_arbre(&a);`), attendu: 'NAT 0\n' },
    { nom: 'début = fin', main: M(`    a_noeud a = arbre_peigne();\n    t_parcoureur p;\n    initialiser_parcoureur(&p, a);\n    printf("%s %s\\n", p.le_debut == p.la_fin ? "meme position" : "differentes", p.le_debut->le_suivant == NULL ? "sans suivant" : "avec suivant");\n    liberer_positions(&p);\n    liberer_arbre(&a);`), attendu: 'meme position sans suivant\n' },
    { nom: 'arbre vide', main: M(`    t_parcoureur p;\n    initialiser_parcoureur(&p, NULL);\n    printf("%d %s\\n", est_en_fin_parcoureur(&p), p.la_fin == NULL ? "NULL" : "?");`), attendu: '1 NULL\n' },
  ],
});
X.push({
  id: 'sda-parcoureur-avancer', niveau: 6, diff: 4, type: 'c', titre: 'Sujet 2024 : avancer en largeur',
  prelude: NOEUD + N_OK + N_EX + POS_TYPES + POS_INIT, cache: N_LIB, fuites: true,
  consigne: R`<p>Les types et l'initialisation sont fournis. Questions 8, 11, 12 et 13 du sujet :</p><ul>
<li><code>void inserer_parcoureur(t_parcoureur* ceci, a_noeud quoi)</code> : ajoute une nouvelle position contenant <code>quoi</code> <b>après la dernière</b> (on suppose que <code>la_fin</code> n'est pas <code>NULL</code>) ;</li>
<li><code>int avancer_parcoureur(t_parcoureur* ceci)</code> : renvoie 0 si le parcoureur est en fin ; sinon insère le fils gauche puis le fils droit de la position de début (s'ils ne sont pas <code>NULL</code>), retire et libère la position de début, et renvoie 1 ;</li>
<li><code>void finaliser_parcoureur(t_parcoureur* ceci)</code> : libère toutes les positions restantes et met les deux champs à <code>NULL</code> ;</li>
<li><code>void debugger_parcoureur(const t_parcoureur* ceci)</code> : affiche <code>parcoureur :</code> suivi des étiquettes de toutes les positions, chacune précédée d'un espace, puis un retour à la ligne.</li></ul>
<p>(Dans le sujet, la fonction s'appelle <code>inserer_parcourueur</code>, avec une faute de frappe.)</p>`,
  exemple: { code: R`t_parcoureur p;
initialiser_parcoureur(&p, arbre_exemple());
avancer_parcoureur(&p);
avancer_parcoureur(&p);
debugger_parcoureur(&p);`, sortie: 'parcoureur : SAM JOE MAC' },
  depart: R`void inserer_parcoureur(t_parcoureur* ceci, a_noeud quoi){

}

int avancer_parcoureur(t_parcoureur* ceci){
    return 0;
}

void finaliser_parcoureur(t_parcoureur* ceci){

}

void debugger_parcoureur(const t_parcoureur* ceci){

}
`,
  solution: R`void inserer_parcoureur(t_parcoureur* ceci, a_noeud quoi){
    a_position p = malloc(sizeof(t_position));
    p->la_position = quoi;
    p->le_suivant = NULL;
    ceci->la_fin->le_suivant = p;
    ceci->la_fin = p;
}

int avancer_parcoureur(t_parcoureur* ceci){
    if (est_en_fin_parcoureur(ceci)){
        return 0;
    }
    a_position premiere = ceci->le_debut;
    a_noeud n = premiere->la_position;
    if (n->la_gauche != NULL){
        inserer_parcoureur(ceci, n->la_gauche);
    }
    if (n->la_droite != NULL){
        inserer_parcoureur(ceci, n->la_droite);
    }
    ceci->le_debut = premiere->le_suivant;
    if (ceci->le_debut == NULL){
        ceci->la_fin = NULL;
    }
    free(premiere);
    return 1;
}

void finaliser_parcoureur(t_parcoureur* ceci){
    while (ceci->le_debut != NULL){
        a_position suivante = ceci->le_debut->le_suivant;
        free(ceci->le_debut);
        ceci->le_debut = suivante;
    }
    ceci->la_fin = NULL;
}

void debugger_parcoureur(const t_parcoureur* ceci){
    printf("parcoureur :");
    a_position p = ceci->le_debut;
    while (p != NULL){
        printf(" %s", p->la_position->l_etiquette);
        p = p->le_suivant;
    }
    printf("\n");
}
`,
  indices: [
    R`<p><code>inserer_parcoureur</code> est un « ajouter en queue » qui n'a pas besoin de parcourir : <code>la_fin</code> donne directement le dernier maillon.</p>`,
    R`<p>Dans <code>avancer_parcoureur</code>, insère les fils <b>avant</b> de retirer le début : si la racine est seule, <code>la_fin</code> pointe encore sur elle et l'insertion fonctionne. Si après le retrait <code>le_debut</code> devient <code>NULL</code>, remets aussi <code>la_fin</code> à <code>NULL</code>.</p>`,
    R`<pre><code class="c">a_position premiere = ceci-&gt;le_debut;
a_noeud n = premiere-&gt;la_position;
if (n-&gt;la_gauche != NULL){
    inserer_parcoureur(ceci, n-&gt;la_gauche);
}
// même chose à droite
ceci-&gt;le_debut = premiere-&gt;le_suivant;
...
free(premiere);
return 1;</code></pre>`,
  ],
  tests: [
    { nom: 'exemple', main: M(`    a_noeud a = arbre_exemple();\n    t_parcoureur p;\n    initialiser_parcoureur(&p, a);\n    avancer_parcoureur(&p);\n    avancer_parcoureur(&p);\n    debugger_parcoureur(&p);\n    finaliser_parcoureur(&p);\n    liberer_arbre(&a);`), attendu: 'parcoureur : SAM JOE MAC\n' },
    { nom: 'parcours en largeur complet', main: M(`    a_noeud a = arbre_exemple();\n    t_parcoureur p;\n    initialiser_parcoureur(&p, a);\n    while (!est_en_fin_parcoureur(&p)){\n        printf("%s ", position_courante_parcoureur(&p)->l_etiquette);\n        avancer_parcoureur(&p);\n    }\n    printf("\\n%d\\n", avancer_parcoureur(&p));\n    finaliser_parcoureur(&p);\n    liberer_arbre(&a);`), attendu: 'NAT LEO SAM JOE MAC BOB ZOE \n0\n' },
    { nom: 'étapes du sujet', main: M(`    a_noeud a = arbre_exemple();\n    t_parcoureur p;\n    initialiser_parcoureur(&p, a);\n    for (int i = 0; i < 5; i++){\n        debugger_parcoureur(&p);\n        avancer_parcoureur(&p);\n    }\n    finaliser_parcoureur(&p);\n    liberer_arbre(&a);`), attendu: 'parcoureur : NAT\nparcoureur : LEO SAM\nparcoureur : SAM JOE MAC\nparcoureur : JOE MAC BOB ZOE\nparcoureur : MAC BOB ZOE\n' },
    { nom: 'finaliser en cours de route', main: M(`    a_noeud a = arbre_peigne();\n    t_parcoureur p;\n    initialiser_parcoureur(&p, a);\n    avancer_parcoureur(&p);\n    finaliser_parcoureur(&p);\n    printf("%d %s\\n", est_en_fin_parcoureur(&p), p.la_fin == NULL ? "NULL" : "?");\n    debugger_parcoureur(&p);\n    liberer_arbre(&a);`), attendu: '1 NULL\nparcoureur :\n' },
  ],
});

/* ======================= Niveau 8 : ABO ======================= */
const ABO = INC + R`
typedef int t_element;

typedef struct s_noeud{
    t_element l_etiquette;
    struct s_noeud* la_gauche;
    struct s_noeud* la_droite;
}t_noeud;

typedef t_noeud* a_noeud;

a_noeud nouveau_feuille(t_element e){
    a_noeud n = malloc(sizeof(t_noeud));
    n->l_etiquette = e;
    n->la_gauche = NULL;
    n->la_droite = NULL;
    return n;
}

void afficher_infixe(a_noeud ceci){
    if (ceci == NULL){
        return;
    }
    afficher_infixe(ceci->la_gauche);
    printf("%d ", ceci->l_etiquette);
    afficher_infixe(ceci->la_droite);
}

/* affiche la forme : (gauche racine droite), "." pour un arbre vide */
void afficher_forme(a_noeud ceci){
    if (ceci == NULL){
        printf(".");
        return;
    }
    if (ceci->la_gauche == NULL && ceci->la_droite == NULL){
        printf("%d", ceci->l_etiquette);
        return;
    }
    printf("(");
    afficher_forme(ceci->la_gauche);
    printf(" %d ", ceci->l_etiquette);
    afficher_forme(ceci->la_droite);
    printf(")");
}
`;
const ABO_LIB = R`
void liberer_arbre(a_noeud* ceci){
    if (*ceci == NULL){
        return;
    }
    liberer_arbre(&(*ceci)->la_gauche);
    liberer_arbre(&(*ceci)->la_droite);
    free(*ceci);
    *ceci = NULL;
}
`;
const ABO_INS = R`
void inserer_abo(a_noeud* ceci, t_element e){
    if (*ceci == NULL){
        *ceci = nouveau_feuille(e);
        return;
    }
    if (e <= (*ceci)->l_etiquette){
        inserer_abo(&(*ceci)->la_gauche, e);
    }
    else{
        inserer_abo(&(*ceci)->la_droite, e);
    }
}
`;
const AM = (vals, body) => M(`    a_noeud a = NULL;\n    int v[] = {${vals.join(', ')}};\n    for (int i = 0; i < ${vals.length}; i++){\n        inserer_abo(&a, v[i]);\n    }\n${body}\n    liberer_arbre(&a);`);
X.push({
  id: 'sda-abo-inserer', niveau: 7, diff: 3, type: 'c', titre: 'Insérer dans un ABO',
  prelude: ABO, cache: ABO_LIB, fuites: true,
  consigne: R`<p>Un <b>arbre binaire ordonné</b> (ABO, ou arbre binaire de recherche) respecte une règle en chaque nœud <code>r</code> : toutes les valeurs du sous-arbre gauche sont <b>≤ r</b>, toutes celles du sous-arbre droit sont <b>&gt; r</b> (convention du cours). Ainsi, chercher une valeur ne suit qu'une seule branche.</p>
<p>Écris <code>void inserer_abo(a_noeud* ceci, t_element e)</code> : si l'arbre est vide, il devient une feuille contenant <code>e</code> ; sinon on insère à gauche si <code>e ≤ racine</code>, à droite sinon.</p>
<p>Conséquence magique : le parcours infixe d'un ABO donne les valeurs <b>triées</b>. Les fonctions <code>afficher_infixe</code> et <code>afficher_forme</code> sont fournies.</p>`,
  exemple: { code: R`a_noeud a = NULL;
int v[] = {5, 3, 8, 1, 4};
for (int i = 0; i < 5; i++){
    inserer_abo(&a, v[i]);
}
afficher_forme(a);`, sortie: '((1 3 4) 5 8)' },
  depart: R`void inserer_abo(a_noeud* ceci, t_element e){

}
`,
  solution: ABO_INS.trim() + '\n',
  indices: [
    R`<p>La fonction reçoit l'adresse du pointeur (<code>a_noeud*</code>) car elle doit pouvoir modifier un arbre vide (<code>NULL</code>) en feuille.</p>`,
    R`<p>Récursion : selon la comparaison, on rappelle <code>inserer_abo</code> sur l'adresse du fils gauche ou du fils droit : <code>&amp;(*ceci)-&gt;la_gauche</code>.</p>`,
    R`<pre><code class="c">if (*ceci == NULL){
    *ceci = nouveau_feuille(e);
    return;
}
if (e &lt;= (*ceci)-&gt;l_etiquette){
    inserer_abo(&amp;(*ceci)-&gt;la_gauche, e);
}
else{
    ...
}</code></pre>`,
  ],
  tests: [
    { nom: 'exemple', main: AM([5, 3, 8, 1, 4], `    afficher_forme(a);\n    printf("\\n");`), attendu: '((1 3 4) 5 8)\n' },
    { nom: 'infixe trié', main: AM([42, 7, 99, 13, 0, 56, 7], `    afficher_infixe(a);\n    printf("\\n");`), attendu: '0 7 7 13 42 56 99 \n' },
    { nom: 'doublon à gauche', main: AM([5, 5, 5], `    afficher_forme(a);\n    printf("\\n");`), attendu: '((5 5 .) 5 .)\n' },
    { nom: 'valeurs croissantes', main: AM([1, 2, 3, 4], `    afficher_forme(a);\n    printf("\\n");`), attendu: '(. 1 (. 2 (. 3 4)))\n' },
  ],
});
X.push({
  id: 'sda-abo-rechercher', niveau: 7, diff: 2, type: 'c', titre: 'Rechercher, minimum, maximum',
  prelude: ABO + ABO_INS, cache: ABO_LIB, fuites: true,
  consigne: R`<p>Grâce à l'ordre, on n'explore qu'une branche :</p><ul>
<li><code>int rechercher_abo(a_noeud ceci, t_element e)</code> : 1 si <code>e</code> est dans l'arbre, 0 sinon ;</li>
<li><code>t_element minimum_abo(a_noeud ceci)</code> : la plus petite valeur (arbre non vide) : on descend toujours à gauche ;</li>
<li><code>t_element maximum_abo(a_noeud ceci)</code> : la plus grande (arbre non vide).</li></ul>
<p>Écris <code>minimum_abo</code> et <code>maximum_abo</code> avec une boucle, et <code>rechercher_abo</code> comme tu veux.</p>`,
  exemple: { code: R`// a contient 5 3 8 1 4
printf("%d %d %d %d\n", rechercher_abo(a, 4), rechercher_abo(a, 6), minimum_abo(a), maximum_abo(a));`, sortie: '1 0 1 8' },
  depart: R`int rechercher_abo(a_noeud ceci, t_element e){
    return 0;
}

t_element minimum_abo(a_noeud ceci){
    return 0;
}

t_element maximum_abo(a_noeud ceci){
    return 0;
}
`,
  solution: R`int rechercher_abo(a_noeud ceci, t_element e){
    while (ceci != NULL){
        if (e == ceci->l_etiquette){
            return 1;
        }
        if (e < ceci->l_etiquette){
            ceci = ceci->la_gauche;
        }
        else{
            ceci = ceci->la_droite;
        }
    }
    return 0;
}

t_element minimum_abo(a_noeud ceci){
    while (ceci->la_gauche != NULL){
        ceci = ceci->la_gauche;
    }
    return ceci->l_etiquette;
}

t_element maximum_abo(a_noeud ceci){
    while (ceci->la_droite != NULL){
        ceci = ceci->la_droite;
    }
    return ceci->l_etiquette;
}
`,
  indices: [
    R`<p>Pour rechercher : à chaque nœud, soit c'est la valeur (trouvé), soit elle est plus petite (on part à gauche), soit plus grande (à droite). Si on tombe sur <code>NULL</code>, elle n'y est pas.</p>`,
    R`<p>Le minimum est le nœud le plus à gauche : on descend à gauche tant que le fils gauche existe. Attention à la condition : <code>ceci-&gt;la_gauche != NULL</code>, pas <code>ceci != NULL</code>.</p>`,
    R`<pre><code class="c">t_element minimum_abo(a_noeud ceci){
    while (ceci-&gt;la_gauche != NULL){
        ceci = ...;
    }
    return ceci-&gt;l_etiquette;
}</code></pre>`,
  ],
  tests: [
    { nom: 'exemple', main: AM([5, 3, 8, 1, 4], `    printf("%d %d %d %d\\n", rechercher_abo(a, 4), rechercher_abo(a, 6), minimum_abo(a), maximum_abo(a));`), attendu: '1 0 1 8\n' },
    { nom: 'toutes les valeurs', main: AM([50, 20, 70, 10, 30, 60, 80], `    for (int x = 0; x <= 90; x += 10){\n        printf("%d", rechercher_abo(a, x));\n    }\n    printf("\\n");`), attendu: '0111011110\n' },
    { nom: 'racine seule et arbre vide', main: AM([9], `    printf("%d %d %d\\n", minimum_abo(a), maximum_abo(a), rechercher_abo(NULL, 9));`), attendu: '9 9 0\n' },
    { nom: 'négatifs', main: AM([0, -10, 10, -20, -5], `    printf("%d %d\\n", minimum_abo(a), maximum_abo(a->la_gauche));`), attendu: '-20 -5\n' },
  ],
});
X.push({
  id: 'sda-abo-verifier', niveau: 7, diff: 4, type: 'c', titre: 'Est-ce bien un ABO ?',
  prelude: ABO + R`
a_noeud noeud(a_noeud g, t_element e, a_noeud d){
    a_noeud n = nouveau_feuille(e);
    n->la_gauche = g;
    n->la_droite = d;
    return n;
}
`, cache: ABO_LIB, fuites: true,
  consigne: R`<p>Écris <code>int est_abo(a_noeud ceci)</code> qui renvoie 1 si l'arbre respecte la règle des ABO en <b>chaque</b> nœud (gauche ≤ racine &lt; droite, pour <b>toutes</b> les valeurs des sous-arbres, pas seulement les fils directs), 0 sinon. L'arbre vide est un ABO.</p>
<p>Piège : dans l'arbre <code>((1 5 7) 6 9)</code>, chaque nœud est bien placé par rapport à ses fils directs, mais 7 est dans le sous-arbre gauche de 6 alors que 7 &gt; 6 : ce n'est pas un ABO.</p>
<p>La fonction <code>noeud(g, e, d)</code> fournie construit un nœud quelconque.</p>`,
  exemple: { code: R`a_noeud ok = noeud(noeud(NULL, 1, NULL), 3, noeud(NULL, 8, NULL));
a_noeud piege = noeud(noeud(noeud(NULL, 1, NULL), 5, noeud(NULL, 7, NULL)), 6, noeud(NULL, 9, NULL));
printf("%d %d\n", est_abo(ok), est_abo(piege));`, sortie: '1 0' },
  depart: R`int est_abo(a_noeud ceci){
    return 1;
}
`,
  solution: R`int est_abo_entre(a_noeud ceci, int a_min, t_element min, int a_max, t_element max){
    if (ceci == NULL){
        return 1;
    }
    if (a_min && ceci->l_etiquette <= min){
        return 0;
    }
    if (a_max && ceci->l_etiquette > max){
        return 0;
    }
    return est_abo_entre(ceci->la_gauche, a_min, min, 1, ceci->l_etiquette)
        && est_abo_entre(ceci->la_droite, 1, ceci->l_etiquette, a_max, max);
}

int est_abo(a_noeud ceci){
    return est_abo_entre(ceci, 0, 0, 0, 0);
}
`,
  indices: [
    R`<p>Comparer un nœud avec ses fils ne suffit pas. Chaque nœud doit rester dans un <b>intervalle</b> fixé par ses ancêtres : en descendant à gauche de r, toutes les valeurs doivent être ≤ r ; à droite, &gt; r.</p>`,
    R`<p>Écris une fonction auxiliaire récursive qui reçoit les bornes. Comme la racine n'a pas de borne au départ, ajoute pour chaque borne un entier qui dit si elle existe (<code>a_min</code>, <code>a_max</code>). Rappel de la règle : une valeur à gauche peut être <b>égale</b> à la borne max, une valeur à droite doit être <b>strictement</b> plus grande que la borne min.</p>`,
    R`<pre><code class="c">int est_abo_entre(a_noeud ceci, int a_min, t_element min, int a_max, t_element max){
    if (ceci == NULL){
        return 1;
    }
    if (a_min &amp;&amp; ceci-&gt;l_etiquette &lt;= min){
        return 0;
    }
    if (a_max &amp;&amp; ceci-&gt;l_etiquette &gt; max){
        return 0;
    }
    return est_abo_entre(ceci-&gt;la_gauche, a_min, min, 1, ceci-&gt;l_etiquette)
        &amp;&amp; ...;
}</code></pre>`,
  ],
  explication: R`<p>Autre méthode correcte : vérifier que le parcours infixe est croissant (en tenant compte de l'égalité autorisée seulement à gauche). La méthode des bornes est la plus courante.</p>`,
  tests: [
    { nom: 'exemple', main: M(`    a_noeud ok = noeud(noeud(NULL, 1, NULL), 3, noeud(NULL, 8, NULL));\n    a_noeud piege = noeud(noeud(noeud(NULL, 1, NULL), 5, noeud(NULL, 7, NULL)), 6, noeud(NULL, 9, NULL));\n    printf("%d %d\\n", est_abo(ok), est_abo(piege));\n    liberer_arbre(&ok);\n    liberer_arbre(&piege);`), attendu: '1 0\n' },
    { nom: 'vide et feuille', main: M(`    a_noeud f = noeud(NULL, 4, NULL);\n    printf("%d %d\\n", est_abo(NULL), est_abo(f));\n    liberer_arbre(&f);`), attendu: '1 1\n' },
    { nom: 'égalités', main: M(`    a_noeud a = noeud(noeud(NULL, 5, NULL), 5, NULL);\n    a_noeud b = noeud(NULL, 5, noeud(NULL, 5, NULL));\n    printf("%d %d\\n", est_abo(a), est_abo(b));\n    liberer_arbre(&a);\n    liberer_arbre(&b);`), attendu: '1 0\n' },
    { nom: 'piège à droite', main: M(`    a_noeud a = noeud(noeud(NULL, 2, NULL), 10, noeud(noeud(NULL, 4, NULL), 15, noeud(NULL, 20, NULL)));\n    a_noeud b = noeud(noeud(NULL, 2, NULL), 10, noeud(noeud(NULL, 12, NULL), 15, noeud(NULL, 20, NULL)));\n    printf("%d %d\\n", est_abo(a), est_abo(b));\n    liberer_arbre(&a);\n    liberer_arbre(&b);`), attendu: '0 1\n' },
  ],
});
X.push({
  id: 'sda-abo-supprimer', niveau: 7, diff: 5, type: 'c', titre: 'Supprimer dans un ABO',
  prelude: ABO + ABO_INS, cache: ABO_LIB + R`
int taille(a_noeud ceci){
    return ceci == NULL ? 0 : 1 + taille(ceci->la_gauche) + taille(ceci->la_droite);
}
int verif(a_noeud ceci, int a_min, int min, int a_max, int max){
    if (ceci == NULL) return 1;
    if (a_min && ceci->l_etiquette <= min) return 0;
    if (a_max && ceci->l_etiquette > max) return 0;
    return verif(ceci->la_gauche, a_min, min, 1, ceci->l_etiquette) && verif(ceci->la_droite, 1, ceci->l_etiquette, a_max, max);
}
void bilan(a_noeud a){
    afficher_infixe(a);
    printf("| %d noeuds | %s\n", taille(a), verif(a, 0, 0, 0, 0) ? "ABO" : "PAS ABO");
}
`, fuites: true,
  consigne: R`<p>Écris <code>void supprimer_abo(a_noeud* ceci, t_element e)</code> qui retire <b>une</b> occurrence de <code>e</code> (si elle existe) en gardant un ABO, et libère le nœud retiré. Trois cas pour le nœud trouvé :</p>
<ol><li>c'est une <b>feuille</b> : on la libère et le pointeur devient <code>NULL</code> ;</li>
<li>il a <b>un seul fils</b> : ce fils prend sa place ;</li>
<li>il a <b>deux fils</b> : on remplace sa valeur par le <b>maximum du sous-arbre gauche</b> (le plus grand des petits), puis on supprime ce maximum dans le sous-arbre gauche.</li></ol>
<p>Les tests affichent l'infixe, le nombre de nœuds et vérifient que l'arbre est toujours un ABO.</p>`,
  exemple: { code: R`// a : ((1 3 4) 5 8)
supprimer_abo(&a, 5);
afficher_forme(a);`, sortie: '((1 3 .) 4 8)' },
  depart: R`void supprimer_abo(a_noeud* ceci, t_element e){

}
`,
  solution: R`void supprimer_abo(a_noeud* ceci, t_element e){
    if (*ceci == NULL){
        return;
    }
    if (e < (*ceci)->l_etiquette){
        supprimer_abo(&(*ceci)->la_gauche, e);
        return;
    }
    if (e > (*ceci)->l_etiquette){
        supprimer_abo(&(*ceci)->la_droite, e);
        return;
    }
    a_noeud n = *ceci;
    if (n->la_gauche == NULL){
        *ceci = n->la_droite;
        free(n);
        return;
    }
    if (n->la_droite == NULL){
        *ceci = n->la_gauche;
        free(n);
        return;
    }
    a_noeud max = n->la_gauche;
    while (max->la_droite != NULL){
        max = max->la_droite;
    }
    n->l_etiquette = max->l_etiquette;
    supprimer_abo(&n->la_gauche, max->l_etiquette);
}
`,
  indices: [
    R`<p>Commence par <b>trouver</b> le nœud, récursivement, comme pour l'insertion : plus petit → à gauche, plus grand → à droite. Le travail de suppression ne se fait que quand <code>e</code> est égal à la racine.</p>`,
    R`<p>Les cas 1 et 2 se traitent ensemble : si le fils gauche est <code>NULL</code>, le fils droit (peut-être <code>NULL</code> lui aussi) prend la place, et réciproquement. Garde l'adresse du nœud dans une variable avant de changer <code>*ceci</code>, pour pouvoir le libérer.</p>`,
    R`<pre><code class="c">a_noeud n = *ceci;
if (n-&gt;la_gauche == NULL){
    *ceci = n-&gt;la_droite;
    free(n);
    return;
}
// symétrique à droite...
// deux fils : chercher le max du sous-arbre gauche
a_noeud max = n-&gt;la_gauche;
while (max-&gt;la_droite != NULL){
    max = max-&gt;la_droite;
}
n-&gt;l_etiquette = max-&gt;l_etiquette;
...</code></pre>`,
  ],
  explication: R`<p>Le maximum du sous-arbre gauche n'a jamais de fils droit : sa suppression retombe toujours dans le cas 1 ou 2. On pourrait aussi utiliser le minimum du sous-arbre droit (avec la convention ≤ à gauche, il faut alors faire attention aux doublons).</p>`,
  tests: [
    { nom: 'exemple : deux fils', main: AM([5, 3, 8, 1, 4], `    supprimer_abo(&a, 5);\n    afficher_forme(a);\n    printf("\\n");`), attendu: '((1 3 .) 4 8)\n' },
    { nom: 'feuille', main: AM([5, 3, 8, 1, 4], `    supprimer_abo(&a, 1);\n    bilan(a);`), attendu: '3 4 5 8 | 4 noeuds | ABO\n' },
    { nom: 'un seul fils', main: AM([5, 3, 8, 1, 9], `    supprimer_abo(&a, 8);\n    supprimer_abo(&a, 3);\n    bilan(a);`), attendu: '1 5 9 | 3 noeuds | ABO\n' },
    { nom: 'racine seule et absent', main: AM([7], `    supprimer_abo(&a, 3);\n    bilan(a);\n    supprimer_abo(&a, 7);\n    bilan(a);`), attendu: '7 | 1 noeuds | ABO\n| 0 noeuds | ABO\n' },
    { nom: 'tout supprimer', main: AM([50, 20, 70, 10, 30, 60, 80, 20, 65], `    int ordre[] = {50, 20, 70, 65, 10, 20, 80, 30, 60};\n    for (int i = 0; i < 9; i++){\n        supprimer_abo(&a, ordre[i]);\n        bilan(a);\n    }`), attendu: '10 20 20 30 60 65 70 80 | 8 noeuds | ABO\n10 20 30 60 65 70 80 | 7 noeuds | ABO\n10 20 30 60 65 80 | 6 noeuds | ABO\n10 20 30 60 80 | 5 noeuds | ABO\n20 30 60 80 | 4 noeuds | ABO\n30 60 80 | 3 noeuds | ABO\n30 60 | 2 noeuds | ABO\n60 | 1 noeuds | ABO\n| 0 noeuds | ABO\n' },
  ],
});

/* ======================= Niveau 9 : AVL et B-arbres ======================= */
const AVL = INC + R`
typedef int t_element;

typedef struct s_avl{
    t_element l_etiquette;
    int la_hauteur;
    struct s_avl* la_gauche;
    struct s_avl* la_droite;
}t_avl;

typedef t_avl* a_avl;

a_avl nouveau_avl(t_element e){
    a_avl n = malloc(sizeof(t_avl));
    n->l_etiquette = e;
    n->la_hauteur = 1;
    n->la_gauche = NULL;
    n->la_droite = NULL;
    return n;
}

/* affiche valeur:hauteur, avec la forme (gauche racine droite) */
void afficher_forme(a_avl ceci){
    if (ceci == NULL){
        printf(".");
        return;
    }
    if (ceci->la_gauche == NULL && ceci->la_droite == NULL){
        printf("%d:%d", ceci->l_etiquette, ceci->la_hauteur);
        return;
    }
    printf("(");
    afficher_forme(ceci->la_gauche);
    printf(" %d:%d ", ceci->l_etiquette, ceci->la_hauteur);
    afficher_forme(ceci->la_droite);
    printf(")");
}
`;
const AVL_LIB = R`
void liberer_avl(a_avl* ceci){
    if (*ceci == NULL){
        return;
    }
    liberer_avl(&(*ceci)->la_gauche);
    liberer_avl(&(*ceci)->la_droite);
    free(*ceci);
    *ceci = NULL;
}
/* construit un nœud et calcule sa hauteur (pour les tests) */
a_avl n_(a_avl g, t_element e, a_avl d){
    a_avl n = nouveau_avl(e);
    n->la_gauche = g;
    n->la_droite = d;
    int hg = g == NULL ? 0 : g->la_hauteur;
    int hd = d == NULL ? 0 : d->la_hauteur;
    n->la_hauteur = 1 + (hg > hd ? hg : hd);
    return n;
}
a_avl f_(t_element e){
    return nouveau_avl(e);
}
`;
const AVL_H = R`
int hauteur_avl(a_avl ceci){
    if (ceci == NULL){
        return 0;
    }
    return ceci->la_hauteur;
}

void mettre_a_jour_hauteur(a_avl ceci){
    int hg = hauteur_avl(ceci->la_gauche);
    int hd = hauteur_avl(ceci->la_droite);
    if (hg > hd){
        ceci->la_hauteur = 1 + hg;
    }
    else{
        ceci->la_hauteur = 1 + hd;
    }
}

int desequilibre(a_avl ceci){
    if (ceci == NULL){
        return 0;
    }
    return hauteur_avl(ceci->la_gauche) - hauteur_avl(ceci->la_droite);
}
`;
const AVL_ROT = R`
a_avl rotation_droite(a_avl r1){
    a_avl r2 = r1->la_gauche;
    r1->la_gauche = r2->la_droite;
    r2->la_droite = r1;
    mettre_a_jour_hauteur(r1);
    mettre_a_jour_hauteur(r2);
    return r2;
}

a_avl rotation_gauche(a_avl r1){
    a_avl r2 = r1->la_droite;
    r1->la_droite = r2->la_gauche;
    r2->la_gauche = r1;
    mettre_a_jour_hauteur(r1);
    mettre_a_jour_hauteur(r2);
    return r2;
}
`;
const AVL_REEQ = R`
a_avl reequilibrer(a_avl ceci){
    mettre_a_jour_hauteur(ceci);
    int d = desequilibre(ceci);
    if (d == 2){
        if (desequilibre(ceci->la_gauche) < 0){
            ceci->la_gauche = rotation_gauche(ceci->la_gauche);
        }
        return rotation_droite(ceci);
    }
    if (d == -2){
        if (desequilibre(ceci->la_droite) > 0){
            ceci->la_droite = rotation_droite(ceci->la_droite);
        }
        return rotation_gauche(ceci);
    }
    return ceci;
}
`;
const VM = body => M(body);
X.push({
  id: 'sda-avl-hauteur', niveau: 8, diff: 2, type: 'c', titre: 'AVL : hauteur et déséquilibre',
  prelude: AVL, cache: AVL_LIB, fuites: true,
  consigne: R`<p>Un <b>AVL</b> est un ABO qui reste presque équilibré. Pour le savoir vite, chaque nœud stocke sa hauteur dans <code>la_hauteur</code>. Le <b>déséquilibre</b> d'un nœud est <code>deseq(n) = h(gauche) − h(droite)</code> : 0 = équilibré, 1 = un peu penché à gauche, −1 = un peu à droite ; au-delà de 1 ou en deçà de −1, il faut rééquilibrer.</p>
<p>Écris :</p><ul><li><code>int hauteur_avl(a_avl ceci)</code> : 0 pour un arbre vide, sinon le champ <code>la_hauteur</code> (pas de calcul récursif !) ;</li>
<li><code>void mettre_a_jour_hauteur(a_avl ceci)</code> : recalcule <code>la_hauteur</code> d'un nœud non vide à partir des hauteurs de ses fils (1 + la plus grande) ;</li>
<li><code>int desequilibre(a_avl ceci)</code> : 0 pour un arbre vide, sinon h(gauche) − h(droite).</li></ul>`,
  exemple: { code: R`a_avl a = n_(n_(f_(1), 2, NULL), 3, NULL);   // 3 -> 2 -> 1 à gauche
printf("%d %d\n", hauteur_avl(a), desequilibre(a));`, sortie: '3 2' },
  depart: R`int hauteur_avl(a_avl ceci){
    return 0;
}

void mettre_a_jour_hauteur(a_avl ceci){

}

int desequilibre(a_avl ceci){
    return 0;
}
`,
  solution: AVL_H.trim() + '\n',
  indices: [
    R`<p><code>hauteur_avl</code> tient en deux lignes : un test sur <code>NULL</code>, puis on lit le champ.</p>`,
    R`<p><code>mettre_a_jour_hauteur</code> utilise <code>hauteur_avl</code> sur les deux fils (qui peuvent être <code>NULL</code>, d'où l'intérêt de cette fonction).</p>`,
    R`<pre><code class="c">void mettre_a_jour_hauteur(a_avl ceci){
    int hg = hauteur_avl(ceci-&gt;la_gauche);
    int hd = hauteur_avl(ceci-&gt;la_droite);
    ...
}</code></pre>`,
  ],
  tests: [
    { nom: 'penché à gauche', main: VM(`    a_avl a = n_(n_(f_(1), 2, NULL), 3, NULL);\n    printf("%d %d %d\\n", hauteur_avl(a), desequilibre(a), desequilibre(a->la_gauche));\n    liberer_avl(&a);`), attendu: '3 2 1\n' },
    { nom: 'vide et feuille', main: VM(`    a_avl f = f_(4);\n    printf("%d %d %d %d\\n", hauteur_avl(NULL), desequilibre(NULL), hauteur_avl(f), desequilibre(f));\n    liberer_avl(&f);`), attendu: '0 0 1 0\n' },
    { nom: 'mise à jour', main: VM(`    a_avl a = f_(5);\n    a->la_droite = f_(8);\n    a->la_droite->la_droite = f_(9);\n    a->la_droite->la_hauteur = 2;\n    mettre_a_jour_hauteur(a);\n    printf("%d %d\\n", a->la_hauteur, desequilibre(a));\n    a->la_gauche = n_(f_(1), 3, f_(4));\n    mettre_a_jour_hauteur(a);\n    printf("%d %d\\n", a->la_hauteur, desequilibre(a));\n    liberer_avl(&a);`), attendu: '3 -2\n3 0\n' },
    { nom: 'champ lu, pas recalculé', main: VM(`    a_avl a = f_(1);\n    a->la_hauteur = 42;\n    printf("%d\\n", hauteur_avl(a));\n    liberer_avl(&a);`), attendu: '42\n' },
  ],
});
X.push({
  id: 'sda-avl-rotations', niveau: 8, diff: 4, type: 'c', titre: 'AVL : rotations',
  prelude: AVL + AVL_H, cache: AVL_LIB, fuites: true,
  consigne: R`<p>Une <b>rotation droite</b> sur un nœud <code>r1</code> dont le fils gauche est <code>r2</code> fait « monter » <code>r2</code> :</p>
<pre class="scheme">        r1                 r2
       /  \               /  \
     r2    C    →        A    r1
    /  \                     /  \
   A    B                   B    C</pre>
<p>Le sous-arbre <code>B</code> (valeurs entre r2 et r1) change de parent : il devient le fils gauche de <code>r1</code>. L'ordre de l'ABO est conservé. La <b>rotation gauche</b> est le miroir.</p>
<p>Écris <code>a_avl rotation_droite(a_avl r1)</code> et <code>a_avl rotation_gauche(a_avl r1)</code> : elles renvoient la nouvelle racine et mettent à jour les hauteurs (d'abord <code>r1</code>, qui est maintenant plus bas, puis <code>r2</code>). <code>mettre_a_jour_hauteur</code> est fournie.</p>`,
  exemple: { code: R`a_avl a = n_(n_(f_(1), 2, NULL), 3, NULL);
a = rotation_droite(a);
afficher_forme(a);`, sortie: '(1:1 2:2 3:1)' },
  depart: R`a_avl rotation_droite(a_avl r1){
    return r1;
}

a_avl rotation_gauche(a_avl r1){
    return r1;
}
`,
  solution: AVL_ROT.trim() + '\n',
  indices: [
    R`<p>Trois pointeurs changent seulement. Commence par nommer <code>r2 = r1-&gt;la_gauche</code>.</p>`,
    R`<p>Ordre des opérations pour la rotation droite : B devient le fils gauche de r1 (<code>r1-&gt;la_gauche = r2-&gt;la_droite</code>), puis r1 devient le fils droit de r2. Mets à jour la hauteur de r1 <b>avant</b> celle de r2, car celle de r2 en dépend.</p>`,
    R`<pre><code class="c">a_avl rotation_droite(a_avl r1){
    a_avl r2 = r1-&gt;la_gauche;
    r1-&gt;la_gauche = r2-&gt;la_droite;
    r2-&gt;la_droite = ...;
    mettre_a_jour_hauteur(...);
    mettre_a_jour_hauteur(...);
    return r2;
}</code></pre>`,
  ],
  tests: [
    { nom: 'rotation droite simple', main: VM(`    a_avl a = n_(n_(f_(1), 2, NULL), 3, NULL);\n    a = rotation_droite(a);\n    afficher_forme(a);\n    printf("\\n");\n    liberer_avl(&a);`), attendu: '(1:1 2:2 3:1)\n' },
    { nom: 'rotation gauche simple', main: VM(`    a_avl a = n_(NULL, 1, n_(NULL, 2, f_(3)));\n    a = rotation_gauche(a);\n    afficher_forme(a);\n    printf("\\n");\n    liberer_avl(&a);`), attendu: '(1:1 2:2 3:1)\n' },
    { nom: 'sous-arbre B déplacé', main: VM(`    a_avl a = n_(n_(n_(f_(1), 2, NULL), 4, f_(5)), 8, f_(9));\n    a = rotation_droite(a);\n    afficher_forme(a);\n    printf("\\n");\n    liberer_avl(&a);`), attendu: '((1:1 2:2 .) 4:3 (5:1 8:2 9:1))\n' },
    { nom: 'aller-retour', main: VM(`    a_avl a = n_(n_(f_(10), 20, f_(30)), 40, n_(f_(50), 60, f_(70)));\n    a = rotation_gauche(a);\n    afficher_forme(a);\n    printf("\\n");\n    a = rotation_droite(a);\n    afficher_forme(a);\n    printf("\\n");\n    liberer_avl(&a);`), attendu: '(((10:1 20:2 30:1) 40:3 50:1) 60:4 70:1)\n((10:1 20:2 30:1) 40:3 (50:1 60:2 70:1))\n' },
  ],
});
X.push({
  id: 'sda-avl-reequilibrer', niveau: 8, diff: 4, type: 'c', titre: 'AVL : rééquilibrer un nœud',
  prelude: AVL + AVL_H + AVL_ROT, cache: AVL_LIB, fuites: true,
  consigne: R`<p>Après une insertion, un nœud peut avoir un déséquilibre de 2 ou −2. Quatre cas :</p>
<ul><li><b>deseq = 2</b> (trop lourd à gauche) : si le fils gauche penche à droite (deseq &lt; 0), on fait d'abord une rotation gauche sur ce fils (rotation <b>gauche-droite</b>) ; puis une rotation droite sur le nœud ;</li>
<li><b>deseq = −2</b> (trop lourd à droite) : si le fils <b>droit</b> penche à gauche (deseq &gt; 0), rotation droite sur ce fils (rotation <b>droite-gauche</b>) ; puis rotation gauche sur le nœud ;</li>
<li>sinon, rien à faire.</li></ul>
<p>Écris <code>a_avl reequilibrer(a_avl ceci)</code> (nœud non vide) : elle met d'abord à jour la hauteur du nœud, puis renvoie la racine du sous-arbre après rééquilibrage.</p>`,
  exemple: { code: R`a_avl a = n_(n_(NULL, 1, f_(2)), 3, NULL);   // cas gauche-droite
a = reequilibrer(a);
afficher_forme(a);`, sortie: '(1:1 2:2 3:1)' },
  depart: R`a_avl reequilibrer(a_avl ceci){
    return ceci;
}
`,
  solution: AVL_REEQ.trim() + '\n',
  indices: [
    R`<p>Commence par <code>mettre_a_jour_hauteur(ceci);</code> puis range <code>desequilibre(ceci)</code> dans une variable <code>d</code>.</p>`,
    R`<p>Les deux cas sont des miroirs exacts : à gauche on regarde <code>ceci-&gt;la_gauche</code>, à droite <code>ceci-&gt;la_droite</code>. Le code du cours contient une erreur justement ici : dans le cas −2, il teste le fils gauche au lieu du fils droit.</p>`,
    R`<pre><code class="c">if (d == 2){
    if (desequilibre(ceci-&gt;la_gauche) &lt; 0){
        ceci-&gt;la_gauche = rotation_gauche(ceci-&gt;la_gauche);
    }
    return rotation_droite(ceci);
}
if (d == -2){
    ...
}
return ceci;</code></pre>`,
  ],
  explication: R`<p>Pourquoi la double rotation ? Si le fils gauche penche à droite, une simple rotation droite déplacerait le problème de l'autre côté. Redresser d'abord le fils ramène au cas simple.</p>`,
  tests: [
    { nom: 'gauche-gauche', main: VM(`    a_avl a = n_(n_(f_(1), 2, NULL), 3, NULL);\n    a = reequilibrer(a);\n    afficher_forme(a);\n    printf("\\n");\n    liberer_avl(&a);`), attendu: '(1:1 2:2 3:1)\n' },
    { nom: 'gauche-droite', main: VM(`    a_avl a = n_(n_(NULL, 1, f_(2)), 3, NULL);\n    a = reequilibrer(a);\n    afficher_forme(a);\n    printf("\\n");\n    liberer_avl(&a);`), attendu: '(1:1 2:2 3:1)\n' },
    { nom: 'droite-droite', main: VM(`    a_avl a = n_(NULL, 1, n_(NULL, 2, f_(3)));\n    a = reequilibrer(a);\n    afficher_forme(a);\n    printf("\\n");\n    liberer_avl(&a);`), attendu: '(1:1 2:2 3:1)\n' },
    { nom: 'droite-gauche (piège du cours)', main: VM(`    a_avl a = n_(f_(1), 2, n_(n_(f_(3), 4, f_(5)), 6, f_(7)));\n    a = reequilibrer(a);\n    afficher_forme(a);\n    printf("\\n");\n    liberer_avl(&a);`), attendu: '((1:1 2:2 3:1) 4:3 (5:1 6:2 7:1))\n' },
    { nom: 'déjà équilibré', main: VM(`    a_avl a = n_(f_(1), 2, NULL);\n    a = reequilibrer(a);\n    afficher_forme(a);\n    printf("\\n");\n    liberer_avl(&a);`), attendu: '(1:1 2:2 .)\n' },
  ],
});
X.push({
  id: 'sda-avl-inserer', niveau: 8, diff: 5, type: 'c', titre: 'AVL : insérer en restant équilibré',
  prelude: AVL + AVL_H + AVL_ROT + AVL_REEQ, cache: AVL_LIB, fuites: true,
  consigne: R`<p>Insérer dans un AVL = insérer comme dans un ABO (≤ à gauche, &gt; à droite), puis, en <b>remontant</b> de la récursion, rééquilibrer chaque nœud traversé.</p>
<p>Écris <code>a_avl inserer_avl(a_avl ceci, t_element e)</code> qui renvoie la nouvelle racine de l'arbre : si l'arbre est vide, c'est une nouvelle feuille (<code>nouveau_avl</code>) ; sinon on insère dans le bon fils (en récupérant la nouvelle racine de ce fils), puis on renvoie <code>reequilibrer(ceci)</code>.</p>
<p>Avec un ABO simple, insérer 1, 2, 3, 4, 5, 6, 7 donne un « peigne » de hauteur 7. Avec un AVL, on obtient un arbre parfait de hauteur 3.</p>`,
  exemple: { code: R`a_avl a = NULL;
for (int i = 1; i <= 7; i++){
    a = inserer_avl(a, i);
}
afficher_forme(a);`, sortie: '((1:1 2:2 3:1) 4:3 (5:1 6:2 7:1))' },
  depart: R`a_avl inserer_avl(a_avl ceci, t_element e){
    return ceci;
}
`,
  solution: R`a_avl inserer_avl(a_avl ceci, t_element e){
    if (ceci == NULL){
        return nouveau_avl(e);
    }
    if (e <= ceci->l_etiquette){
        ceci->la_gauche = inserer_avl(ceci->la_gauche, e);
    }
    else{
        ceci->la_droite = inserer_avl(ceci->la_droite, e);
    }
    return reequilibrer(ceci);
}
`,
  indices: [
    R`<p>Ici la fonction <b>renvoie</b> la racine au lieu de recevoir un <code>a_avl*</code>. On l'utilise donc toujours sous la forme <code>a = inserer_avl(a, e);</code>, y compris dans les appels récursifs sur les fils.</p>`,
    R`<p><code>reequilibrer</code> recalcule la hauteur du nœud et fait les rotations si nécessaire. En l'appelant à la fin de chaque appel, on rééquilibre tous les nœuds du chemin, du bas vers le haut.</p>`,
    R`<pre><code class="c">if (ceci == NULL){
    return nouveau_avl(e);
}
if (e &lt;= ceci-&gt;l_etiquette){
    ceci-&gt;la_gauche = inserer_avl(ceci-&gt;la_gauche, e);
}
else{
    ...
}
return reequilibrer(ceci);</code></pre>`,
  ],
  tests: [
    { nom: '1 à 7', main: VM(`    a_avl a = NULL;\n    for (int i = 1; i <= 7; i++){\n        a = inserer_avl(a, i);\n    }\n    afficher_forme(a);\n    printf("\\n");\n    liberer_avl(&a);`), attendu: '((1:1 2:2 3:1) 4:3 (5:1 6:2 7:1))\n' },
    { nom: 'décroissant', main: VM(`    a_avl a = NULL;\n    for (int i = 7; i >= 1; i--){\n        a = inserer_avl(a, i);\n    }\n    afficher_forme(a);\n    printf("\\n");\n    liberer_avl(&a);`), attendu: '((1:1 2:2 3:1) 4:3 (5:1 6:2 7:1))\n' },
    { nom: 'zigzag', main: VM(`    a_avl a = NULL;\n    int v[] = {10, 30, 20, 5, 7, 25};\n    for (int i = 0; i < 6; i++){\n        a = inserer_avl(a, v[i]);\n        afficher_forme(a);\n        printf("\\n");\n    }\n    liberer_avl(&a);`), attendu: '10:1\n(. 10:2 30:1)\n(10:1 20:2 30:1)\n((5:1 10:2 .) 20:3 30:1)\n((5:1 7:2 10:1) 20:3 30:1)\n((5:1 7:2 10:1) 20:3 (25:1 30:2 .))\n' },
    { nom: 'mille valeurs', main: VM(`    a_avl a = NULL;\n    for (int i = 0; i < 1000; i++){\n        a = inserer_avl(a, i);\n    }\n    printf("hauteur %d, racine %d\\n", a->la_hauteur, a->l_etiquette);\n    liberer_avl(&a);`), attendu: 'hauteur 10, racine 511\n' },
  ],
});
X.push({
  id: 'sda-avl-quiz', niveau: 8, diff: 3, type: 'quiz', titre: 'AVL et B-arbres : questions',
  consigne: R`<p>Questions de cours sur l'équilibrage (cours AVL) et les B-arbres. Pour les B-arbres, on prend un B-arbre d'<b>ordre 2</b> au sens du cours : chaque nœud (sauf la racine) contient entre 2 et 4 clés, et un nœud qui a k clés a k + 1 fils.</p>`,
  questions: [
    { q: 'Un arbre parfaitement équilibré de hauteur 4 contient combien de nœuds ?', reponses: ['15'], pourquoi: '2<sup>h</sup> − 1 = 16 − 1 = 15.' },
    { q: 'Un nœud a un sous-arbre gauche de hauteur 3 et un sous-arbre droit de hauteur 1. Que vaut son déséquilibre ?', reponses: ['2', '+2'], pourquoi: 'deseq = h(g) − h(d) = 3 − 1 = 2 : il faut rééquilibrer.' },
    { q: 'Déséquilibre du nœud = 2, et son fils gauche a un déséquilibre de −1. Quelle opération ?', choix: ['Rotation droite seule', 'Rotation gauche sur le fils gauche, puis rotation droite sur le nœud', 'Rotation gauche seule', 'Rotation droite sur le fils gauche, puis rotation gauche sur le nœud'], bonne: 1, pourquoi: 'C\'est le cas gauche-droite : on redresse le fils, puis on fait la rotation droite.' },
    { q: 'Dans un AVL de n nœuds, la hauteur est de l\'ordre de…', choix: ['n', 'log₂(n)', 'n / 2', '√n'], bonne: 1, pourquoi: 'C\'est tout l\'intérêt de l\'équilibrage : les recherches suivent une branche de longueur ≈ log₂(n).' },
    { q: 'B-arbre : on insère une clé dans une feuille qui contient déjà 4 clés (le maximum). Que se passe-t-il ?', choix: ['On crée une nouvelle racine vide', 'La feuille éclate en deux nœuds de 2 clés et la clé du milieu remonte dans le père', 'On refuse l\'insertion', 'On fait une rotation comme dans un AVL'], bonne: 1, pourquoi: 'L\'éclatement fait remonter la médiane ; si le père déborde à son tour, il éclate aussi, jusqu\'à la racine éventuellement.' },
    { q: 'B-arbre : comment l\'arbre grandit-il en hauteur ?', choix: ['Par le bas, en ajoutant des feuilles plus profondes', 'Par le haut : quand la racine éclate, une nouvelle racine est créée', 'Il ne grandit jamais'], bonne: 1, pourquoi: 'Toutes les feuilles restent au même niveau : un B-arbre est toujours parfaitement équilibré en profondeur.' },
    { q: 'Un nœud de B-arbre contient les clés 10, 20, 30. Combien a-t-il de fils (s\'il n\'est pas une feuille) ?', reponses: ['4', 'quatre'], pourquoi: 'k clés délimitent k + 1 intervalles : &lt;10, 10–20, 20–30, &gt;30.' },
  ],
  indices: [
    R`<p>Formules à connaître : nœuds d'un arbre parfait = 2<sup>h</sup> − 1 ; deseq(n) = h(gauche) − h(droite).</p>`,
    R`<p>Pour le choix de rotation, regarde le signe du déséquilibre du fils du côté lourd : même signe → rotation simple ; signe opposé → double rotation.</p>`,
    R`<p>B-arbre : un nœud trop plein se coupe en deux et sa clé du milieu monte d'un étage. Les clés d'un nœud délimitent les intervalles de ses fils.</p>`,
  ],
});

/* ======================= Niveau 10 : générique et examen ======================= */
X.push({
  id: 'sda-gen-echanger', niveau: 9, diff: 3, type: 'c', titre: 'Échange générique (void*)',
  prelude: INC, fuites: true,
  consigne: R`<p>Un pointeur <code>void*</code> est une adresse « sans type » : il peut pointer vers n'importe quoi. Pour écrire du code <b>générique</b> (qui marche pour tous les types), on manipule des octets : il faut alors connaître la <b>taille</b> de la donnée.</p>
<p>Écris <code>void echanger_generique(void* a, void* b, size_t taille)</code> qui échange les <code>taille</code> octets pointés par <code>a</code> et <code>b</code>. Utilise <code>memcpy(destination, source, nb_octets)</code> et une zone temporaire (un tableau local de <code>taille</code> caractères, ou un <code>malloc</code> que tu libères).</p>`,
  exemple: { code: R`double x = 1.5, y = 2.5;
echanger_generique(&x, &y, sizeof(double));
printf("%.1f %.1f\n", x, y);`, sortie: '2.5 1.5' },
  depart: R`void echanger_generique(void* a, void* b, size_t taille){

}
`,
  solution: R`void echanger_generique(void* a, void* b, size_t taille){
    char* temporaire = malloc(taille);
    memcpy(temporaire, a, taille);
    memcpy(a, b, taille);
    memcpy(b, temporaire, taille);
    free(temporaire);
}
`,
  indices: [
    R`<p>C'est l'échange avec une variable temporaire, mais la « variable » est une zone de <code>taille</code> octets, et les affectations deviennent des <code>memcpy</code>.</p>`,
    R`<p>On ne peut pas écrire <code>*a</code> sur un <code>void*</code> (le compilateur ne sait pas combien d'octets lire). <code>memcpy</code> copie des octets sans se soucier du type.</p>`,
    R`<pre><code class="c">char* temporaire = malloc(taille);
memcpy(temporaire, a, taille);
memcpy(a, b, taille);
memcpy(..., ..., taille);
free(temporaire);</code></pre>`,
  ],
  tests: [
    { nom: 'doubles', main: M(`    double x = 1.5, y = 2.5;\n    echanger_generique(&x, &y, sizeof(double));\n    printf("%.1f %.1f\\n", x, y);`), attendu: '2.5 1.5\n' },
    { nom: 'entiers', main: M(`    int a = 7, b = -3;\n    echanger_generique(&a, &b, sizeof(int));\n    printf("%d %d\\n", a, b);`), attendu: '-3 7\n' },
    { nom: 'structures', main: `typedef struct s_p{\n    int le_x;\n    char le_nom[8];\n}t_p;\n\n` + M(`    t_p p = {1, "NAT"};\n    t_p q = {2, "LEO"};\n    echanger_generique(&p, &q, sizeof(t_p));\n    printf("%d %s / %d %s\\n", p.le_x, p.le_nom, q.le_x, q.le_nom);`), attendu: '2 LEO / 1 NAT\n' },
    { nom: 'pointeurs de chaînes', main: M(`    char* s = "SAM";\n    char* t = "ZOE";\n    echanger_generique(&s, &t, sizeof(char*));\n    printf("%s %s\\n", s, t);`), attendu: 'ZOE SAM\n' },
  ],
});
X.push({
  id: 'sda-gen-afficher', niveau: 9, diff: 3, type: 'c', titre: 'Afficher un tableau générique',
  prelude: INC,
  consigne: R`<p>On combine <code>void*</code> et pointeur de fonction : la fonction générique parcourt le tableau octet par octet, et une fonction spécialisée sait afficher <b>un</b> élément.</p>
<p>Écris :</p><ul>
<li><code>void afficher_entier(void* p)</code> : affiche l'<code>int</code> pointé par <code>p</code> (convertis : <code>*(int*)p</code>) ;</li>
<li><code>void afficher_chaine(void* p)</code> : <code>p</code> pointe vers une case qui contient un <code>char*</code> ; affiche cette chaîne ;</li>
<li><code>void afficher_tableau(void* t, int n, size_t taille, void (*afficher)(void*))</code> : affiche les <code>n</code> éléments entre crochets, séparés par une virgule et un espace, puis un retour à la ligne. L'élément <code>i</code> commence à l'adresse <code>(char*)t + i * taille</code>.</li></ul>`,
  exemple: { code: R`int t[] = {4, 8, 15};
char* noms[] = {"NAT", "LEO"};
afficher_tableau(t, 3, sizeof(int), afficher_entier);
afficher_tableau(noms, 2, sizeof(char*), afficher_chaine);`, sortie: '[4, 8, 15]\n[NAT, LEO]' },
  depart: R`void afficher_entier(void* p){

}

void afficher_chaine(void* p){

}

void afficher_tableau(void* t, int n, size_t taille, void (*afficher)(void*)){

}
`,
  solution: R`void afficher_entier(void* p){
    printf("%d", *(int*)p);
}

void afficher_chaine(void* p){
    printf("%s", *(char**)p);
}

void afficher_tableau(void* t, int n, size_t taille, void (*afficher)(void*)){
    printf("[");
    for (int i = 0; i < n; i++){
        if (i > 0){
            printf(", ");
        }
        afficher((char*)t + i * taille);
    }
    printf("]\n");
}
`,
  indices: [
    R`<p>Pour lire à travers un <code>void*</code>, on le convertit d'abord vers le bon type de pointeur : <code>(int*)p</code> est un pointeur d'entier, et <code>*(int*)p</code> l'entier lui-même.</p>`,
    R`<p>Pour <code>afficher_chaine</code>, la case pointée contient un <code>char*</code> : <code>p</code> est donc un <code>char**</code>. Pour l'adresse de l'élément <code>i</code>, on passe par <code>char*</code> car l'arithmétique se fait alors octet par octet.</p>`,
    R`<pre><code class="c">printf("[");
for (int i = 0; i &lt; n; i++){
    if (i &gt; 0){
        printf(", ");
    }
    afficher((char*)t + i * taille);
}
printf("]\n");</code></pre>`,
  ],
  tests: [
    { nom: 'exemple', main: M(`    int t[] = {4, 8, 15};\n    char* noms[] = {"NAT", "LEO"};\n    afficher_tableau(t, 3, sizeof(int), afficher_entier);\n    afficher_tableau(noms, 2, sizeof(char*), afficher_chaine);`), attendu: '[4, 8, 15]\n[NAT, LEO]\n' },
    { nom: 'vide et un élément', main: M(`    int t[] = {99};\n    afficher_tableau(t, 0, sizeof(int), afficher_entier);\n    afficher_tableau(t, 1, sizeof(int), afficher_entier);`), attendu: '[]\n[99]\n' },
    { nom: 'autre afficheur', main: `void afficher_double(void* p){\n    printf("%.2f", *(double*)p);\n}\n\n` + M(`    double d[] = {0.5, 1.25, -3.0};\n    afficher_tableau(d, 3, sizeof(double), afficher_double);`), attendu: '[0.50, 1.25, -3.00]\n' },
  ],
});
const COMP = INC + R`
#define COMPETITEUR_NON_INITIALISE NULL

typedef char* t_competiteur;

/* p_competiteur : affiche "( VIDE )" ou le pseudo entre crochets */
void afficher_competiteur(t_competiteur ceci){
    if (ceci == COMPETITEUR_NON_INITIALISE){
        printf("( VIDE )");
    }
    else{
        printf("[%s]", ceci);
    }
}
`;
const AFFR_T = R`
typedef struct s_affrontement{
    int le_numero_affrontement;
    t_competiteur le_vainqueur;
    struct s_affrontement* le_joueur_A;
    struct s_affrontement* le_joueur_B;
}t_affrontement;

typedef t_affrontement* a_affrontement;
`;
const AFFR_N = R`
a_affrontement nouveau_affrontement(a_affrontement* stock, int* nb_affrontements,
                                    a_affrontement qualif_A, a_affrontement qualif_B){
    a_affrontement a = malloc(sizeof(t_affrontement));
    a->le_numero_affrontement = *nb_affrontements;
    a->le_vainqueur = COMPETITEUR_NON_INITIALISE;
    a->le_joueur_A = qualif_A;
    a->le_joueur_B = qualif_B;
    stock[*nb_affrontements] = a;
    (*nb_affrontements)++;
    return a;
}
`;
const STOCK_LIB = R`
void liberer_stock(a_affrontement* stock, int n){
    for (int i = 0; i < n; i++){
        free(stock[i]);
    }
}
`;
X.push({
  id: 'sda-exam-quiz', niveau: 9, diff: 2, type: 'quiz', titre: 'Sujet compétition : questions de cours',
  consigne: R`<p>Le sujet « compétition » gère un tournoi à élimination directe : un <b>arbre d'affrontements</b> (chaque nœud est un match, les feuilles sont les inscriptions) et un <b>tableau</b> qui range tous les affrontements par numéro. Une compétition à N tours a des feuilles à la profondeur N.</p>`,
  questions: [
    { q: 'Dans <code>void afficher_affrontement(a_affrontement ceci, void (*afficher)(t_competiteur))</code>, qu\'est-ce que le second paramètre ?', choix: ['Un compétiteur à afficher', 'Un pointeur vers une fonction qui prend un t_competiteur et ne renvoie rien ; on l\'appelle pour afficher le vainqueur', 'Un tableau de fonctions', 'Une variable globale'], bonne: 1, pourquoi: 'Ainsi la bibliothèque ne dépend pas de la façon d\'afficher un compétiteur : on peut lui passer <code>afficher_competiteur</code> ou <code>debuger_competiteur</code>.' },
    { q: 'La variable <code>t_mode_image</code> doit exister une seule fois dans le programme. Où est-elle réellement définie ?', choix: ['Dans p_competition.h', 'Dans p_competition.c', 'Dans main.c', 'Dans chaque fichier qui l\'utilise'], bonne: 1, pourquoi: 'La définition (avec les valeurs) va dans le .c de la bibliothèque, compilé une seule fois.' },
    { q: 'Comment donner accès à cette variable aux autres fichiers qui incluent p_competition.h ?', choix: ['En recopiant la définition dans le .h', 'En écrivant dans le .h : <code>extern char* t_mode_image[NB_MODES];</code>', 'Avec #define', 'C\'est impossible'], bonne: 1, pourquoi: '<code>extern</code> annonce que la variable existe ailleurs : chaque fichier connaît son type, et l\'éditeur de liens les relie à l\'unique définition.' },
    { q: 'Combien d\'affrontements compte une compétition à zéro tour ?', reponses: ['1', 'un'], pourquoi: 'Un seul nœud : la feuille où s\'inscrit le seul compétiteur, qui est aussi le champion.' },
    { q: 'Combien d\'affrontements compte une compétition à un tour ?', reponses: ['3', 'trois'], pourquoi: 'Deux feuilles (les inscriptions) et la finale.' },
    { q: 'Combien d\'affrontements pour N tours ?', choix: ['2N + 1', '2<sup>N</sup>', '2<sup>N+1</sup> − 1', 'N²'], bonne: 2, pourquoi: 'C\'est un arbre binaire parfait de hauteur N + 1 : 2<sup>N+1</sup> − 1 nœuds, soit <code>deux_puissance_k_moins_1(nb_tours + 1)</code>.' },
  ],
  indices: [
    R`<p>Lis le type du paramètre de droite à gauche autour du nom : <code>(*afficher)</code> est un pointeur, vers une fonction de paramètre <code>t_competiteur</code>, qui renvoie <code>void</code>.</p>`,
    R`<p>Un .h est inclus dans plusieurs .c : s'il contenait la définition, la variable serait définie plusieurs fois. Le mot-clé qui « annonce sans définir » est <code>extern</code>.</p>`,
    R`<p>Dessine les arbres pour 0, 1 et 2 tours et compte les nœuds : 1, 3, 7… Quelle puissance de 2 se cache derrière ?</p>`,
  ],
});
X.push({
  id: 'sda-exam-affrontement', niveau: 9, diff: 3, type: 'c', titre: 'Sujet compétition : l\'affrontement', departNonCompilable: true,
  prelude: COMP, cache: STOCK_LIB, fuites: true,
  consigne: R`<p>Questions 1 et 3 du sujet.</p>
<p>1. Déclare <code>t_affrontement</code> : une structure <code>s_affrontement</code> avec un entier <code>le_numero_affrontement</code>, un <code>t_competiteur</code> nommé <code>le_vainqueur</code>, et deux pointeurs vers des <code>struct s_affrontement</code> nommés <code>le_joueur_A</code> et <code>le_joueur_B</code>. Puis le type <code>a_affrontement</code>, pointeur vers <code>t_affrontement</code>.</p>
<p>3. Écris <code>a_affrontement nouveau_affrontement(a_affrontement* stock, int* nb_affrontements, a_affrontement qualif_A, a_affrontement qualif_B)</code> : elle alloue un affrontement dont le numéro est <code>*nb_affrontements</code> (sa place dans le tableau), le vainqueur <code>COMPETITEUR_NON_INITIALISE</code>, les joueurs A et B ceux passés en paramètre ; elle le range dans <code>stock</code> à sa place, augmente <code>*nb_affrontements</code> de 1 et renvoie l'affrontement.</p>`,
  exemple: { code: R`a_affrontement stock[10];
int nb = 0;
a_affrontement x = nouveau_affrontement(stock, &nb, NULL, NULL);
a_affrontement y = nouveau_affrontement(stock, &nb, NULL, NULL);
a_affrontement f = nouveau_affrontement(stock, &nb, x, y);
printf("%d %d ", nb, f->le_numero_affrontement);
afficher_competiteur(f->le_vainqueur);`, sortie: '3 2 ( VIDE )' },
  depart: R`// t_affrontement et a_affrontement


a_affrontement nouveau_affrontement(a_affrontement* stock, int* nb_affrontements,
                                    a_affrontement qualif_A, a_affrontement qualif_B){
    return NULL;
}
`,
  solution: (AFFR_T + AFFR_N).trim() + '\n',
  indices: [
    R`<p>Même modèle qu'un nœud d'arbre : à l'intérieur de la structure, les pointeurs s'écrivent <code>struct s_affrontement*</code> car le nom <code>t_affrontement</code> n'existe pas encore.</p>`,
    R`<p><code>nb_affrontements</code> est un pointeur : la valeur est <code>*nb_affrontements</code>, et pour l'augmenter on écrit <code>(*nb_affrontements)++</code> (les parenthèses sont obligatoires).</p>`,
    R`<pre><code class="c">a_affrontement a = malloc(sizeof(t_affrontement));
a-&gt;le_numero_affrontement = *nb_affrontements;
a-&gt;le_vainqueur = COMPETITEUR_NON_INITIALISE;
...
stock[*nb_affrontements] = a;
(*nb_affrontements)++;
return a;</code></pre>`,
  ],
  explication: R`<p>Sans parenthèses, <code>*nb_affrontements++</code> avancerait le <b>pointeur</b> (et non la valeur pointée) : le compteur de l'appelant ne bougerait pas.</p>`,
  tests: [
    { nom: 'exemple', main: M(`    a_affrontement stock[10];\n    int nb = 0;\n    a_affrontement x = nouveau_affrontement(stock, &nb, NULL, NULL);\n    a_affrontement y = nouveau_affrontement(stock, &nb, NULL, NULL);\n    a_affrontement f = nouveau_affrontement(stock, &nb, x, y);\n    printf("%d %d ", nb, f->le_numero_affrontement);\n    afficher_competiteur(f->le_vainqueur);\n    printf("\\n");\n    liberer_stock(stock, nb);`), attendu: '3 2 ( VIDE )\n' },
    { nom: 'rangés dans le stock', main: M(`    a_affrontement stock[10];\n    int nb = 4;\n    a_affrontement a = nouveau_affrontement(stock, &nb, NULL, NULL);\n    printf("%d %s %d\\n", a->le_numero_affrontement, stock[4] == a ? "stock[4]" : "?", nb);\n    free(a);`), attendu: '4 stock[4] 5\n' },
    { nom: 'joueurs A et B', main: M(`    a_affrontement stock[3];\n    int nb = 0;\n    a_affrontement x = nouveau_affrontement(stock, &nb, NULL, NULL);\n    a_affrontement y = nouveau_affrontement(stock, &nb, NULL, NULL);\n    a_affrontement f = nouveau_affrontement(stock, &nb, x, y);\n    x->le_vainqueur = "ALICE";\n    printf("%d %d %s\\n", f->le_joueur_A->le_numero_affrontement, f->le_joueur_B->le_numero_affrontement, f->le_joueur_A->le_vainqueur);\n    printf("%s\\n", x->le_joueur_A == NULL && x->le_joueur_B == NULL ? "x est une feuille" : "?");\n    liberer_stock(stock, nb);`), attendu: '0 1 ALICE\nx est une feuille\n' },
  ],
});
X.push({
  id: 'sda-exam-arbre', niveau: 9, diff: 4, type: 'c', titre: 'Sujet compétition : l\'arbre des matchs',
  prelude: COMP + AFFR_T + AFFR_N + R`
/* p_outils : affiche <decalage> fois 4 espaces */
void afficher_decalage(int decalage){
    for (int i = 0; i < decalage; i++){
        printf("    ");
    }
}
`, cache: STOCK_LIB, fuites: true,
  consigne: R`<p>Questions 4 et 5 du sujet.</p>
<p>4. Écris <code>a_affrontement nouveau_arbre(int nb_tours, a_affrontement* stock, int* nb_affrontements)</code> : avec 0 tour, c'est une feuille (un affrontement sans joueurs) ; sinon, on crée <b>d'abord</b> l'arbre du joueur A (<code>nb_tours − 1</code> tours), <b>puis</b> celui du joueur B, et enfin l'affrontement qui les oppose. Cet ordre fixe les numéros.</p>
<p>5. Écris <code>void afficher_arbre(a_affrontement ceci, int decalage, void (*afficheur)(t_competiteur))</code> : si <code>ceci</code> n'est pas <code>NULL</code>, affiche le décalage, puis <code>match N : </code>, puis le vainqueur avec <code>afficheur</code>, puis un retour à la ligne ; puis les arbres de A et de B avec un décalage de plus.</p>`,
  exemple: { code: R`a_affrontement stock[3];
int nb = 0;
a_affrontement a = nouveau_arbre(1, stock, &nb);
afficher_arbre(a, 0, afficher_competiteur);`, sortie: 'match 2 : ( VIDE )\n    match 0 : ( VIDE )\n    match 1 : ( VIDE )' },
  depart: R`a_affrontement nouveau_arbre(int nb_tours, a_affrontement* stock, int* nb_affrontements){
    return NULL;
}

void afficher_arbre(a_affrontement ceci, int decalage, void (*afficheur)(t_competiteur)){

}
`,
  solution: R`a_affrontement nouveau_arbre(int nb_tours, a_affrontement* stock, int* nb_affrontements){
    if (nb_tours == 0){
        return nouveau_affrontement(stock, nb_affrontements, NULL, NULL);
    }
    a_affrontement a = nouveau_arbre(nb_tours - 1, stock, nb_affrontements);
    a_affrontement b = nouveau_arbre(nb_tours - 1, stock, nb_affrontements);
    return nouveau_affrontement(stock, nb_affrontements, a, b);
}

void afficher_arbre(a_affrontement ceci, int decalage, void (*afficheur)(t_competiteur)){
    if (ceci == NULL){
        return;
    }
    afficher_decalage(decalage);
    printf("match %d : ", ceci->le_numero_affrontement);
    afficheur(ceci->le_vainqueur);
    printf("\n");
    afficher_arbre(ceci->le_joueur_A, decalage + 1, afficheur);
    afficher_arbre(ceci->le_joueur_B, decalage + 1, afficheur);
}
`,
  indices: [
    R`<p><code>nouveau_arbre</code> est récursive : le cas de base est <code>nb_tours == 0</code>. Remarque : <code>nb_affrontements</code> est déjà un pointeur, on le passe tel quel aux appels (sans <code>&amp;</code>).</p>`,
    R`<p>Range les deux sous-arbres dans des variables <code>a</code> puis <code>b</code> avant de créer le match : en C, l'ordre d'évaluation des arguments d'une fonction n'est pas garanti, donc <code>nouveau_affrontement(..., nouveau_arbre(...), nouveau_arbre(...))</code> pourrait numéroter dans un ordre différent.</p>`,
    R`<pre><code class="c">a_affrontement a = nouveau_arbre(nb_tours - 1, stock, nb_affrontements);
a_affrontement b = ...;
return nouveau_affrontement(stock, nb_affrontements, a, b);</code></pre><p>L'affichage suit le modèle de <code>afficher_indente</code> (préfixe avec décalage).</p>`,
  ],
  tests: [
    { nom: 'un tour', main: M(`    a_affrontement stock[3];\n    int nb = 0;\n    a_affrontement a = nouveau_arbre(1, stock, &nb);\n    afficher_arbre(a, 0, afficher_competiteur);\n    liberer_stock(stock, nb);`), attendu: 'match 2 : ( VIDE )\n    match 0 : ( VIDE )\n    match 1 : ( VIDE )\n' },
    { nom: 'zéro tour', main: M(`    a_affrontement stock[1];\n    int nb = 0;\n    a_affrontement a = nouveau_arbre(0, stock, &nb);\n    printf("%d %d %s\\n", nb, a->le_numero_affrontement, a->le_joueur_A == NULL ? "feuille" : "?");\n    liberer_stock(stock, nb);`), attendu: '1 0 feuille\n' },
    { nom: 'deux tours avec vainqueurs', main: M(`    a_affrontement stock[7];\n    int nb = 0;\n    a_affrontement a = nouveau_arbre(2, stock, &nb);\n    stock[0]->le_vainqueur = "NAT";\n    stock[1]->le_vainqueur = "LEO";\n    stock[2]->le_vainqueur = "NAT";\n    afficher_arbre(a, 0, afficher_competiteur);\n    printf("%d affrontements\\n", nb);\n    liberer_stock(stock, nb);`), attendu: 'match 6 : ( VIDE )\n    match 2 : [NAT]\n        match 0 : [NAT]\n        match 1 : [LEO]\n    match 5 : ( VIDE )\n        match 3 : ( VIDE )\n        match 4 : ( VIDE )\n7 affrontements\n' },
    { nom: 'trois tours : 15 matchs', main: M(`    a_affrontement stock[15];\n    int nb = 0;\n    a_affrontement a = nouveau_arbre(3, stock, &nb);\n    printf("%d %d %d\\n", nb, a->le_numero_affrontement, a->le_joueur_A->le_joueur_B->le_numero_affrontement);\n    liberer_stock(stock, nb);`), attendu: '15 14 5\n' },
  ],
});
const COMP_FULL = COMP + R`
/* p_outils */
int deux_puissance_k(int k){
    int r = 1;
    for (int i = 0; i < k; i++){
        r = r * 2;
    }
    return r;
}
int deux_puissance_k_moins_1(int k){
    return deux_puissance_k(k) - 1;
}
int saisie_choix(){
    int c = 0;
    scanf("%d", &c);
    return c;
}

/* p_competiteur : lit un pseudo au clavier */
t_competiteur nouveau_competiteur(){
    char buffer[32];
    printf("pseudo ? ");
    scanf("%31s", buffer);
    printf("%s\n", buffer);
    t_competiteur c = malloc(strlen(buffer) + 1);
    strcpy(c, buffer);
    return c;
}

/* 1 si <ceci> gagne, 0 si <cela> gagne (un compétiteur absent perd) */
int compare_competiteurs(t_competiteur ceci, t_competiteur cela){
    if (ceci == COMPETITEUR_NON_INITIALISE){
        return 0;
    }
    if (cela == COMPETITEUR_NON_INITIALISE){
        return 1;
    }
    printf("%s (1) contre %s (2) ? ", ceci, cela);
    int c = saisie_choix();
    printf("%d\n", c);
    return c == 1;
}
` + AFFR_T + AFFR_N + R`
a_affrontement nouveau_arbre(int nb_tours, a_affrontement* stock, int* nb_affrontements){
    if (nb_tours == 0){
        return nouveau_affrontement(stock, nb_affrontements, NULL, NULL);
    }
    a_affrontement a = nouveau_arbre(nb_tours - 1, stock, nb_affrontements);
    a_affrontement b = nouveau_arbre(nb_tours - 1, stock, nb_affrontements);
    return nouveau_affrontement(stock, nb_affrontements, a, b);
}

void afficher_arbre(a_affrontement ceci, int decalage, void (*afficheur)(t_competiteur)){
    if (ceci == NULL){
        return;
    }
    for (int i = 0; i < decalage; i++){
        printf("    ");
    }
    printf("match %d : ", ceci->le_numero_affrontement);
    afficheur(ceci->le_vainqueur);
    printf("\n");
    afficher_arbre(ceci->le_joueur_A, decalage + 1, afficheur);
    afficher_arbre(ceci->le_joueur_B, decalage + 1, afficheur);
}

typedef enum{
    OUVERTE,
    FERMEE,
    TERMINEE,
    NB_MODES
}t_mode;

char* t_mode_image[NB_MODES] = {"OUVERTE", "FERMEE", "TERMINEE"};
`;
const COMP_T = R`
typedef struct s_competition{
    int le_nb_tours;
    a_affrontement* les_affrontements;
    int le_nb_affrontements;
    t_mode le_mode;
    a_affrontement l_arbre;
}t_struct_competition;

typedef t_struct_competition* t_competition;
`;
const COMP_LIB = R`
void detruire_competition(t_competition c){
    if (c == NULL){
        return;
    }
    for (int i = 0; i < c->le_nb_affrontements; i++){
        a_affrontement a = c->les_affrontements[i];
        if (a->le_joueur_A == NULL && a->le_vainqueur != NULL){
            free(a->le_vainqueur);
        }
        free(a);
    }
    free(c->les_affrontements);
    free(c);
}
`;
const COMP_F1 = R`
t_competition nouvelle_competition(int nb_tours){
    t_competition c = malloc(sizeof(t_struct_competition));
    c->le_nb_tours = nb_tours;
    c->le_mode = OUVERTE;
    c->les_affrontements = malloc(deux_puissance_k_moins_1(nb_tours + 1) * sizeof(a_affrontement));
    c->le_nb_affrontements = 0;
    c->l_arbre = nouveau_arbre(nb_tours, c->les_affrontements, &c->le_nb_affrontements);
    return c;
}

int inscrire_competiteur(t_competition ceci, int entree){
    if (ceci == NULL || ceci->le_mode != OUVERTE){
        return 0;
    }
    if (entree < 0 || entree >= ceci->le_nb_affrontements){
        return 0;
    }
    a_affrontement a = ceci->les_affrontements[entree];
    if (a->le_joueur_A != NULL || a->le_joueur_B != NULL){
        return 0;
    }
    a->le_vainqueur = nouveau_competiteur();
    return 1;
}

int fermer_inscription(t_competition ceci){
    if (ceci == NULL || ceci->le_mode != OUVERTE){
        return 0;
    }
    ceci->le_mode = FERMEE;
    return 1;
}
`;
X.push({
  id: 'sda-exam-competition', niveau: 9, diff: 5, type: 'c', titre: 'Sujet compétition : créer et inscrire',
  prelude: COMP_FULL + COMP_T, cache: COMP_LIB, fuites: true,
  consigne: R`<p>Questions 13, 14 et 15. Tout le reste du sujet est fourni (voir « Déjà fourni ») : affrontements, arbre, <code>t_mode</code>, et le type <code>t_competition</code>, qui est un <b>pointeur</b> vers la structure (c'est pour cela qu'une fonction qui reçoit <code>t_competition ceci</code> peut modifier la compétition).</p><ul>
<li><code>t_competition nouvelle_competition(int nb_tours)</code> : alloue la structure ; nombre de tours ; mode <code>OUVERTE</code> ; tableau d'affrontements de la bonne taille (2<sup>N+1</sup> − 1 cases : <code>deux_puissance_k_moins_1(nb_tours + 1)</code>) ; nombre d'affrontements à 0 ; puis l'arbre avec <code>nouveau_arbre</code>, qui remplit le tableau et le compteur.</li>
<li><code>int inscrire_competiteur(t_competition ceci, int entree)</code> : renvoie 0 sans rien faire si <code>ceci</code> vaut <code>NULL</code>, si le mode n'est pas <code>OUVERTE</code>, ou si l'affrontement numéro <code>entree</code> n'existe pas ou n'est pas une feuille ; sinon son vainqueur devient <code>nouveau_competiteur()</code> (qui lit un pseudo au clavier) et renvoie 1.</li>
<li><code>int fermer_inscription(t_competition ceci)</code> : 0 si <code>NULL</code> ou pas <code>OUVERTE</code> ; sinon passe en <code>FERMEE</code> et renvoie 1.</li></ul>`,
  exemple: { avant: 'Avec « ALICE » puis « BOB » tapés au clavier :', code: R`t_competition c = nouvelle_competition(1);
inscrire_competiteur(c, 0);
inscrire_competiteur(c, 1);
afficher_arbre(c->l_arbre, 0, afficher_competiteur);`, sortie: 'pseudo ? ALICE\npseudo ? BOB\nmatch 2 : ( VIDE )\n    match 0 : [ALICE]\n    match 1 : [BOB]' },
  depart: R`t_competition nouvelle_competition(int nb_tours){
    return NULL;
}

int inscrire_competiteur(t_competition ceci, int entree){
    return 0;
}

int fermer_inscription(t_competition ceci){
    return 0;
}
`,
  solution: COMP_F1.trim() + '\n',
  indices: [
    R`<p><code>t_competition</code> est déjà un pointeur : <code>malloc(sizeof(t_struct_competition))</code> (la taille de la <b>structure</b>, pas du pointeur). Ensuite, tous les champs s'écrivent avec <code>-&gt;</code>.</p>`,
    R`<p>Pour <code>nouveau_arbre</code>, il faut l'adresse du compteur : <code>&amp;c-&gt;le_nb_affrontements</code>. Une feuille est un affrontement dont <code>le_joueur_A</code> et <code>le_joueur_B</code> valent <code>NULL</code>.</p>`,
    R`<pre><code class="c">c-&gt;les_affrontements = malloc(deux_puissance_k_moins_1(nb_tours + 1) * sizeof(a_affrontement));
c-&gt;le_nb_affrontements = 0;
c-&gt;l_arbre = nouveau_arbre(nb_tours, c-&gt;les_affrontements, &amp;c-&gt;le_nb_affrontements);</code></pre><p>Et dans <code>inscrire_competiteur</code> : <code>a_affrontement a = ceci-&gt;les_affrontements[entree];</code></p>`,
  ],
  tests: [
    { nom: 'exemple', stdin: 'ALICE\nBOB\n', main: M(`    t_competition c = nouvelle_competition(1);\n    inscrire_competiteur(c, 0);\n    inscrire_competiteur(c, 1);\n    afficher_arbre(c->l_arbre, 0, afficher_competiteur);\n    detruire_competition(c);`), attendu: 'pseudo ? ALICE\npseudo ? BOB\nmatch 2 : ( VIDE )\n    match 0 : [ALICE]\n    match 1 : [BOB]\n' },
    { nom: 'champs de la compétition', main: M(`    t_competition c = nouvelle_competition(2);\n    printf("%d %d %s %d\\n", c->le_nb_tours, c->le_nb_affrontements, t_mode_image[c->le_mode], c->l_arbre->le_numero_affrontement);\n    detruire_competition(c);`), attendu: '2 7 OUVERTE 6\n' },
    { nom: 'inscriptions refusées', stdin: 'NAT\nLEO\n', main: M(`    t_competition c = nouvelle_competition(1);\n    printf("%d\\n", inscrire_competiteur(c, 2));\n    printf("%d\\n", inscrire_competiteur(c, 7));\n    printf("%d\\n", inscrire_competiteur(NULL, 0));\n    printf("%d\\n", inscrire_competiteur(c, 0));\n    printf("%d ", fermer_inscription(c));\n    printf("%d\\n", fermer_inscription(c));\n    printf("%d %s\\n", inscrire_competiteur(c, 1), t_mode_image[c->le_mode]);\n    detruire_competition(c);`), attendu: '0\n0\n0\npseudo ? NAT\n1\n1 0\n0 FERMEE\n' },
    { nom: 'zéro tour', stdin: 'SOLO\n', main: M(`    t_competition c = nouvelle_competition(0);\n    printf("%d\\n", inscrire_competiteur(c, 0));\n    afficher_arbre(c->l_arbre, 0, afficher_competiteur);\n    detruire_competition(c);`), attendu: 'pseudo ? SOLO\n1\nmatch 0 : [SOLO]\n' },
  ],
});
X.push({
  id: 'sda-exam-resultat', niveau: 9, diff: 5, type: 'c', titre: 'Sujet compétition : matchs et vainqueur',
  prelude: COMP_FULL + COMP_T + COMP_F1, cache: COMP_LIB, fuites: true,
  consigne: R`<p>Questions 16 et 17 : la fin du sujet.</p><ul>
<li><code>int enregistrer_resultat(t_competition ceci, int entree)</code> : renvoie 0 sans rien faire si <code>ceci</code> vaut <code>NULL</code>, si le mode n'est pas <code>FERMEE</code>, si le match numéro <code>entree</code> n'existe pas ou si c'est une feuille (pas de match à jouer). Sinon, le vainqueur du match devient celui de ses deux joueurs (A ou B) qui gagne selon <code>compare_competiteurs</code> (1 : le premier gagne ; la fonction demande au clavier qui a gagné), et renvoie 1.</li>
<li><code>int terminer_competition(t_competition ceci)</code> : renvoie 0 si <code>ceci</code> vaut <code>NULL</code>, si le mode n'est pas <code>FERMEE</code>, ou si la finale (la racine <code>l_arbre</code>) n'a pas encore de vainqueur ; sinon passe en <code>TERMINEE</code> et renvoie 1.</li></ul>`,
  exemple: { avant: 'Pseudos ALICE, BOB, puis « 2 » tapé pour dire que BOB gagne :', code: R`t_competition c = nouvelle_competition(1);
inscrire_competiteur(c, 0);
inscrire_competiteur(c, 1);
fermer_inscription(c);
enregistrer_resultat(c, 2);
terminer_competition(c);
afficher_arbre(c->l_arbre, 0, afficher_competiteur);`, sortie: 'pseudo ? ALICE\npseudo ? BOB\nALICE (1) contre BOB (2) ? 2\nmatch 2 : [BOB]\n    match 0 : [ALICE]\n    match 1 : [BOB]' },
  depart: R`int enregistrer_resultat(t_competition ceci, int entree){
    return 0;
}

int terminer_competition(t_competition ceci){
    return 0;
}
`,
  solution: R`int enregistrer_resultat(t_competition ceci, int entree){
    if (ceci == NULL || ceci->le_mode != FERMEE){
        return 0;
    }
    if (entree < 0 || entree >= ceci->le_nb_affrontements){
        return 0;
    }
    a_affrontement m = ceci->les_affrontements[entree];
    if (m->le_joueur_A == NULL || m->le_joueur_B == NULL){
        return 0;
    }
    t_competiteur a = m->le_joueur_A->le_vainqueur;
    t_competiteur b = m->le_joueur_B->le_vainqueur;
    if (compare_competiteurs(a, b)){
        m->le_vainqueur = a;
    }
    else{
        m->le_vainqueur = b;
    }
    return 1;
}

int terminer_competition(t_competition ceci){
    if (ceci == NULL || ceci->le_mode != FERMEE){
        return 0;
    }
    if (ceci->l_arbre->le_vainqueur == COMPETITEUR_NON_INITIALISE){
        return 0;
    }
    ceci->le_mode = TERMINEE;
    return 1;
}
`,
  indices: [
    R`<p>Commence par toutes les vérifications qui renvoient 0, une par une. Ensuite récupère le match : <code>a_affrontement m = ceci-&gt;les_affrontements[entree];</code>.</p>`,
    R`<p>Les deux joueurs d'un match sont des affrontements : le compétiteur de A est <code>m-&gt;le_joueur_A-&gt;le_vainqueur</code>. <code>compare_competiteurs(a, b)</code> renvoie 1 si <code>a</code> gagne.</p>`,
    R`<pre><code class="c">t_competiteur a = m-&gt;le_joueur_A-&gt;le_vainqueur;
t_competiteur b = m-&gt;le_joueur_B-&gt;le_vainqueur;
if (compare_competiteurs(a, b)){
    m-&gt;le_vainqueur = a;
}
else{
    ...
}
return 1;</code></pre>`,
  ],
  explication: R`<p>Le vainqueur d'un match pointe vers la <b>même chaîne</b> que celui de la feuille : on ne recopie pas le pseudo. C'est pourquoi la destruction ne libère les pseudos qu'au niveau des feuilles (sinon double <code>free</code>).</p>`,
  tests: [
    { nom: 'exemple', stdin: 'ALICE\nBOB\n2\n', main: M(`    t_competition c = nouvelle_competition(1);\n    inscrire_competiteur(c, 0);\n    inscrire_competiteur(c, 1);\n    fermer_inscription(c);\n    enregistrer_resultat(c, 2);\n    terminer_competition(c);\n    afficher_arbre(c->l_arbre, 0, afficher_competiteur);\n    detruire_competition(c);`), attendu: 'pseudo ? ALICE\npseudo ? BOB\nALICE (1) contre BOB (2) ? 2\nmatch 2 : [BOB]\n    match 0 : [ALICE]\n    match 1 : [BOB]\n' },
    { nom: 'refus si mauvais mode', stdin: 'NAT\nLEO\n', main: M(`    t_competition c = nouvelle_competition(1);\n    inscrire_competiteur(c, 0);\n    inscrire_competiteur(c, 1);\n    printf("%d %d\\n", enregistrer_resultat(c, 2), terminer_competition(c));\n    fermer_inscription(c);\n    printf("%d %d %d\\n", enregistrer_resultat(c, 0), enregistrer_resultat(c, 9), terminer_competition(c));\n    printf("%d %d\\n", enregistrer_resultat(NULL, 2), terminer_competition(NULL));\n    detruire_competition(c);`), attendu: 'pseudo ? NAT\npseudo ? LEO\n0 0\n0 0 0\n0 0\n' },
    { nom: 'tournoi à deux tours', stdin: 'NAT\nLEO\nSAM\nJOE\n1\n2\n2\n', main: M(`    t_competition c = nouvelle_competition(2);\n    int entrees[] = {0, 1, 3, 4};\n    for (int i = 0; i < 4; i++){\n        inscrire_competiteur(c, entrees[i]);\n    }\n    fermer_inscription(c);\n    enregistrer_resultat(c, 2);\n    enregistrer_resultat(c, 5);\n    printf("%d\\n", terminer_competition(c));\n    enregistrer_resultat(c, 6);\n    printf("%d ", terminer_competition(c));\n    printf("%s\\n", t_mode_image[c->le_mode]);\n    afficher_arbre(c->l_arbre, 0, afficher_competiteur);\n    printf("%d\\n", enregistrer_resultat(c, 6));\n    detruire_competition(c);`), attendu: 'pseudo ? NAT\npseudo ? LEO\npseudo ? SAM\npseudo ? JOE\nNAT (1) contre LEO (2) ? 1\nSAM (1) contre JOE (2) ? 2\n0\nNAT (1) contre JOE (2) ? 2\n1 TERMINEE\nmatch 6 : [JOE]\n    match 2 : [NAT]\n        match 0 : [NAT]\n        match 1 : [LEO]\n    match 5 : [JOE]\n        match 3 : [SAM]\n        match 4 : [JOE]\n0\n' },
    { nom: 'forfait', stdin: 'SEUL\n', main: M(`    t_competition c = nouvelle_competition(1);\n    inscrire_competiteur(c, 1);\n    fermer_inscription(c);\n    enregistrer_resultat(c, 2);\n    printf("%d\\n", terminer_competition(c));\n    afficher_arbre(c->l_arbre, 0, afficher_competiteur);\n    detruire_competition(c);`), attendu: 'pseudo ? SEUL\n1\nmatch 2 : [SEUL]\n    match 0 : ( VIDE )\n    match 1 : [SEUL]\n' },
  ],
});
})(typeof window !== 'undefined' ? window : globalThis);
