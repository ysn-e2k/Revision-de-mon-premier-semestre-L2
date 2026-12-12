/* Données des suggestions de l'éditeur : signature | en-tête ou rien | explication.
   Uniquement ce que les simulateurs du site savent exécuter. */
(function (G) {
'use strict';
const table = t => t.trim().split('\n').map(l => l.split('|').map(x => x.trim()));
/* PHP : les types contiennent des « | », on coupe donc sur « || » */
const table2 = t => t.trim().split('\n').map(l => { const i = l.lastIndexOf('||'); return [l.slice(0, i).trim(), '', l.slice(i + 2).trim()]; });

/* ---------- C ---------- */
const C_FN = table(String.raw`
int printf(const char *format, ...)|stdio.h|Affiche un texte : %d entier, %s chaîne, %c caractère, %f réel, \n retour à la ligne.
int fprintf(FILE *flux, const char *format, ...)|stdio.h|Comme printf, mais dans un fichier ou dans stderr.
int dprintf(int fd, const char *format, ...)|stdio.h|Comme printf, mais dans un descripteur (tube, fichier).
int sprintf(char *chaine, const char *format, ...)|stdio.h|Comme printf, mais écrit dans une chaîne.
int snprintf(char *chaine, size_t taille, const char *format, ...)|stdio.h|Comme sprintf, sans dépasser la taille donnée.
int puts(const char *chaine)|stdio.h|Affiche la chaîne puis passe à la ligne.
int putchar(int c)|stdio.h|Affiche un caractère.
int fputs(const char *chaine, FILE *flux)|stdio.h|Écrit la chaîne dans le fichier, sans retour à la ligne.
int fputc(int c, FILE *flux)|stdio.h|Écrit un caractère dans le fichier.
int putc(int c, FILE *flux)|stdio.h|Écrit un caractère dans le fichier.
int fflush(FILE *flux)|stdio.h|Force l'écriture de ce qui attend dans le tampon.
void perror(const char *texte)|stdio.h|Affiche le texte suivi de la dernière erreur système.
int scanf(const char *format, ...)|stdio.h|Lit au clavier : il faut donner des adresses, &n pour un entier.
int fscanf(FILE *flux, const char *format, ...)|stdio.h|Comme scanf, mais dans un fichier.
int sscanf(const char *chaine, const char *format, ...)|stdio.h|Comme scanf, mais dans une chaîne.
int getchar(void)|stdio.h|Lit un caractère au clavier, ou EOF à la fin.
int fgetc(FILE *flux)|stdio.h|Lit un caractère du fichier, ou EOF à la fin.
int getc(FILE *flux)|stdio.h|Lit un caractère du fichier, ou EOF à la fin.
int ungetc(int c, FILE *flux)|stdio.h|Remet le caractère dans le fichier, pour le relire.
char *fgets(char *chaine, int taille, FILE *flux)|stdio.h|Lit une ligne, retour à la ligne compris. Renvoie NULL à la fin.
int feof(FILE *flux)|stdio.h|Vrai si une lecture a déjà atteint la fin du fichier.
FILE *fopen(const char *chemin, const char *mode)|stdio.h|Ouvre un fichier : "r" lire, "w" écrire, "a" ajouter. Renvoie NULL si échec.
int fclose(FILE *flux)|stdio.h|Ferme le fichier.
void *malloc(size_t taille)|stdlib.h|Réserve de la mémoire, en octets. À libérer avec free.
void *calloc(size_t nb, size_t taille)|stdlib.h|Réserve nb cases remplies de zéros. À libérer avec free.
void *realloc(void *p, size_t taille)|stdlib.h|Agrandit ou réduit une zone en gardant son contenu.
void free(void *p)|stdlib.h|Libère une zone réservée par malloc, calloc ou realloc.
int atoi(const char *chaine)|stdlib.h|Convertit un texte en entier : "12" donne 12.
long atol(const char *chaine)|stdlib.h|Convertit un texte en entier long.
double atof(const char *chaine)|stdlib.h|Convertit un texte en réel.
long strtol(const char *chaine, char **fin, int base)|stdlib.h|Convertit un texte en entier long, dans la base donnée.
int abs(int n)|stdlib.h|Valeur absolue d'un entier.
long labs(long n)|stdlib.h|Valeur absolue d'un long.
int rand(void)|stdlib.h|Entier au hasard : rand() % n donne un nombre de 0 à n - 1.
void srand(unsigned int graine)|stdlib.h|Change la suite de nombres donnée par rand.
void exit(int code)|stdlib.h|Termine le programme avec ce code de retour.
void abort(void)|stdlib.h|Arrête le programme brutalement.
int system(const char *commande)|stdlib.h|Lance une commande du shell et attend sa fin.
char *getenv(const char *nom)|stdlib.h|Valeur d'une variable d'environnement, ou NULL.
int setenv(const char *nom, const char *valeur, int remplacer)|stdlib.h|Change une variable d'environnement.
size_t strlen(const char *chaine)|string.h|Nombre de caractères, sans compter le \0 final.
int strcmp(const char *a, const char *b)|string.h|Compare deux chaînes : 0 si elles sont égales.
int strncmp(const char *a, const char *b, size_t n)|string.h|Compare les n premiers caractères.
char *strcpy(char *dest, const char *source)|string.h|Copie la chaîne source dans dest, qui doit être assez grande.
char *strncpy(char *dest, const char *source, size_t n)|string.h|Copie au plus n caractères.
char *strcat(char *dest, const char *source)|string.h|Ajoute source à la fin de dest.
char *strncat(char *dest, const char *source, size_t n)|string.h|Ajoute au plus n caractères à la fin de dest.
char *strdup(const char *chaine)|string.h|Copie la chaîne dans une zone neuve, à libérer avec free.
char *strchr(const char *chaine, int c)|string.h|Adresse de la première apparition de c, ou NULL.
char *strrchr(const char *chaine, int c)|string.h|Adresse de la dernière apparition de c, ou NULL.
char *strstr(const char *chaine, const char *motif)|string.h|Adresse de la première apparition du motif, ou NULL.
void *memcpy(void *dest, const void *source, size_t n)|string.h|Copie n octets.
void *memmove(void *dest, const void *source, size_t n)|string.h|Copie n octets, même si les zones se chevauchent.
void *memset(void *zone, int c, size_t n)|string.h|Remplit n octets avec la valeur c.
int memcmp(const void *a, const void *b, size_t n)|string.h|Compare n octets : 0 s'ils sont égaux.
int toupper(int c)|ctype.h|Lettre majuscule correspondante.
int tolower(int c)|ctype.h|Lettre minuscule correspondante.
int isalpha(int c)|ctype.h|Vrai (non nul) si le caractère est une lettre.
int isdigit(int c)|ctype.h|Vrai (non nul) si le caractère est un chiffre.
int isalnum(int c)|ctype.h|Vrai (non nul) si le caractère est une lettre ou un chiffre.
int isspace(int c)|ctype.h|Vrai (non nul) si le caractère est un espace, une tabulation ou un retour à la ligne.
int isupper(int c)|ctype.h|Vrai (non nul) si le caractère est une majuscule.
int islower(int c)|ctype.h|Vrai (non nul) si le caractère est une minuscule.
int ispunct(int c)|ctype.h|Vrai (non nul) si le caractère est un signe de ponctuation.
int isprint(int c)|ctype.h|Vrai (non nul) si le caractère peut s'afficher.
double sqrt(double x)|math.h|Racine carrée.
double fabs(double x)|math.h|Valeur absolue d'un réel.
double pow(double x, double y)|math.h|x à la puissance y.
double floor(double x)|math.h|Arrondit à l'entier inférieur.
double ceil(double x)|math.h|Arrondit à l'entier supérieur.
pid_t fork(void)|unistd.h|Crée un processus fils : renvoie 0 dans le fils, le pid du fils dans le père, -1 si échec.
pid_t getpid(void)|unistd.h|Numéro du processus.
pid_t getppid(void)|unistd.h|Numéro du processus père.
int pipe(int tube[2])|unistd.h|Crée un tube : tube[0] pour lire, tube[1] pour écrire.
ssize_t read(int fd, void *tampon, size_t n)|unistd.h|Lit au plus n octets. Renvoie 0 à la fin.
ssize_t write(int fd, const void *tampon, size_t n)|unistd.h|Écrit n octets.
int close(int fd)|unistd.h|Ferme un descripteur.
int dup(int fd)|unistd.h|Copie un descripteur dans le premier numéro libre.
int dup2(int ancien, int nouveau)|unistd.h|Le descripteur nouveau désigne maintenant la même chose que ancien.
unsigned int sleep(unsigned int secondes)|unistd.h|Attend ce nombre de secondes.
int usleep(unsigned int microsecondes)|unistd.h|Attend ce nombre de microsecondes.
int execl(const char *chemin, const char *arg0, ...)|unistd.h|Remplace le programme : arguments un par un, puis NULL.
int execlp(const char *fichier, const char *arg0, ...)|unistd.h|Comme execl, en cherchant dans le PATH.
int execle(const char *chemin, const char *arg0, ...)|unistd.h|Comme execl, avec un environnement après NULL.
int execv(const char *chemin, char *const argv[])|unistd.h|Remplace le programme : arguments dans un tableau terminé par NULL.
int execvp(const char *fichier, char *const argv[])|unistd.h|Comme execv, en cherchant dans le PATH.
int execve(const char *chemin, char *const argv[], char *const envp[])|unistd.h|Comme execv, avec un environnement.
char *getcwd(char *tampon, size_t taille)|unistd.h|Dossier courant.
int chdir(const char *chemin)|unistd.h|Change de dossier courant.
int open(const char *chemin, int options, ...)|fcntl.h|Ouvre un fichier et renvoie son descripteur, ou -1.
int creat(const char *chemin, mode_t droits)|fcntl.h|Crée un fichier vide ouvert en écriture.
pid_t wait(int *etat)|sys/wait.h|Attend la fin d'un fils. Passe NULL si l'état ne t'intéresse pas.
pid_t waitpid(pid_t pid, int *etat, int options)|sys/wait.h|Attend la fin du fils donné.
int WEXITSTATUS(int etat)|sys/wait.h|Code de retour du fils, à partir de l'état rendu par wait.
int WIFEXITED(int etat)|sys/wait.h|Vrai si le fils s'est terminé normalement.
int kill(pid_t pid, int signal)|signal.h|Envoie un signal à un processus.
void *signal(int signal, void (*fonction)(int))|signal.h|Choisit la fonction appelée à la réception d'un signal.
time_t time(time_t *t)|time.h|Nombre de secondes depuis 1970 : srand(time(NULL)).
`);
const C_CST = 'NULL EOF true false stdin stdout stderr EXIT_SUCCESS EXIT_FAILURE RAND_MAX INT_MAX INT_MIN CHAR_MAX O_RDONLY O_WRONLY O_RDWR O_CREAT O_TRUNC O_APPEND O_EXCL STDIN_FILENO STDOUT_FILENO STDERR_FILENO WNOHANG SIGINT SIGKILL SIGTERM SIGCHLD'.split(' ');
const C_TY = 'size_t ssize_t pid_t mode_t time_t off_t FILE uint8_t int8_t int16_t uint16_t int32_t uint32_t int64_t uint64_t clock_t bool'.split(' ');
const C_KW = 'auto break case char const continue default do double else enum extern float for goto if inline int long register return short signed sizeof static struct switch typedef union unsigned void volatile while'.split(' ');
const C_H = ['stdio.h', 'stdlib.h', 'string.h', 'stdbool.h', 'ctype.h', 'math.h', 'unistd.h', 'fcntl.h', 'sys/types.h', 'sys/wait.h', 'sys/stat.h', 'signal.h', 'time.h', 'errno.h', 'limits.h', 'stdint.h'];
const C_SN = [
  ['main', 'int main(int argc, char *argv[]) {\n\t$0\n\treturn 0;\n}', 'Fonction main'],
  ['for', 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t$0\n}', 'Boucle for'],
  ['forr', 'for (int ${1:i} = ${2:n} - 1; ${1:i} >= 0; ${1:i}--) {\n\t$0\n}', 'Boucle for, à l\'envers'],
  ['while', 'while (${1:condition}) {\n\t$0\n}', 'Boucle while'],
  ['do', 'do {\n\t$0\n} while (${1:condition});', 'Boucle do while'],
  ['if', 'if (${1:condition}) {\n\t$0\n}', 'Condition'],
  ['ifelse', 'if (${1:condition}) {\n\t$2\n} else {\n\t$0\n}', 'Condition avec else'],
  ['else', 'else {\n\t$0\n}', 'Sinon'],
  ['else if', 'else if (${1:condition}) {\n\t$0\n}', 'Sinon si'],
  ['switch', 'switch (${1:expression}) {\n\tcase ${2:valeur}:\n\t\t$0\n\t\tbreak;\n\tdefault:\n\t\tbreak;\n}', 'Choix multiple'],
  ['struct', 'struct ${1:nom} {\n\t$0\n};', 'Structure'],
  ['typedef struct', 'typedef struct ${1:s_nom} {\n\t$0\n} ${2:t_nom};', 'Structure et son type'],
  ['enum', 'enum ${1:nom} { $0 };', 'Énumération'],
  ['#include', '#include <${1:stdio.h}>', 'Inclure un en-tête'],
  ['#define', '#define ${1:NOM} ${2:valeur}', 'Constante'],
  ['#ifndef', '#ifndef ${1:NOM_H}\n#define ${1:NOM_H}\n\n$0\n\n#endif', 'Protection d\'un fichier .h'],
];

/* ---------- Java ---------- */
const J_SN = [
  ['sout', 'System.out.println($0);', 'Afficher une ligne'], ['sysout', 'System.out.println($0);', 'Afficher une ligne'], ['syserr', 'System.err.println($0);', 'Afficher sur la sortie d\'erreur'],
  ['main', 'public static void main(String[] args) {\n\t$0\n}', 'Méthode main'], ['psvm', 'public static void main(String[] args) {\n\t$0\n}', 'Méthode main'],
  ['class', 'public class ${1:Nom} {\n\t$0\n}', 'Classe'], ['interface', 'public interface ${1:Nom} {\n\t$0\n}', 'Interface'],
  ['for', 'for (${1:int} ${2:i} = ${3:0}; ${2:i} < ${4:max}; ${2:i}++) {\n\t$0\n}', 'Boucle for'], ['fori', 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t$0\n}', 'Boucle for avec indice'],
  ['foreach', 'for (${1:Type} ${2:x} : ${3:liste}) {\n\t$0\n}', 'Parcourir une liste ou un tableau'],
  ['while', 'while (${1:condition}) {\n\t$0\n}', 'Boucle while'], ['dowhile', 'do {\n\t$0\n} while (${1:condition});', 'Boucle do while'],
  ['if', 'if (${1:condition}) {\n\t$0\n}', 'Condition'], ['ifelse', 'if (${1:condition}) {\n\t$2\n} else {\n\t$0\n}', 'Condition avec else'], ['else', 'else {\n\t$0\n}', 'Sinon'],
  ['switch', 'switch (${1:valeur}) {\n\tcase ${2:cas}:\n\t\t$0\n\t\tbreak;\n\tdefault:\n\t\tbreak;\n}', 'Choix multiple'],
  ['try_catch', 'try {\n\t$1\n} catch (${2:Exception} ${3:e}) {\n\t$0\n}', 'Attraper une exception'],
];
const J_KW = 'abstract assert boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long native new null package private protected public return short static super switch synchronized this throw throws transient true false try var void volatile while'.split(' ');

/* ---------- PHP ---------- */
const P_FN = table2(String.raw`
strlen(string $chaine): int||Nombre d'octets de la chaîne.
mb_strlen(string $chaine): int||Nombre de caractères, accents compris.
strtolower(string $chaine): string||Met en minuscules.
strtoupper(string $chaine): string||Met en majuscules.
ucfirst(string $chaine): string||Première lettre en majuscule.
ucwords(string $chaine): string||Première lettre de chaque mot en majuscule.
trim(string $chaine): string||Enlève les espaces au début et à la fin.
str_repeat(string $chaine, int $fois): string||Répète la chaîne.
str_pad(string $chaine, int $longueur, string $ajout = " ", int $cote = STR_PAD_RIGHT): string||Complète la chaîne jusqu'à la longueur voulue.
strpos(string $texte, string $cherche, int $debut = 0): int|false||Position de la première apparition, ou false. Compare avec ===.
str_contains(string $texte, string $cherche): bool||Le texte contient-il ce mot ?
str_starts_with(string $texte, string $debut): bool||Le texte commence-t-il par ce mot ?
str_ends_with(string $texte, string $fin): bool||Le texte finit-il par ce mot ?
substr(string $chaine, int $debut, ?int $longueur = null): string||Morceau de la chaîne.
substr_count(string $texte, string $cherche): int||Nombre d'apparitions.
str_replace(string $cherche, string $remplace, string $texte): string||Remplace toutes les apparitions.
explode(string $separateur, string $texte): array||Découpe un texte en tableau.
implode(string $separateur, array $tableau): string||Assemble un tableau en texte.
sprintf(string $format, mixed ...$valeurs): string||Construit un texte : %d entier, %s chaîne, %.2f réel.
printf(string $format, mixed ...$valeurs): int||Affiche un texte construit comme sprintf.
number_format(float $nombre, int $decimales = 0, string $virgule = ".", string $milliers = ","): string||Écrit un nombre avec décimales et milliers.
htmlspecialchars(string $texte): string||Rend un texte sûr avant de l'afficher dans une page.
strip_tags(string $texte): string||Enlève les balises HTML.
nl2br(string $texte): string||Ajoute <br> devant chaque retour à la ligne.
strcmp(string $a, string $b): int||Compare deux chaînes : 0 si elles sont égales.
strrev(string $chaine): string||Retourne la chaîne.
str_split(string $chaine, int $longueur = 1): array||Découpe la chaîne en morceaux.
ctype_digit(string $texte): bool||Le texte ne contient-il que des chiffres ?
ctype_alpha(string $texte): bool||Le texte ne contient-il que des lettres ?
urlencode(string $texte): string||Prépare un texte pour une adresse.
gettype(mixed $valeur): string||Type de la valeur.
intval(mixed $valeur): int||Convertit en entier.
floatval(mixed $valeur): float||Convertit en réel.
is_int(mixed $valeur): bool||Est-ce un entier ?
is_string(mixed $valeur): bool||Est-ce une chaîne ?
is_array(mixed $valeur): bool||Est-ce un tableau ?
is_null(mixed $valeur): bool||Est-ce null ?
is_numeric(mixed $valeur): bool||Est-ce un nombre, ou un texte qui en contient un ?
print_r(mixed $valeur, bool $renvoyer = false): string|true||Affiche un tableau de façon lisible.
var_dump(mixed $valeur): void||Affiche la valeur et son type.
json_encode(mixed $valeur): string||Transforme un tableau en texte JSON.
json_decode(string $json, ?bool $tableau = null): mixed||Lit un texte JSON. Avec true, rend un tableau.
count(array $tableau): int||Nombre d'éléments.
array_push(array &$tableau, mixed ...$valeurs): int||Ajoute à la fin. $t[] = x fait la même chose.
array_pop(array &$tableau): mixed||Enlève et rend le dernier élément.
array_shift(array &$tableau): mixed||Enlève et rend le premier élément.
array_unshift(array &$tableau, mixed ...$valeurs): int||Ajoute au début.
array_merge(array ...$tableaux): array||Met bout à bout plusieurs tableaux.
in_array(mixed $cherche, array $tableau): bool||La valeur est-elle dans le tableau ?
array_search(mixed $cherche, array $tableau): int|string|false||Clé de la valeur, ou false.
array_keys(array $tableau): array||Toutes les clés.
array_values(array $tableau): array||Toutes les valeurs, renumérotées.
array_key_exists(string $cle, array $tableau): bool||La clé existe-t-elle ?
array_key_first(array $tableau): int|string|null||Première clé.
array_key_last(array $tableau): int|string|null||Dernière clé.
array_sum(array $tableau): int|float||Somme des valeurs.
array_product(array $tableau): int|float||Produit des valeurs.
array_map(callable $fonction, array $tableau): array||Applique la fonction à chaque élément.
array_filter(array $tableau, ?callable $fonction = null): array||Garde les éléments pour lesquels la fonction rend true.
array_reduce(array $tableau, callable $fonction, mixed $depart = null): mixed||Réduit le tableau à une seule valeur.
array_slice(array $tableau, int $debut, ?int $longueur = null): array||Morceau du tableau.
array_reverse(array $tableau): array||Retourne l'ordre.
array_unique(array $tableau): array||Enlève les doublons.
array_combine(array $cles, array $valeurs): array||Tableau associatif à partir des clés et des valeurs.
array_column(array $tableau, string $cle): array||Une colonne d'un tableau de tableaux.
array_fill(int $debut, int $nombre, mixed $valeur): array||Tableau rempli avec la même valeur.
array_rand(array $tableau, int $nombre = 1): int|string|array||Clé tirée au hasard.
range(mixed $debut, mixed $fin, int $pas = 1): array||Tableau des valeurs de début à fin.
sort(array &$tableau): true||Trie les valeurs. Les clés sont perdues.
rsort(array &$tableau): true||Trie les valeurs dans l'ordre décroissant.
asort(array &$tableau): true||Trie les valeurs en gardant les clés.
arsort(array &$tableau): true||Trie les valeurs, ordre décroissant, en gardant les clés.
ksort(array &$tableau): true||Trie selon les clés.
krsort(array &$tableau): true||Trie selon les clés, ordre décroissant.
usort(array &$tableau, callable $compare): true||Trie avec ta propre comparaison, qui rend -1, 0 ou 1.
shuffle(array &$tableau): true||Mélange le tableau.
min(mixed ...$valeurs): mixed||Plus petite valeur, d'une liste ou d'un tableau.
max(mixed ...$valeurs): mixed||Plus grande valeur, d'une liste ou d'un tableau.
round(int|float $nombre, int $decimales = 0): float||Arrondit.
floor(int|float $nombre): float||Entier juste en dessous.
ceil(int|float $nombre): float||Entier juste au-dessus.
abs(int|float $nombre): int|float||Valeur absolue.
sqrt(float $nombre): float||Racine carrée.
pow(mixed $nombre, mixed $puissance): int|float||Puissance. ** fait la même chose.
intdiv(int $a, int $b): int||Division entière.
rand(int $min, int $max): int||Entier au hasard, bornes comprises.
random_int(int $min, int $max): int||Entier au hasard, pour un usage sûr.
time(): int||Nombre de secondes depuis 1970.
date(string $format, ?int $moment = null): string||Date en texte : d/m/Y H:i.
strtotime(string $date): int|false||Transforme une date écrite en nombre de secondes.
mktime(int $heure, int $minute, int $seconde, int $mois, int $jour, int $annee): int|false||Nombre de secondes d'une date.
checkdate(int $mois, int $jour, int $annee): bool||La date existe-t-elle ?
date_default_timezone_set(string $zone): bool||Choisit le fuseau : Europe/Paris.
define(string $nom, mixed $valeur): bool||Crée une constante.
filter_var(mixed $valeur, int $filtre = FILTER_DEFAULT): mixed||Vérifie une valeur : FILTER_VALIDATE_EMAIL, FILTER_VALIDATE_INT…
preg_match(string $motif, string $texte, array &$trouve = null): int|false||Cherche une expression régulière.
preg_replace(string $motif, string $remplace, string $texte): string||Remplace selon une expression régulière.
password_hash(string $motDePasse, string $algo): string||Calcule l'empreinte d'un mot de passe avant de l'enregistrer : PASSWORD_DEFAULT.
password_verify(string $motDePasse, string $empreinte): bool||Vérifie un mot de passe avec son empreinte enregistrée.
header(string $entete): void||Envoie un en-tête, avant tout affichage : header('Location: page.php').
setcookie(string $nom, string $valeur = "", int $expiration = 0): bool||Crée un cookie, avant tout affichage.
session_start(): bool||Ouvre la session, avant tout affichage. Donne accès à $_SESSION.
session_destroy(): bool||Détruit la session.
session_unset(): bool||Vide $_SESSION.
move_uploaded_file(string $depuis, string $vers): bool||Range un fichier envoyé par un formulaire.
file_exists(string $chemin): bool||Le fichier existe-t-il ?
file_get_contents(string $chemin): string|false||Lit tout un fichier.
file_put_contents(string $chemin, mixed $contenu, int $options = 0): int|false||Écrit un fichier. FILE_APPEND ajoute à la fin.
file(string $chemin, int $options = 0): array|false||Lit un fichier, une ligne par case.
unlink(string $chemin): bool||Supprime un fichier.
basename(string $chemin): string||Nom du fichier, sans le dossier.
pathinfo(string $chemin, int $partie = PATHINFO_ALL): array|string||Dossier, nom et extension d'un chemin.
function_exists(string $nom): bool||La fonction existe-t-elle ?
isset(mixed $variable): bool||La variable existe-t-elle, et n'est-elle pas null ?
empty(mixed $variable): bool||La variable est-elle vide, nulle ou absente ?
unset(mixed $variable): void||Supprime une variable ou une case de tableau.
`);
const P_CL = {
  PDO: table2(`
__construct(string $dsn, ?string $utilisateur = null, ?string $motDePasse = null, ?array $options = null)||Ouvre la connexion : 'mysql:host=localhost;dbname=…;charset=utf8'.
prepare(string $requete): PDOStatement||Prépare une requête avec des ? ou des :noms.
query(string $requete): PDOStatement||Exécute une requête sans paramètre.
exec(string $requete): int||Exécute une requête et rend le nombre de lignes touchées.
lastInsertId(): string||Identifiant de la dernière ligne ajoutée.
setAttribute(int $attribut, mixed $valeur): bool||Règle la connexion : PDO::ATTR_ERRMODE.
beginTransaction(): bool||Commence une transaction.
commit(): bool||Valide la transaction.
rollBack(): bool||Annule la transaction.`),
  PDOStatement: table2(`
execute(?array $parametres = null): bool||Lance la requête préparée avec ses valeurs.
fetch(int $mode = PDO::FETCH_DEFAULT): mixed||Ligne suivante, ou false s'il n'y en a plus.
fetchAll(int $mode = PDO::FETCH_DEFAULT): array||Toutes les lignes, dans un tableau.
fetchColumn(int $colonne = 0): mixed||Une seule valeur de la ligne suivante.
rowCount(): int||Nombre de lignes touchées ou trouvées.
bindValue(string $parametre, mixed $valeur, int $type = PDO::PARAM_STR): bool||Donne une valeur à un paramètre.
bindParam(string $parametre, mixed &$variable, int $type = PDO::PARAM_STR): bool||Relie une variable à un paramètre.`),
  Exception: table2(`
getMessage(): string||Message de l'erreur.
getCode(): int||Code de l'erreur.
getLine(): int||Ligne de l'erreur.
getFile(): string||Fichier de l'erreur.
getPrevious(): ?Throwable||Erreur d'origine.`),
};
const P_PDO = 'ATTR_ERRMODE ERRMODE_EXCEPTION ATTR_DEFAULT_FETCH_MODE FETCH_ASSOC FETCH_NUM FETCH_BOTH FETCH_OBJ FETCH_COLUMN PARAM_INT PARAM_STR PARAM_BOOL PARAM_NULL'.split(' ');
const P_KW = 'abstract and array as break case catch class clone const continue declare default do echo else elseif endfor endforeach endif endswitch endwhile extends false final finally fn for foreach function global if implements include include_once instanceof interface match namespace new null or print private protected public readonly require require_once return static switch this throw trait true try use var while xor yield'.split(' ');
const P_VAR = [['$_GET', 'Valeurs de l\'adresse, après le ?'], ['$_POST', 'Valeurs d\'un formulaire envoyé en POST'], ['$_SESSION', 'Données gardées d\'une page à l\'autre, après session_start()'], ['$_COOKIE', 'Cookies du navigateur'], ['$_FILES', 'Fichiers envoyés par un formulaire'], ['$_SERVER', 'Informations sur la requête'], ['$_REQUEST', '$_GET, $_POST et $_COOKIE réunis']];
const P_SN = [
  ['foreach', 'foreach (${1:\\$tableau} as ${2:\\$valeur}) {\n\t$0\n}', 'Parcourir un tableau'], ['foreachk', 'foreach (${1:\\$tableau} as ${2:\\$cle} => ${3:\\$valeur}) {\n\t$0\n}', 'Parcourir un tableau avec ses clés'],
  ['for', 'for (${1:\\$i} = 0; ${1:\\$i} < ${2:\\$n}; ${1:\\$i}++) {\n\t$0\n}', 'Boucle for'], ['while', 'while (${1:condition}) {\n\t$0\n}', 'Boucle while'], ['do', 'do {\n\t$0\n} while (${1:condition});', 'Boucle do while'],
  ['if', 'if (${1:condition}) {\n\t$0\n}', 'Condition'], ['ifelse', 'if (${1:condition}) {\n\t$2\n} else {\n\t$0\n}', 'Condition avec else'], ['else', 'else {\n\t$0\n}', 'Sinon'], ['elseif', 'elseif (${1:condition}) {\n\t$0\n}', 'Sinon si'],
  ['fun', 'function ${1:nom}(${2:\\$parametre}) {\n\t$0\n}', 'Fonction'], ['class', 'class ${1:Nom} {\n\tpublic function __construct($2) {\n\t\t$0\n\t}\n}', 'Classe'],
  ['switch', 'switch (${1:\\$valeur}) {\n\tcase ${2:cas}:\n\t\t$0\n\t\tbreak;\n\tdefault:\n\t\tbreak;\n}', 'Choix multiple'], ['try', 'try {\n\t$1\n} catch (${2:Exception} ${3:\\$e}) {\n\t$0\n}', 'Attraper une erreur'],
];
const HTML = 'a abbr article aside audio b blockquote body br button caption code datalist dd div dl dt em fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 head header hr html i iframe img input label legend li link main meta nav ol optgroup option p pre script section select small span strong style sub sup table tbody td textarea tfoot th thead title tr u ul video'.split(' ');
const H_ATT = 'accept action alt autofocus checked class cols colspan disabled enctype for height href id lang max maxlength method min multiple name pattern placeholder readonly rel required rows rowspan selected src step style target title type value width'.split(' ');
const VIDE = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));

