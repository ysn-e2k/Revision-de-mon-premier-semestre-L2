/* Exercices de Java : niveaux 1 à 5 */
(function (G) {
const R = (s, ...v) => String.raw(s, ...v).replace(/\$\\\{/g, '${').replace(/\\`/g, '`');
const J = (s, ...v) => R(s, ...v).replace(/^\n/, '');
const E = (G.EXOS = G.EXOS || {});
E.java = {
  titre: 'Programmation objet en Java', court: 'Java',
  resume: 'Des premières lignes de Java au morpion et à l\'examen : classes, héritage, interfaces, exceptions, collections, fenêtres Swing.',
  niveaux: [
    { titre: 'Premiers pas', desc: 'main, types, opérateurs, conditions, boucles, chaînes, lire les erreurs du compilateur.' },
    { titre: 'Classes et objets', desc: 'Attributs, constructeurs, surcharge, this, références (séance 1).' },
    { titre: 'Encapsulation', desc: 'private, getters, setters, static, toString, equals (séance 1).' },
    { titre: 'Relier des objets', desc: 'Moteur, Voiture, Personne : associations, acheter et vendre (séance 2).' },
    { titre: 'Héritage et polymorphisme', desc: 'extends, super, redéfinition, instanceof, transtypage (séance 2).' },
    { titre: 'Abstrait et interfaces', desc: 'Classes abstraites, interfaces, Comparable, final, visibilités, paquetages (séance 2).' },
    { titre: 'Exceptions et saisies', desc: 'try, catch, finally, throw, throws, ses propres exceptions, clavier et fichiers (séance 3).' },
    { titre: 'Collections', desc: 'Tableaux, ArrayList, HashMap, TreeSet, tris, l\'écurie de formule 1 (séance 3).' },
    { titre: 'Fenêtres et événements', desc: 'Swing, mises en page, écouteurs, MVC : le morpion (séance 4).' },
    { titre: 'Examen', desc: 'L\'examen Quidditch de décembre 2025, les quiz de fin de semestre, les porte-conteneurs.' },
  ],
  exos: [],
};
const X = E.java.exos;

/* ======================= Niveau 1 : premiers pas ======================= */
X.push({
  id: 'java-intro-quiz', niveau: 0, diff: 1, type: 'quiz', lang: 'java', titre: 'Le vocabulaire de départ',
  consigne: R`<p>Un programme Java est un ensemble de <b>classes</b>. Le programme commence dans la méthode <code>main</code> de l'une d'elles :</p>
<pre><code class="java">public class Main {                             // dans le fichier Main.java
    public static void main(String[] args) {
        System.out.println("Bonjour");          // affiche et va à la ligne
    }
}</code></pre>
<p><code>javac Main.java</code> <b>compile</b> (produit <code>Main.class</code>), <code>java Main</code> <b>exécute</b>. IntelliJ fait les deux quand tu cliques sur le triangle vert.</p>`,
  questions: [
    { q: 'La classe publique <code>Personne</code> doit être écrite dans quel fichier ?', reponses: ['Personne.java'], pourquoi: 'Une classe <code>public</code> par fichier, et le fichier porte exactement son nom, majuscule comprise.' },
    { q: 'Que contient un fichier <code>.class</code> ?', choix: ['Le code source en Java', 'Du bytecode, exécuté par la machine virtuelle (JVM)', 'Un programme Windows'], bonne: 1, pourquoi: 'C\'est ce qui rend Java portable : le même <code>.class</code> tourne partout où il y a une JVM.' },
    { q: 'Quelle ligne est correcte ?', choix: ['<code>system.out.println("ok");</code>', '<code>System.out.println(\'ok\');</code>', '<code>System.out.println("ok");</code>'], bonne: 2, pourquoi: 'Java distingue majuscules et minuscules : <code>System</code> est une classe. Les apostrophes servent à <b>un seul</b> caractère (<code>\'o\'</code>).' },
    { q: 'Par convention, quels noms sont bien écrits ?', choix: ['une classe <code>CompteBancaire</code>', 'une méthode <code>CalculerSolde()</code>', 'un attribut <code>dateNaissance</code>', 'une constante <code>AGE_MAX</code>'], bonne: [0, 2, 3], pourquoi: 'Majuscule pour les classes, minuscule au début pour les méthodes, attributs et variables, tout en majuscules pour les constantes.' },
    { q: 'Quelle différence entre <code>print</code> et <code>println</code> ?', choix: ['<code>println</code> va à la ligne après avoir affiché', '<code>print</code> imprime sur papier', 'Aucune'], bonne: 0, pourquoi: '<code>ln</code> pour « line ». <code>System.out.println();</code> seul donne une ligne vide.' },
  ],
  indices: ['Un fichier, une classe publique, le même nom.', 'Java est sensible à la casse : <code>String</code>, <code>System</code> prennent une majuscule, car ce sont des classes.', 'Compiler = traduire, exécuter = faire tourner.'],
  explication: '<p>Le mot « classe » revient partout : même <code>main</code>, qui n\'a rien d\'un objet, doit vivre dans une classe. C\'est la marque des langages à objets.</p>',
});
X.push({
  id: 'java-bonjour', niveau: 0, diff: 1, type: 'java', classe: 'Main', fichier: 'Main.java', titre: 'Un premier programme',
  consigne: R`<p>Complète le <code>main</code> pour afficher les trois lignes de l'exemple, en utilisant les variables <code>prenom</code> et <code>age</code>. L'âge dans 5 ans doit être <b>calculé</b>.</p>
<p>En Java, <code>+</code> additionne des nombres, mais <b>colle</b> dès qu'un des deux côtés est une chaîne : <code>"total : " + 2 + 3</code> donne <code>total : 23</code>. Des parenthèses règlent le problème : <code>"total : " + (2 + 3)</code>.</p>`,
  exemple: { sortie: 'Bonjour Alice\nTu as 19 ans\nDans 5 ans : 24 ans' },
  depart: J`
public class Main {
    public static void main(String[] args) {
        String prenom = "Alice";
        int age = 19;
        // à toi
    }
}
`,
  solution: J`
public class Main {
    public static void main(String[] args) {
        String prenom = "Alice";
        int age = 19;
        System.out.println("Bonjour " + prenom);
        System.out.println("Tu as " + age + " ans");
        System.out.println("Dans 5 ans : " + (age + 5) + " ans");
    }
}
`,
  indices: ['<code>System.out.println("Bonjour " + prenom);</code> : attention à l\'espace à l\'intérieur des guillemets.', 'Si tu obtiens <code>195</code> au lieu de <code>24</code>, il manque des parenthèses.', '<code>"Dans 5 ans : " + (age + 5) + " ans"</code>'],
  explication: '<p>Java lit de gauche à droite : <code>"Dans 5 ans : " + age</code> devient un texte, puis <code>+ 5</code> colle le caractère 5. Les parenthèses forcent le calcul d\'abord.</p>',
  tests: [{ nom: 'Exécution du programme' }, { nom: 'L\'âge est calculé', requis: /age\s*\+\s*5|5\s*\+\s*age/, message: 'Calcule l\'âge avec age + 5, n\'écris pas 24 directement.' }],
});
X.push({
  id: 'java-types-quiz', niveau: 0, diff: 2, type: 'quiz', lang: 'java', titre: 'Types et calculs',
  consigne: R`<div class="scroll"><table class="procs"><tr><th>Type</th><th>Contient</th><th>Exemple</th></tr><tr><td><code>int</code>, <code>long</code></td><td>entier</td><td><code>int age = 19;</code></td></tr><tr><td><code>double</code>, <code>float</code></td><td>nombre à virgule</td><td><code>double prix = 12.5;</code></td></tr><tr><td><code>char</code></td><td>un caractère</td><td><code>char c = 'p';</code></td></tr><tr><td><code>boolean</code></td><td>vrai ou faux</td><td><code>boolean ok = true;</code></td></tr><tr><td><code>String</code></td><td>du texte (c'est une <b>classe</b>)</td><td><code>String nom = "Bob";</code></td></tr></table></div>
<p>Donne la valeur exacte affichée.</p>`,
  questions: [
    { q: 'Qu\'affiche ce code ?', code: 'System.out.println(7 / 2);', reponses: ['3'], pourquoi: 'Deux entiers : la division est <b>entière</b>, le reste est perdu (aucun arrondi).' },
    { q: 'Et celui-ci ?', code: 'System.out.println(7 / 2.0);', reponses: ['3.5'], pourquoi: 'Dès qu\'un des deux est un <code>double</code>, le calcul se fait en <code>double</code>.' },
    { q: 'Et celui-ci ?', code: 'int n = (int) (1 + 0.59 * 10);\nSystem.out.println(n);', reponses: ['6'], pourquoi: '1 + 5,9 = 6,9, et <code>(int)</code> <b>coupe</b> la partie décimale. C\'est la formule du tirage au sort de la séance 1.' },
    { q: 'Quelle ligne ne compile pas ?', choix: ['<code>double d = 3;</code>', '<code>int n = 3.7;</code>', '<code>int n = (int) 3.7;</code>'], bonne: 1, pourquoi: '« incompatible types: possible lossy conversion from double to int ». Java refuse de perdre des décimales sans que tu l\'écrives.' },
    { q: 'Que vaut <code>17 % 5</code> ?', reponses: ['2'], pourquoi: '<code>%</code> donne le reste de la division. <code>n % 2 == 0</code> teste si n est pair.' },
    { q: 'Qu\'affiche ce code ?', code: 'int i = 5;\nint a = i++;\nint b = ++i;\nSystem.out.println(a + " " + b);', choix: ['5 7', '6 7', '5 6'], bonne: 0, pourquoi: '<code>i++</code> donne la valeur <b>puis</b> ajoute 1 (a = 5, i = 6). <code>++i</code> ajoute 1 <b>puis</b> donne la valeur (i = 7, b = 7).' },
    { q: 'Pourquoi ne faut-il pas comparer deux chaînes avec <code>==</code> ?', choix: ['Ça ne compile pas', '<code>==</code> compare les adresses en mémoire, pas les lettres', '<code>==</code> ne tient pas compte des majuscules'], bonne: 1, pourquoi: 'String est une classe : utilise <code>nom.equals("Bob")</code>. <code>==</code> marche parfois par hasard, ce qui est pire.' },
  ],
  indices: ['Regarde le type de chaque côté de l\'opérateur : entier avec entier donne un entier.', '<code>(int)</code> ne fait jamais d\'arrondi, il coupe.', 'Pour <code>i++</code> et <code>++i</code> : la position du <code>++</code> dit s\'il agit après ou avant.'],
  explication: '<p>Types <b>primitifs</b> (minuscule) : la variable contient la valeur. <b>Classes</b> (majuscule) : la variable contient l\'adresse d\'un objet. Cette différence explique la moitié des surprises du cours.</p>',
});
X.push({
  id: 'java-mention', niveau: 0, diff: 2, type: 'java', fichier: 'Notes.java', titre: 'Moyenne et mention',
  consigne: R`<p>Écris dans la classe <code>Notes</code> deux méthodes <b>static</b> (on les appelle sans créer d'objet) :</p>
<ul><li><code>double moyenne(int a, int b, int c)</code> : la vraie moyenne, avec les décimales ;</li>
<li><code>String mention(double m)</code> : <code>"refuse"</code> en dessous de 10, <code>"passable"</code> à partir de 10, <code>"bien"</code> à partir de 14, <code>"tres bien"</code> à partir de 16.</li></ul>`,
  exemple: { code: 'System.out.println(Notes.moyenne(10, 15, 15));\nSystem.out.println(Notes.mention(13.5));', sortie: '13.333333333333334\npassable' },
  depart: J`
public class Notes {
    public static double moyenne(int a, int b, int c) {
        return 0;
    }

    public static String mention(double m) {
        return "";
    }
}
`,
  solution: J`
public class Notes {
    public static double moyenne(int a, int b, int c) {
        return (a + b + c) / 3.0;
    }

    public static String mention(double m) {
        if (m >= 16) {
            return "tres bien";
        }
        if (m >= 14) {
            return "bien";
        }
        if (m >= 10) {
            return "passable";
        }
        return "refuse";
    }
}
`,
  indices: ['<code>(a + b + c) / 3</code> est une division entière : 40 / 3 donne 13. Divise par <code>3.0</code>.', 'Teste de la plus haute mention à la plus basse : dès qu\'un <code>return</code> est exécuté, la méthode s\'arrête.', '<code>if (m &gt;= 16) { return "tres bien"; }</code>, puis 14, puis 10, et un <code>return "refuse";</code> final.'],
  explication: '<p>Toute méthode qui annonce un type de retour doit finir par un <code>return</code> dans <b>tous</b> les cas. Si tu n\'écris que des <code>if</code>, le compilateur proteste : « missing return statement ».</p>',
  tests: [
    { nom: 'Moyennes', main: 'System.out.println(Notes.moyenne(10, 15, 15));\nSystem.out.println(Notes.moyenne(12, 12, 12));\nSystem.out.println(Notes.moyenne(1, 0, 0));' },
    { nom: 'Mentions', main: 'double[] valeurs = {0, 9.99, 10, 13.5, 14, 15.9, 16, 20};\nfor (double v : valeurs) {\n    System.out.println(v + " : " + Notes.mention(v));\n}' },
  ],
});
X.push({
  id: 'java-premiers', niveau: 0, diff: 2, type: 'java', fichier: 'Nombres.java', titre: 'Les nombres premiers',
  consigne: R`<p>Un nombre <b>premier</b> n'est divisible que par 1 et par lui-même (2, 3, 5, 7, 11…). 0 et 1 ne sont pas premiers.</p>
<ol><li><code>static boolean estPremier(int n)</code> : essaie les diviseurs à partir de 2 ; dès que <code>n % d == 0</code>, c'est perdu.</li>
<li><code>static int compter(int max)</code> : combien de nombres premiers de 1 à <code>max</code> inclus, en utilisant <code>estPremier</code>.</li></ol>
<pre><code class="java">for (int d = 2; d &lt; n; d++) {     // départ ; condition pour continuer ; après chaque tour
    …
}</code></pre>`,
  exemple: { code: 'System.out.println(Nombres.estPremier(7));\nSystem.out.println(Nombres.compter(10));', sortie: 'true\n4' },
  depart: J`
public class Nombres {
    public static boolean estPremier(int n) {
        return false;
    }

    public static int compter(int max) {
        return 0;
    }
}
`,
  solution: J`
public class Nombres {
    public static boolean estPremier(int n) {
        if (n < 2) {
            return false;
        }
        for (int d = 2; d * d <= n; d++) {
            if (n % d == 0) {
                return false;
            }
        }
        return true;
    }

    public static int compter(int max) {
        int total = 0;
        for (int n = 1; n <= max; n++) {
            if (estPremier(n)) {
                total++;
            }
        }
        return total;
    }
}
`,
  indices: ['Traite 0 et 1 tout de suite : <code>if (n &lt; 2) { return false; }</code>', 'Le <code>return true;</code> est <b>après</b> la boucle : il faut avoir essayé tous les diviseurs.', '<code>if (estPremier(n))</code> suffit, pas besoin d\'écrire <code>== true</code>.'],
  explication: '<p>Le motif de la recherche : on sort dès qu\'on a trouvé, et la réponse « rien trouvé » est après la boucle. La solution s\'arrête à <code>d * d &lt;= n</code> : si n a un diviseur, il en a un plus petit que sa racine carrée.</p>',
  tests: [
    { nom: 'estPremier', main: 'int[] t = {0, 1, 2, 3, 4, 7, 9, 25, 97, 100};\nfor (int n : t) {\n    System.out.println(n + " " + Nombres.estPremier(n));\n}' },
    { nom: 'compter', main: 'System.out.println(Nombres.compter(1));\nSystem.out.println(Nombres.compter(10));\nSystem.out.println(Nombres.compter(11));\nSystem.out.println(Nombres.compter(100));' },
  ],
});
X.push({
  id: 'java-palindrome', niveau: 0, diff: 3, type: 'java', fichier: 'Textes.java', titre: 'Compter et palindrome',
  consigne: R`<div class="scroll"><table class="procs"><tr><td><code>s.length()</code></td><td>nombre de caractères</td></tr><tr><td><code>s.charAt(i)</code></td><td>le caractère n° i (à partir de 0)</td></tr><tr><td><code>s.toLowerCase()</code></td><td>la même chaîne en minuscules</td></tr><tr><td><code>s.equals(t)</code></td><td>les deux chaînes ont les mêmes lettres</td></tr></table></div>
<ol><li><code>static int compter(String s, char c)</code> : nombre de fois où <code>c</code> apparaît dans <code>s</code>.</li>
<li><code>static boolean palindrome(String mot)</code> : vrai si le mot se lit pareil dans les deux sens, sans tenir compte des majuscules.</li></ol>`,
  exemple: { code: 'System.out.println(Textes.compter("banane", \'a\'));\nSystem.out.println(Textes.palindrome("Kayak"));', sortie: '2\ntrue' },
  depart: J`
public class Textes {
    public static int compter(String s, char c) {
        return 0;
    }

    public static boolean palindrome(String mot) {
        return false;
    }
}
`,
  solution: J`
public class Textes {
    public static int compter(String s, char c) {
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            if (s.charAt(i) == c) {
                total++;
            }
        }
        return total;
    }

    public static boolean palindrome(String mot) {
        String m = mot.toLowerCase();
        String envers = "";
        for (int i = m.length() - 1; i >= 0; i--) {
            envers += m.charAt(i);
        }
        return m.equals(envers);
    }
}
`,
  indices: ['Un <code>char</code> est un type primitif : on le compare avec <code>==</code>. Une <code>String</code> se compare avec <code>equals</code>.', 'Construis le mot à l\'envers : une boucle qui part de <code>length() - 1</code> et descend jusqu\'à 0.', 'À la fin : <code>return m.equals(envers);</code>. Avec <code>==</code>, le résultat serait toujours faux.'],
  explication: '<p>Une <code>String</code> ne change jamais : <code>toLowerCase()</code> en renvoie une <b>nouvelle</b>. <code>mot.toLowerCase();</code> tout seul ne sert à rien.</p><p>Version rapide : <code>new StringBuilder(m).reverse().toString()</code>.</p>',
  tests: [
    { nom: 'compter', main: 'System.out.println(Textes.compter("banane", \'a\'));\nSystem.out.println(Textes.compter("banane", \'b\'));\nSystem.out.println(Textes.compter("banane", \'z\'));\nSystem.out.println(Textes.compter("", \'a\'));' },
    { nom: 'palindrome', main: 'String[] mots = {"Kayak", "radar", "java", "a", "", "Elle", "elles"};\nfor (String m : mots) {\n    System.out.println("[" + m + "] " + Textes.palindrome(m));\n}' },
  ],
});
X.push({
  id: 'java-erreurs-quiz', niveau: 0, diff: 2, type: 'quiz', lang: 'java', titre: 'Comprendre le compilateur',
  consigne: R`<p>Le compilateur donne le fichier, la ligne et la raison. Corrige toujours <b>la première erreur d'abord</b> : les suivantes en découlent souvent.</p>
<pre class="out">Main.java:4: error: cannot find symbol
        system.out.println("ok");
        ^
  symbol:   variable system</pre>`,
  questions: [
    { q: '<code>cannot find symbol</code> veut dire :', choix: ['Ce nom n\'existe pas ici : faute de frappe, majuscule, ou variable jamais déclarée', 'Il manque un point-virgule', 'Le fichier est introuvable'], bonne: 0, pourquoi: 'La ligne « symbol: » cite le nom inconnu. Vérifie l\'orthographe et l\'endroit où il est déclaré.' },
    { q: 'Que signale le compilateur ?', code: 'public static int carre(int n) {\n    int r = n * n;\n}', choix: ['incompatible types', 'missing return statement', 'cannot find symbol'], bonne: 1, pourquoi: 'La méthode promet un <code>int</code> : il faut <code>return r;</code>.' },
    { q: 'Et ici ?', code: 'int total;\ntotal = total + 1;', choix: ['Rien, total vaut 0', 'variable total might not have been initialized', 'total is already defined'], bonne: 1, pourquoi: 'Une variable <b>locale</b> n\'a pas de valeur par défaut. Un <b>attribut</b>, lui, commence à 0, false ou null.' },
    { q: 'Et ici ?', code: 'String nom = \'Bob\';', choix: ['unclosed character literal', 'Rien, c\'est correct', 'class Bob does not exist'], bonne: 0, pourquoi: 'Les apostrophes entourent un seul caractère. Pour du texte : <code>"Bob"</code>.' },
    { q: 'Le programme compile, puis affiche ceci. De quoi s\'agit-il ?', code: 'Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 3\n    at Main.main(Main.java:7)', choix: ['Une erreur de compilation', 'Une erreur à l\'exécution, ligne 7 : la case 3 n\'existe pas, les cases vont de 0 à 2', 'Un avertissement sans conséquence'], bonne: 1, pourquoi: 'Une <b>exception</b> : le programme s\'est arrêté en pleine exécution. La première ligne « at » qui cite ton fichier donne l\'endroit.' },
    { q: 'Un point-virgule s\'est glissé ici. Que se passe-t-il ?', code: 'for (int i = 0; i < 3; i++);\n    System.out.println("salut");', choix: ['« salut » trois fois', 'Erreur de compilation', '« salut » une seule fois'], bonne: 2, pourquoi: 'Le <code>;</code> est une instruction vide : c\'est elle qui est répétée. Mets toujours des accolades, l\'erreur devient visible.' },
  ],
  indices: ['Distingue : erreur de <b>compilation</b> (rien ne démarre) et <b>exception</b> (le programme a démarré puis s\'est arrêté).', 'Variable locale : jamais de valeur par défaut. Attribut : toujours une.', 'Lis le message en anglais mot à mot, il dit exactement ce qui manque.'],
  explication: '<p>Sur ce site, les messages sont ceux de <code>javac</code>, suivis d\'une explication en français. Habitue-toi à la version anglaise : c\'est elle que tu auras en TP.</p>',
});

/* ======================= Niveau 2 : classes et objets ======================= */
X.push({
  id: 'java-classe-quiz', niveau: 1, diff: 1, type: 'quiz', lang: 'java', titre: 'Classe ou objet ?',
  consigne: R`<p>Une <b>classe</b> est un plan. Un <b>objet</b> (ou <b>instance</b>) est une chose fabriquée d'après ce plan avec <code>new</code>.</p>
<pre><code class="java">public class Personne {
    public String nom;                  // un attribut : ce que l'objet SAIT
    public int age;

    public void feterAnniversaire() {   // une méthode : ce que l'objet SAIT FAIRE
        age++;
    }
}

Personne p1 = new Personne();           // instanciation
p1.nom = "Alice";                       // notation pointée
p1.feterAnniversaire();</code></pre>`,
  questions: [
    { q: 'Combien d\'objets <code>Personne</code> ce code crée-t-il ?', code: 'Personne a = new Personne();\nPersonne b = new Personne();\nPersonne c = b;\nPersonne d;', reponses: ['2', 'deux'], pourquoi: 'Un objet par <code>new</code>. <code>c</code> est un deuxième nom pour le même objet que <code>b</code>, et <code>d</code> n\'est qu\'une déclaration.' },
    { q: 'Juste après <code>Personne p1 = new Personne();</code>, que valent <code>p1.nom</code> et <code>p1.age</code> ?', choix: ['"" et 0', 'null et 0', 'N\'importe quoi'], bonne: 1, pourquoi: 'Valeurs par défaut des attributs : 0 pour les nombres, false pour les booléens, <b>null</b> pour tous les objets, <code>String</code> comprise.' },
    { q: 'Qu\'est-ce qu\'un <b>constructeur</b> ?', choix: ['Une méthode qui porte le nom de la classe, sans type de retour, appelée par new', 'Une méthode qui détruit l\'objet', 'Le main'], bonne: 0, pourquoi: 'Il initialise l\'objet. Si tu écris <code>public void Personne()</code>, ce n\'est plus un constructeur mais une méthode ordinaire : piège classique.' },
    { q: 'Tu ajoutes <code>public Personne(String n, int a)</code> à la classe. Pourquoi <code>new Personne()</code> ne compile-t-il plus ?', choix: ['On ne peut créer qu\'un constructeur', 'new demande toujours des paramètres', 'Le constructeur par défaut offert par Java disparaît dès que tu en écris un'], bonne: 2, pourquoi: 'C\'est l\'étape 9 de la séance 1. Il faut alors écrire soi-même <code>public Personne() { … }</code>.' },
    { q: 'Deux méthodes du même nom dans la même classe, avec des paramètres différents : c\'est…', choix: ['une erreur', 'une surcharge', 'une redéfinition'], bonne: 1, pourquoi: 'La <b>surcharge</b> (overloading) distingue par le nombre, l\'ordre ou le type des paramètres. La <b>redéfinition</b> (overriding), c\'est réécrire une méthode héritée.' },
  ],
  indices: ['Compte les <code>new</code>.', 'Les attributs ont toujours une valeur de départ, contrairement aux variables locales.', 'SURcharge : même nom, paramètres différents. REdéfinition : même signature, dans une classe fille.'],
  explication: '<p>Image utile : la classe est le moule à gaufres, l\'objet est la gaufre. On mange l\'objet, pas le moule.</p>',
});
X.push({
  id: 'java-personne', niveau: 1, diff: 2, type: 'java', fichier: 'Personne.java', titre: 'Séance 1 : les constructeurs de Personne',
  consigne: R`<p>Complète la classe <code>Personne</code> (attributs publics <code>nom</code>, <code>age</code>, <code>argent</code>) :</p>
<ul><li>un constructeur <b>spécialisé</b> <code>Personne(String n, int a, double s)</code> qui remplit les trois attributs ;</li>
<li>un constructeur <b>par défaut</b> <code>Personne()</code> : nom <code>"inconnu"</code>, âge <code>-1</code>, argent <code>0</code>.</li></ul>`,
  exemple: { code: 'Personne p1 = new Personne();\nPersonne p2 = new Personne("bob", 25, 100.5);\np2.age++;\nSystem.out.println(p1.nom + " " + p1.age);\nSystem.out.println(p2.nom + " " + p2.age);', sortie: 'inconnu -1\nbob 26' },
  depart: J`
public class Personne {
    public String nom;
    public int age;
    public double argent;

    // les deux constructeurs
}
`,
  solution: J`
public class Personne {
    public String nom;
    public int age;
    public double argent;

    public Personne() {
        nom = "inconnu";
        age = -1;
        argent = 0;
    }

    public Personne(String n, int a, double s) {
        nom = n;
        age = a;
        argent = s;
    }
}
`,
  indices: ['Un constructeur n\'a <b>aucun</b> type de retour, même pas <code>void</code>, et porte le nom de la classe.', '<code>public Personne(String n, int a, double s) { nom = n; … }</code> : l\'attribut à gauche, le paramètre à droite.', 'L\'inverse (<code>n = nom;</code>) compile, mais laisse l\'attribut à null.'],
  explication: '<p>Java choisit le constructeur d\'après les paramètres donnés à <code>new</code> : c\'est la surcharge. L\'ordre des méthodes dans la classe n\'a aucune importance.</p>',
  tests: [
    { nom: 'Les deux constructeurs', main: 'Personne p1 = new Personne();\nPersonne p2 = new Personne("bob", 25, 100.5);\nSystem.out.println(p1.nom + " " + p1.age + " " + p1.argent);\nSystem.out.println(p2.nom + " " + p2.age + " " + p2.argent);' },
    { nom: 'Deux objets indépendants', main: 'Personne a = new Personne("alice", 20, 10);\nPersonne b = new Personne("bill", 30, 20);\na.age++;\nb.nom = "bob";\nSystem.out.println(a.nom + " " + a.age);\nSystem.out.println(b.nom + " " + b.age);' },
  ],
});
X.push({
  id: 'java-rectangle', niveau: 1, diff: 2, type: 'java', fichier: 'Rectangle.java', titre: 'Un rectangle qui sait calculer',
  consigne: R`<p>Écris entièrement la classe <code>Rectangle</code> :</p>
<ul><li>deux attributs <code>double</code> : <code>largeur</code> et <code>hauteur</code> ;</li>
<li>un constructeur <code>Rectangle(double largeur, double hauteur)</code> ;</li>
<li>un constructeur <code>Rectangle(double cote)</code> pour faire un carré, qui appelle le premier avec <code>this(cote, cote);</code> ;</li>
<li><code>double aire()</code>, <code>double perimetre()</code> ;</li>
<li><code>boolean estCarre()</code> ;</li>
<li><code>void agrandir(double facteur)</code> : multiplie les deux dimensions.</li></ul>
<p>Quand un paramètre porte le même nom qu'un attribut, <code>this.largeur</code> désigne l'attribut : <code>this.largeur = largeur;</code>.</p>`,
  exemple: { code: 'Rectangle r = new Rectangle(3, 2);\nr.agrandir(2);\nSystem.out.println(r.aire());\nSystem.out.println(new Rectangle(5).estCarre());', sortie: '24.0\ntrue' },
  depart: 'public class Rectangle {\n\n}\n',
  solution: J`
public class Rectangle {
    private double largeur;
    private double hauteur;

    public Rectangle(double largeur, double hauteur) {
        this.largeur = largeur;
        this.hauteur = hauteur;
    }

    public Rectangle(double cote) {
        this(cote, cote);
    }

    public double aire() {
        return largeur * hauteur;
    }

    public double perimetre() {
        return 2 * (largeur + hauteur);
    }

    public boolean estCarre() {
        return largeur == hauteur;
    }

    public void agrandir(double facteur) {
        largeur *= facteur;
        hauteur *= facteur;
    }
}
`,
  indices: ['Les méthodes d\'un objet n\'ont pas <code>static</code> : elles utilisent ses attributs.', '<code>largeur = largeur;</code> affecte le paramètre à lui-même, l\'attribut reste à 0. Il faut <code>this.largeur = largeur;</code>.', '<code>estCarre</code> tient en une ligne : <code>return largeur == hauteur;</code>. La comparaison donne déjà un booléen.'],
  explication: '<p>L\'aire n\'est pas un attribut : on la <b>calcule</b> à chaque demande. Si on la rangeait, il faudrait penser à la mettre à jour dans <code>agrandir</code>.</p><p><code>this(...)</code> appelle un autre constructeur de la même classe et doit être la <b>première</b> instruction.</p>',
  tests: [
    { nom: 'Calculs', main: 'Rectangle r = new Rectangle(3, 2);\nSystem.out.println(r.aire());\nSystem.out.println(r.perimetre());\nSystem.out.println(r.estCarre());' },
    { nom: 'Carré et agrandir', main: 'Rectangle c = new Rectangle(5);\nSystem.out.println(c.estCarre() + " " + c.aire());\nc.agrandir(0.5);\nSystem.out.println(c.aire() + " " + c.perimetre());' },
    { nom: 'Un constructeur appelle l\'autre', requis: /this\s*\(\s*\w+\s*,\s*\w+\s*\)/, message: 'Le constructeur du carré doit appeler l\'autre avec this(cote, cote);' },
  ],
});
X.push({
  id: 'java-references-quiz', niveau: 1, diff: 3, type: 'quiz', lang: 'java', titre: 'Les variables contiennent des adresses',
  consigne: R`<p>Une variable de type classe ne contient pas l'objet, mais <b>l'adresse</b> de l'objet (sa référence). Copier la variable copie l'adresse, pas l'objet.</p>
<pre class="out">p2 ──►┌──────────────┐
      │ bob, 26 ans  │
p3 ──►└──────────────┘      après  p3 = p2;</pre>`,
  questions: [
    { q: 'Qu\'affiche ce code ?', code: 'Personne p2 = new Personne("bob", 26, 0);\nPersonne p3 = p2;\np3.nom = "bill";\nSystem.out.println(p2.nom);', reponses: ['bill'], pourquoi: 'Un seul objet, deux noms. Le modifier par <code>p3</code>, c\'est modifier ce que voit <code>p2</code>.' },
    { q: 'Et celui-ci ?', code: 'Personne a = new Personne("bob", 26, 0);\nPersonne b = new Personne("bob", 26, 0);\nSystem.out.println(a == b);', choix: ['true', 'false', 'Erreur de compilation'], bonne: 1, pourquoi: 'Deux <code>new</code>, donc deux adresses. <code>==</code> compare les adresses. Pour comparer le contenu, il faudra écrire <code>equals</code> (niveau 3).' },
    { q: 'Et celui-ci ?', code: 'static void vieillir(Personne p) { p.age++; }\nstatic void doubler(int n) { n = n * 2; }\n\n// dans main :\nPersonne p = new Personne("bob", 26, 0);\nint x = 10;\nvieillir(p);\ndoubler(x);\nSystem.out.println(p.age + " " + x);', choix: ['26 10', '27 20', '27 10', '26 20'], bonne: 2, pourquoi: 'Java donne toujours une <b>copie</b> : copie de l\'adresse pour un objet (on atteint donc le vrai objet), copie de la valeur pour un int (l\'original ne bouge pas).' },
    { q: 'Que se passe-t-il ?', code: 'Personne p = null;\nSystem.out.println(p.nom);', choix: ['Affiche null', 'NullPointerException : il n\'y a pas d\'objet au bout', 'Erreur de compilation'], bonne: 1, pourquoi: '<code>null</code> veut dire « aucune adresse ». Le point demande d\'aller voir l\'objet, et il n\'y en a pas. C\'est l\'exception la plus fréquente en Java.' },
    { q: 'Après <code>p2 = null;</code> et si plus aucune variable ne désigne l\'objet, que devient-il ?', choix: ['Il faut le supprimer avec free', 'Le ramasse-miettes (garbage collector) libère sa mémoire tout seul', 'Il reste en mémoire jusqu\'à la fin'], bonne: 1, pourquoi: 'Pas de <code>free</code> en Java, contrairement au C.' },
  ],
  indices: ['Dessine les boîtes : une par <code>new</code>, une flèche par variable.', 'Type primitif : la valeur est dans la variable. Classe : c\'est une adresse.', 'Devant une <code>NullPointerException</code>, cherche ce qui est <b>à gauche du point</b>.'],
  explication: '<p>En C, tu dirais que toutes les variables d\'objets sont des pointeurs, et que le point de Java équivaut à <code>-&gt;</code>.</p>',
});
X.push({
  id: 'java-copie', niveau: 1, diff: 2, type: 'java', fichier: 'Personne.java', titre: 'Séance 1 : le constructeur par copie',
  consigne: R`<p>Puisque <code>p3 = p2</code> ne copie pas l'objet, ajoute à <code>Personne</code> un constructeur <b>par copie</b> <code>Personne(Personne p)</code>, qui fabrique une <b>nouvelle</b> personne avec les mêmes valeurs.</p>`,
  exemple: { code: 'Personne p2 = new Personne("bob", 26, 100);\nPersonne p3 = new Personne(p2);\np3.nom = "bill";\nSystem.out.println(p2.nom + " " + p3.nom + " " + p3.age);', sortie: 'bob bill 26' },
  depart: J`
public class Personne {
    public String nom;
    public int age;
    public double argent;

    public Personne(String n, int a, double s) {
        nom = n;
        age = a;
        argent = s;
    }

    // le constructeur par copie
}
`,
  solution: J`
public class Personne {
    public String nom;
    public int age;
    public double argent;

    public Personne(String n, int a, double s) {
        nom = n;
        age = a;
        argent = s;
    }

    public Personne(Personne p) {
        this(p.nom, p.age, p.argent);
    }
}
`,
  indices: ['Le paramètre est l\'objet à recopier : <code>public Personne(Personne p)</code>.', 'Recopie chaque attribut : <code>nom = p.nom;</code> et ainsi de suite.', 'En une ligne, grâce au constructeur qui existe déjà : <code>this(p.nom, p.age, p.argent);</code>'],
  explication: '<p>À ton avis, faut-il aussi copier la <code>String</code> ? Non : une <code>String</code> ne peut pas être modifiée, la partager est sans danger. Pour un attribut comme <code>Moteur</code>, en revanche, les deux copies partageraient le <b>même</b> moteur.</p>',
  tests: [
    { nom: 'Copie puis modification', main: 'Personne p2 = new Personne("bob", 26, 100);\nPersonne p3 = new Personne(p2);\nSystem.out.println(p3.nom + " " + p3.age + " " + p3.argent);\np3.nom = "bill";\np3.age = 50;\nSystem.out.println(p2.nom + " " + p2.age);\nSystem.out.println(p2 == p3);' },
  ],
});
X.push({
  id: 'java-donner', niveau: 1, diff: 2, type: 'java', fichier: 'Personne.java', titre: 'Séance 1 : donner de l\'argent',
  consigne: R`<p>Ajoute la méthode <code>boolean donnerArgent(double somme, Personne p)</code> : la personne <b>qui appelle</b> la méthode donne la somme à <code>p</code>.</p>
<ul><li>si elle a assez d'argent : l'argent change de poche et la méthode renvoie <code>true</code> ;</li><li>sinon, ou si la somme est négative : rien ne change et elle renvoie <code>false</code>.</li></ul>`,
  exemple: { code: 'Personne p1 = new Personne("alice", 20, 10);\nPersonne p2 = new Personne("bob", 26, 100);\nSystem.out.println(p2.donnerArgent(12.5, p1));\nSystem.out.println(p1.argent + " " + p2.argent);', sortie: 'true\n22.5 87.5' },
  depart: J`
public class Personne {
    public String nom;
    public int age;
    public double argent;

    public Personne(String n, int a, double s) {
        nom = n;
        age = a;
        argent = s;
    }

    public boolean donnerArgent(double somme, Personne p) {
        return false;
    }
}
`,
  solution: J`
public class Personne {
    public String nom;
    public int age;
    public double argent;

    public Personne(String n, int a, double s) {
        nom = n;
        age = a;
        argent = s;
    }

    public boolean donnerArgent(double somme, Personne p) {
        if (somme < 0 || this.argent < somme) {
            return false;
        }
        this.argent -= somme;
        p.argent += somme;
        return true;
    }
}
`,
  indices: ['Dans <code>p2.donnerArgent(12.5, p1)</code>, <code>this</code> est p2 (celui qui donne), <code>p</code> est p1 (celui qui reçoit).', 'Vérifie <b>avant</b> de toucher à l\'argent.', '<code>this.argent -= somme; p.argent += somme; return true;</code>'],
  explication: '<p>Sans le contrôle du négatif, <code>p2.donnerArgent(-50, p1)</code> serait un vol : p2 gagnerait 50. Une méthode protège les règles de l\'application, c\'est la grande idée du niveau suivant.</p>',
  tests: [
    { nom: 'Don possible', main: 'Personne p1 = new Personne("alice", 20, 10);\nPersonne p2 = new Personne("bob", 26, 100);\nSystem.out.println(p2.donnerArgent(12.5, p1));\nSystem.out.println(p1.argent + " " + p2.argent);\nSystem.out.println(p2.donnerArgent(87, p1));\nSystem.out.println(p2.donnerArgent(0.5, p1));\nSystem.out.println(p1.argent + " " + p2.argent);' },
    { nom: 'Pas assez d\'argent', main: 'Personne p1 = new Personne("alice", 20, 10);\nPersonne p2 = new Personne("bob", 26, 100);\nSystem.out.println(p1.donnerArgent(10.5, p2));\nSystem.out.println(p1.argent + " " + p2.argent);' },
    { nom: 'Somme négative', main: 'Personne p1 = new Personne("alice", 20, 10);\nPersonne p2 = new Personne("bob", 26, 100);\nSystem.out.println(p2.donnerArgent(-50, p1));\nSystem.out.println(p1.argent + " " + p2.argent);' },
  ],
});

/* ======================= Niveau 3 : encapsulation ======================= */
X.push({
  id: 'java-encapsuler', niveau: 2, diff: 2, type: 'java', fichier: 'Personne.java', titre: 'private, getters et setters',
  consigne: R`<p>Avec des attributs publics, n'importe qui peut écrire <code>p.age = -300;</code>. L'<b>encapsulation</b> les ferme avec <code>private</code> et n'ouvre que des portes contrôlées.</p>
<ul><li>rends les trois attributs <code>private</code> ;</li>
<li>écris les trois <b>getters</b> : <code>getNom()</code>, <code>getAge()</code>, <code>getArgent()</code> ;</li>
<li>écris <code>setNom(String nom)</code>, et <code>setAge(int age)</code> qui <b>ignore</b> les âges négatifs ou supérieurs à 130 ;</li>
<li>pas de <code>setArgent</code> : l'argent est en <b>lecture seule</b>.</li></ul>`,
  exemple: { code: 'Personne p = new Personne("alice", 20, 10);\np.setAge(21);\np.setAge(-300);\nSystem.out.println(p.getNom() + " " + p.getAge());', sortie: 'alice 21' },
  depart: J`
public class Personne {
    public String nom;
    public int age;
    public double argent;

    public Personne(String nom, int age, double argent) {
        this.nom = nom;
        this.age = age;
        this.argent = argent;
    }
}
`,
  solution: J`
public class Personne {
    private String nom;
    private int age;
    private double argent;

    public Personne(String nom, int age, double argent) {
        this.nom = nom;
        this.age = age;
        this.argent = argent;
    }

    public String getNom() {
        return nom;
    }

    public int getAge() {
        return age;
    }

    public double getArgent() {
        return argent;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public void setAge(int age) {
        if (age >= 0 && age <= 130) {
            this.age = age;
        }
    }
}
`,
  indices: ['Un getter renvoie l\'attribut : <code>public int getAge() { return age; }</code>. Un setter le modifie : <code>void</code> et un paramètre.', 'Dans un setter, <code>this.age = age;</code> : l\'attribut reçoit le paramètre.', 'Entoure l\'affectation d\'un <code>if (age &gt;= 0 && age &lt;= 130)</code>. Pas de <code>else</code> : on ignore.'],
  explication: '<p>Sans getter, un attribut est illisible du dehors. Sans setter, il est en lecture seule (<code>readOnly</code> dans les diagrammes du cours). C\'est toi qui choisis, attribut par attribut.</p><p>IntelliJ écrit les getters et setters tout seul : clic droit, Generate.</p>',
  tests: [
    { nom: 'Getters et setters', main: 'Personne p = new Personne("alice", 20, 10);\nSystem.out.println(p.getNom() + " " + p.getAge());\np.setAge(21);\np.setNom("Alice B.");\nSystem.out.println(p.getNom() + " " + p.getAge() + " " + p.getArgent());' },
    { nom: 'Âges refusés', main: 'Personne p = new Personne("alice", 20, 10);\np.setAge(-300);\nSystem.out.println(p.getAge());\np.setAge(131);\nSystem.out.println(p.getAge());\np.setAge(130);\nSystem.out.println(p.getAge());\np.setAge(0);\nSystem.out.println(p.getAge());' },
    { nom: 'Attributs privés', requis: /private\s+String\s+nom\b[\s\S]*private\s+int\s+age\b[\s\S]*private\s+double\s+argent\b/, message: 'Les trois attributs doivent être private.' },
    { nom: 'L\'argent est en lecture seule', interdit: /void\s+setArgent/, message: 'N\'écris pas de setArgent : l\'argent ne doit pas pouvoir être modifié de l\'extérieur.' },
  ],
});
X.push({
  id: 'java-static-id', niveau: 2, diff: 3, type: 'java', fichier: 'Personne.java', titre: 'Séance 1 : un numéro unique avec static',
  consigne: R`<p>Un attribut <b>static</b> (attribut de classe) existe en <b>un seul exemplaire</b>, partagé par tous les objets. Idéal pour compter.</p>
<ul><li><code>private static int nb;</code> : combien de personnes ont été créées ;</li><li><code>private int id;</code> : le numéro de celle-ci (1 pour la première) ;</li>
<li>le constructeur par défaut fait <code>id = ++nb;</code> et met le nom à <code>"inconnu"</code> ;</li><li>le constructeur spécialisé l'appelle d'abord avec <code>this();</code> ;</li>
<li>les getters <code>getId()</code>, <code>getNom()</code>, et <code>getNb()</code> qui est lui aussi <code>static</code>.</li></ul>`,
  exemple: { code: 'Personne p1 = new Personne();\nPersonne p2 = new Personne("bob");\nSystem.out.println(p2.getId() + " " + p2.getNom());\nSystem.out.println(Personne.getNb());', sortie: '2 bob\n2' },
  depart: J`
public class Personne {
    private String nom;

    public Personne() {
        nom = "inconnu";
    }

    public Personne(String nom) {
        this.nom = nom;
    }

    public String getNom() {
        return nom;
    }
}
`,
  solution: J`
public class Personne {
    private static int nb;
    private int id;
    private String nom;

    public Personne() {
        id = ++nb;
        nom = "inconnu";
    }

    public Personne(String nom) {
        this();
        this.nom = nom;
    }

    public String getNom() {
        return nom;
    }

    public int getId() {
        return id;
    }

    public static int getNb() {
        return nb;
    }
}
`,
  indices: ['<code>static</code> sur <code>nb</code> seulement. Si <code>id</code> était static, tout le monde aurait le même numéro.', '<code>++nb</code> ajoute 1 <b>puis</b> donne la valeur : la première personne reçoit 1. Avec <code>nb++</code>, elle recevrait 0.', 'Si tu oublies <code>this();</code>, l\'id vaut 0 et la personne n\'est pas comptée.'],
  explication: '<p>Une méthode <code>static</code> s\'appelle sur la classe : <code>Personne.getNb()</code>. Elle n\'a pas de <code>this</code>, donc pas accès aux attributs ordinaires.</p><p><code>this();</code> évite d\'écrire le comptage dans chaque constructeur : un seul endroit à corriger.</p>',
  tests: [
    { nom: 'Trois personnes', main: 'System.out.println(Personne.getNb());\nPersonne p1 = new Personne();\nPersonne p2 = new Personne("bob");\nPersonne p3 = new Personne("bill");\nSystem.out.println(p1.getId() + " " + p1.getNom());\nSystem.out.println(p2.getId() + " " + p2.getNom());\nSystem.out.println(p3.getId() + " " + p3.getNom());\nSystem.out.println(Personne.getNb());' },
    { nom: 'Le comptage est à un seul endroit', requis: /this\s*\(\s*\)\s*;/, message: 'Dans le constructeur spécialisé, appelle le constructeur par défaut avec this();' },
  ],
});
X.push({
  id: 'java-static-quiz', niveau: 2, diff: 2, type: 'quiz', lang: 'java', titre: 'static ou pas ?',
  consigne: R`<p>Avec <code>static</code>, l'élément appartient à la <b>classe</b>. Sans <code>static</code>, chaque <b>objet</b> a le sien.</p>
<pre><code class="java">public class Compteur {
    static int total = 0;
    int valeur = 0;
    void clic() { total++; valeur++; }
}</code></pre>`,
  questions: [
    { q: 'Qu\'affiche ce code ?', code: 'Compteur a = new Compteur();\nCompteur b = new Compteur();\na.clic(); a.clic(); b.clic();\nSystem.out.println(a.valeur + " " + b.valeur + " " + Compteur.total);', reponses: ['2 1 3'], pourquoi: 'Chaque objet a sa <code>valeur</code>, mais <code>total</code> est commun : 3 clics en tout.' },
    { q: 'Pourquoi cette ligne ne compile-t-elle pas ?', code: 'public class Main {\n    int n = 5;\n    public static void main(String[] args) {\n        System.out.println(n);\n    }\n}', choix: ['n devrait être public', 'main est static : il n\'y a pas d\'objet Main, donc pas de n', 'Il manque un import'], bonne: 1, pourquoi: '« non-static variable n cannot be referenced from a static context ». Crée un objet, ou rends <code>n</code> static.' },
    { q: 'Comment appelle-t-on la racine carrée ?', choix: ['<code>new Math().sqrt(9)</code>', '<code>9.sqrt()</code>', '<code>Math.sqrt(9)</code>'], bonne: 2, pourquoi: 'Les méthodes de <code>Math</code> sont static : le nom de la classe, un point, la méthode. Pareil pour <code>Integer.parseInt("12")</code>.' },
    { q: 'Que désigne <code>this</code> ?', choix: ['La classe', 'L\'objet sur lequel la méthode a été appelée', 'Le premier objet créé'], bonne: 1, pourquoi: 'Dans <code>p1.setNom("Toto")</code>, pendant la méthode, <code>this</code> est p1.' },
    { q: 'Quel mot transforme un attribut en constante ?', reponses: ['final'], pourquoi: '<code>public static final double TVA = 20.0;</code> : static (une seule), final (ne change plus). Nom en majuscules.' },
  ],
  indices: ['Dessine une boîte pour la classe (les static) et une boîte par objet.', 'Dans une méthode static, <code>this</code> n\'existe pas.', 'Pour savoir si une méthode doit être static : a-t-elle besoin des attributs d\'un objet précis ?'],
  explication: '<p>Si le compilateur te dit « non-static… static context », ne mets pas <code>static</code> partout pour le faire taire : c\'est presque toujours qu\'il manque un <code>new</code>.</p>',
});
X.push({
  id: 'java-tostring', niveau: 2, diff: 2, type: 'java', fichier: 'Personne.java', titre: 'Séance 1 : toString',
  consigne: R`<p><code>System.out.println(p)</code> affiche quelque chose comme <code>Personne@1be6f5c3</code>. Java a appelé <code>p.toString()</code>, hérité de la classe <code>Object</code>.</p>
<p>Redéfinis <code>public String toString()</code> pour obtenir exactement le format de l'exemple. La méthode <b>renvoie</b> une chaîne, elle n'affiche rien.</p>`,
  exemple: { code: 'Personne p = new Personne("bob", 26, 100.5);\nSystem.out.println(p);\nSystem.out.println("Voici " + p);', sortie: 'Personne{nom=\'bob\', age=26, argent=100.5}\nVoici Personne{nom=\'bob\', age=26, argent=100.5}' },
  depart: J`
public class Personne {
    private String nom;
    private int age;
    private double argent;

    public Personne(String nom, int age, double argent) {
        this.nom = nom;
        this.age = age;
        this.argent = argent;
    }

    // toString
}
`,
  solution: J`
public class Personne {
    private String nom;
    private int age;
    private double argent;

    public Personne(String nom, int age, double argent) {
        this.nom = nom;
        this.age = age;
        this.argent = argent;
    }

    @Override
    public String toString() {
        return "Personne{nom='" + nom + "', age=" + age + ", argent=" + argent + "}";
    }
}
`,
  indices: ['La première ligne doit être exactement <code>public String toString()</code>.', 'L\'apostrophe s\'écrit telle quelle entre guillemets doubles : <code>"Personne{nom=\'" + nom + "\', age="</code>', 'Termine par <code>+ argent + "}"</code>, et n\'oublie pas <code>return</code>.'],
  explication: '<p><code>@Override</code> demande au compilateur de vérifier que tu redéfinis bien une méthode existante : si tu écris <code>tostring</code> par erreur, il te le dit. Sans <code>public</code>, erreur aussi : « attempting to assign weaker access privileges ».</p>',
  tests: [
    { nom: 'Affichage direct', main: 'System.out.println(new Personne("bob", 26, 100.5));' }, { nom: 'Dans une phrase', main: 'Personne p = new Personne("alice", 20, 10);\nString s = "Voici " + p + " !";\nSystem.out.println(s);\nSystem.out.println(p.toString().length());' },
    { nom: 'Renvoyer, pas afficher', interdit: /System\.out/, message: 'toString renvoie la chaîne avec return, elle n\'affiche rien elle-même.' },
  ],
});
X.push({
  id: 'java-equals', niveau: 2, diff: 3, type: 'java', fichier: 'Personne.java', titre: 'Séance 1 : equals',
  consigne: R`<p>La méthode <code>equals</code> héritée de <code>Object</code> compare les <b>adresses</b>, comme <code>==</code>. Redéfinis-la : deux personnes sont égales si elles ont le même nom, le même âge et le même argent.</p>
<pre><code class="java">@Override
public boolean equals(Object o) {                        // Object, pas Personne
    if (this == o) return true;                          // le même objet
    if (!(o instanceof Personne autre)) return false;    // null ou autre classe
    return …;                                            // comparer les attributs
}</code></pre>
<p><code>o instanceof Personne autre</code> teste la classe <b>et</b> crée la variable <code>autre</code> de type Personne.</p>`,
  exemple: { code: 'Personne a = new Personne("bob", 26, 100);\nPersonne b = new Personne("bob", 26, 100);\nSystem.out.println(a == b);\nSystem.out.println(a.equals(b));', sortie: 'false\ntrue' },
  depart: J`
public class Personne {
    private String nom;
    private int age;
    private double argent;

    public Personne(String nom, int age, double argent) {
        this.nom = nom;
        this.age = age;
        this.argent = argent;
    }

    @Override
    public boolean equals(Object o) {
        return this == o;
    }

    @Override
    public int hashCode() {
        return 0;
    }
}
`,
  solution: J`
public class Personne {
    private String nom;
    private int age;
    private double argent;

    public Personne(String nom, int age, double argent) {
        this.nom = nom;
        this.age = age;
        this.argent = argent;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Personne autre)) return false;
        return age == autre.age && Double.compare(argent, autre.argent) == 0 && nom.equals(autre.nom);
    }

    @Override
    public int hashCode() {
        return 0;
    }
}
`,
  indices: ['Compare les nombres avec <code>==</code>, mais le nom avec <code>equals</code> : c\'est un objet.', 'Pour les <code>double</code>, l\'assistant d\'IntelliJ écrit <code>Double.compare(argent, autre.argent) == 0</code>. <code>argent == autre.argent</code> marche aussi ici.', '<code>return age == autre.age && argent == autre.argent && nom.equals(autre.nom);</code>'],
  explication: '<p>Pourquoi <code>Object o</code> en paramètre ? Pour <b>redéfinir</b>, la signature doit être identique à celle d\'<code>Object</code>. Avec <code>equals(Personne p)</code>, ce serait une surcharge, et <code>ArrayList.contains</code> ne l\'utiliserait pas.</p><p>Règle : deux objets égaux doivent avoir le même <code>hashCode</code>. <code>return 0;</code> la respecte (mais ralentit les HashMap) ; mieux : <code>Objects.hash(nom, age, argent)</code>.</p>',
  tests: [
    { nom: 'Même contenu', main: 'Personne a = new Personne("bob", 26, 100);\nPersonne b = new Personne(new String("bob"), 26, 100);\nSystem.out.println(a == b);\nSystem.out.println(a.equals(b));\nSystem.out.println(a.equals(a));' },
    { nom: 'Une différence suffit', main: 'Personne a = new Personne("bob", 26, 100);\nSystem.out.println(a.equals(new Personne("bill", 26, 100)));\nSystem.out.println(a.equals(new Personne("bob", 27, 100)));\nSystem.out.println(a.equals(new Personne("bob", 26, 100.5)));' },
    { nom: 'null et autre classe', main: 'Personne a = new Personne("bob", 26, 100);\nSystem.out.println(a.equals(null));\nSystem.out.println(a.equals("bob"));' },
    { nom: 'Dans une liste', main: 'ArrayList<Personne> liste = new ArrayList<>();\nliste.add(new Personne("bob", 26, 100));\nSystem.out.println(liste.contains(new Personne("bob", 26, 100)));' },
  ],
});
X.push({
  id: 'java-parier', niveau: 2, diff: 3, type: 'java', fichier: 'Personne.java', titre: 'Séance 1 : le pari',
  consigne: R`<p>Écris <code>int parier(double mise, Personne p, char prono)</code>. La personne qui appelle parie contre <code>p</code> : le pronostic est <code>'p'</code> (pair) ou <code>'i'</code> (impair).</p>
<ol><li>Si l'un des deux n'a pas assez d'argent pour la mise : renvoie <code>0</code>, <b>sans tirage</b>.</li>
<li>Tire un nombre entre 1 et 10 : <code>int tirage = (int) (1 + Math.random() * 10);</code> et affiche <code>Tirage : 7</code>.</li>
<li>Pronostic juste : elle prend la mise à <code>p</code>, renvoie <code>1</code>. Sinon elle la lui donne, renvoie <code>-1</code>.</li></ol>
<p>Pour que le test soit vérifiable, le hasard est fixé d'avance.</p>`,
  exemple: { rand: [0.72], code: '// le hasard donnera 8\nPersonne p2 = new Personne("bob", 100);\nPersonne p3 = new Personne("bill", 50);\nSystem.out.println(p2.parier(20, p3, \'p\'));\nSystem.out.println(p2.getArgent() + " " + p3.getArgent());', sortie: 'Tirage : 8\n1\n120.0 30.0' },
  depart: J`
public class Personne {
    private String nom;
    private double argent;

    public Personne(String nom, double argent) {
        this.nom = nom;
        this.argent = argent;
    }

    public double getArgent() {
        return argent;
    }

    public int parier(double mise, Personne p, char prono) {
        return 0;
    }
}
`,
  solution: J`
public class Personne {
    private String nom;
    private double argent;

    public Personne(String nom, double argent) {
        this.nom = nom;
        this.argent = argent;
    }

    public double getArgent() {
        return argent;
    }

    public int parier(double mise, Personne p, char prono) {
        if (argent < mise || p.argent < mise) {
            return 0;
        }
        int tirage = (int) (1 + Math.random() * 10);
        System.out.println("Tirage : " + tirage);
        boolean pair = tirage % 2 == 0;
        if (pair && prono == 'p' || !pair && prono == 'i') {
            argent += mise;
            p.argent -= mise;
            return 1;
        }
        argent -= mise;
        p.argent += mise;
        return -1;
    }
}
`,
  indices: ['Commence par le refus : <code>if (argent &lt; mise || p.argent &lt; mise) { return 0; }</code>', 'Gagné si (pair et \'p\') ou (impair et \'i\'). Un <code>char</code> se compare avec <code>==</code> et s\'écrit entre apostrophes.', '<code>p.argent</code> est privé, mais on est dans la classe <code>Personne</code> : tu y as accès directement.'],
  explication: '<p><code>Math.random()</code> donne un réel de [0 ; 1[. Multiplié par 10 : [0 ; 10[. Plus 1 : [1 ; 11[. Coupé par <code>(int)</code> : 1 à 10. Les parenthèses autour du calcul sont vitales : <code>(int) Math.random() * 10</code> vaut toujours 0.</p><p><code>private</code> protège contre les autres <b>classes</b>, pas contre les autres objets de la même classe.</p>',
  tests: [
    { nom: 'Pari pair gagné', rand: [0.72], main: 'Personne p2 = new Personne("bob", 100);\nPersonne p3 = new Personne("bill", 50);\nSystem.out.println(p2.parier(20, p3, \'p\'));\nSystem.out.println(p2.getArgent() + " " + p3.getArgent());' },
    { nom: 'Pair perdu, impair gagné', rand: [0.05, 0.05], main: 'Personne p2 = new Personne("bob", 100);\nPersonne p3 = new Personne("bill", 50);\nSystem.out.println(p2.parier(20, p3, \'p\'));\nSystem.out.println(p2.getArgent() + " " + p3.getArgent());\nSystem.out.println(p2.parier(80, p3, \'i\'));\nSystem.out.println(p3.parier(70, p2, \'i\'));\nSystem.out.println(p2.getArgent() + " " + p3.getArgent());' },
    { nom: 'Tout miser', rand: [0.3], main: 'Personne p2 = new Personne("bob", 50);\nPersonne p3 = new Personne("bill", 50);\nSystem.out.println(p2.parier(50, p3, \'p\'));\nSystem.out.println(p2.getArgent() + " " + p3.getArgent());' },
    { nom: 'Mise trop forte', rand: [0.3], main: 'Personne p2 = new Personne("bob", 100);\nPersonne p3 = new Personne("bill", 50);\nSystem.out.println(p2.parier(100.5, p3, \'p\'));\nSystem.out.println(p2.parier(60, p3, \'p\'));\nSystem.out.println(p2.getArgent() + " " + p3.getArgent());' },
  ],
});

/* ======================= Niveau 4 : relier des objets ======================= */
X.push({
  id: 'java-moteur', niveau: 3, diff: 2, type: 'java', fichier: 'Moteur.java', titre: 'Séance 2 : la classe Moteur',
  consigne: R`<p>Écris la classe <code>Moteur</code> :</p>
<ul><li>un compteur de classe <code>N</code>, un <code>numSerie</code> unique, une <code>puissance</code> (int), un <code>carburant</code> (String) ;</li>
<li>un constructeur par défaut <b>private</b> qui attribue le numéro de série : personne ne pourra créer un moteur sans préciser sa puissance ;</li>
<li>un constructeur public <code>Moteur(int puissance, String carburant)</code> qui appelle le premier. Si le carburant reçu est <code>null</code>, range <code>"inconnu"</code> ;</li>
<li>les trois getters, aucun setter.</li></ul>`,
  exemple: { code: 'Moteur m1 = new Moteur(90, "essence");\nMoteur m2 = new Moteur(110, null);\nSystem.out.println(m1.getNumSerie() + " " + m1.getPuissance() + " " + m1.getCarburant());\nSystem.out.println(m2.getNumSerie() + " " + m2.getCarburant());', sortie: '1 90 essence\n2 inconnu' },
  depart: 'public class Moteur {\n    private static int N;\n\n}\n',
  solution: J`
public class Moteur {
    private static int N;
    private int numSerie;
    private int puissance;
    private String carburant;

    private Moteur() {
        numSerie = ++N;
    }

    public Moteur(int puissance, String carburant) {
        this();
        this.puissance = puissance;
        if (carburant != null) {
            this.carburant = carburant;
        } else {
            this.carburant = "inconnu";
        }
    }

    public int getNumSerie() {
        return numSerie;
    }

    public int getPuissance() {
        return puissance;
    }

    public String getCarburant() {
        return carburant;
    }
}
`,
  indices: ['C\'est le même compteur que pour <code>Personne</code> : <code>numSerie = ++N;</code>', '<code>private Moteur()</code> reste utilisable <b>dans</b> la classe : <code>this();</code> marche.', 'Pour tester l\'absence d\'objet : <code>carburant != null</code>, jamais <code>carburant.equals(null)</code>.'],
  explication: '<p>Un constructeur privé est un choix de conception : il rend impossible un objet incomplet. Plus besoin de vérifier partout si la puissance est renseignée.</p>',
  tests: [
    { nom: 'Deux moteurs', main: 'Moteur m1 = new Moteur(90, "essence");\nMoteur m2 = new Moteur(110, null);\nSystem.out.println(m1.getNumSerie() + " " + m1.getPuissance() + " " + m1.getCarburant());\nSystem.out.println(m2.getNumSerie() + " " + m2.getPuissance() + " " + m2.getCarburant());' },
    { nom: 'Constructeur par défaut privé', requis: /private\s+Moteur\s*\(\s*\)/, message: 'Le constructeur sans paramètre doit être private.' },
    { nom: 'Aucun setter', interdit: /void\s+set(Puissance|Carburant|NumSerie)/, message: 'Les attributs du moteur sont en lecture seule : pas de setter.' },
  ],
});
X.push({
  id: 'java-voiture', niveau: 3, diff: 3, type: 'java', fichier: 'Voiture.java', titre: 'Séance 2 : une voiture et son moteur',
  consigne: R`<p>Une voiture <b>a un</b> moteur (attribut <code>sonMoteur</code>) et un moteur connaît sa voiture (<code>saVoiture</code>) : l'association est <b>bidirectionnelle</b>. Les deux côtés doivent toujours être d'accord.</p>
<p>Écris le constructeur <code>Voiture(String marque, String modele, Moteur m)</code> :</p>
<ul><li>si <code>m</code> est libre (<code>m.getSaVoiture() == null</code>), la voiture le prend, <b>et</b> on prévient le moteur avec <code>m.setSaVoiture(this)</code> ;</li>
<li>sinon la voiture reçoit un moteur neuf <code>new Moteur(75, "E85")</code>, lui aussi prévenu.</li></ul>
<p>Écris aussi <code>getMarque()</code>, <code>getModele()</code>, <code>getSonMoteur()</code>.</p>`,
  prelude: J`
public class Moteur {
    private int puissance;
    private String carburant;
    private Voiture saVoiture;          // null tant que le moteur est libre

    public Moteur(int puissance, String carburant) {
        this.puissance = puissance;
        this.carburant = carburant;
    }
    public int getPuissance() { return puissance; }
    public String getCarburant() { return carburant; }
    public Voiture getSaVoiture() { return saVoiture; }
    public void setSaVoiture(Voiture v) { saVoiture = v; }
}
`,
  exemple: { code: 'Moteur m1 = new Moteur(90, "essence");\nVoiture v1 = new Voiture("VW", "polo", m1);\nVoiture v2 = new Voiture("Fiat", "500", m1);   // m1 est déjà pris\nSystem.out.println(v1.getSonMoteur().getPuissance());\nSystem.out.println(v2.getSonMoteur().getPuissance());\nSystem.out.println(m1.getSaVoiture().getModele());', sortie: '90\n75\npolo' },
  depart: J`
public class Voiture {
    private String marque;
    private String modele;
    private Moteur sonMoteur;

    public Voiture(String marque, String modele, Moteur m) {
        this.marque = marque;
        this.modele = modele;
        sonMoteur = m;
    }
}
`,
  solution: J`
public class Voiture {
    private String marque;
    private String modele;
    private Moteur sonMoteur;

    public Voiture(String marque, String modele, Moteur m) {
        this.marque = marque;
        this.modele = modele;
        if (m.getSaVoiture() == null) {
            sonMoteur = m;
        } else {
            sonMoteur = new Moteur(75, "E85");
        }
        sonMoteur.setSaVoiture(this);
    }

    public String getMarque() {
        return marque;
    }

    public String getModele() {
        return modele;
    }

    public Moteur getSonMoteur() {
        return sonMoteur;
    }
}
`,
  indices: ['<code>this</code>, dans le constructeur, est la voiture en train de naître : c\'est elle qu\'on donne au moteur.', 'Un <code>if / else</code> choisit le moteur. La ligne <code>sonMoteur.setSaVoiture(this);</code> est commune aux deux cas.', 'Écris <code>sonMoteur.setSaVoiture(this)</code>, et pas <code>m.setSaVoiture(this)</code> après le if : sinon m changerait de voiture.'],
  explication: '<p>Tester dans le constructeur garantit qu\'un moteur n\'est jamais dans deux voitures. C\'est la même idée que l\'encapsulation, à l\'échelle de deux objets.</p><p><b>Agrégation</b> : une voiture est composée d\'un moteur, elle n\'existe pas sans. <b>Association</b> : une personne et sa voiture existent l\'une sans l\'autre.</p>',
  tests: [
    { nom: 'Moteur libre', main: 'Moteur m1 = new Moteur(90, "essence");\nVoiture v1 = new Voiture("VW", "polo", m1);\nSystem.out.println(v1.getMarque() + " " + v1.getModele() + " " + v1.getSonMoteur().getPuissance());\nSystem.out.println(m1.getSaVoiture() == v1);' },
    { nom: 'Moteur déjà pris', main: 'Moteur m1 = new Moteur(90, "essence");\nVoiture v1 = new Voiture("VW", "polo", m1);\nVoiture v2 = new Voiture("Fiat", "500", m1);\nSystem.out.println(v1.getSonMoteur() == v2.getSonMoteur());\nSystem.out.println(v2.getSonMoteur().getPuissance() + " " + v2.getSonMoteur().getCarburant());\nSystem.out.println(m1.getSaVoiture().getModele());\nSystem.out.println(v2.getSonMoteur().getSaVoiture().getModele());' },
  ],
});
X.push({
  id: 'java-moteur-tostring', niveau: 3, diff: 3, type: 'java', fichier: 'Moteur.java', titre: 'Séance 2 : toString sans boucle infinie',
  consigne: R`<p>La voiture affiche son moteur, qui affiche sa voiture, qui affiche son moteur… Le programme s'arrête avec <code>StackOverflowError</code>. Et si le moteur est libre, <code>saVoiture.getMarque()</code> lève une <code>NullPointerException</code>.</p>
<p>Corrige <code>toString</code> de <code>Moteur</code> : elle affiche seulement <b>la marque et le modèle</b> de la voiture, ou <code>aucune</code> si le moteur est libre.</p>`,
  prelude: J`
public class Voiture {
    private String marque, modele;
    private Moteur sonMoteur;
    public Voiture(String marque, String modele, Moteur m) {
        this.marque = marque; this.modele = modele; sonMoteur = m; m.setSaVoiture(this);
    }
    public String getMarque() { return marque; }
    public String getModele() { return modele; }
    public String toString() { return "Voiture{" + marque + " " + modele + ", " + sonMoteur + "}"; }
}
`,
  exemple: { code: 'Moteur m1 = new Moteur(90);\nSystem.out.println(m1);\nVoiture v1 = new Voiture("VW", "polo", m1);\nSystem.out.println(v1);', sortie: 'Moteur{90 ch, voiture=aucune}\nVoiture{VW polo, Moteur{90 ch, voiture=VW polo}}' },
  depart: J`
public class Moteur {
    private int puissance;
    private Voiture saVoiture;

    public Moteur(int puissance) {
        this.puissance = puissance;
    }

    public void setSaVoiture(Voiture v) {
        saVoiture = v;
    }

    @Override
    public String toString() {
        return "Moteur{" + puissance + " ch, voiture=" + saVoiture + "}";
    }
}
`,
  solution: J`
public class Moteur {
    private int puissance;
    private Voiture saVoiture;

    public Moteur(int puissance) {
        this.puissance = puissance;
    }

    public void setSaVoiture(Voiture v) {
        saVoiture = v;
    }

    @Override
    public String toString() {
        String v = "aucune";
        if (saVoiture != null) {
            v = saVoiture.getMarque() + " " + saVoiture.getModele();
        }
        return "Moteur{" + puissance + " ch, voiture=" + v + "}";
    }
}
`,
  indices: ['<code>"…" + saVoiture</code> appelle en cachette <code>saVoiture.toString()</code>, qui rappelle celle du moteur.', 'Casse la boucle d\'un côté : utilise les getters de la voiture au lieu de la voiture entière.', 'Prépare un texte à <code>"aucune"</code>, et remplace-le seulement si <code>saVoiture != null</code>.'],
  explication: '<p>Coller <code>null</code> à une chaîne n\'est pas une erreur (cela affiche « null »), mais appeler une méthode dessus, si. Et <code>StackOverflowError</code> doit toujours te faire penser : « qui s\'appelle soi-même sans fin ? ».</p>',
  tests: [
    { nom: 'Moteur libre', main: 'System.out.println(new Moteur(110));' },
    { nom: 'Moteur monté', main: 'Moteur m1 = new Moteur(90);\nVoiture v1 = new Voiture("VW", "polo", m1);\nSystem.out.println(v1);\nSystem.out.println(m1);' },
  ],
});
X.push({
  id: 'java-acheter', niveau: 3, diff: 4, type: 'java', fichier: 'Personne.java', titre: 'Séance 2 : acheter une voiture',
  consigne: R`<p>Écris <code>boolean acheter(Voiture v)</code> dans <code>Personne</code>. Une personne n'a qu'une voiture, une voiture n'a qu'un propriétaire. Trois cas, un message chacun :</p>
<pre class="out">achat reussi de la polo par bob
impossible pour bob d'acheter la 500, il a deja la polo
impossible pour bill d'acheter la polo, elle a deja ete achetee par bob</pre>
<p>En cas de succès, mets à jour <b>les deux côtés</b> et renvoie <code>true</code>. Sinon, rien ne change et <code>false</code>. On vérifie d'abord si l'acheteur a déjà une voiture.</p>`,
  prelude: J`
public class Voiture {
    private String modele;
    private Personne sonProprio;        // null tant qu'elle est à vendre
    public Voiture(String modele) { this.modele = modele; }
    public String getModele() { return modele; }
    public Personne getSonProprio() { return sonProprio; }
    public void setSonProprio(Personne p) { sonProprio = p; }
}
`,
  exemple: { code: 'Personne p6 = new Personne("bob"), p7 = new Personne("bill");\nVoiture v1 = new Voiture("polo"), v2 = new Voiture("500");\np6.acheter(v1);\np6.acheter(v2);\np7.acheter(v1);\np7.acheter(v2);', sortie: 'achat reussi de la polo par bob\nimpossible pour bob d\'acheter la 500, il a deja la polo\nimpossible pour bill d\'acheter la polo, elle a deja ete achetee par bob\nachat reussi de la 500 par bill' },
  depart: J`
public class Personne {
    private String nom;
    private Voiture saVoiture;

    public Personne(String nom) {
        this.nom = nom;
    }

    public String getNom() {
        return nom;
    }

    public Voiture getSaVoiture() {
        return saVoiture;
    }

    public boolean acheter(Voiture v) {
        return false;
    }
}
`,
  solution: J`
public class Personne {
    private String nom;
    private Voiture saVoiture;

    public Personne(String nom) {
        this.nom = nom;
    }

    public String getNom() {
        return nom;
    }

    public Voiture getSaVoiture() {
        return saVoiture;
    }

    public boolean acheter(Voiture v) {
        if (saVoiture != null) {
            System.out.println("impossible pour " + nom + " d'acheter la " + v.getModele()
                    + ", il a deja la " + saVoiture.getModele());
            return false;
        }
        if (v.getSonProprio() != null) {
            System.out.println("impossible pour " + nom + " d'acheter la " + v.getModele()
                    + ", elle a deja ete achetee par " + v.getSonProprio().getNom());
            return false;
        }
        saVoiture = v;
        v.setSonProprio(this);
        System.out.println("achat reussi de la " + v.getModele() + " par " + nom);
        return true;
    }
}
`,
  indices: ['Traite les deux refus d\'abord, chacun avec son message et son <code>return false;</code>. Après eux, la voie est libre.', 'L\'acheteur est piéton si <code>saVoiture == null</code> ; la voiture est disponible si <code>v.getSonProprio() == null</code>.', 'Le succès : <code>saVoiture = v; v.setSonProprio(this);</code> : les deux côtés.'],
  explication: '<p>Écrire les refus en premier évite trois <code>if</code> imbriqués. <code>v.getSonProprio().getNom()</code> enchaîne deux appels : lis de gauche à droite, « le nom du propriétaire de v ».</p>',
  tests: [
    { nom: 'Les quatre achats du TP', main: 'Personne p6 = new Personne("bob"), p7 = new Personne("bill");\nVoiture v1 = new Voiture("polo"), v2 = new Voiture("500");\nSystem.out.println(p6.acheter(v1));\nSystem.out.println(p6.acheter(v2));\nSystem.out.println(p7.acheter(v1));\nSystem.out.println(p7.acheter(v2));' },
    { nom: 'Les deux côtés sont à jour', main: 'Personne p = new Personne("bob");\nVoiture v = new Voiture("polo"), w = new Voiture("clio");\np.acheter(v);\np.acheter(w);\nSystem.out.println(p.getSaVoiture() == v);\nSystem.out.println(v.getSonProprio() == p);\nSystem.out.println(w.getSonProprio());' },
  ],
});
X.push({
  id: 'java-vendre', niveau: 3, diff: 4, type: 'java', fichier: 'Personne.java', titre: 'Séance 2 : vendre sa voiture',
  consigne: R`<p>Écris <code>int vendre(Personne acheteur)</code> :</p>
<ul><li><code>-1</code> si le vendeur n'a pas de voiture ;</li><li><code>0</code> si l'acheteur en a déjà une ;</li><li><code>1</code> si la vente est faite : la voiture change de mains, et <b>trois</b> informations sont mises à jour.</li></ul>`,
  prelude: J`
public class Voiture {
    private String modele;
    private Personne sonProprio;
    public Voiture(String modele) { this.modele = modele; }
    public String getModele() { return modele; }
    public Personne getSonProprio() { return sonProprio; }
    public void setSonProprio(Personne p) { sonProprio = p; }
}
`,
  exemple: { code: 'Personne p6 = new Personne("bob"), p8 = new Personne("lea");\nVoiture v1 = new Voiture("polo");\np6.acheter(v1);\nSystem.out.println(p6.vendre(p8));\nSystem.out.println(p6.vendre(p8));\nSystem.out.println(v1.getSonProprio().getNom());', sortie: '1\n-1\nlea' },
  depart: J`
public class Personne {
    private String nom;
    private Voiture saVoiture;

    public Personne(String nom) {
        this.nom = nom;
    }

    public String getNom() {
        return nom;
    }

    public Voiture getSaVoiture() {
        return saVoiture;
    }

    public boolean acheter(Voiture v) {
        if (saVoiture != null || v.getSonProprio() != null) {
            return false;
        }
        saVoiture = v;
        v.setSonProprio(this);
        return true;
    }

    public int vendre(Personne acheteur) {
        return 0;
    }
}
`,
  solution: J`
public class Personne {
    private String nom;
    private Voiture saVoiture;

    public Personne(String nom) {
        this.nom = nom;
    }

    public String getNom() {
        return nom;
    }

    public Voiture getSaVoiture() {
        return saVoiture;
    }

    public boolean acheter(Voiture v) {
        if (saVoiture != null || v.getSonProprio() != null) {
            return false;
        }
        saVoiture = v;
        v.setSonProprio(this);
        return true;
    }

    public int vendre(Personne acheteur) {
        if (saVoiture == null) {
            return -1;
        }
        if (acheteur.saVoiture != null) {
            return 0;
        }
        acheteur.saVoiture = saVoiture;
        saVoiture.setSonProprio(acheteur);
        saVoiture = null;
        return 1;
    }
}
`,
  indices: ['Les trois mises à jour : la voiture de l\'acheteur, le propriétaire de la voiture, la voiture du vendeur.', 'L\'ordre compte : si tu mets <code>saVoiture = null;</code> en premier, tu perds la voiture avant de l\'avoir donnée.', 'Tu as le droit d\'écrire <code>acheteur.saVoiture = saVoiture;</code> : même classe, donc accès aux attributs privés.'],
  explication: '<p>Autre solution élégante, qui réutilise <code>acheter</code> : <code>Voiture v = saVoiture; v.setSonProprio(null); saVoiture = null; acheteur.acheter(v); return 1;</code>. Réutiliser du code déjà testé vaut mieux que le réécrire.</p>',
  tests: [
    { nom: 'Vente réussie', main: 'Personne a = new Personne("bob"), b = new Personne("lea");\nVoiture v = new Voiture("polo");\na.acheter(v);\nSystem.out.println(a.vendre(b));\nSystem.out.println(a.getSaVoiture());\nSystem.out.println(b.getSaVoiture() == v);\nSystem.out.println(v.getSonProprio().getNom());' },
    { nom: 'Rien à vendre', main: 'Personne a = new Personne("bob"), b = new Personne("lea");\nSystem.out.println(a.vendre(b));\nSystem.out.println(b.getSaVoiture());' },
    { nom: 'Acheteur déjà équipé', main: 'Personne a = new Personne("bob"), b = new Personne("lea");\nVoiture v = new Voiture("polo"), w = new Voiture("500");\na.acheter(v);\nb.acheter(w);\nSystem.out.println(a.vendre(b));\nSystem.out.println(a.getSaVoiture().getModele() + " " + b.getSaVoiture().getModele());\nSystem.out.println(v.getSonProprio().getNom() + " " + w.getSonProprio().getNom());' },
  ],
});
X.push({
  id: 'java-association-quiz', niveau: 3, diff: 2, type: 'quiz', lang: 'java', titre: 'Lire un diagramme de classes',
  consigne: R`<p>Le diagramme UML de la séance 2, en texte :</p>
<pre class="out">Personne  0..1 ─────────── 0..1  Voiture  ◆─────── 1  Moteur
          -sonProprio  -saVoiture         -sonMoteur
   ▲                                ▲
   │ (hérite de)                    │
 Pilote                          Formule1</pre>
<p><code>-</code> veut dire private, <code>+</code> public, <code>#</code> protected. <code>0..1</code> : zéro ou un ; <code>0..*</code> : zéro ou plusieurs ; <code>1</code> : exactement un.</p>`,
  questions: [
    { q: 'Comment l\'association « une personne a 0 ou 1 voiture » s\'écrit-elle dans la classe Personne ?', choix: ['<code>private int saVoiture;</code>', '<code>private Voiture saVoiture;</code>', '<code>extends Voiture</code>'], bonne: 1, pourquoi: 'Un attribut du type de l\'autre classe. <code>null</code> représente le « 0 ».' },
    { q: 'Et « une écurie a une équipe de 0..* personnes » ?', choix: ['<code>private ArrayList&lt;Personne&gt; equipe;</code>', '<code>private Personne equipe;</code>', 'Trois attributs p1, p2, p3'], bonne: 0, pourquoi: 'Plusieurs = une collection. C\'est la classe <code>Ecurie</code> de la séance 3.' },
    { q: 'La flèche à triangle vide vers Personne veut dire :', choix: ['Pilote contient une Personne', 'Pilote est une sorte de Personne : <code>extends</code>', 'Personne dépend de Pilote'], bonne: 1, pourquoi: 'La flèche va de la fille vers la mère. Test du langage : « un pilote <b>est une</b> personne » → héritage ; « une voiture <b>a un</b> moteur » → attribut.' },
    { q: 'Le losange plein côté Voiture signifie :', choix: ['Le moteur fait partie de la voiture', 'La voiture hérite du moteur', 'La voiture peut avoir plusieurs moteurs'], bonne: 0, pourquoi: 'Composition (le cours dit « agrégation ») : un objet fait de morceaux. Losange du côté du tout.' },
    { q: 'L\'association est bidirectionnelle, et tu oublies <code>v.setSonProprio(this)</code> dans <code>acheter</code>. Conséquence ?', choix: ['Erreur de compilation', 'Aucune', 'La personne croit avoir la voiture, mais la voiture se croit libre : quelqu\'un d\'autre peut l\'acheter'], bonne: 2, pourquoi: 'Données incohérentes, sans aucun message d\'erreur. Le pire type de bug.' },
  ],
  indices: ['« A un » ou « est un » ? La phrase en français décide entre attribut et héritage.', 'Le nom écrit au bout du trait est le nom de l\'attribut dans la classe d\'en face.', 'Multiplicité maximale 1 : une variable. Étoile : une collection.'],
  explication: '<p>Un diagramme de classes se traduit presque mécaniquement en Java : une boîte = une classe, un trait = un attribut de chaque côté, une flèche triangle = <code>extends</code>.</p>',
});

/* ======================= Niveau 5 : héritage et polymorphisme ======================= */
const PERS = J`
public class Personne {
    private String nom;
    private int age;
    public Personne(String nom, int age) { this.nom = nom; this.age = age; }
    public String getNom() { return nom; }
    public int getAge() { return age; }
    @Override
    public String toString() { return "Personne{" + nom + ", " + age + " ans}"; }
}
`;
X.push({
  id: 'java-pilote', niveau: 4, diff: 2, type: 'java', fichier: 'Pilote.java', titre: 'Séance 2 : Pilote hérite de Personne',
  consigne: R`<p>Un pilote <b>est une</b> personne, avec en plus un nombre de Grands Prix. Écris <code>Pilote extends Personne</code> :</p>
<ul><li>un attribut privé <code>nbGP</code>, à 0 au départ ;</li><li>un constructeur <code>Pilote(String nom, int age)</code> qui confie ces deux valeurs à la mère avec <code>super(nom, age);</code> ;</li>
<li><code>getNbGP()</code> et <code>void courirUnGp()</code> qui ajoute 1 ;</li><li><code>toString()</code> : le texte de la mère (<code>super.toString()</code>) suivi du nombre de GP.</li></ul>`,
  prelude: PERS,
  exemple: { code: 'Pilote pil = new Pilote("Alonso", 43);\npil.courirUnGp();\npil.courirUnGp();\nSystem.out.println(pil.getNom());     // méthode héritée\nSystem.out.println(pil);', sortie: 'Alonso\nPersonne{Alonso, 43 ans} Pilote{2 GP}' },
  depart: 'public class Pilote {\n\n}\n',
  solution: J`
public class Pilote extends Personne {
    private int nbGP;

    public Pilote(String nom, int age) {
        super(nom, age);
        nbGP = 0;
    }

    public int getNbGP() {
        return nbGP;
    }

    public void courirUnGp() {
        nbGP++;
    }

    @Override
    public String toString() {
        return super.toString() + " Pilote{" + nbGP + " GP}";
    }
}
`,
  indices: ['<code>super(nom, age);</code> doit être la <b>première</b> instruction du constructeur : on construit la personne avant le pilote.', 'Tu ne peux pas écrire <code>nom</code> dans Pilote : il est privé dans Personne. C\'est pour cela qu\'on passe par <code>super</code>.', '<code>return super.toString() + " Pilote{" + nbGP + " GP}";</code>. Sans <code>super.</code>, la méthode s\'appellerait elle-même sans fin.'],
  explication: '<p>Sans <code>super(nom, age)</code>, Java essaie <code>super()</code> et échoue : « constructor Personne in class Personne cannot be applied to given types ». C\'est l\'erreur n° 1 de l\'héritage.</p><p>La fille hérite de <b>tout</b>, mais n\'a pas accès direct à ce qui est privé.</p>',
  tests: [
    { nom: 'Un pilote', main: 'Pilote pil = new Pilote("Alonso", 43);\nSystem.out.println(pil.getNom() + " " + pil.getAge() + " " + pil.getNbGP());\npil.courirUnGp();\npil.courirUnGp();\nSystem.out.println(pil);' },
    { nom: 'Un pilote est une personne', main: 'Personne p = new Pilote("Ocon", 28);\nSystem.out.println(p);\nSystem.out.println(p instanceof Personne);' },
    { nom: 'super', requis: /super\s*\(\s*\w+\s*,\s*\w+\s*\)[\s\S]*super\s*\.\s*toString\s*\(/, message: 'Utilise super(nom, age) dans le constructeur et super.toString() dans toString.' },
  ],
});
X.push({
  id: 'java-heritage-quiz', niveau: 4, diff: 2, type: 'quiz', lang: 'java', titre: 'Les règles de l\'héritage',
  consigne: R`<pre><code class="java">class A {
    A() { System.out.print("A "); }
    void f() { System.out.print("fA "); }
}
class B extends A {
    B() { System.out.print("B "); }
    void f() { System.out.print("fB "); }
}
class C extends B {
    C() { System.out.print("C "); }
    void g() { super.f(); f(); }
}</code></pre>`,
  questions: [
    { q: 'Qu\'affiche <code>new C();</code> ?', reponses: ['A B C', 'A B C '], pourquoi: 'Chaque constructeur appelle d\'abord celui de sa mère (<code>super();</code> est ajouté automatiquement). On construit de la grand-mère vers la fille.' },
    { q: 'Sur un objet C, qu\'affiche <code>g()</code> ?', choix: ['<code>fA fB</code>', '<code>fB fB</code>', '<code>fA fA</code>'], bonne: 1, pourquoi: 'C ne redéfinit pas <code>f</code> : Java remonte et trouve celle de B. <code>super.f()</code> cherche à partir de B : c\'est la même.' },
    { q: 'Combien de classes mères directes une classe Java peut-elle avoir ?', reponses: ['1', 'une', 'une seule'], pourquoi: 'Héritage <b>simple</b>. Pour « hériter » de plusieurs côtés, on utilise les interfaces (niveau 6).' },
    { q: 'De quelle classe hérite <code>class A { }</code>, sans <code>extends</code> ?', reponses: ['Object', 'java.lang.Object'], pourquoi: 'La mère de toutes les classes : c\'est d\'elle que viennent <code>toString</code>, <code>equals</code>, <code>getClass</code> et <code>hashCode</code>.' },
    { q: 'Un attribut <code>protected</code> est visible :', choix: ['Seulement dans sa classe', 'Dans sa classe, ses filles, et les classes du même paquetage', 'Partout'], bonne: 1, pourquoi: 'Le cours résume : « public dans la famille, private en dehors ». Ne pas oublier le paquetage.' },
    { q: 'Que se passe-t-il si une fille redéfinit une méthode <code>public</code> sans écrire <code>public</code> ?', choix: ['Rien', 'La méthode devient privée', 'Erreur : on ne peut pas réduire la visibilité'], bonne: 2, pourquoi: '« attempting to assign weaker access privileges; was public ». Sinon, un objet de la fille ne pourrait plus remplacer un objet de la mère.' },
  ],
  indices: ['Pour construire une maison, on commence par les fondations : la classe la plus haute.', 'Recherche d\'une méthode : dans la classe réelle de l\'objet, puis sa mère, puis sa grand-mère.', '<code>super.f()</code> commence la recherche un étage plus haut.'],
  explication: '<p>Hériter, c\'est recevoir attributs et méthodes. Redéfinir, c\'est remplacer une méthode reçue. Compléter, c\'est redéfinir en appelant <code>super.methode()</code>.</p>',
});
X.push({
  id: 'java-parc', niveau: 4, diff: 3, type: 'java', fichier: 'Peage.java', titre: 'Le péage : un tableau de véhicules',
  consigne: R`<p>Écris <b>les trois classes</b> dans le même fichier (une seule peut être <code>public</code>) :</p>
<ul><li><code>Camion extends Vehicule</code> : constructeur <code>Camion(String nom, int essieux)</code>, <code>prix()</code> vaut 3 € par essieu ;</li>
<li><code>Moto extends Vehicule</code> : constructeur <code>Moto(String nom)</code>, <code>prix()</code> est la <b>moitié</b> du prix normal d'un véhicule (utilise <code>super.prix()</code>) ;</li>
<li><code>Peage</code> avec <code>static double total(Vehicule[] file)</code> : la somme des prix. <b>Aucun <code>if</code></b>, aucun <code>instanceof</code>.</li></ul>`,
  prelude: J`
public class Vehicule {
    private String nom;
    public Vehicule(String nom) { this.nom = nom; }
    public String getNom() { return nom; }
    public double prix() { return 5; }
}
`,
  exemple: { code: 'Vehicule[] file = { new Vehicule("polo"), new Camion("Volvo", 4), new Moto("Honda") };\nSystem.out.println(Peage.total(file));', sortie: '19.5' },
  depart: J`
class Camion {

}

class Moto {

}

public class Peage {
    public static double total(Vehicule[] file) {
        return 0;
    }
}
`,
  solution: J`
class Camion extends Vehicule {
    private int essieux;

    public Camion(String nom, int essieux) {
        super(nom);
        this.essieux = essieux;
    }

    @Override
    public double prix() {
        return 3 * essieux;
    }
}

class Moto extends Vehicule {
    public Moto(String nom) {
        super(nom);
    }

    @Override
    public double prix() {
        return super.prix() / 2;
    }
}

public class Peage {
    public static double total(Vehicule[] file) {
        double somme = 0;
        for (Vehicule v : file) {
            somme += v.prix();
        }
        return somme;
    }
}
`,
  indices: ['Chaque constructeur commence par <code>super(nom);</code>, car Vehicule n\'a pas de constructeur vide.', 'La boucle : <code>for (Vehicule v : file) { somme += v.prix(); }</code>. Elle ne sait pas quel véhicule elle tient, et c\'est très bien.', 'Dans Moto : <code>return super.prix() / 2;</code>. Si le tarif de base change, la moto suit.'],
  explication: '<p>Voilà le <b>polymorphisme</b> : <code>v.prix()</code> exécute la version de la classe <b>réelle</b> de l\'objet. Ajouter demain une classe <code>Bus</code> ne changera pas une ligne de <code>total</code>. Avec des <code>instanceof</code>, il faudrait tout rouvrir.</p>',
  tests: [
    { nom: 'La file du matin', main: 'Vehicule[] file = { new Vehicule("polo"), new Camion("Volvo", 4), new Moto("Honda") };\nSystem.out.println(Peage.total(file));\nfor (Vehicule v : file) {\n    System.out.println(v.getNom() + " " + v.prix());\n}' },
    { nom: 'File vide, puis un nouveau type', membres: 'static class Velo extends Vehicule { Velo() { super("velo"); } public double prix() { return 0; } }\nstatic class Bus extends Vehicule { Bus() { super("bus"); } public double prix() { return 12.5; } }', main: 'System.out.println(Peage.total(new Vehicule[0]));\nSystem.out.println(Peage.total(new Vehicule[] { new Velo(), new Bus(), new Camion("DAF", 2) }));' },
    { nom: 'Sans instanceof', interdit: /instanceof|getClass/, message: 'Pas de instanceof : appelle simplement v.prix(), Java choisit la bonne version.' },
  ],
});
X.push({
  id: 'java-poly-quiz', niveau: 4, diff: 4, type: 'quiz', lang: 'java', titre: 'Type déclaré, type réel',
  consigne: R`<pre><code class="java">Personne p = new Pilote("Alonso", 43);
//  │              └── type RÉEL : décide quelle version de la méthode est exécutée
//  └── type DÉCLARÉ : décide ce que le compilateur te laisse appeler</code></pre>
<p><code>Pilote</code> hérite de <code>Personne</code>, redéfinit <code>toString</code> et ajoute <code>courirUnGp()</code>.</p>`,
  questions: [
    { q: 'Avec <code>p</code> ci-dessus, quelle méthode <code>toString</code> est exécutée par <code>System.out.println(p)</code> ?', choix: ['Celle de Personne', 'Celle de Pilote', 'Celle de Object'], bonne: 1, pourquoi: 'Le type réel décide : l\'objet est un Pilote, quelle que soit l\'étiquette de la variable.' },
    { q: 'Que donne <code>p.courirUnGp();</code> ?', choix: ['Erreur de compilation : Personne n\'a pas cette méthode', 'Ça marche, c\'est un Pilote', 'Une exception'], bonne: 0, pourquoi: 'Le compilateur ne connaît que le type déclaré. Il faut transtyper : <code>((Pilote) p).courirUnGp();</code>. Attention aux doubles parenthèses.' },
    { q: 'Quelles lignes compilent ?', choix: ['<code>Object o = new Pilote("A", 1);</code>', '<code>Pilote x = new Personne("A", 1);</code>', '<code>Personne y = new Pilote("A", 1);</code>'], bonne: [0, 2], pourquoi: 'Vers le haut : toujours. Un pilote est une personne et un object. L\'inverse est faux : une personne n\'est pas forcément un pilote.' },
    { q: 'Ce code compile. Que se passe-t-il à l\'exécution ?', code: 'Personne p = new Personne("bob", 26);\nPilote x = (Pilote) p;', choix: ['p devient un pilote', 'x vaut null', 'ClassCastException'], bonne: 2, pourquoi: 'Le transtypage ne transforme rien, il affirme. Ici l\'affirmation est fausse. Vérifie avant : <code>if (p instanceof Pilote pil) { … }</code>.' },
    { q: 'Que vaut <code>null instanceof Personne</code> ?', choix: ['false', 'true', 'NullPointerException'], bonne: 0, pourquoi: 'Toujours faux, et sans danger. C\'est pour cela qu\'<code>equals</code> n\'a pas besoin de tester <code>null</code> à part.' },
    { q: '<code>p.getClass().getName()</code> sur un Pilote rangé dans une variable Personne renvoie :', reponses: ['Pilote'], pourquoi: 'La classe réelle. Différence avec <code>instanceof</code> : <code>getClass()</code> ne reconnaît que la classe exacte, <code>instanceof</code> accepte aussi les filles.' },
  ],
  indices: ['Compilation : regarde le type à gauche. Exécution : regarde ce qui suit <code>new</code>.', 'Fille vers mère : automatique. Mère vers fille : il faut un cast, et il peut échouer.', '<code>instanceof</code> répond à « est-ce une sorte de… ? ».'],
  explication: '<p>Retiens la phrase : <b>le type déclaré autorise, le type réel choisit</b>. Elle répond à la moitié des questions de l\'examen.</p>',
});
const VF = J`
public class Voiture {
    private String modele;
    private Personne sonProprio;
    public Voiture(String modele) { this.modele = modele; }
    public String getModele() { return modele; }
    public Personne getSonProprio() { return sonProprio; }
    public void setSonProprio(Personne p) { sonProprio = p; }
}
// ===== Formule1.java =====
public class Formule1 extends Voiture {
    private String sponsor;
    public Formule1(String modele, String sponsor) { super(modele); this.sponsor = sponsor; }
    public String getSponsor() { return sponsor; }
}
`;
const PA = J`
// ===== Personne.java =====
public class Personne {
    private String nom;
    private Voiture saVoiture;
    public Personne(String nom) { this.nom = nom; }
    public String getNom() { return nom; }
    public Voiture getSaVoiture() { return saVoiture; }

    public boolean acheter(Voiture v) {
        if (saVoiture != null || v.getSonProprio() != null) return false;
        saVoiture = v;
        v.setSonProprio(this);
        System.out.println(nom + " achete " + v.getModele());
        return true;
    }
    public int vendre(Personne acheteur) {
        if (saVoiture == null) return -1;
        if (acheteur.saVoiture != null) return 0;
        Voiture v = saVoiture;
        saVoiture = null;
        acheteur.saVoiture = v;
        v.setSonProprio(acheteur);
        return 1;
    }
}
`;
X.push({
  id: 'java-acheter-pilote', niveau: 4, diff: 4, type: 'java', fichier: 'Pilote.java', titre: 'Séance 2 : à chacun sa catégorie',
  consigne: R`<p>« On ne mélange pas les torchons et les serviettes » : un pilote ne peut acheter qu'une <code>Formule1</code>. C'est la <b>piste 2</b> de l'étape 11 : redéfinir <code>acheter</code> dans <code>Pilote</code>.</p>
<ul><li>si <code>v</code> est une Formule1, laisse la méthode de la <b>mère</b> faire l'achat (elle vérifie déjà tout) et renvoie son résultat ;</li>
<li>sinon affiche <code>achat croise interdit</code> et renvoie <code>false</code>.</li></ul>
<p>N'écris pas une deuxième fois le code de l'achat.</p>`,
  prelude: VF + PA,
  exemple: { code: 'Pilote pil = new Pilote("Alonso");\npil.acheter(new Voiture("polo"));\npil.acheter(new Formule1("AMR25", "Aramco"));', sortie: 'achat croise interdit\nAlonso achete AMR25' },
  depart: J`
public class Pilote extends Personne {
    public Pilote(String nom) {
        super(nom);
    }

    @Override
    public boolean acheter(Voiture v) {
        return super.acheter(v);
    }
}
`,
  solution: J`
public class Pilote extends Personne {
    public Pilote(String nom) {
        super(nom);
    }

    @Override
    public boolean acheter(Voiture v) {
        if (v instanceof Formule1) {
            return super.acheter(v);
        }
        System.out.println("achat croise interdit");
        return false;
    }
}
`,
  indices: ['Le paramètre reste <code>Voiture v</code> : pour redéfinir, la signature doit être la même. Le polymorphisme permet d\'y recevoir une Formule1.', '<code>if (v instanceof Formule1)</code> pose la bonne question.', '<code>return super.acheter(v);</code> : on garde la réponse de la mère, car la voiture peut être déjà vendue.'],
  explication: '<p>Si tu écrivais <code>acheter(Formule1 f)</code>, ce serait une <b>surcharge</b> : <code>pil.acheter(new Voiture("polo"))</code> irait alors chercher la méthode de Personne, et l\'achat croisé passerait. <code>@Override</code> t\'aurait prévenu.</p><p>Il reste à interdire l\'achat d\'une Formule1 par une personne simple : un test dans <code>Personne.acheter</code>, avec <code>getClass()</code> (piste 1).</p>',
  tests: [
    { nom: 'Achats du pilote', main: 'Pilote pil = new Pilote("Alonso");\nSystem.out.println(pil.acheter(new Voiture("polo")));\nSystem.out.println(pil.getSaVoiture());\nFormule1 f = new Formule1("AMR25", "Aramco");\nSystem.out.println(pil.acheter(f));\nSystem.out.println(pil.getSaVoiture() == f);' },
    { nom: 'Formule1 déjà vendue', main: 'Formule1 f = new Formule1("AMR25", "Aramco");\nnew Pilote("Alonso").acheter(f);\nSystem.out.println(new Pilote("Stroll").acheter(f));' },
    { nom: 'Variable de type Personne', main: 'Personne p = new Pilote("Ocon");\nSystem.out.println(p.acheter(new Voiture("clio")));\nPersonne q = new Personne("bob");\nSystem.out.println(q.acheter(new Voiture("clio")));' },
    { nom: 'Réutiliser le code', requis: /super\s*\.\s*acheter\s*\(/, message: 'Appelle super.acheter(v) au lieu de réécrire l\'achat.' },
  ],
});
X.push({
  id: 'java-vendre-pilote', niveau: 4, diff: 4, type: 'java', fichier: 'Pilote.java', titre: 'Séance 2, étape 15 : vendre entre pilotes',
  consigne: R`<p>Le travail personnel du TP : un pilote ne peut vendre sa formule 1 qu'à <b>un pilote</b>. Redéfinis <code>vendre</code> dans <code>Pilote</code> :</p>
<ul><li>si l'acheteur n'est pas un pilote : affiche <code>vente croisee interdite</code> et renvoie <code>-2</code> ;</li><li>sinon, renvoie ce que donne la méthode de la mère.</li></ul>
<p>Ajoute aussi <code>String sponsor()</code> : le sponsor de sa formule 1, ou <code>"aucun"</code> s'il est à pied. La méthode <code>getSaVoiture()</code> renvoie une <code>Voiture</code> : il faudra la <b>transtyper</b>.</p>`,
  prelude: VF + PA,
  exemple: { code: 'Pilote a = new Pilote("Alonso"), o = new Pilote("Ocon");\na.acheter(new Formule1("AMR25", "Aramco"));\nSystem.out.println(a.vendre(new Personne("bob")));\nSystem.out.println(a.vendre(o));\nSystem.out.println(a.sponsor() + " " + o.sponsor());', sortie: 'Alonso achete AMR25\nvente croisee interdite\n-2\n1\naucun Aramco' },
  depart: J`
public class Pilote extends Personne {
    public Pilote(String nom) {
        super(nom);
    }

    // vendre et sponsor
}
`,
  solution: J`
public class Pilote extends Personne {
    public Pilote(String nom) {
        super(nom);
    }

    @Override
    public int vendre(Personne acheteur) {
        if (!(acheteur instanceof Pilote)) {
            System.out.println("vente croisee interdite");
            return -2;
        }
        return super.vendre(acheteur);
    }

    public String sponsor() {
        if (getSaVoiture() instanceof Formule1 f) {
            return f.getSponsor();
        }
        return "aucun";
    }
}
`,
  indices: ['« N\'est pas un pilote » s\'écrit <code>!(acheteur instanceof Pilote)</code>, avec des parenthèses.', '<code>getSaVoiture()</code> est héritée, tu peux l\'appeler directement. Elle renvoie <code>null</code> s\'il est à pied.', '<code>if (getSaVoiture() instanceof Formule1 f) { return f.getSponsor(); }</code> teste et transtype en une fois. Version classique : <code>((Formule1) getSaVoiture()).getSponsor()</code>.'],
  explication: '<p><code>instanceof</code> est faux pour <code>null</code> : le cas « à pied » est traité sans ligne supplémentaire.</p><p>Il reste l\'autre sens : interdire à une personne simple de vendre à un pilote, dans <code>Personne.vendre</code>.</p>',
  tests: [
    { nom: 'Ventes', main: 'Pilote a = new Pilote("Alonso"), o = new Pilote("Ocon");\na.acheter(new Formule1("AMR25", "Aramco"));\nPersonne bob = new Personne("bob");\nSystem.out.println(a.vendre(bob));\nSystem.out.println(bob.getSaVoiture());\nSystem.out.println(a.vendre(o));\nSystem.out.println(a.vendre(o));' },
    { nom: 'Sponsor', main: 'Pilote a = new Pilote("Alonso"), o = new Pilote("Ocon");\nSystem.out.println(a.sponsor());\na.acheter(new Formule1("AMR25", "Aramco"));\nSystem.out.println(a.sponsor());\na.vendre(o);\nSystem.out.println(a.sponsor() + " " + o.sponsor());' },
    { nom: 'Acheteur déjà équipé', main: 'Pilote a = new Pilote("Alonso"), o = new Pilote("Ocon");\na.acheter(new Formule1("AMR25", "Aramco"));\no.acheter(new Formule1("VF25", "MoneyGram"));\nSystem.out.println(a.vendre(o));\nSystem.out.println(a.sponsor() + " " + o.sponsor());' },
  ],
});
})(typeof window !== 'undefined' ? window : globalThis);
