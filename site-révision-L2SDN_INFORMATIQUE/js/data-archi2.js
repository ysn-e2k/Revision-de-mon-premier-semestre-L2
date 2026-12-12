/* Exercices d'Architecture système : niveaux 6 à 10 */
(function (G) {
const R = (s, ...v) => String.raw(s, ...v).replace(/\$\\\{/g, '${').replace(/\\`/g, '`');
const M = body => `int main(void){\n${body}\n    return 0;\n}`;
const T = '\t';
const X = G.EXOS.archi.exos;
const PROC_INC = '#include <stdio.h>\n#include <stdlib.h>\n#include <unistd.h>\n#include <sys/wait.h>\n';
const ERR_VIDE = msg => r => r.err.trim() ? null : msg;

/* ---------- Sources des sujets ---------- */
const P_LABEL_H = R`#ifndef P_LABEL_H
#define P_LABEL_H
#include <stdio.h>

typedef enum e_label{
    ESPACE,
    LETTRE,
    CHIFFRE,
    MOT,
    NOMBRE,
    OUVRANTE,
    FERMANTE,
    PONCTUATION,
    RESTE,
    NB_LABELS}t_label;

typedef struct s_caractere_labelise{
    char le_caractere;
    t_label le_label;
}t_caractere_labelise;

#endif // P_LABEL_H
`;
const P_LABEL_C = R`#include "p_label.h"

t_label label_de(char c){
    if (c == ' '){
        return ESPACE;
    }
    if (c >= '0' && c <= '9'){
        return CHIFFRE;
    }
    if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')){
        return LETTRE;
    }
    return RESTE;
}
`;
const REGROUPEUR_C = R`#include <stdio.h>
#include "p_label.h"

t_label label_de(char c);

int main(int argc, char** argv){
    if (argc != 2){
        fprintf(stderr, "USAGE :\n\t%s <texte>\n", argv[0]);
        return 1;
    }
    for (int i = 0; argv[1][i] != '\0'; i++){
        printf("%c -> %d\n", argv[1][i], label_de(argv[1][i]));
    }
    return 0;
}
`;
const KONKAT_C = R`#include <stdio.h>
#include <stdlib.h>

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

int main(int argc, char** argv){
    for (int i = 1; i < argc; i++){
        afficher_fichier(argv[i]);
    }
    return EXIT_SUCCESS;
}
`;
const P_CARTE_H = R`#ifndef P_CARTE_H
#define P_CARTE_H

#define FIN 0
#define CONTINUE 1
#define HAUT 2
#define GAUCHE 3
#define BAS 4
#define DROITE 5
#define NB_SYMBOLES 6

typedef char t_symbole;
extern char* t_symbole_image[NB_SYMBOLES];

#define PREMIER_DIRECTION HAUT
#define DERNIERE_DIRECTION DROITE

void afficher_message(const t_symbole* ceci);

int deplacer(t_symbole ceci);

void afficher_position();

#endif
`;
const P_CARTE_C = R`#include <stdio.h>
#include "p_carte.h"

char* t_symbole_image[NB_SYMBOLES] = {"FIN", "CONTINUE", "HAUT", "GAUCHE", "BAS", "DROITE"};

void afficher_message(const t_symbole* ceci){
    int i = 0;
    printf("[ ");
    while(ceci[i] > CONTINUE){
        printf("%s ", t_symbole_image[(int)(ceci[i])]);
        i++;
    }
    printf("%s ]\n", t_symbole_image[(int)(ceci[i])]);
}

int mon_x = 0;
int mon_y = 0;

int deplacer(t_symbole ceci){
    switch(ceci){
        case HAUT : mon_y++;
        break;
        case GAUCHE : mon_x++;
        break;
        case BAS : mon_y--;
        break;
        case DROITE : mon_x--;
        break;
        default :
        fprintf(stderr, "Deplacement inconnu => %d", ceci);
        return 0;
    }
    return 1;
}

void afficher_position(){
    printf("abscisse : %d ; ordonnée : %d\n", mon_x, mon_y);
}
`;
const P_COMM_H = R`#ifndef P_COMM_H
#define P_COMM_H

#define TAILLE_BUFFER 10
extern char mon_buffer[TAILLE_BUFFER];

void initialiser_comm();
char* inter_comm_controleur();
char* inter_comm_executeur();
int usage(int argc, char** argv);

#endif
`;
const COMM_DEBUT = R`#include <stdlib.h>
#include <stdio.h>
#include <unistd.h>
#include "p_comm.h"

char mon_buffer[TAILLE_BUFFER];
int mon_tube[2];
char mon_comm_executeur[8];
char mon_comm_controleur[8];
`;
const COMM_INIT = R`
void initialiser_comm(){
    if (pipe(mon_tube) != 0){
        fprintf(stderr, "Echec de la création du tube\n");
        exit(-1);
    }
    sprintf(mon_comm_executeur, "%d", mon_tube[0]);
    sprintf(mon_comm_controleur, "%d", mon_tube[1]);
}
`;
const COMM_FIN = R`
char* inter_comm_controleur(){
    return mon_comm_controleur;
}

char* inter_comm_executeur(){
    return mon_comm_executeur;
}

int usage(int argc, char** argv){
    if(argc != 2){
        fprintf(stderr, "USAGE :\n\t%s <canal_communication>", argv[0]);
        exit(-1);
    }
    return atoi(argv[1]);
}
`;
const P_COMM_C = COMM_DEBUT + COMM_INIT + COMM_FIN;
const CONTROLEUR_C = R`#include <stdlib.h>
#include <stdio.h>
#include <unistd.h>
#include "p_carte.h"
#include "p_comm.h"

char ma_continuation = 1;
char mon_choix;

void menu(){
    mon_choix = NB_SYMBOLES;
    while(0 > mon_choix || mon_choix >= NB_SYMBOLES){
        printf("0 - Quitter\n");
        printf("1 - Envoyer\n");
        for(t_symbole d = PREMIER_DIRECTION; d <= DERNIERE_DIRECTION; d++){
            printf("%d - Aller %s\n", d, t_symbole_image[(int)d]);
        }
        printf("Faites votre choix : ");
        scanf("%hhd", &mon_choix);
    }
}

void construire_cmd(){
    mon_choix = NB_SYMBOLES;
    int mon_nb_utiles = 0;
    while(mon_choix > CONTINUE && mon_nb_utiles < TAILLE_BUFFER - 1){
        menu();
        mon_buffer[mon_nb_utiles] = mon_choix;
        mon_nb_utiles++;
    }
    if(mon_nb_utiles <= CONTINUE){
        mon_buffer[mon_nb_utiles] = mon_choix;
    }else{
        mon_buffer[mon_nb_utiles] = CONTINUE;
    }
    mon_nb_utiles++;
    if(mon_choix == FIN){
        ma_continuation = 0;
    }
}

int main(int argc, char** argv){
    int mon_canal = usage(argc, argv);
    while(ma_continuation){
        construire_cmd();
        afficher_message((t_symbole*)mon_buffer);
        write(mon_canal, mon_buffer, TAILLE_BUFFER);
    }
    return 0;
}
`;
const EXECUTEUR_C = R`#include <stdlib.h>
#include <stdio.h>
#include <unistd.h>
#include "p_carte.h"
#include "p_comm.h"

int ma_continuation = 1;

void traiter_cmd(){
    int i = 0;
    while(mon_buffer[i] > CONTINUE){
        deplacer(mon_buffer[i]);
        i++;
    }
    if(mon_buffer[i] == FIN){
        ma_continuation = 0;
    }
}

int main(int argc, char** argv){
    int mon_canal = usage(argc, argv);
    afficher_position();
    while(ma_continuation){
        read(mon_canal, mon_buffer, TAILLE_BUFFER);
        traiter_cmd();
        afficher_position();
    }
    return 0;
}
`;
const APPLICATION_DEBUT = R`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include "p_comm.h"

int main(){
    initialiser_comm();
    char* params_executeur[] = {"./executeur.exe", inter_comm_executeur(), NULL};
    char* params_controleur[] = {"./controleur.exe", inter_comm_controleur(), NULL};

    pid_t mon_pid = fork();
    if(mon_pid < 0){
        fprintf(stderr, "Creation de processus échoué\n");
        exit(-1);
    }
`;
const APPLICATION_C = APPLICATION_DEBUT + R`    if(mon_pid == 0){
        execv(params_executeur[0], params_executeur);
        perror("execv executeur");
        exit(-1);
    }else{
        execv(params_controleur[0], params_controleur);
        perror("execv controleur");
        exit(-1);
    }
    return 0;
}
`;
const CARTE_FILES = { 'p_carte.h': P_CARTE_H, 'p_carte.c': P_CARTE_C, 'p_comm.h': P_COMM_H, 'p_comm.c': P_COMM_C, 'executeur.c': EXECUTEUR_C, 'controleur.c': CONTROLEUR_C, 'application.c': APPLICATION_C };

/* ======================= Niveau 6 : compilation et makefile ======================= */
X.push({
  id: 'archi-compil-quiz', niveau: 5, diff: 2, type: 'quiz', titre: 'Du fichier .c au programme',
  consigne: R`<p>La construction d'un programme C se fait en deux grandes étapes :</p><ol>
<li><b>compilation</b> de chaque fichier <code>.c</code> séparément : <code>gcc -c -Wall -Wextra p_label.c</code> produit <code>p_label.o</code> (un fichier <b>objet</b>). Avant de compiler, le <b>préprocesseur</b> traite les directives <code>#include</code>, <code>#define</code>, <code>#ifndef</code>… ;</li>
<li><b>édition de liens</b> : <code>gcc -o regroupeur.exe regroupeur.o p_label.o</code> rassemble les <code>.o</code> en un seul exécutable.</li></ol>
<p>Les fichiers <code>.h</code> (en-têtes) contiennent les <b>déclarations</b> (types, prototypes, <code>extern</code>) ; les <code>.c</code> contiennent les <b>définitions</b> (le code des fonctions, les variables).</p>`,
  questions: [
    { q: 'Quelle option de gcc compile sans faire l\'édition de liens (produit un .o) ?', reponses: ['-c'], pourquoi: '<code>-c</code> = compiler seulement. <code>-o nom</code> choisit le nom du fichier produit.' },
    { q: 'Que font <code>-Wall</code> et <code>-Wextra</code> ?', choix: ['Elles activent les avertissements (warnings) du compilateur', 'Elles accélèrent le programme', 'Elles suppriment les erreurs'], bonne: 0, pourquoi: '<code>-Wall</code> active la plupart des avertissements, <code>-Wextra</code> en ajoute d\'autres : c\'est le maximum demandé dans les sujets.' },
    { q: 'À quoi servent <code>#ifndef P_LABEL_H</code> et <code>#define P_LABEL_H</code> au début de <code>p_label.h</code> ?', choix: ['À éviter que le contenu du fichier soit inclus deux fois (gardes d\'inclusion)', 'À définir la fonction main', 'À compiler plus vite'], bonne: 0, pourquoi: 'Si <code>P_LABEL_H</code> est déjà défini (deuxième inclusion), tout est ignoré jusqu\'à <code>#endif</code>. Sans cela, les types seraient définis deux fois : erreur.' },
    { q: 'Quelle autre directive va avec ces deux-là, à la fin du fichier ?', reponses: ['#endif'], regex: /^#\s*endif\b/, pourquoi: '<code>#endif</code> ferme le bloc ouvert par <code>#ifndef</code>.' },
    { q: 'Que signifie <code>extern char mon_buffer[TAILLE_BUFFER];</code> dans <code>p_comm.h</code> ?', choix: ['La variable existe, mais elle est définie dans un autre fichier (p_comm.c) : on l\'annonce sans réserver de mémoire', 'La variable est privée à ce fichier', 'La variable est constante'], bonne: 0, pourquoi: 'La définition (sans <code>extern</code>) est écrite une seule fois, dans <code>p_comm.c</code>. Tous les fichiers qui incluent le <code>.h</code> peuvent l\'utiliser, et l\'éditeur de liens les relie à cette unique variable.' },
    { q: 'On modifie seulement <code>p_label.c</code>. Quels fichiers faut-il refaire ?', choix: ['p_label.o puis regroupeur.exe', 'Tous les .o', 'Seulement regroupeur.exe'], bonne: 0, pourquoi: 'C\'est tout l\'intérêt de la compilation séparée (et de make) : on ne recompile que ce qui dépend du fichier modifié.' },
    { q: 'On modifie <code>p_label.h</code>, inclus par <code>p_label.c</code> et <code>regroupeur.c</code>. Quels <code>.o</code> faut-il refaire ?', choix: ['p_label.o et regroupeur.o', 'Aucun', 'Seulement p_label.o'], bonne: 0, pourquoi: 'Un <code>.o</code> dépend de son <code>.c</code> <b>et</b> de tous les <code>.h</code> qu\'il inclut.' },
  ],
  indices: [
    R`<p>Deux étapes : <code>gcc -c</code> (un .c → un .o) puis <code>gcc -o</code> (des .o → un exécutable).</p>`,
    R`<p>Les directives <code>#ifndef</code>/<code>#define</code>/<code>#endif</code> forment les « gardes d'inclusion ». <code>extern</code> = « défini ailleurs ».</p>`,
    R`<p>Pour savoir quoi refaire, suis les flèches : <code>p_label.h</code> → (inclus par) <code>p_label.c</code> et <code>regroupeur.c</code> → leurs <code>.o</code> → l'exécutable.</p>`,
  ],
});
const LABEL_FILES = { 'p_label.h': P_LABEL_H, 'p_label.c': P_LABEL_C, 'regroupeur.c': REGROUPEUR_C };
X.push({
  id: 'archi-gcc-commandes', niveau: 5, diff: 2, type: 'shell', titre: 'Compiler à la main avec gcc',
  files: LABEL_FILES,
  consigne: R`<p>Le dossier contient la bibliothèque <code>p_label</code> (<code>p_label.h</code> et <code>p_label.c</code>) et le programme <code>regroupeur.c</code>. Écris les commandes qui :</p><ol>
<li>compilent <code>p_label.c</code> en <code>p_label.o</code>, avec les avertissements <code>-Wall -Wextra</code> ;</li>
<li>compilent <code>regroupeur.c</code> en <code>regroupeur.o</code>, avec les mêmes options ;</li>
<li>font l'édition de liens des deux <code>.o</code> pour créer <code>regroupeur.exe</code> ;</li>
<li>lancent <code>./regroupeur.exe "Le 12"</code>.</li></ol>`,
  exemple: { code: 'gcc -c -Wall -Wextra outils.c\ngcc -o outils.exe outils.o', note: 'Le <code>.h</code> ne se compile pas : il est recopié par <code>#include</code> dans chaque <code>.c</code> qui l\'inclut.' },
  depart: '# Écris tes commandes ici, une par ligne\n', solution: 'gcc -c -Wall -Wextra p_label.c\ngcc -c -Wall -Wextra regroupeur.c\ngcc -o regroupeur.exe regroupeur.o p_label.o\n./regroupeur.exe "Le 12"\n',
  indices: [
    R`<p>Compilation seule : <code>gcc -c</code> suivi des options et du fichier <code>.c</code>. Le fichier <code>.o</code> prend automatiquement le même nom.</p>`,
    R`<p>Édition de liens : <code>gcc -o nom_du_programme</code> suivi de <b>tous</b> les <code>.o</code>. Sans <code>p_label.o</code>, la fonction <code>label_de</code> serait introuvable (« undefined reference »).</p>`,
    R`<pre><code class="sh">gcc -c -Wall -Wextra p_label.c
gcc -c -Wall -Wextra regroupeur.c
gcc -o regroupeur.exe ...
./regroupeur.exe "Le 12"</code></pre>`,
  ],
  tests: [{ nom: 'compilation séparée', requis: /-c\b[\s\S]*-c\b/, message: 'Compile chaque .c séparément avec gcc -c.', verifFn: me => ['p_label.o', 'regroupeur.o', 'regroupeur.exe'].filter(f => !me.fs.get('/home/alice/archi_sys/' + f)).map(f => 'Le fichier ' + f + ' devrait exister.').join(' ') || null }],
});
X.push({
  id: 'archi-p-label-h', niveau: 5, diff: 2, type: 'c', titre: 'Sujet 2023 : écrire p_label.h', fichier: 'p_label.h', departNonCompilable: true,
  consigne: R`<p>Écris le fichier d'en-tête <code>p_label.h</code> de l'annexe du sujet de décembre 2023 :</p><ul>
<li>des <b>gardes d'inclusion</b> avec la macro <code>P_LABEL_H</code> ;</li>
<li>l'inclusion de <code>&lt;stdio.h&gt;</code> ;</li>
<li>un type énuméré <code>enum e_label</code>, renommé <code>t_label</code>, avec dans l'ordre : <code>ESPACE</code>, <code>LETTRE</code>, <code>CHIFFRE</code>, <code>MOT</code>, <code>NOMBRE</code>, <code>OUVRANTE</code>, <code>FERMANTE</code>, <code>PONCTUATION</code>, <code>RESTE</code>, <code>NB_LABELS</code> ;</li>
<li>une structure <code>struct s_caractere_labelise</code>, renommée <code>t_caractere_labelise</code>, avec un champ <code>char le_caractere</code> et un champ <code>t_label le_label</code>.</li></ul>
<p>Le test inclut ton fichier <b>deux fois</b> : sans gardes d'inclusion, les types seraient définis deux fois.</p>`,
  exemple: { code: '#include "p_label.h"\n\nt_caractere_labelise c = {\'7\', CHIFFRE};\nprintf("%c %d %d\\n", c.le_caractere, c.le_label, NB_LABELS);', sortie: '7 2 9' },
  depart: '// p_label.h\n\n',
  solution: P_LABEL_H,
  indices: [
    R`<p>Squelette des gardes : <code>#ifndef P_LABEL_H</code>, <code>#define P_LABEL_H</code>, le contenu, puis <code>#endif</code> tout à la fin.</p>`,
    R`<p>Un <code>enum</code> donne des noms à des entiers : le premier vaut 0, le suivant 1… <code>NB_LABELS</code>, en dernier, vaut donc le nombre d'étiquettes. On peut définir et renommer en même temps : <code>typedef enum e_label{ ... }t_label;</code>.</p>`,
    R`<pre><code class="c">#ifndef P_LABEL_H
#define P_LABEL_H
#include &lt;stdio.h&gt;

typedef enum e_label{
    ESPACE,
    LETTRE,
    ...
    NB_LABELS}t_label;

typedef struct s_caractere_labelise{
    ...
}t_caractere_labelise;

#endif</code></pre>`,
  ],
  tests: [
    { nom: 'valeurs de l\'énumération', main: '#include "p_label.h"\n#include "p_label.h"\n\n' + M('    printf("%d %d %d %d %d\\n", ESPACE, CHIFFRE, MOT, RESTE, NB_LABELS);'), requis: /#ifndef\s+P_LABEL_H[\s\S]*#define\s+P_LABEL_H[\s\S]*#endif/, message: 'Il manque les gardes d\'inclusion (#ifndef P_LABEL_H, #define P_LABEL_H, #endif).' },
    { nom: 'la structure', main: '#include "p_label.h"\n#include "p_label.h"\n\n' + M('    t_caractere_labelise c = {\'7\', CHIFFRE};\n    struct s_caractere_labelise d;\n    d.le_caractere = \'(\';\n    d.le_label = OUVRANTE;\n    enum e_label e = PONCTUATION;\n    printf("%c %d / %c %d / %d\\n", c.le_caractere, c.le_label, d.le_caractere, d.le_label, e);') },
  ],
});
X.push({
  id: 'archi-p-carte-h', niveau: 5, diff: 3, type: 'c', titre: 'Sujet 2025 : p_carte.h et extern', fichier: 'p_carte.h', departNonCompilable: true,
  units: [{ name: 'p_carte.c', text: P_CARTE_C }],
  consigne: R`<p>Écris <code>p_carte.h</code> du sujet d'avril 2025. Le fichier <code>p_carte.c</code> (dans « Déjà fourni ») l'inclut, et le test, compilé <b>séparément</b>, aussi. Il doit contenir :</p><ul>
<li>des gardes d'inclusion avec <code>P_CARTE_H</code> ;</li>
<li>les constantes <code>FIN</code> (0), <code>CONTINUE</code> (1), <code>HAUT</code> (2), <code>GAUCHE</code> (3), <code>BAS</code> (4), <code>DROITE</code> (5), <code>NB_SYMBOLES</code> (6), avec <code>#define</code> ;</li>
<li>le type <code>t_symbole</code>, qui est un <code>char</code> ;</li>
<li>l'annonce du tableau <code>t_symbole_image</code> (de <code>NB_SYMBOLES</code> chaînes) <b>défini dans p_carte.c</b> ;</li>
<li><code>PREMIER_DIRECTION</code> égal à <code>HAUT</code> et <code>DERNIERE_DIRECTION</code> égal à <code>DROITE</code> ;</li>
<li>les prototypes de <code>afficher_message</code>, <code>deplacer</code> et <code>afficher_position</code>.</li></ul>`,
  exemple: { code: 't_symbole m[] = {HAUT, GAUCHE, FIN};\nafficher_message(m);\nprintf("%s\\n", t_symbole_image[DROITE]);', sortie: '[ HAUT GAUCHE FIN ]\nDROITE' },
  depart: '// p_carte.h\n\n',
  solution: P_CARTE_H,
  indices: [
    R`<p>Les prototypes se recopient depuis <code>p_carte.c</code> : la première ligne de chaque fonction, suivie d'un <code>;</code>.</p>`,
    R`<p>Le tableau est <b>défini</b> (avec ses valeurs) dans <code>p_carte.c</code>. Dans le <code>.h</code>, on l'<b>annonce</b> seulement avec <code>extern</code>, sans valeurs. Si tu le définissais dans le <code>.h</code>, il existerait en double (une fois par fichier qui l'inclut).</p>`,
    R`<pre><code class="c">#ifndef P_CARTE_H
#define P_CARTE_H

#define FIN 0
...
typedef char t_symbole;
extern char* t_symbole_image[NB_SYMBOLES];
...
void afficher_message(const t_symbole* ceci);
...
#endif</code></pre>`,
  ],
  tests: [
    { nom: 'messages', main: '#include <stdio.h>\n#include "p_carte.h"\n#include "p_carte.h"\n\n' + M('    t_symbole m[] = {HAUT, HAUT, GAUCHE, CONTINUE};\n    afficher_message(m);\n    t_symbole f[] = {FIN};\n    afficher_message(f);'), requis: /#ifndef\s+P_CARTE_H[\s\S]*#define\s+P_CARTE_H[\s\S]*#endif/, message: 'Il manque les gardes d\'inclusion avec P_CARTE_H.' },
    { nom: 'déplacements', main: '#include <stdio.h>\n#include "p_carte.h"\n\n' + M('    t_symbole m[] = {HAUT, HAUT, BAS, DROITE, CONTINUE};\n    for (int i = 0; m[i] > CONTINUE; i++){\n        deplacer(m[i]);\n    }\n    afficher_position();') },
    { nom: 'constantes et tableau', main: '#include <stdio.h>\n#include "p_carte.h"\n\n' + M('    for (t_symbole d = PREMIER_DIRECTION; d <= DERNIERE_DIRECTION; d++){\n        printf("%d - Aller %s\\n", d, t_symbole_image[(int)d]);\n    }\n    printf("%d %d\\n", NB_SYMBOLES, (int)sizeof(t_symbole));'), requis: /extern/, message: 'Le tableau t_symbole_image est défini dans p_carte.c : dans le .h, annonce-le avec extern.' },
  ],
});
const MK_EX = R`# commentaire
OPT = -c -Wall

prog.exe : prog.o
${T}gcc -o prog.exe prog.o

prog.o : prog.c
${T}gcc $(OPT) prog.c
`;
const VAR_OPT = /^\s*(\w+)\s*[:?]?=.*-Wall[\s\S]*\$[({]\1[)}]/m;
const VAR_MSG = 'Mets les options de compilation dans une variable (par exemple OPT = -c -Wall -Wextra) et utilise-la avec $(OPT).';
X.push({
  id: 'archi-makefile-konkat', niveau: 5, diff: 3, type: 'make', titre: 'Sujet 2024 : le makefile de KONKAT',
  files: { 'konkat.c': KONKAT_C }, montrer: [],
  consigne: R`<p><code>make</code> lit un fichier <code>makefile</code> fait de <b>règles</b> :</p>
<pre><code class="make">cible : dépendances
${T}commande</code></pre>
<p>La cible est refaite si elle n'existe pas ou si une dépendance est plus récente qu'elle. <b>La ligne de commande commence obligatoirement par une tabulation</b> (touche Tab), jamais par des espaces. Sans argument, <code>make</code> construit la <b>première</b> cible du fichier.</p>
<p>Écris le makefile du programme <code>konkat.exe</code> (source : <code>konkat.c</code>) avec :</p><ul>
<li>une variable qui contient les options de compilation <code>-c -Wall -Wextra</code>, pour pouvoir les changer facilement ;</li>
<li>une compilation séparée de l'édition de liens : <code>konkat.c</code> → <code>konkat.o</code> → <code>konkat.exe</code> ;</li>
<li>une cible <code>clean</code> qui supprime les fichiers objets (<code>.o</code>).</li></ul>`,
  exemple: { lbl: 'Un makefile pour un autre programme', lang: 'make', code: MK_EX },
  depart: '# makefile de KONKAT\n', fichier: 'makefile',
  solution: R`# makefile de KONKAT
OPT = -c -Wall -Wextra

konkat.exe : konkat.o
${T}gcc -o konkat.exe konkat.o

konkat.o : konkat.c
${T}gcc $(OPT) konkat.c

clean :
${T}rm -f *.o
`,
  indices: [
    R`<p>Trois règles : <code>konkat.exe</code> (qui dépend de <code>konkat.o</code>), <code>konkat.o</code> (qui dépend de <code>konkat.c</code>) et <code>clean</code> (sans dépendance). Mets <code>konkat.exe</code> en premier pour que <code>make</code> tout seul le construise.</p>`,
    R`<p>Une variable se définit avec <code>OPT = -c -Wall -Wextra</code> et s'utilise avec <code>$(OPT)</code>. Le symbole <code>→</code> dans l'éditeur montre une tabulation.</p>`,
    R`<pre><code class="make">OPT = -c -Wall -Wextra

konkat.exe : konkat.o
${T}gcc -o konkat.exe konkat.o

konkat.o : konkat.c
${T}gcc $(OPT) konkat.c

clean :
${T}...</code></pre>`,
  ],
  tests: [
    { nom: 'make', cmds: ['make'], requis: VAR_OPT, message: VAR_MSG },
    { nom: 'make deux fois : rien à refaire', cmds: ['make', 'make'] },
    { nom: 'konkat.c modifié', cmds: ['make', 'touch konkat.c', 'make'] },
    { nom: 'make clean', cmds: ['make', 'make clean'] },
    { nom: 'le programme marche', cmds: ['make'], apres: './konkat.exe konkat.c | head -n 2' },
  ],
});
X.push({
  id: 'archi-makefile-regroupeur', niveau: 5, diff: 3, type: 'make', titre: 'Sujet 2023 : le makefile du regroupeur',
  files: LABEL_FILES, fichier: 'makefile',
  consigne: R`<p>Question 16 du sujet de décembre 2023. Écris un makefile avec :</p><ul>
<li>une variable avec les options de compilation qui donnent le plus d'avertissements possible (<code>-Wall -Wextra</code>) ;</li>
<li>une cible pour réaliser l'édition de liens et créer <code>regroupeur.exe</code> (c'est la cible par défaut) ;</li>
<li>une cible pour compiler la bibliothèque <code>p_label</code> (<code>p_label.o</code>) ;</li>
<li>une cible pour compiler <code>regroupeur.c</code> (<code>regroupeur.o</code>) ;</li>
<li>une cible <code>clean</code> qui supprime tous les fichiers objets (et seulement eux).</li></ul>
<p>Attention aux dépendances : <code>p_label.c</code> et <code>regroupeur.c</code> incluent tous les deux <code>p_label.h</code>. Si on modifie <code>p_label.h</code>, les deux <code>.o</code> doivent être refaits.</p>`,
  exemple: { lbl: 'Un makefile pour un autre programme', lang: 'make', code: MK_EX },
  depart: '# makefile du regroupeur\n',
  solution: R`# makefile du regroupeur
OPT = -c -Wall -Wextra

regroupeur.exe : regroupeur.o p_label.o
${T}gcc -o regroupeur.exe regroupeur.o p_label.o

regroupeur.o : regroupeur.c p_label.h
${T}gcc $(OPT) regroupeur.c

p_label.o : p_label.c p_label.h
${T}gcc $(OPT) p_label.c

clean :
${T}rm -f *.o
`,
  indices: [
    R`<p>L'exécutable dépend des deux <code>.o</code>. Chaque <code>.o</code> dépend de son <code>.c</code> et des <code>.h</code> qu'il inclut.</p>`,
    R`<p>La commande d'édition de liens cite les deux objets : <code>gcc -o regroupeur.exe regroupeur.o p_label.o</code>. Pour clean : <code>rm -f *.o</code> (le <code>-f</code> évite une erreur s'il n'y a rien à supprimer).</p>`,
    R`<pre><code class="make">OPT = -c -Wall -Wextra

regroupeur.exe : regroupeur.o p_label.o
${T}gcc -o regroupeur.exe regroupeur.o p_label.o

regroupeur.o : regroupeur.c p_label.h
${T}gcc $(OPT) regroupeur.c
...</code></pre>`,
  ],
  tests: [
    { nom: 'make', cmds: ['make'], requis: VAR_OPT, message: VAR_MSG },
    { nom: 'p_label.c modifié', cmds: ['make', 'touch p_label.c', 'make'] },
    { nom: 'p_label.h modifié', cmds: ['make', 'touch p_label.h', 'make'] },
    { nom: 'regroupeur.c modifié', cmds: ['make', 'touch regroupeur.c', 'make'] },
    { nom: 'make clean', cmds: ['make', 'make clean'] },
    { nom: 'clean puis make', cmds: ['make', 'make clean', 'make'], apres: './regroupeur.exe "a1 b"' },
  ],
});
X.push({
  id: 'archi-makefile-carte', niveau: 5, diff: 4, type: 'make', titre: 'Sujet 2025 : le makefile du projet carte',
  files: CARTE_FILES, fichier: 'makefile', montrer: ['p_carte.h', 'p_comm.h', 'application.c'],
  consigne: R`<p>Question 1 du sujet d'avril 2025. Le projet contient deux bibliothèques (<code>p_carte</code> et <code>p_comm</code>) et trois programmes :</p><ul>
<li><code>executeur.exe</code> : <code>executeur.c</code>, qui utilise <code>p_carte</code> et <code>p_comm</code> ;</li>
<li><code>controleur.exe</code> : <code>controleur.c</code>, qui utilise <code>p_carte</code> et <code>p_comm</code> ;</li>
<li><code>application.exe</code> : <code>application.c</code>, qui n'utilise que <code>p_comm</code>.</li></ul>
<p>Contraintes : toutes les compilations ont les options <code>-c -Wall -Wextra</code>, faciles à changer ; seules les parties modifiées sont recompilées ; on peut construire chaque programme (<code>make executeur.exe</code>…) et les trois d'un coup avec <code>make all</code> ; <code>make clean</code> efface les <code>.o</code> et les <code>.exe</code>.</p>`,
  exemple: { lbl: 'Les inclusions de chaque fichier', lang: 'sh', code: 'grep include *.c | grep \'"\'', sortie: 'application.c:#include "p_comm.h"\ncontroleur.c:#include "p_carte.h"\ncontroleur.c:#include "p_comm.h"\nexecuteur.c:#include "p_carte.h"\nexecuteur.c:#include "p_comm.h"\np_carte.c:#include "p_carte.h"\np_comm.c:#include "p_comm.h"' },
  depart: '# makefile du projet carte\n',
  solution: R`# makefile du projet carte
OPT = -c -Wall -Wextra

all : executeur.exe controleur.exe application.exe

executeur.exe : executeur.o p_carte.o p_comm.o
${T}gcc -o executeur.exe executeur.o p_carte.o p_comm.o

controleur.exe : controleur.o p_carte.o p_comm.o
${T}gcc -o controleur.exe controleur.o p_carte.o p_comm.o

application.exe : application.o p_comm.o
${T}gcc -o application.exe application.o p_comm.o

executeur.o : executeur.c p_carte.h p_comm.h
${T}gcc $(OPT) executeur.c

controleur.o : controleur.c p_carte.h p_comm.h
${T}gcc $(OPT) controleur.c

application.o : application.c p_comm.h
${T}gcc $(OPT) application.c

p_carte.o : p_carte.c p_carte.h
${T}gcc $(OPT) p_carte.c

p_comm.o : p_comm.c p_comm.h
${T}gcc $(OPT) p_comm.c

clean :
${T}rm -f *.o *.exe
`,
  indices: [
    R`<p>Il faut une règle par <code>.o</code> (5 fichiers <code>.c</code>), une par <code>.exe</code> (3 programmes), une cible <code>all</code> qui dépend des trois <code>.exe</code> (sans commande), et <code>clean</code>.</p>`,
    R`<p>Les dépendances d'un <code>.o</code> : son <code>.c</code> et les <code>.h</code> qu'il inclut (voir l'exemple). Celles d'un <code>.exe</code> : son <code>.o</code> et les <code>.o</code> des bibliothèques qu'il utilise. <code>application.exe</code> n'a pas besoin de <code>p_carte.o</code>.</p>`,
    R`<pre><code class="make">OPT = -c -Wall -Wextra

all : executeur.exe controleur.exe application.exe

executeur.exe : executeur.o p_carte.o p_comm.o
${T}gcc -o executeur.exe executeur.o p_carte.o p_comm.o
...
executeur.o : executeur.c p_carte.h p_comm.h
${T}gcc $(OPT) executeur.c
...
clean :
${T}rm -f *.o *.exe</code></pre>`,
  ],
  tests: [
    { nom: 'make all', cmds: ['make all'], requis: VAR_OPT, message: VAR_MSG },
    { nom: 'make executeur.exe', cmds: ['make executeur.exe'] },
    { nom: 'make application.exe', cmds: ['make application.exe'] },
    { nom: 'p_carte.h modifié', cmds: ['make all', 'touch p_carte.h', 'make all'] },
    { nom: 'p_comm.c modifié', cmds: ['make all', 'touch p_comm.c', 'make all'] },
    { nom: 'p_comm.h modifié', cmds: ['make all', 'touch p_comm.h', 'make all'] },
    { nom: 'application.c modifié', cmds: ['make all', 'touch application.c', 'make all'] },
    { nom: 'make clean', cmds: ['make all', 'make clean'] },
  ],
});

/* ======================= Niveau 7 : fork et wait ======================= */
X.push({
  id: 'archi-processus-quiz', niveau: 6, diff: 2, type: 'quiz', titre: 'Processus, fork et wait',
  consigne: R`<p>Un <b>processus</b> est un programme en train de s'exécuter. Chacun a un numéro unique, son <b>pid</b>. <code>fork()</code> crée un nouveau processus, le <b>fils</b>, qui est une copie du <b>père</b> et continue à la même ligne :</p>
<pre><code class="c">pid_t mon_pid = fork();
if (mon_pid &lt; 0){
    fprintf(stderr, "Creation de processus échoué\n");
    exit(-1);
}
if (mon_pid == 0){
    // ici : le fils
}else{
    // ici : le père (mon_pid = le pid du fils)
}</code></pre>`,
  questions: [
    { q: 'Qu\'est-ce qu\'un <code>pid_t</code> ?', choix: ['Le type (un entier) qui sert à ranger un numéro de processus', 'Un pointeur vers un processus', 'Une fonction qui crée un processus'], bonne: 0, pourquoi: 'C\'est le type renvoyé par <code>fork</code>, <code>getpid</code>, <code>wait</code>…' },
    { q: 'Quelle commande Linux liste les processus actifs ?', reponses: ['ps', 'ps -e', 'ps aux', 'ps -ef', 'top'], pourquoi: '<code>ps</code> (<i>process status</i>) ; <code>ps -e</code> ou <code>ps aux</code> pour tous les processus de la machine.' },
    { q: 'Quelle commande termine un processus ?', reponses: ['kill'], regex: /^kill(\s|$)/, pourquoi: '<code>kill pid</code> envoie un signal de fin ; <code>kill -9 pid</code> force l\'arrêt.' },
    { q: 'Que renvoie <code>fork()</code> dans le processus fils ?', reponses: ['0', 'zero', 'zéro'], pourquoi: 'C\'est ce qui permet au fils de savoir qu\'il est le fils.' },
    { q: 'Que renvoie <code>fork()</code> dans le processus père ?', choix: ['0', 'Le pid du fils', 'Le pid du père', '-1'], bonne: 1, pourquoi: 'Le père reçoit le numéro de son fils (pour pouvoir l\'attendre avec <code>waitpid</code>, par exemple).' },
    { q: 'Que signifie une valeur de retour négative (-1) ?', choix: ['La création a échoué : il n\'y a pas de fils', 'Le fils est déjà terminé', 'Le fils a planté'], bonne: 0, pourquoi: 'C\'est le cas traité aux lignes 14 à 16 de application.c (sujet 2025) : message sur la sortie d\'erreur et arrêt du programme.' },
    { q: 'Combien de processus existent en tout (le premier compris) après ces deux lignes ?', code: 'fork();\nfork();', reponses: ['4', 'quatre'], pourquoi: 'Le premier fork donne 2 processus ; chacun exécute le second fork : 2 × 2 = 4.' },
    { q: 'Que fait <code>wait(NULL)</code> ?', choix: ['Le père attend la fin d\'un de ses fils', 'Le processus attend une seconde', 'Il termine le fils'], bonne: 0, pourquoi: 'Avec <code>wait(&amp;statut)</code>, on récupère en plus le code de retour du fils grâce à <code>WEXITSTATUS(statut)</code>.' },
    { q: 'Après <code>fork</code>, le fils modifie une variable globale. Le père voit-il la modification ?', choix: ['Non : le fils travaille sur une copie de la mémoire', 'Oui : la mémoire est partagée'], bonne: 0, pourquoi: 'Les deux processus ont chacun leur mémoire. Pour communiquer, il faut un tube (niveau suivant), ou le code de retour.' },
  ],
  indices: [
    R`<p><code>fork</code> renvoie trois sortes de valeurs : négative (échec), 0 (on est dans le fils), positive (on est dans le père, c'est le pid du fils).</p>`,
    R`<p>Commandes : <code>ps</code> pour voir, <code>kill</code> pour arrêter. Chaque <code>fork</code> double le nombre de processus qui l'exécutent.</p>`,
    R`<p>Le fils est une <b>copie</b> : même code, mêmes valeurs au moment du fork, mais ensuite chacun vit sa vie.</p>`,
  ],
});
const PERE_FILS = R`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <sys/wait.h>

int main(){
    pid_t mon_pid = fork();
    if (mon_pid < 0){
        fprintf(stderr, "Echec de la création du processus\n");
        exit(EXIT_FAILURE);
    }
    if (mon_pid == 0){
        printf("Je suis le fils\n");
        exit(EXIT_SUCCESS);
    }
    wait(NULL);
    printf("Je suis le père, mon fils est terminé\n");
    return EXIT_SUCCESS;
}
`;
X.push({
  id: 'archi-fork-simple', niveau: 6, diff: 2, type: 'c', titre: 'Mon premier fork', fichier: 'pere_fils.c',
  consigne: R`<p>Écris un programme qui crée un processus fils :</p><ul>
<li>si la création échoue : message sur la sortie d'erreur et arrêt avec <code>exit(EXIT_FAILURE)</code> ;</li>
<li>le fils affiche <code>Je suis le fils</code> puis se termine avec <code>exit(EXIT_SUCCESS)</code> ;</li>
<li>le père <b>attend</b> la fin de son fils avec <code>wait</code>, puis affiche <code>Je suis le père, mon fils est terminé</code>.</li></ul>
<p>Le correcteur vérifie aussi qu'il y a exactement 2 processus.</p>`,
  exemple: { lbl: 'Commande', lang: 'sh', code: './pere_fils', sortie: 'Je suis le fils\nJe suis le père, mon fils est terminé' },
  depart: PROC_INC + '\nint main(){\n\n    return EXIT_SUCCESS;\n}\n',
  solution: PERE_FILS,
  indices: [
    R`<p>Range le résultat de <code>fork()</code> dans une variable <code>pid_t mon_pid</code>, puis teste sa valeur : négative, nulle (le fils) ou positive (le père).</p>`,
    R`<p>Le fils doit s'arrêter avec <code>exit</code>, sinon il continuerait et exécuterait aussi le code du père. <code>wait(NULL)</code> (dans <code>sys/wait.h</code>) bloque le père jusqu'à la fin du fils.</p>`,
    R`<pre><code class="c">pid_t mon_pid = fork();
if (mon_pid &lt; 0){
    fprintf(stderr, "Echec de la création du processus\n");
    exit(EXIT_FAILURE);
}
if (mon_pid == 0){
    printf("Je suis le fils\n");
    exit(EXIT_SUCCESS);
}
...</code></pre>`,
  ],
  tests: [{ nom: 'père et fils', nbProcs: 2, requis: /\bwait(pid)?\s*\(/, message: 'Le père doit attendre son fils avec wait (ou waitpid).' }],
});
X.push({
  id: 'archi-getpid', niveau: 6, diff: 2, type: 'c', titre: 'Qui est qui ? getpid et getppid', fichier: 'qui.c',
  consigne: R`<p><code>getpid()</code> renvoie le pid du processus qui l'appelle, <code>getppid()</code> celui de son père. Écris un programme où :</p><ul>
<li>le fils affiche <code>fils : mon pid est X, mon père est Y</code> ;</li>
<li>le père attend la fin du fils, puis affiche <code>père : mon pid est Y, mon fils était X</code>, en utilisant la valeur renvoyée par <code>fork</code> pour X.</li></ul>
<p>(Les numéros changent à chaque lancement sur une vraie machine. Ici, le simulateur donne toujours les mêmes.)</p>`,
  exemple: { lbl: 'Commande', lang: 'sh', code: './qui', sortie: 'fils : mon pid est 4201, mon père est 4200\npère : mon pid est 4200, mon fils était 4201' },
  depart: PROC_INC + '\nint main(){\n\n    return 0;\n}\n',
  solution: R`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <sys/wait.h>

int main(){
    pid_t mon_pid = fork();
    if (mon_pid < 0){
        fprintf(stderr, "Echec de la création du processus\n");
        exit(EXIT_FAILURE);
    }
    if (mon_pid == 0){
        printf("fils : mon pid est %d, mon père est %d\n", getpid(), getppid());
        exit(EXIT_SUCCESS);
    }
    wait(NULL);
    printf("père : mon pid est %d, mon fils était %d\n", getpid(), mon_pid);
    return 0;
}
`,
  indices: [
    R`<p>Un pid s'affiche avec <code>%d</code>.</p>`,
    R`<p>Dans le père, la variable qui a reçu le résultat de <code>fork</code> contient le pid du fils. Dans le fils, <code>getppid()</code> donne le pid du père.</p>`,
    R`<pre><code class="c">if (mon_pid == 0){
    printf("fils : mon pid est %d, mon père est %d\n", getpid(), getppid());
    exit(EXIT_SUCCESS);
}
wait(NULL);
printf("père : ...", getpid(), mon_pid);</code></pre>`,
  ],
  tests: [{ nom: 'pids', nbProcs: 2 }],
});
X.push({
  id: 'archi-wait-code', niveau: 6, diff: 3, type: 'c', titre: 'Récupérer le code de retour du fils', fichier: 'longueur.c', argv0: './longueur',
  consigne: R`<p>Un fils peut renvoyer un petit résultat à son père grâce à son <b>code de retour</b> (un nombre entre 0 et 255) :</p>
<pre><code class="c">int statut;
waitpid(mon_pid, &amp;statut, 0);     // ou wait(&amp;statut)
int code = WEXITSTATUS(statut);</code></pre>
<p>Écris <code>longueur</code> : s'il n'y a pas exactement un argument, message d'usage sur la sortie d'erreur et code 1. Sinon, le fils termine avec, comme code de retour, la longueur de <code>argv[1]</code> (<code>strlen</code>), et le père affiche <code>Le fils a renvoyé N</code>.</p>`,
  exemple: { lbl: 'Commande', lang: 'sh', code: './longueur bonjour', sortie: 'Le fils a renvoyé 7' },
  depart: PROC_INC + '#include <string.h>\n\nint main(int argc, char** argv){\n\n    return 0;\n}\n',
  solution: R`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <sys/wait.h>
#include <string.h>

int main(int argc, char** argv){
    if (argc != 2){
        fprintf(stderr, "USAGE :\n\t%s <mot>\n", argv[0]);
        exit(EXIT_FAILURE);
    }
    pid_t mon_pid = fork();
    if (mon_pid < 0){
        fprintf(stderr, "Echec de la création du processus\n");
        exit(EXIT_FAILURE);
    }
    if (mon_pid == 0){
        exit(strlen(argv[1]));
    }
    int statut;
    waitpid(mon_pid, &statut, 0);
    printf("Le fils a renvoyé %d\n", WEXITSTATUS(statut));
    return 0;
}
`,
  indices: [
    R`<p>Le fils n'affiche rien : il termine simplement avec <code>exit(strlen(argv[1]))</code>.</p>`,
    R`<p>Le père passe l'<b>adresse</b> d'un entier à <code>waitpid</code> (ou <code>wait</code>), puis extrait le code avec la macro <code>WEXITSTATUS</code>.</p>`,
    R`<pre><code class="c">if (mon_pid == 0){
    exit(strlen(argv[1]));
}
int statut;
waitpid(mon_pid, &amp;statut, 0);
printf("Le fils a renvoyé %d\n", ...);</code></pre>`,
  ],
  explication: R`<p>Le code de retour est tronqué à un octet : avec un mot de 300 lettres, le père reçoit 300 modulo 256 = 44. C'est pourquoi on ne transmet pas de vraies données par ce moyen, mais seulement « tout va bien » (0) ou un numéro d'erreur.</p>`,
  tests: [
    { nom: './longueur bonjour', args: ['bonjour'], nbProcs: 2 },
    { nom: 'un mot d\'une lettre', args: ['a'] },
    { nom: 'un mot de 300 lettres', args: ['x'.repeat(300)] },
    { nom: 'sans argument', args: [], attendu: '', code: 1, verif: ERR_VIDE('Écris le message d\'usage sur la sortie d\'erreur.') },
  ],
});
X.push({
  id: 'archi-fork-plusieurs', niveau: 6, diff: 4, type: 'c', titre: 'Créer N fils', fichier: 'plusieurs.c', argv0: './plusieurs',
  consigne: R`<p>Écris <code>plusieurs N</code> qui crée <b>N fils</b> (N est le premier argument) :</p><ul>
<li>le fils numéro i (de 1 à N) affiche <code>fils i</code> et se termine avec le code de retour i ;</li>
<li>le père attend <b>tous</b> ses fils, additionne leurs codes de retour, puis affiche <code>N fils terminés, somme des codes : S</code>.</li></ul>
<p>Piège classique : si un fils ne s'arrête pas, il continue la boucle et crée lui aussi des fils ! Le correcteur compte les processus.</p>`,
  exemple: { lbl: 'Commande', lang: 'sh', code: './plusieurs 3', sortie: 'fils 1\nfils 2\nfils 3\n3 fils terminés, somme des codes : 6' },
  depart: PROC_INC + '\nint main(int argc, char** argv){\n\n    return 0;\n}\n',
  solution: R`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <sys/wait.h>

int main(int argc, char** argv){
    if (argc != 2){
        fprintf(stderr, "USAGE :\n\t%s <N>\n", argv[0]);
        exit(EXIT_FAILURE);
    }
    int n = atoi(argv[1]);
    for (int i = 1; i <= n; i++){
        pid_t mon_pid = fork();
        if (mon_pid < 0){
            fprintf(stderr, "Echec de la création du processus\n");
            exit(EXIT_FAILURE);
        }
        if (mon_pid == 0){
            printf("fils %d\n", i);
            exit(i);
        }
    }
    int somme = 0;
    for (int i = 0; i < n; i++){
        int statut;
        wait(&statut);
        somme = somme + WEXITSTATUS(statut);
    }
    printf("%d fils terminés, somme des codes : %d\n", n, somme);
    return 0;
}
`,
  indices: [
    R`<p>Deux boucles dans le père : une qui crée les N fils, puis une qui fait N fois <code>wait(&amp;statut)</code>.</p>`,
    R`<p>Dans la première boucle, la branche du fils se termine <b>toujours</b> par <code>exit(i)</code>. Ainsi seul le père continue la boucle.</p>`,
    R`<pre><code class="c">for (int i = 1; i &lt;= n; i++){
    pid_t mon_pid = fork();
    ...
    if (mon_pid == 0){
        printf("fils %d\n", i);
        exit(i);
    }
}
int somme = 0;
for (int i = 0; i &lt; n; i++){
    int statut;
    wait(&amp;statut);
    somme = ...;
}</code></pre>`,
  ],
  tests: [
    { nom: './plusieurs 3', args: ['3'], nbProcs: 4 },
    { nom: './plusieurs 5', args: ['5'], nbProcs: 6 },
    { nom: './plusieurs 0', args: ['0'], nbProcs: 1 },
  ],
});

/* ======================= Niveau 8 : exec ======================= */
X.push({
  id: 'archi-exec-quiz', niveau: 7, diff: 2, type: 'quiz', titre: 'La famille exec',
  consigne: R`<p>Les fonctions <code>exec</code> <b>remplacent</b> le programme du processus courant par un autre programme. Le pid ne change pas ; le code qui suivait l'appel n'est exécuté que si <code>exec</code> échoue.</p>
<pre><code class="c">char nombre_en_chaine[9];
sprintf(nombre_en_chaine, "%d", mon_tube[0]);
char* mes_parametres[3] = {"./traiteur.exe", nombre_en_chaine, NULL};
execv(mes_parametres[0], mes_parametres);
perror("execv");   // seulement si execv a échoué</code></pre>`,
  questions: [
    { q: 'Que devient le code écrit après un <code>execv</code> qui a réussi ?', choix: ['Il n\'est jamais exécuté : le programme a été remplacé', 'Il s\'exécute après la fin du nouveau programme', 'Il s\'exécute en même temps'], bonne: 0, pourquoi: 'Le nouveau programme démarre à son propre main ; l\'ancien code a disparu du processus.' },
    { q: 'Le pid du processus change-t-il après un exec ?', choix: ['Non, c\'est le même processus', 'Oui, un nouveau processus est créé'], bonne: 0, pourquoi: 'Seul <code>fork</code> crée un processus. C\'est pourquoi on fait souvent fork puis exec dans le fils.' },
    { q: 'Que fait <code>sprintf(nombre_en_chaine, "%d", mon_tube[0])</code> ?', choix: ['Il écrit le nombre sous forme de texte dans le tableau nombre_en_chaine', 'Il affiche le nombre à l\'écran', 'Il lit un nombre au clavier'], bonne: 0, pourquoi: 'Les paramètres d\'un programme sont toujours des chaînes : il faut convertir l\'entier en texte. Le programme lancé fera l\'inverse avec <code>atoi</code>.' },
    { q: 'Pourquoi le tableau <code>mes_parametres</code> se termine-t-il par <code>NULL</code> ?', choix: ['Pour marquer la fin de la liste des paramètres', 'Pour libérer la mémoire', 'C\'est facultatif'], bonne: 0, pourquoi: 'execv ne connaît pas la taille du tableau : il s\'arrête au premier NULL.' },
    { q: 'Dans le programme lancé, que contiendra <code>argv[1]</code> ?', choix: ['Le texte de nombre_en_chaine', '"./traiteur.exe"', 'NULL'], bonne: 0, pourquoi: '<code>argv[0]</code> = <code>"./traiteur.exe"</code>, <code>argv[1]</code> = le nombre en texte, et <code>argc</code> vaut 2.' },
    { q: 'Quelle est la différence entre <code>execv</code> et <code>execl</code> ?', choix: ['v : les paramètres sont dans un tableau ; l : ils sont donnés un par un, en liste, terminée par NULL', 'Aucune', 'execl est plus rapide'], bonne: 0, pourquoi: '<code>execl("/bin/ls", "ls", "-l", NULL)</code> équivaut à <code>execv("/bin/ls", t)</code> avec <code>t = {"ls", "-l", NULL}</code>.' },
    { q: 'Que signifie le <code>p</code> de <code>execlp</code> et <code>execvp</code> ?', choix: ['Le programme est cherché dans les dossiers de la variable PATH', 'Le programme est lancé en parallèle', 'Les paramètres sont des pointeurs'], bonne: 0, pourquoi: 'Avec <code>execlp("ls", ...)</code>, pas besoin d\'écrire <code>/bin/ls</code>.' },
  ],
  indices: [
    R`<p>exec = remplacement. fork = création. Le pid ne change qu'avec fork.</p>`,
    R`<p><code>sprintf</code> fonctionne comme <code>printf</code>, mais écrit dans un tableau de caractères au lieu de l'écran.</p>`,
    R`<p>Les lettres du nom : l = liste, v = vecteur (tableau), p = PATH, e = environnement.</p>`,
  ],
});
X.push({
  id: 'archi-exec-ls', niveau: 7, diff: 2, type: 'c', titre: 'Lancer ls dans un fils', fichier: 'lister.c', argv0: './lister',
  files: { 'a.txt': 'a\n', 'b.txt': 'b\n', 'tp/main.c': 'int main(void){ return 0; }\n', 'tp/notes.txt': 'notes\n' },
  consigne: R`<p>Écris <code>lister dossier</code> qui crée un fils ; le fils lance la commande <code>ls</code> sur le dossier donné en argument avec <code>execlp</code> ; le père attend le fils et affiche <code>ls a terminé avec le code N</code>.</p>
<p>Si <code>execlp</code> échoue, le fils affiche l'erreur avec <code>perror</code> et se termine avec le code 1.</p>`,
  exemple: { lbl: 'Commande', lang: 'sh', code: './lister tp', sortie: 'main.c\nnotes.txt\nls a terminé avec le code 0' },
  depart: PROC_INC + '\nint main(int argc, char** argv){\n\n    return 0;\n}\n',
  solution: R`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <sys/wait.h>

int main(int argc, char** argv){
    if (argc != 2){
        fprintf(stderr, "USAGE :\n\t%s <dossier>\n", argv[0]);
        exit(EXIT_FAILURE);
    }
    pid_t mon_pid = fork();
    if (mon_pid < 0){
        fprintf(stderr, "Echec de la création du processus\n");
        exit(EXIT_FAILURE);
    }
    if (mon_pid == 0){
        execlp("ls", "ls", argv[1], NULL);
        perror("execlp");
        exit(1);
    }
    int statut;
    waitpid(mon_pid, &statut, 0);
    printf("ls a terminé avec le code %d\n", WEXITSTATUS(statut));
    return 0;
}
`,
  indices: [
    R`<p><code>execlp(programme, argv0, arg1, ..., NULL)</code> : le premier paramètre est le programme à chercher dans le PATH, ensuite viennent <b>tous</b> les mots de sa ligne de commande, en commençant par son propre nom.</p>`,
    R`<p>Donc pour <code>ls tp</code> : <code>execlp("ls", "ls", argv[1], NULL)</code>. Les lignes après <code>execlp</code> ne s'exécutent que si le lancement a échoué.</p>`,
    R`<pre><code class="c">if (mon_pid == 0){
    execlp("ls", "ls", argv[1], NULL);
    perror("execlp");
    exit(1);
}
int statut;
waitpid(mon_pid, &amp;statut, 0);
...</code></pre>`,
  ],
  tests: [
    { nom: './lister tp', args: ['tp'], nbProcs: 2 },
    { nom: './lister .', args: ['.'] },
    { nom: 'dossier absent', args: ['absent'], verif: ERR_VIDE('ls doit afficher son message d\'erreur.') },
  ],
});
const TRAITEUR_C = R`#include <stdio.h>
#include <stdlib.h>

int main(int argc, char** argv){
    if (argc != 2){
        fprintf(stderr, "USAGE :\n\t%s <nombre>\n", argv[0]);
        return 99;
    }
    printf("%s : j'ai reçu %s\n", argv[0], argv[1]);
    return atoi(argv[1]) % 10;
}
`;
X.push({
  id: 'archi-execv-traiteur', niveau: 7, diff: 3, type: 'c', titre: 'Sujet 2023 : lancer traiteur.exe avec execv', fichier: 'lanceur.c', argv0: './lanceur',
  programs: { 'traiteur.exe': TRAITEUR_C },
  consigne: R`<p>Questions 6, 7 et 15 du sujet de décembre 2023. Le programme <code>./traiteur.exe</code> existe déjà (voir « Déjà fourni ») : il affiche le paramètre reçu et se termine avec son dernier chiffre comme code de retour.</p>
<p>Écris <code>lanceur N</code> qui :</p><ol>
<li>calcule le double de N et l'écrit en texte dans <code>char nombre_en_chaine[9]</code> avec <code>sprintf</code> ;</li>
<li>prépare <code>char* mes_parametres[3] = {"./traiteur.exe", nombre_en_chaine, NULL};</code> ;</li>
<li>crée un fils, qui lance <code>./traiteur.exe</code> avec <code>execv</code> et ces paramètres ;</li>
<li>le père attend le fils et affiche <code>le traiteur a terminé avec le code X</code>.</li></ol>`,
  exemple: { lbl: 'Commande', lang: 'sh', code: './lanceur 21', sortie: './traiteur.exe : j\'ai reçu 42\nle traiteur a terminé avec le code 2' },
  ouvrirFourni: true,
  depart: PROC_INC + '\nint main(int argc, char** argv){\n\n    return 0;\n}\n',
  solution: R`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <sys/wait.h>

int main(int argc, char** argv){
    if (argc != 2){
        fprintf(stderr, "USAGE :\n\t%s <nombre>\n", argv[0]);
        exit(EXIT_FAILURE);
    }
    char nombre_en_chaine[9];
    sprintf(nombre_en_chaine, "%d", 2 * atoi(argv[1]));
    char* mes_parametres[3] = {"./traiteur.exe", nombre_en_chaine, NULL};
    pid_t mon_pid = fork();
    if (mon_pid < 0){
        fprintf(stderr, "Echec de la création du processus\n");
        exit(EXIT_FAILURE);
    }
    if (mon_pid == 0){
        execv(mes_parametres[0], mes_parametres);
        perror("execv");
        exit(EXIT_FAILURE);
    }
    int statut;
    waitpid(mon_pid, &statut, 0);
    printf("le traiteur a terminé avec le code %d\n", WEXITSTATUS(statut));
    return 0;
}
`,
  indices: [
    R`<p><code>sprintf(nombre_en_chaine, "%d", 2 * atoi(argv[1]));</code> transforme le nombre en texte. Le tableau de paramètres se déclare exactement comme dans la consigne.</p>`,
    R`<p><code>execv(chemin, tableau)</code> : le chemin est <code>mes_parametres[0]</code>, le tableau est <code>mes_parametres</code>. Après, un <code>perror</code> et un <code>exit</code> pour le cas d'échec.</p>`,
    R`<pre><code class="c">if (mon_pid == 0){
    execv(mes_parametres[0], mes_parametres);
    perror("execv");
    exit(EXIT_FAILURE);
}
int statut;
waitpid(mon_pid, &amp;statut, 0);
...</code></pre>`,
  ],
  tests: [
    { nom: './lanceur 21', args: ['21'], nbProcs: 2, requis: /execv\s*\(/, message: 'Utilise execv avec le tableau mes_parametres.' },
    { nom: './lanceur 7', args: ['7'] },
    { nom: './lanceur -3', args: ['-3'] },
    { nom: 'sans argument', args: [], attendu: '', code: 1, verif: ERR_VIDE('Écris le message d\'usage sur la sortie d\'erreur.') },
  ],
});
X.push({
  id: 'archi-mon-system', niveau: 7, diff: 3, type: 'c', titre: 'Écrire sa propre fonction system',
  prelude: PROC_INC + '#include <string.h>\n', files: { 'a.txt': 'Bonjour\nle monde\n', 'b.txt': 'b\n' },
  consigne: R`<p>Écris <code>int mon_system(char* commande, char* argument)</code> qui lance <code>commande argument</code> dans un processus fils et renvoie son code de retour :</p><ul>
<li>le fils exécute la commande avec <code>execlp</code> (cherchée dans le PATH) ;</li>
<li>si <code>execlp</code> échoue, le fils affiche <code>commande introuvable : xxx</code> sur la sortie d'erreur et se termine avec le code 127 ;</li>
<li>le père attend <b>ce</b> fils avec <code>waitpid</code> et renvoie <code>WEXITSTATUS</code> du statut.</li></ul>`,
  exemple: { code: 'int c = mon_system("cat", "a.txt");\nprintf("code %d\\n", c);', sortie: 'Bonjour\nle monde\ncode 0' },
  depart: 'int mon_system(char* commande, char* argument){\n    return -1;\n}\n',
  solution: R`int mon_system(char* commande, char* argument){
    pid_t mon_pid = fork();
    if (mon_pid < 0){
        fprintf(stderr, "Echec de la création du processus\n");
        return -1;
    }
    if (mon_pid == 0){
        execlp(commande, commande, argument, NULL);
        fprintf(stderr, "commande introuvable : %s\n", commande);
        exit(127);
    }
    int statut;
    waitpid(mon_pid, &statut, 0);
    return WEXITSTATUS(statut);
}
`,
  indices: [
    R`<p>C'est le schéma fork / exec / wait vu dans les exercices précédents, rangé dans une fonction.</p>`,
    R`<p>Dans le fils : <code>execlp(commande, commande, argument, NULL)</code>. Le code juste après n'est atteint que si la commande n'existe pas.</p>`,
    R`<pre><code class="c">if (mon_pid == 0){
    execlp(commande, commande, argument, NULL);
    fprintf(stderr, "commande introuvable : %s\n", commande);
    exit(127);
}
int statut;
waitpid(mon_pid, &amp;statut, 0);
return ...;</code></pre>`,
  ],
  tests: [
    { nom: 'cat a.txt', main: M('    int c = mon_system("cat", "a.txt");\n    printf("code %d\\n", c);') },
    { nom: 'wc -l', main: M('    int c = mon_system("wc", "a.txt");\n    printf("code %d\\n", c);') },
    { nom: 'fichier absent', main: M('    int c = mon_system("cat", "absent.txt");\n    printf("code %d\\n", c);'), verif: ERR_VIDE('cat doit afficher son message d\'erreur.') },
    { nom: 'commande introuvable', main: M('    int c = mon_system("lss", "a.txt");\n    printf("code %d\\n", c);'), compareErr: true },
    { nom: 'plusieurs appels', main: M('    int total = 0;\n    total += mon_system("cat", "b.txt");\n    total += mon_system("ls", "absent");\n    total += mon_system("cat", "a.txt");\n    printf("total %d\\n", total);'), nbProcs: 4 },
  ],
});
const DECOUPER = R`
#define MAX_MOTS 16

/* Découpe <ligne> en mots séparés par des espaces (ou tabulations, ou '\n').
   Range l'adresse de chaque mot dans <mots>, met NULL après le dernier,
   et renvoie le nombre de mots. Les séparateurs de <ligne> sont remplacés par '\0'. */
int decouper(char* ligne, char** mots){
    int n = 0;
    char* p = ligne;
    while (*p != '\0' && n < MAX_MOTS - 1){
        if (*p == ' ' || *p == '\t' || *p == '\n'){
            *p = '\0';
            p++;
        }
        else{
            mots[n] = p;
            n++;
            while (*p != '\0' && *p != ' ' && *p != '\t' && *p != '\n'){
                p++;
            }
        }
    }
    mots[n] = NULL;
    return n;
}
`;
X.push({
  id: 'archi-mini-shell', niveau: 7, diff: 5, type: 'c', titre: 'Projet : un mini-shell', fichier: 'mini_shell.c',
  prelude: PROC_INC + '#include <string.h>\n' + DECOUPER, files: { 'a.txt': 'Bonjour\n', 'b.txt': 'Au revoir\n' },
  consigne: R`<p>Le cœur du projet « interpréteur de commandes ». Écris le <code>main</code> d'un mini-shell qui tourne en boucle :</p><ol>
<li>affiche l'invite <code>mini-shell&gt; </code> (sans retour à la ligne, suivie de <code>fflush(stdout)</code>) ;</li>
<li>lit une ligne au clavier avec <code>fgets</code> ; si la lecture échoue (fin de l'entrée), quitte la boucle ;</li>
<li>découpe la ligne en mots avec <code>decouper</code> (fournie) ; si la ligne est vide, recommence ;</li>
<li>commandes internes : <code>exit [code]</code> termine le shell avec ce code (0 par défaut) ; <code>echo mots...</code> affiche les mots séparés par un espace ;</li>
<li>sinon, commande externe : crée un fils qui l'exécute avec <code>execvp(mots[0], mots)</code> ; si elle n'existe pas, le fils écrit <code>commande introuvable : xxx</code> sur la sortie d'erreur et se termine avec le code 127 ; le père attend le fils avec <code>waitpid</code>.</li></ol>`,
  exemple: { lbl: 'On tape : echo salut / cat a.txt / exit', lang: 'sh', code: './mini_shell', sortie: 'mini-shell> salut\nmini-shell> Bonjour\nmini-shell> ' },
  depart: 'int main(void){\n    char ligne[256];\n    char* mots[MAX_MOTS];\n\n    return 0;\n}\n',
  solution: R`int main(void){
    char ligne[256];
    char* mots[MAX_MOTS];
    int code = 0;
    int continuer = 1;
    while (continuer){
        printf("mini-shell> ");
        fflush(stdout);
        if (fgets(ligne, sizeof(ligne), stdin) == NULL){
            break;
        }
        int n = decouper(ligne, mots);
        if (n == 0){
            continue;
        }
        if (strcmp(mots[0], "exit") == 0){
            if (n > 1){
                code = atoi(mots[1]);
            }
            continuer = 0;
        }
        else if (strcmp(mots[0], "echo") == 0){
            for (int i = 1; i < n; i++){
                if (i > 1){
                    printf(" ");
                }
                printf("%s", mots[i]);
            }
            printf("\n");
        }
        else{
            pid_t mon_pid = fork();
            if (mon_pid < 0){
                perror("fork");
                continue;
            }
            if (mon_pid == 0){
                execvp(mots[0], mots);
                fprintf(stderr, "commande introuvable : %s\n", mots[0]);
                exit(127);
            }
            int statut;
            waitpid(mon_pid, &statut, 0);
        }
    }
    return code;
}
`,
  indices: [
    R`<p>Structure : une boucle <code>while</code> ; à chaque tour, invite, lecture, découpage, puis un <code>if</code> / <code>else if</code> / <code>else</code> selon le premier mot. Compare les chaînes avec <code>strcmp(mots[0], "exit") == 0</code>.</p>`,
    R`<p><code>fgets(ligne, sizeof(ligne), stdin)</code> renvoie <code>NULL</code> à la fin de l'entrée. <code>decouper</code> remplit <code>mots</code> et termine le tableau par <code>NULL</code> : c'est exactement le format attendu par <code>execvp</code>.</p>`,
    R`<pre><code class="c">while (continuer){
    printf("mini-shell&gt; ");
    fflush(stdout);
    if (fgets(ligne, sizeof(ligne), stdin) == NULL){
        break;
    }
    int n = decouper(ligne, mots);
    if (n == 0){
        continue;
    }
    if (strcmp(mots[0], "exit") == 0){
        ...
    }
    else if (strcmp(mots[0], "echo") == 0){
        ...
    }
    else{
        // fork, execvp dans le fils, waitpid dans le père
    }
}</code></pre>`,
  ],
  explication: R`<p>Le <code>fflush(stdout)</code> compte sur une vraie machine : sans lui, l'invite reste dans la mémoire tampon de <code>printf</code>, est copiée dans le fils au moment du <code>fork</code>, et peut s'afficher deux fois. Pour aller plus loin (extensions du projet) : <code>cd</code> avec <code>chdir</code>, <code>pwd</code> avec <code>getcwd</code>, l'historique, les redirections…</p>`,
  tests: [
    { nom: 'echo, cat, exit', stdin: 'echo salut\ncat a.txt\nexit\n' },
    { nom: 'lignes vides et espaces', stdin: '\n   \necho   un    deux  \nexit\n' },
    { nom: 'commande introuvable', stdin: 'xyz\ncat b.txt\nexit\n', verif: ERR_VIDE('Pour une commande introuvable, le fils doit écrire un message sur la sortie d\'erreur.') },
    { nom: 'exit avec un code', stdin: 'ls\nexit 3\necho jamais\n', code: 3 },
    { nom: 'fin de l\'entrée sans exit', stdin: 'echo fin\n', code: 0 },
  ],
});

/* ======================= Niveau 9 : tubes ======================= */
X.push({
  id: 'archi-tube-quiz', niveau: 8, diff: 2, type: 'quiz', titre: 'Les tubes',
  consigne: R`<p>Un <b>tube</b> (<i>pipe</i>) est un canal à sens unique entre processus : ce qui est écrit d'un côté se lit de l'autre, dans l'ordre (comme une file).</p>
<pre><code class="c">int mon_tube[2];
if (pipe(mon_tube) != 0){
    fprintf(stderr, "echec création du tube\n");
    exit(EXIT_FAILURE);
}
// mon_tube[0] : extrémité de lecture   (read)
// mon_tube[1] : extrémité d'écriture   (write)</code></pre>`,
  questions: [
    { q: 'Après <code>pipe(mon_tube)</code>, quelle case sert à <b>lire</b> ?', reponses: ['mon_tube[0]', '0', 't[0]'], pourquoi: 'Moyen mnémotechnique : 0 comme l\'entrée standard (stdin), 1 comme la sortie standard (stdout).' },
    { q: 'Pourquoi crée-t-on le tube <b>avant</b> le <code>fork</code> ?', choix: ['Pour que le père et le fils en aient tous les deux les extrémités', 'Parce que fork le détruit', 'Ce n\'est pas obligatoire'], bonne: 0, pourquoi: 'Le fils hérite d\'une copie des descripteurs de fichiers ouverts : les deux processus pointent vers le même tube.' },
    { q: 'Que renvoie <code>read</code> sur un tube vide dont toutes les extrémités d\'écriture sont fermées ?', reponses: ['0'], pourquoi: '0 = fin de fichier : il n\'y aura plus jamais rien à lire.' },
    { q: 'Pourquoi chaque processus ferme-t-il (<code>close</code>) l\'extrémité qu\'il n\'utilise pas ?', choix: ['Sinon le lecteur ne voit jamais la fin : une extrémité d\'écriture reste ouverte, et read attend pour toujours', 'Pour gagner de la mémoire seulement', 'Ce n\'est jamais utile'], bonne: 0, pourquoi: 'Tant qu\'un processus (même le lecteur lui-même) garde l\'écriture ouverte, <code>read</code> ne renvoie pas 0.' },
    { q: 'Que fait <code>dup2(mon_tube[1], 1)</code> ?', choix: ['La sortie standard (1) devient une copie de l\'extrémité d\'écriture : printf et les programmes lancés écrivent dans le tube', 'Il ferme le tube', 'Il crée un deuxième tube'], bonne: 0, pourquoi: 'C\'est ainsi que le shell réalise <code>ls | wc -l</code> : la sortie de ls va dans le tube, l\'entrée de wc vient du tube.' },
    { q: 'Comment un programme lancé par <code>execv</code> connaît-il le numéro de l\'extrémité du tube à utiliser ?', choix: ['On le lui passe en paramètre sur la ligne de commande (sprintf), il le relit avec atoi', 'Il le devine', 'Il le lit dans un fichier'], bonne: 0, pourquoi: 'C\'est la méthode des sujets : <code>usage()</code> du sujet 2025 fait <code>atoi(argv[1])</code>.' },
    { q: 'Sujet 2023, question 13 : quelle limitation a le regroupeur qui range les caractères dans <code>char mon_buffer[50]</code> ?', choix: ['Un groupe de plus de 50 caractères identiques déborde du tableau : rien ne le vérifie', 'Il ne peut pas lire les chiffres', 'Il ne fonctionne qu\'avec un seul fichier'], bonne: 0, pourquoi: 'Il faudrait tester <code>ma_taille &lt; 50</code> et envoyer le message quand le tableau est plein. Autres limites : les lettres restent étiquetées LETTRE (et pas MOT), et deux parenthèses qui se suivent sont fusionnées.' },
  ],
  indices: [
    R`<p>Case 0 = lecture, case 1 = écriture, comme stdin (0) et stdout (1).</p>`,
    R`<p><code>read</code> renvoie le nombre d'octets lus, et 0 quand plus personne ne peut écrire.</p>`,
    R`<p><code>dup2(a, b)</code> : « b devient une copie de a ».</p>`,
  ],
});
X.push({
  id: 'archi-pipe-message', niveau: 8, diff: 3, type: 'c', titre: 'Envoyer un message au fils', fichier: 'transmission.c', argv0: './transmission',
  consigne: R`<p>Écris <code>transmission message</code> :</p><ol>
<li>crée un tube (en cas d'échec : message d'erreur et arrêt) ;</li>
<li>crée un fils ;</li>
<li>le <b>père</b> ferme l'extrémité de lecture, écrit le message (<code>argv[1]</code>, sans le <code>'\0'</code>) dans le tube, ferme l'extrémité d'écriture, puis attend le fils ;</li>
<li>le <b>fils</b> ferme l'extrémité d'écriture, lit le tube dans un tableau de 100 caractères, ajoute le <code>'\0'</code> final et affiche <code>[message] (N octets)</code>.</li></ol>`,
  exemple: { lbl: 'Commande', lang: 'sh', code: './transmission transmission_ok', sortie: '[transmission_ok] (15 octets)' },
  depart: PROC_INC + '#include <string.h>\n\n#define TAILLE_BUFFER 100\n\nint main(int argc, char** argv){\n\n    return 0;\n}\n',
  solution: R`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <sys/wait.h>
#include <string.h>

#define TAILLE_BUFFER 100

int main(int argc, char** argv){
    if (argc != 2){
        fprintf(stderr, "USAGE :\n\t%s <message>\n", argv[0]);
        exit(EXIT_FAILURE);
    }
    int mon_tube[2];
    if (pipe(mon_tube) != 0){
        fprintf(stderr, "echec création du tube\n");
        exit(EXIT_FAILURE);
    }
    pid_t mon_pid = fork();
    if (mon_pid == -1){
        fprintf(stderr, "echec création de processus\n");
        exit(EXIT_FAILURE);
    }
    if (mon_pid == 0){
        close(mon_tube[1]);
        char mon_buffer[TAILLE_BUFFER];
        int mon_nb_lus = read(mon_tube[0], mon_buffer, TAILLE_BUFFER - 1);
        mon_buffer[mon_nb_lus] = '\0';
        printf("[%s] (%d octets)\n", mon_buffer, mon_nb_lus);
        close(mon_tube[0]);
        exit(EXIT_SUCCESS);
    }
    close(mon_tube[0]);
    write(mon_tube[1], argv[1], strlen(argv[1]));
    close(mon_tube[1]);
    wait(NULL);
    return 0;
}
`,
  indices: [
    R`<p><code>write(fd, adresse, nb_octets)</code> écrit, <code>read(fd, adresse, taille_max)</code> lit et renvoie le nombre d'octets lus.</p>`,
    R`<p><code>read</code> ne met pas de <code>'\0'</code> : c'est à toi de l'ajouter à la position <code>mon_nb_lus</code>. Lis au plus <code>TAILLE_BUFFER - 1</code> octets pour garder la place du <code>'\0'</code>.</p>`,
    R`<pre><code class="c">if (mon_pid == 0){
    close(mon_tube[1]);
    char mon_buffer[TAILLE_BUFFER];
    int mon_nb_lus = read(mon_tube[0], mon_buffer, TAILLE_BUFFER - 1);
    mon_buffer[mon_nb_lus] = '\0';
    ...
}
close(mon_tube[0]);
write(mon_tube[1], argv[1], strlen(argv[1]));
...</code></pre>`,
  ],
  tests: [
    { nom: './transmission transmission_ok', args: ['transmission_ok'], nbProcs: 2, requis: /pipe\s*\(/, message: 'Utilise un tube créé avec pipe.' },
    { nom: 'un message avec des espaces', args: ['un message plus long'] },
    { nom: 'sans argument', args: [], attendu: '', code: 1, verif: ERR_VIDE('Écris le message d\'usage sur la sortie d\'erreur.') },
  ],
});
const FILS_COURS = R`#include <fcntl.h>
#include <unistd.h>
#include <stdlib.h>
#include <stdio.h>
#include <string.h>

#define TAILLE_BUFFER 100

int main(int argc, char* argv[]){

    if(argc != 3){
        fprintf(stderr, "USAGE :\n\t%s fd1 fd2\n", argv[0]);
        exit(EXIT_FAILURE);
    }
    int mon_tube[2];
    mon_tube[0] = atoi(argv[1]);
    mon_tube[1] = atoi(argv[2]);
    close(mon_tube[1]);
    char mon_buffer[TAILLE_BUFFER];
    printf("%d %d\n", mon_tube[0], mon_tube[1]);
    int mon_nb_lus = read(mon_tube[0], mon_buffer, TAILLE_BUFFER);
    mon_buffer[mon_nb_lus] = '\0';
    printf("[%s]\n", mon_buffer);

    return 0;
}
`;
X.push({
  id: 'archi-pipe-exec', niveau: 8, diff: 4, type: 'c', titre: 'Cours : le père de exo_transmission', fichier: 'exo_transmission_pere.c',
  programs: { 'exo_transmission_fils.exe': FILS_COURS }, ouvrirFourni: true,
  consigne: R`<p>C'est l'exemple du cours (<code>exo_transmission_pere.c</code>). Le programme fils <code>./exo_transmission_fils.exe</code> est fourni : il reçoit les <b>deux numéros</b> des extrémités du tube sur sa ligne de commande, lit le tube et affiche le message entre crochets.</p>
<p>Écris le père :</p><ol>
<li>crée le tube (avec vérification) puis un processus (avec vérification) ;</li>
<li>dans le fils : construit le tableau de paramètres <code>{"./exo_transmission_fils.exe", "&lt;mon_tube[0]&gt;", "&lt;mon_tube[1]&gt;", NULL}</code> (les numéros écrits en texte avec <code>sprintf</code>) et lance le programme avec <code>execv</code> ;</li>
<li>dans le père : ferme l'extrémité de lecture, écrit <code>"transmission_ok"</code> dans le tube et attend le fils.</li></ol>`,
  exemple: { lbl: 'Commande', lang: 'sh', code: './exo_transmission_pere.exe', sortie: '3 4\n[transmission_ok]' },
  depart: PROC_INC + '#include <string.h>\n\nint mon_tube[2];\nchar* mon_message = "transmission_ok";\n\nint main(){\n\n    return 0;\n}\n',
  solution: R`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <sys/wait.h>
#include <string.h>

int mon_tube[2];
char* mon_message = "transmission_ok";

int main(){
    if(pipe(mon_tube) != 0){
        fprintf(stderr, "echec création du tube\n");
        exit(EXIT_FAILURE);
    }
    pid_t mon_pid = fork();
    if(mon_pid == -1){
        fprintf(stderr, "echec création de processus\n");
        exit(EXIT_FAILURE);
    }
    if(mon_pid == 0){
        char* mes_params[4];
        mes_params[0] = "./exo_transmission_fils.exe";
        char mon_param_1[8];
        sprintf(mon_param_1, "%d", mon_tube[0]);
        mes_params[1] = mon_param_1;
        char mon_param_2[8];
        sprintf(mon_param_2, "%d", mon_tube[1]);
        mes_params[2] = mon_param_2;
        mes_params[3] = NULL;
        execv(mes_params[0], mes_params);
        perror("execv");
        exit(EXIT_FAILURE);
    }else{
        close(mon_tube[0]);
        write(mon_tube[1], mon_message, strlen(mon_message));
        wait(NULL);
    }
    return 0;
}
`,
  indices: [
    R`<p>Le fils ne connaît pas les variables du père après <code>execv</code> : seul le texte de sa ligne de commande lui parvient. D'où les <code>sprintf</code> pour écrire les numéros en texte.</p>`,
    R`<p>Il faut deux petits tableaux de caractères (par exemple <code>char mon_param_1[8];</code>) pour les deux numéros, et un tableau de 4 pointeurs dont le dernier vaut <code>NULL</code>.</p>`,
    R`<pre><code class="c">if(mon_pid == 0){
    char* mes_params[4];
    mes_params[0] = "./exo_transmission_fils.exe";
    char mon_param_1[8];
    sprintf(mon_param_1, "%d", mon_tube[0]);
    mes_params[1] = mon_param_1;
    ...
    mes_params[3] = NULL;
    execv(mes_params[0], mes_params);
}else{
    close(mon_tube[0]);
    write(mon_tube[1], mon_message, strlen(mon_message));
    wait(NULL);
}</code></pre>`,
  ],
  explication: R`<p>Le fils du cours ferme l'extrémité d'écriture qu'il a héritée : c'est ce qui lui permettrait de recevoir 0 (fin) au lieu d'attendre pour toujours s'il lisait en boucle.</p>`,
  tests: [{ nom: 'transmission', nbProcs: 2, requis: /execv\s*\(/, message: 'Lance le programme fils avec execv.' }],
});
X.push({
  id: 'archi-ls-wc', niveau: 8, diff: 4, type: 'c', titre: 'ls | wc -l en C avec dup2', fichier: 'compter.c',
  files: { 'a.txt': '', 'b.txt': '', 'c.txt': '' },
  consigne: R`<p>Reproduis en C ce que fait le shell pour <code>ls | wc -l</code> :</p><ol>
<li>crée un tube ;</li>
<li>premier fils : redirige sa sortie standard vers l'écriture du tube (<code>dup2(mon_tube[1], 1)</code>), ferme les deux extrémités, puis lance <code>ls</code> avec <code>execlp</code> ;</li>
<li>deuxième fils : redirige son entrée standard depuis la lecture du tube (<code>dup2(mon_tube[0], 0)</code>), ferme les deux extrémités, puis lance <code>wc -l</code> ;</li>
<li>le père ferme les deux extrémités et attend ses deux fils.</li></ol>`,
  exemple: { lbl: 'Commande', lang: 'sh', code: './compter', sortie: '3' },
  depart: PROC_INC + '\nint main(){\n\n    return 0;\n}\n',
  solution: R`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <sys/wait.h>

int main(){
    int mon_tube[2];
    if (pipe(mon_tube) != 0){
        fprintf(stderr, "echec création du tube\n");
        exit(EXIT_FAILURE);
    }
    if (fork() == 0){
        dup2(mon_tube[1], 1);
        close(mon_tube[0]);
        close(mon_tube[1]);
        execlp("ls", "ls", NULL);
        perror("execlp ls");
        exit(EXIT_FAILURE);
    }
    if (fork() == 0){
        dup2(mon_tube[0], 0);
        close(mon_tube[0]);
        close(mon_tube[1]);
        execlp("wc", "wc", "-l", NULL);
        perror("execlp wc");
        exit(EXIT_FAILURE);
    }
    close(mon_tube[0]);
    close(mon_tube[1]);
    wait(NULL);
    wait(NULL);
    return 0;
}
`,
  indices: [
    R`<p>Après <code>dup2(mon_tube[1], 1)</code>, la sortie standard <b>est</b> le tube : les deux descripteurs d'origine ne servent plus, on les ferme.</p>`,
    R`<p>Le père doit lui aussi fermer les deux extrémités : sinon <code>wc</code> ne voit jamais la fin du tube (une extrémité d'écriture reste ouverte dans le père) et attend pour toujours.</p>`,
    R`<pre><code class="c">if (fork() == 0){
    dup2(mon_tube[1], 1);
    close(mon_tube[0]);
    close(mon_tube[1]);
    execlp("ls", "ls", NULL);
    ...
}
if (fork() == 0){
    dup2(mon_tube[0], 0);
    ...
    execlp("wc", "wc", "-l", NULL);
    ...
}
close(mon_tube[0]);
close(mon_tube[1]);
wait(NULL);
wait(NULL);</code></pre>`,
  ],
  tests: [
    { nom: 'trois fichiers', nbProcs: 3, requis: /dup2\s*\(/, message: 'Utilise dup2 pour brancher le tube sur la sortie et l\'entrée standard.' },
    { nom: 'cinq fichiers', files: { 'd.txt': '', 'e.txt': '' } },
  ],
});
const LABEL_FIN = R`
/* p_label.h du sujet, avec l'étiquette FIN utilisée par le code du sujet (absente de l'annexe) */
typedef enum e_label{
    ESPACE, LETTRE, CHIFFRE, MOT, NOMBRE, OUVRANTE, FERMANTE, PONCTUATION, RESTE, FIN,
    NB_LABELS}t_label;

typedef struct s_caractere_labelise{
    char le_caractere;
    t_label le_label;
}t_caractere_labelise;

char* t_label_image[NB_LABELS] = {"ESPACE", "LETTRE", "CHIFFRE", "MOT", "NOMBRE", "OUVRANTE", "FERMANTE", "PONCTUATION", "RESTE", "FIN"};
`;
const REG_AIDE = R`
t_label label_de(char c){
    if (c == ' ') return ESPACE;
    if (c >= '0' && c <= '9') return CHIFFRE;
    if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')) return LETTRE;
    if (c == '(') return OUVRANTE;
    if (c == ')') return FERMANTE;
    if (c == '.' || c == ',' || c == ';' || c == ':' || c == '!' || c == '?') return PONCTUATION;
    return RESTE;
}

/* joue le rôle de lecteur.exe : envoie chaque caractère labélisé, puis un caractère FIN */
void lecteur(int sortie, const char* texte){
    t_caractere_labelise c;
    for (int i = 0; texte[i] != '\0'; i++){
        c.le_caractere = texte[i];
        c.le_label = label_de(texte[i]);
        write(sortie, &c, sizeof(t_caractere_labelise));
    }
    c.le_caractere = '\0';
    c.le_label = FIN;
    write(sortie, &c, sizeof(t_caractere_labelise));
}

/* joue le rôle de traiteur.exe : lit les messages (label, taille, octets) jusqu'au message FIN */
void traiteur(int entree){
    t_label l;
    int taille;
    char buf[51];
    do{
        read(entree, &l, sizeof(t_label));
        read(entree, &taille, sizeof(int));
        if (taille > 0){
            read(entree, buf, taille);
        }
        buf[taille] = '\0';
        if (l != FIN){
            printf("[%s:%s]", t_label_image[l], buf);
        }
    }while (l != FIN);
    printf("\n");
}

void tester(const char* texte){
    int t1[2], t2[2];
    pipe(t1);
    pipe(t2);
    lecteur(t1[1], texte);
    regrouper(t1[0], t2[1]);
    traiteur(t2[0]);
}
`;
X.push({
  id: 'archi-regroupeur', niveau: 8, diff: 5, type: 'c', titre: 'Sujet 2023 : la boucle du regroupeur',
  prelude: '#include <stdio.h>\n#include <stdlib.h>\n#include <unistd.h>\n' + LABEL_FIN, cache: REG_AIDE,
  consigne: R`<p>Questions 8 à 12 du sujet de décembre 2023. Le regroupeur reçoit, un par un, des caractères labélisés (<code>t_caractere_labelise</code>) et regroupe les caractères consécutifs de même label. Écris <code>void regrouper(int mon_entree, int ma_sortie)</code> :</p>
<pre><code class="c">t_caractere_labelise ma_reception;
t_label mon_label_courant = ESPACE;
int ma_continuation = 1;
int ma_taille = 0;
char mon_buffer[50];</code></pre>
<p>Tant que <code>ma_continuation</code> n'est pas nulle :</p><ol>
<li>lire un caractère labélisé depuis <code>mon_entree</code> dans <code>ma_reception</code> ;</li>
<li>si son label est différent de <code>mon_label_courant</code> : si <code>ma_taille &gt; 0</code>, <b>envoyer un message</b> sur <code>ma_sortie</code> ; puis recommencer un groupe (<code>ma_taille = 0</code>, <code>mon_label_courant</code> = le label reçu) ;</li>
<li>placer le caractère reçu dans <code>mon_buffer</code> à la position <code>ma_taille</code> et augmenter <code>ma_taille</code> ;</li>
<li><code>ma_continuation = (mon_label_courant != FIN);</code></li></ol>
<p>Après la boucle, envoyer le dernier message (celui du label FIN). Un message = trois <code>write</code> : le label (<code>sizeof(t_label)</code>), la taille (<code>sizeof(int)</code>), puis les <code>ma_taille</code> premiers octets du buffer.</p>`,
  exemple: { code: 'tester("Le 12 mai.");', sortie: '[LETTRE:Le][ESPACE: ][CHIFFRE:12][ESPACE: ][LETTRE:mai][PONCTUATION:.]', note: '<code>tester</code> (fournie) joue le rôle de lecteur.exe et de traiteur.exe autour de ta fonction.' },
  depart: 'void regrouper(int mon_entree, int ma_sortie){\n    t_caractere_labelise ma_reception;\n    t_label mon_label_courant = ESPACE;\n    int ma_continuation = 1;\n    int ma_taille = 0;\n    char mon_buffer[50];\n\n}\n',
  solution: R`void regrouper(int mon_entree, int ma_sortie){
    t_caractere_labelise ma_reception;
    t_label mon_label_courant = ESPACE;
    int ma_continuation = 1;
    int ma_taille = 0;
    char mon_buffer[50];
    while(ma_continuation){
        read(mon_entree, &ma_reception, sizeof(t_caractere_labelise));
        if (ma_reception.le_label != mon_label_courant){
            if (ma_taille > 0){
                write(ma_sortie, &mon_label_courant, sizeof(t_label));
                write(ma_sortie, &ma_taille, sizeof(int));
                write(ma_sortie, mon_buffer, ma_taille);
            }
            ma_taille = 0;
            mon_label_courant = ma_reception.le_label;
        }
        mon_buffer[ma_taille] = ma_reception.le_caractere;
        ma_taille++;
        ma_continuation = (mon_label_courant != FIN);
    }
    write(ma_sortie, &mon_label_courant, sizeof(t_label));
    write(ma_sortie, &ma_taille, sizeof(int));
    write(ma_sortie, mon_buffer, ma_taille);
}
`,
  indices: [
    R`<p>Lire une structure : <code>read(mon_entree, &amp;ma_reception, sizeof(t_caractere_labelise));</code> (l'adresse de la variable et sa taille).</p>`,
    R`<p>Écrire un entier ou un label : on donne aussi son <b>adresse</b> : <code>write(ma_sortie, &amp;ma_taille, sizeof(int));</code>. Pour le buffer, son nom est déjà une adresse : <code>write(ma_sortie, mon_buffer, ma_taille);</code>.</p>`,
    R`<pre><code class="c">while(ma_continuation){
    read(mon_entree, &amp;ma_reception, sizeof(t_caractere_labelise));
    if (ma_reception.le_label != mon_label_courant){
        if (ma_taille &gt; 0){
            write(ma_sortie, &amp;mon_label_courant, sizeof(t_label));
            ...
        }
        ma_taille = 0;
        mon_label_courant = ma_reception.le_label;
    }
    mon_buffer[ma_taille] = ...;
    ...
}</code></pre>`,
  ],
  explication: R`<p>Le sujet utilise <code>FIN</code> dans le code alors que l'énumération de l'annexe ne le contient pas : il faut l'ajouter, comme ici. Le test <code>ma_taille &gt; 0</code> évite d'envoyer un premier message vide quand le texte ne commence pas par un espace.</p>`,
  tests: [
    { nom: 'exemple', main: M('    tester("Le 12 mai.");') },
    { nom: 'parenthèses', main: M('    tester("f(x) = 42 !");') },
    { nom: 'espaces multiples au début', main: M('    tester("   abc   ");') },
    { nom: 'texte vide', main: M('    tester("");') },
  ],
});

/* ======================= Niveau 10 : diagrammes et examen ======================= */
X.push({
  id: 'archi-uml-quiz', niveau: 9, diff: 1, type: 'quiz', titre: 'Les symboles du diagramme d\'activités',
  consigne: R`<p>Le diagramme d'activités UML décrit le déroulement d'un programme, comme un organigramme amélioré : on y voit les actions, les décisions, les boucles, et les processus qui se séparent ou s'attendent.</p>`,
  questions: [
    { q: 'Quel type de diagramme UML permet de décrire un algorithme ?', reponses: ['diagramme d\'activités', 'le diagramme d\'activités', 'diagramme d\'activite', 'activités', 'activites'], regex: /activit/i, pourquoi: 'Le diagramme d\'activités sert à décrire le contrôle d\'un processus.' },
    { q: 'Quel symbole signale le point d\'entrée (le début, le main) ?', choix: ['Un rond noir plein', 'Un rond noir entouré d\'un second cercle', 'Un losange', 'Une barre noire épaisse'], bonne: 0, pourquoi: 'L\'état initial : il n\'y en a qu\'un, et aucune flèche n\'y arrive.' },
    { q: 'Quel symbole marque la fin de toute l\'activité (return du main, exit) ?', choix: ['Un rond noir entouré d\'un second cercle', 'Un rond noir plein', 'Un rond barré d\'une croix', 'Un sablier'], bonne: 0, pourquoi: 'Il peut y avoir plusieurs fins ; aucune flèche n\'en sort.' },
    { q: 'Et le rond barré d\'une croix ?', choix: ['Une fin de flot : seule cette branche s\'arrête', 'La fin de tout le programme', 'Une erreur'], bonne: 0, pourquoi: 'La fin de flot termine une partie de l\'activité, sans synchronisation ni destruction des autres.' },
    { q: 'Quel symbole indique que le processus attend une durée (sleep) ?', choix: ['Un sablier', 'Un losange', 'Une barre noire', 'Un post-it'], bonne: 0, pourquoi: 'On note le temps d\'attente en commentaire à côté.' },
    { q: 'Quel symbole indique une synchronisation de processus ?', choix: ['Une barre noire épaisse', 'Un losange', 'Un rond noir', 'Une flèche en pointillés'], bonne: 0, pourquoi: 'Plusieurs flèches arrivent sur la barre : on continue quand toutes sont arrivées (union, wait).' },
    { q: 'Cite une autre utilisation de ce symbole.', choix: ['La bifurcation : un processus se coupe en deux (fork, création de thread)', 'Une décision avec des gardes', 'Un commentaire'], bonne: 0, pourquoi: 'Une flèche entre, plusieurs sortent : c\'est le fork. La même barre sert à l\'union (wait, join) et au rendez-vous.' },
    { q: 'Comment représente-t-on un if ou une boucle ?', choix: ['Par un losange (décision), avec des gardes [condition] sur les flèches qui en sortent', 'Par une barre noire', 'Par un rond'], bonne: 0, pourquoi: 'Exemple : <code>[i &lt; N]</code> sur une flèche, <code>[non]</code> sur l\'autre.' },
    { q: 'Que met-on dans une boîte aux coins arrondis ?', choix: ['Une activité : une instruction ou un appel de fonction', 'Une variable', 'Un commentaire'], bonne: 0, pourquoi: 'Les commentaires, eux, vont dans un rectangle au coin corné (un post-it).' },
  ],
  indices: [
    R`<p>Début = rond plein, fin = rond « cible », fin de flot = rond barré.</p>`,
    R`<p>Décision = losange. Barre noire = fork (bifurcation) ou wait (union). Sablier = attente.</p>`,
    R`<p>Activité = boîte arrondie ; commentaire = post-it au coin corné.</p>`,
  ],
});
const SVG_TRANS = R`<figure class="diag"><svg viewBox="10 0 490 640" role="img" aria-label="Diagramme d'activités de exo_transmission_pere : pipe, décision en cas d'échec, fork, deux branches en parallèle puis attente du fils" style="max-width:490px;width:100%;height:auto;color:currentColor" font-family="Inter, sans-serif" font-size="13">
<defs><marker id="fl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>
<g stroke="currentColor" stroke-width="1.6" fill="none">
<circle cx="280" cy="22" r="10" fill="currentColor"/>
<line x1="280" y1="32" x2="280" y2="56" marker-end="url(#fl)"/>
<rect x="195" y="58" width="170" height="36" rx="16"/>
<line x1="280" y1="94" x2="280" y2="118" marker-end="url(#fl)"/>
<path d="M280,120 L310,145 L280,170 L250,145 Z"/>
<line x1="250" y1="145" x2="170" y2="145" marker-end="url(#fl)"/>
<rect x="20" y="127" width="150" height="36" rx="16"/>
<line x1="95" y1="163" x2="95" y2="200" marker-end="url(#fl)"/>
<circle cx="95" cy="214" r="12"/><circle cx="95" cy="214" r="7" fill="currentColor"/>
<line x1="280" y1="170" x2="280" y2="206" marker-end="url(#fl)"/>
<rect x="195" y="208" width="170" height="36" rx="16"/>
<line x1="280" y1="244" x2="280" y2="272" marker-end="url(#fl)"/>
<line x1="150" y1="276" x2="410" y2="276" stroke-width="7"/>
<line x1="180" y1="280" x2="180" y2="316" marker-end="url(#fl)"/>
<line x1="380" y1="280" x2="380" y2="316" marker-end="url(#fl)"/>
<rect x="95" y="318" width="170" height="36" rx="16"/>
<line x1="180" y1="354" x2="180" y2="384" marker-end="url(#fl)"/>
<rect x="95" y="386" width="170" height="36" rx="16"/>
<line x1="180" y1="422" x2="180" y2="520" marker-end="url(#fl)"/>
<rect x="295" y="318" width="170" height="36" rx="16"/>
<line x1="380" y1="354" x2="380" y2="384" marker-end="url(#fl)"/>
<rect x="295" y="386" width="170" height="36" rx="16"/>
<line x1="380" y1="422" x2="380" y2="520" marker-end="url(#fl)"/>
<line x1="150" y1="524" x2="410" y2="524" stroke-width="7"/>
<line x1="280" y1="528" x2="280" y2="556" marker-end="url(#fl)"/>
<rect x="215" y="558" width="130" height="34" rx="16"/>
<line x1="280" y1="592" x2="280" y2="610" marker-end="url(#fl)"/>
<circle cx="280" cy="624" r="12"/><circle cx="280" cy="624" r="7" fill="currentColor"/>
</g>
<g fill="currentColor" text-anchor="middle">
<text x="280" y="81">pipe(mon_tube)</text>
<text x="95" y="150">afficher l'erreur</text>
<text x="210" y="138" font-size="11">[échec]</text>
<text x="318" y="192" font-size="11" text-anchor="start">[réussite]</text>
<text x="280" y="231">mon_pid = fork()</text>
<text x="180" y="300" font-size="11">[fils]</text>
<text x="380" y="300" font-size="11">[père]</text>
<text x="180" y="341">préparer mes_params</text>
<text x="180" y="409">execv(fils.exe)</text>
<text x="380" y="341">close(mon_tube[0])</text>
<text x="380" y="409">write(mon_tube[1], …)</text>
<text x="280" y="580">return 0</text>
<text x="420" y="514" font-size="11" text-anchor="start">wait(NULL)</text>
</g></svg><figcaption>Le père crée le tube puis le fils ; le fils lance le programme fils, le père écrit le message et attend la fin du fils.</figcaption></figure>`;
X.push({
  id: 'archi-uml-lire', niveau: 9, diff: 2, type: 'quiz', titre: 'Lire un diagramme d\'activités',
  consigne: R`<p>Voici le diagramme d'activités du programme du cours <code>exo_transmission_pere.c</code> (le père qui envoie un message à son fils par un tube) :</p>${SVG_TRANS}`,
  questions: [
    { q: 'Que représente le rond noir plein tout en haut ?', choix: ['L\'état initial : le début du main', 'La fin du programme', 'Une décision'], bonne: 0, pourquoi: 'Un seul début, aucune flèche n\'y arrive.' },
    { q: 'À quelle instruction C correspond le losange ?', choix: ['if (pipe(mon_tube) != 0)', 'while (1)', 'wait(NULL)'], bonne: 0, pourquoi: 'Une décision : la flèche [échec] mène à l\'affichage de l\'erreur et à une fin (exit).' },
    { q: 'Que représente la première barre noire épaisse ?', choix: ['Une bifurcation : après fork, le processus se coupe en deux (fils et père)', 'L\'attente du fils', 'Une boucle'], bonne: 0, pourquoi: 'Une flèche entre, deux sortent : le fils (à gauche) et le père (à droite) s\'exécutent en parallèle.' },
    { q: 'Que représente la seconde barre, où les deux branches se rejoignent ?', choix: ['Une union : le père attend la fin du fils (wait)', 'Une deuxième bifurcation', 'La fin du fils uniquement'], bonne: 0, pourquoi: 'Le père ne continue (return 0) que lorsque la branche du fils est terminée.' },
    { q: 'Combien de fins (ronds « cible ») compte ce diagramme ?', reponses: ['2', 'deux'], pourquoi: 'L\'échec de pipe (exit) et le return 0 final.' },
    { q: 'Que manque-t-il à ce diagramme par rapport au code du cours ?', choix: ['La vérification de l\'échec du fork (mon_pid == -1)', 'Le pipe', 'Le write'], bonne: 0, pourquoi: 'Le code teste aussi <code>mon_pid == -1</code> : il faudrait un second losange après fork, avec une branche vers l\'erreur.' },
  ],
  indices: [
    R`<p>Repère d'abord les cinq sortes de symboles : rond plein, rond cible, boîte arrondie, losange, barre épaisse.</p>`,
    R`<p>Les barres correspondent aux deux appels système de gestion des processus du programme : l'une crée, l'autre attend.</p>`,
    R`<p>Compare avec le code : <code>if(pipe(mon_tube) != 0)</code>, puis <code>mon_pid = fork()</code>, puis <code>if(mon_pid == -1)</code>…</p>`,
  ],
});
X.push({
  id: 'archi-carte-quiz', niveau: 9, diff: 3, type: 'quiz', titre: 'Sujet 2025 : questions de cours',
  consigne: R`<p>Questions du sujet d'avril 2025 (projet « carte »). Les fichiers sont ceux de l'exercice <a href="#ex-archi-makefile-carte">makefile du projet carte</a>. Rappel de <code>application.c</code> :</p>
<pre><code class="c">13    pid_t mon_pid = fork();
14    if(mon_pid &lt; 0){
15          fprintf(stderr, "Creation de processus échoué\n");
16          exit(-1);
17    }</code></pre>`,
  questions: [
    { q: 'Que font les lignes 15 et 16 de <code>application.c</code> ?', choix: ['Si fork a échoué : affichage d\'un message sur la sortie d\'erreur, puis arrêt immédiat du programme avec le code -1', 'Elles créent le processus fils', 'Elles attendent la fin du fils'], bonne: 0, pourquoi: '<code>stderr</code> est la sortie d\'erreur standard ; <code>exit(-1)</code> arrête tout le programme (le shell verra le code 255).' },
    { q: 'Les fonctions <code>main</code> de <code>executeur.c</code> et <code>controleur.c</code> s\'écrivent <code>int main(int argc, char** argv)</code>. Comment cette application utilise-t-elle ces paramètres ?', choix: ['argv[1] contient le numéro de l\'extrémité du tube (en texte), transformé en entier par atoi dans usage()', 'argv[1] contient le nom du fichier carte', 'Ils ne sont pas utilisés'], bonne: 0, pourquoi: '<code>application</code> passe <code>inter_comm_executeur()</code> et <code>inter_comm_controleur()</code> (les numéros écrits par sprintf) en paramètres de execv.' },
    { q: 'Que vérifie la fonction <code>usage</code> ?', choix: ['Qu\'il y a exactement un argument ; sinon elle affiche l\'usage et arrête le programme', 'Que le tube existe', 'Que l\'utilisateur a tapé un nombre'], bonne: 0, pourquoi: '<code>if(argc != 2)</code> : le nom du programme plus un argument.' },
    { q: 'Où est réellement définie (avec réservation de mémoire) la variable <code>mon_buffer</code> ?', choix: ['Dans p_comm.c (ligne 6)', 'Dans p_comm.h', 'Dans executeur.c'], bonne: 0, pourquoi: 'Le <code>.h</code> l\'annonce avec <code>extern</code>, le <code>.c</code> la définit une seule fois.' },
    { q: 'Le contrôleur envoie <code>[ HAUT GAUCHE CONTINUE ]</code>. Quelle position affiche l\'exécuteur, en partant de (0, 0) ? (réponds sous la forme x ; y)', reponses: ['1 ; 1'], regex: /^\(?\s*1\s*[;,]\s*1\s*\)?$/, pourquoi: 'HAUT fait <code>mon_y++</code> et GAUCHE fait <code>mon_x++</code> : abscisse 1, ordonnée 1.' },
    { q: 'Que remarques-tu dans <code>deplacer</code> (p_carte.c) ?', choix: ['GAUCHE augmente x et DROITE le diminue : c\'est l\'inverse de l\'habitude (x grandit vers la droite)', 'HAUT diminue y', 'Rien de particulier'], bonne: 0, pourquoi: 'Ce n\'est pas une erreur de C, mais une convention étrange à signaler.' },
    { q: 'Quelle instruction complète l\'envoi du contrôleur (ligne 47 de controleur.c) ?', choix: ['write(mon_canal, mon_buffer, TAILLE_BUFFER);', 'read(mon_canal, mon_buffer, TAILLE_BUFFER);', 'printf("%s", mon_buffer);'], bonne: 0, pourquoi: 'Le contrôleur écrit, l\'exécuteur lit (avec read et les mêmes paramètres).' },
  ],
  indices: [
    R`<p><code>stderr</code> = sortie d'erreur, <code>exit</code> = arrêt immédiat.</p>`,
    R`<p>Suis le chemin des numéros du tube : <code>pipe</code> dans <code>initialiser_comm</code> → <code>sprintf</code> → paramètres de <code>execv</code> → <code>argv[1]</code> → <code>atoi</code> dans <code>usage</code>.</p>`,
    R`<p>Pour la position, applique <code>deplacer</code> à chaque symbole jusqu'à CONTINUE.</p>`,
  ],
});
X.push({
  id: 'archi-carte-comm', niveau: 9, diff: 3, type: 'c', titre: 'Sujet 2025 : initialiser_comm', fichier: 'p_comm.c',
  headers: { 'p_comm.h': P_COMM_H }, units: [],
  consigne: R`<p>Dans <code>p_comm.c</code>, complète <code>initialiser_comm</code> : elle initialise <code>mon_tube</code> comme un tube de communication, vérifie que cela a marché (sinon : message sur la sortie d'erreur et <code>exit(-1)</code>), puis écrit les numéros des deux extrémités en texte dans <code>mon_comm_executeur</code> (lecture) et <code>mon_comm_controleur</code> (écriture).</p>
<p>Le test est un autre fichier, compilé séparément, qui n'utilise que les fonctions de <code>p_comm.h</code>.</p>`,
  exemple: { code: 'initialiser_comm();\nprintf("%s %s\\n", inter_comm_executeur(), inter_comm_controleur());', sortie: '3 4' },
  depart: COMM_DEBUT + R`
void initialiser_comm(){
    /* Ajouter les instructions permettant d'initialiser <mon_tube> de communication. */

    sprintf(mon_comm_executeur, "%d", mon_tube[0]);
    sprintf(mon_comm_controleur, "%d", mon_tube[1]);
}
` + COMM_FIN,
  solution: P_COMM_C,
  indices: [
    R`<p><code>pipe(mon_tube)</code> renvoie 0 si tout va bien.</p>`,
    R`<p>Les deux <code>sprintf</code> sont déjà là : il faut seulement créer le tube <b>avant</b> eux, avec la vérification.</p>`,
    R`<pre><code class="c">if (pipe(mon_tube) != 0){
    fprintf(stderr, "Echec de la création du tube\n");
    exit(-1);
}</code></pre>`,
  ],
  tests: [
    { nom: 'numéros des extrémités', main: '#include <stdio.h>\n#include "p_comm.h"\n\n' + M('    initialiser_comm();\n    printf("%s %s\\n", inter_comm_executeur(), inter_comm_controleur());') },
    { nom: 'le tube transmet', main: '#include <stdio.h>\n#include <stdlib.h>\n#include <unistd.h>\n#include "p_comm.h"\n\n' + M('    initialiser_comm();\n    int lecture = atoi(inter_comm_executeur());\n    int ecriture = atoi(inter_comm_controleur());\n    char m[TAILLE_BUFFER] = {2, 3, 1};\n    write(ecriture, m, TAILLE_BUFFER);\n    char r[TAILLE_BUFFER];\n    int n = read(lecture, r, TAILLE_BUFFER);\n    printf("%d octets : %d %d %d\\n", n, r[0], r[1], r[2]);') },
  ],
});
X.push({
  id: 'archi-carte-application', niveau: 9, diff: 5, type: 'c', titre: 'Sujet 2025 : le programme application', fichier: 'application.c',
  headers: { 'p_comm.h': P_COMM_H, 'p_carte.h': P_CARTE_H }, units: [{ name: 'p_comm.c', text: P_COMM_C }],
  programs: { 'executeur.exe': [{ name: 'p_carte.c', text: P_CARTE_C }, { name: 'p_comm.c', text: P_COMM_C }, { name: 'executeur.c', text: EXECUTEUR_C }], 'controleur.exe': [{ name: 'p_carte.c', text: P_CARTE_C }, { name: 'p_comm.c', text: P_COMM_C }, { name: 'controleur.c', text: CONTROLEUR_C }] },
  files: { 'executeur.c': EXECUTEUR_C, 'controleur.c': CONTROLEUR_C }, montrer: ['executeur.c', 'controleur.c'],
  consigne: R`<p>La dernière question du sujet d'avril 2025 : faire cohabiter les deux programmes. <code>executeur.exe</code> et <code>controleur.exe</code> sont déjà compilés (leur code est dans « Déjà fourni »).</p>
<p>Complète <code>application.c</code> : dans le fils, lance le programme <code>executeur</code> avec <code>params_executeur</code> sur la ligne de commande ; dans le père, lance le programme <code>controleur</code> avec <code>params_controleur</code>. Les deux programmes communiquent alors par le tube créé par <code>initialiser_comm()</code>, qu'ils ont hérité.</p>`,
  exemple: { lbl: 'On tape : 2 (aller HAUT), 1 (envoyer), 0 (quitter)', lang: 'sh', code: './application.exe', sortie: 'abscisse : 0 ; ordonnée : 0\n0 - Quitter\n1 - Envoyer\n2 - Aller HAUT\n...\nFaites votre choix : [ HAUT CONTINUE ]\nabscisse : 0 ; ordonnée : 1\n...' },
  depart: APPLICATION_DEBUT + R`    if(mon_pid == 0){
        /* lancer le programme <executeur> avec <params_executeur> sur la ligne de commande */

    }else{
        /* lancer le programme <controleur> avec <params_controleur> sur la ligne de commande */

    }
    return 0;
}
`,
  solution: APPLICATION_C,
  indices: [
    R`<p>Les tableaux de paramètres sont prêts : leur case 0 contient le chemin du programme, et ils finissent par <code>NULL</code>. C'est exactement ce qu'attend <code>execv</code>.</p>`,
    R`<p>Le père aussi fait un <code>execv</code> : il devient le contrôleur (il n'attend pas son fils). Après chaque <code>execv</code>, prévois le cas d'échec (<code>perror</code> puis <code>exit(-1)</code>).</p>`,
    R`<pre><code class="c">if(mon_pid == 0){
    execv(params_executeur[0], params_executeur);
    perror("execv executeur");
    exit(-1);
}else{
    execv(...);
    ...
}</code></pre>`,
  ],
  tests: [
    { nom: 'HAUT, envoyer, quitter', stdin: '2\n1\n0\n', nbProcs: 2 },
    { nom: 'plusieurs déplacements', stdin: '2\n3\n3\n1\n4\n5\n0\n' },
    { nom: 'choix invalide puis quitter', stdin: '9\n0\n' },
  ],
});
})(typeof window !== 'undefined' ? window : globalThis);