/* ---------- SQL ---------- */
const S_KW = 'SELECT FROM WHERE AND OR NOT IN IS NULL LIKE BETWEEN EXISTS ORDER BY GROUP HAVING LIMIT OFFSET ASC DESC DISTINCT AS INSERT INTO VALUES UPDATE SET DELETE JOIN INNER LEFT RIGHT ON USING UNION ALL CREATE TABLE DROP ALTER ADD PRIMARY KEY FOREIGN REFERENCES UNIQUE DEFAULT AUTO_INCREMENT CASCADE CASE WHEN THEN ELSE END INT VARCHAR TEXT DATE DATETIME DECIMAL'.split(' ');
const S_FN = table2(`
COUNT(expression)||Nombre de lignes : COUNT(*) les compte toutes.
SUM(expression)||Somme d'une colonne.
AVG(expression)||Moyenne d'une colonne.
MIN(expression)||Plus petite valeur.
MAX(expression)||Plus grande valeur.
ROUND(nombre, decimales)||Arrondit.
CONCAT(a, b, ...)||Met des textes bout à bout.
UPPER(texte)||Met en majuscules.
LOWER(texte)||Met en minuscules.
LENGTH(texte)||Longueur du texte.
SUBSTRING(texte, debut, longueur)||Morceau du texte.
COALESCE(a, b, ...)||Première valeur qui n'est pas NULL.
IFNULL(valeur, remplacement)||Remplace NULL par une autre valeur.
NOW()||Date et heure actuelles.
CURDATE()||Date du jour.
YEAR(date)||Année d'une date.
MONTH(date)||Mois d'une date.
DAY(date)||Jour d'une date.
`);
const S_SN = [
  ['select', 'SELECT ${1:*}\nFROM ${2:table}\nWHERE ${3:condition};', 'Interroger une table'], ['insert', 'INSERT INTO ${1:table} (${2:colonnes})\nVALUES (${3:valeurs});', 'Ajouter une ligne'],
  ['update', 'UPDATE ${1:table}\nSET ${2:colonne} = ${3:valeur}\nWHERE ${4:condition};', 'Modifier des lignes'], ['delete', 'DELETE FROM ${1:table}\nWHERE ${2:condition};', 'Supprimer des lignes'],
  ['join', 'JOIN ${1:table} ON ${2:condition}', 'Relier deux tables'],
];

/* ---------- shell et make ---------- */
const SH_CMD = table(String.raw`
echo|[-n] [-e] texte|Affiche un texte.
printf|format [valeurs]|Affiche un texte construit : %s, %d, \n.
read|[-p message] variable|Lit une ligne au clavier.
cd|[dossier]|Change de dossier.
pwd||Affiche le dossier courant.
ls|[-l] [-a] [chemins]|Liste les fichiers.
cat|[-n] [fichiers]|Affiche le contenu des fichiers.
head|[-n nombre] [fichiers]|Premières lignes.
tail|[-n nombre] [fichiers]|Dernières lignes.
grep|[-E] [-i] [-v] [-c] [-n] [-o] [-r] motif [fichiers]|Garde les lignes qui correspondent au motif.
egrep|motif [fichiers]|Comme grep -E.
sed|[-n] [-E] commande [fichiers]|Modifie le texte : s/ancien/nouveau/g.
cut|-d séparateur -f champs [fichiers]|Garde certaines colonnes.
sort|[-n] [-r] [-u] [-k champ] [-t séparateur] [fichiers]|Trie les lignes.
uniq|[-c] [-d]|Enlève les lignes identiques qui se suivent.
wc|[-l] [-w] [-c] [fichiers]|Compte les lignes, les mots, les caractères.
tr|[-d] [-s] ensemble1 [ensemble2]|Remplace ou supprime des caractères.
tee|[-a] fichiers|Écrit dans un fichier et affiche en même temps.
diff|fichier1 fichier2|Montre les différences.
seq|[début] fin|Suite de nombres.
expr|expression|Calcule une expression.
find|chemin [-name motif] [-type f]|Cherche des fichiers.
touch|fichiers|Crée un fichier vide.
mkdir|[-p] dossiers|Crée un dossier.
rmdir|dossiers|Supprime un dossier vide.
rm|[-r] [-f] fichiers|Supprime des fichiers.
cp|[-r] source destination|Copie.
mv|source destination|Déplace ou renomme.
ln|[-s] cible lien|Crée un lien.
chmod|droits fichiers|Change les droits : chmod u+x script.sh, ou 755.
stat|fichier|Détails d'un fichier.
file|fichiers|Type d'un fichier.
basename|chemin [suffixe]|Nom du fichier, sans le dossier.
dirname|chemin|Dossier d'un chemin.
tar|[-czf] [-xzf] [-tzf] archive [fichiers]|Crée, extrait ou liste une archive.
date|[+format]|Date : date +%Y-%m-%d.
whoami||Nom de l'utilisateur.
hostname||Nom de la machine.
ps|[-e] [-f]|Liste les processus.
kill|[-signal] pid|Envoie un signal à un processus.
sleep|secondes|Attend.
gcc|[-Wall] [-c] [-o sortie] fichiers|Compile du C.
make|[cible]|Fabrique la cible du makefile.
man|commande|Aide d'une commande.
which|commande|Chemin d'une commande.
env||Variables d'environnement.
export|variable=valeur|Transmet une variable aux programmes lancés.
unset|variable|Supprime une variable.
shift||Décale les arguments : $2 devient $1.
exit|[code]|Termine le script.
return|[code]|Termine la fonction.
local|variable=valeur|Variable propre à la fonction.
declare|[-a] [-A] variable|Déclare une variable ou un tableau.
alias|nom='commande'|Raccourci.
test|expression|Teste une condition, comme [ ].
wait|[pid]|Attend la fin des processus en arrière-plan.
trap|commande signal|Réagit à un signal.
true||Réussit toujours.
false||Échoue toujours.
`);
const SH_KW = 'if then else elif fi for in do done while until case esac function select break continue'.split(' ');
const SH_SN = [
  ['if', 'if [ ${1:condition} ]; then\n\t$0\nfi', 'Condition'], ['ifelse', 'if [ ${1:condition} ]; then\n\t$2\nelse\n\t$0\nfi', 'Condition avec else'], ['elif', 'elif [ ${1:condition} ]; then\n\t$0', 'Sinon si'],
  ['for', 'for ${1:f} in ${2:*}; do\n\t$0\ndone', 'Parcourir une liste'], ['fori', 'for ((${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++)); do\n\t$0\ndone', 'Boucle avec compteur'],
  ['while', 'while [ ${1:condition} ]; do\n\t$0\ndone', 'Boucle while'], ['whileread', 'while read -r ${1:ligne}; do\n\t$0\ndone < ${2:fichier}', 'Lire un fichier ligne par ligne'],
  ['case', 'case "${1:\\$1}" in\n\t${2:motif})\n\t\t$0\n\t\t;;\n\t*)\n\t\t;;\nesac', 'Choix multiple'], ['function', '${1:nom}() {\n\t$0\n}', 'Fonction'], ['#!', '#!/bin/bash\n$0', 'Première ligne d\'un script'],
];
const SH_VAR = [['1', 'Premier argument'], ['2', 'Deuxième argument'], ['0', 'Nom du script'], ['#', 'Nombre d\'arguments'], ['@', 'Tous les arguments'], ['?', 'Code de retour de la dernière commande'], ['$', 'Numéro du processus'], ['!', 'Numéro du dernier processus en arrière-plan'], ['HOME', 'Dossier personnel'], ['PATH', 'Dossiers où chercher les commandes'], ['USER', 'Nom de l\'utilisateur'], ['PWD', 'Dossier courant']];
const MK_VAR = [['@', 'Nom de la cible'], ['<', 'Première dépendance'], ['^', 'Toutes les dépendances'], ['*', 'Nom sans extension, dans une règle %']];
const MK_SN = [['règle', '${1:cible}: ${2:dependances}\n\t$0', 'Cible, dépendances et commande'], ['clean', 'clean:\n\trm -f *.o ${1:programme}', 'Supprimer les fichiers fabriqués'], ['.PHONY', '.PHONY: ${1:all clean}', 'Cibles qui ne sont pas des fichiers'], ['%.o', '%.o: %.c\n\t\\$(CC) \\$(CFLAGS) -c \\$<', 'Règle générale pour compiler']];

const API = { C_FN, C_CST, C_TY, C_KW, C_H, C_SN, J_SN, J_KW, P_FN, P_CL, P_PDO, P_KW, P_VAR, P_SN, HTML, H_ATT, VIDE, S_KW, S_FN, S_SN, SH_CMD, SH_KW, SH_SN, SH_VAR, MK_VAR, MK_SN };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
G.Suggestions = API;
})(typeof window !== 'undefined' ? window : globalThis);
