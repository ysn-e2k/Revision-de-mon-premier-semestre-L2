/* Exercices de Java : niveaux 6 à 10 */
(function (G) {
const R = (s, ...v) => String.raw(s, ...v).replace(/\$\\\{/g, '${').replace(/\\`/g, '`');
const J = (s, ...v) => R(s, ...v).replace(/^\n/, '');
const X = G.EXOS.java.exos;

/* ======================= Niveau 6 : abstrait et interfaces ======================= */
X.push({
  id: 'java-abstract-quiz', niveau: 5, diff: 2, type: 'quiz', lang: 'java', titre: 'Classe abstraite ou interface ?',
  consigne: R`<div class="scroll"><table class="procs"><tr><th></th><th>Classe abstraite</th><th>Interface</th></tr><tr><td>Mot-clé</td><td><code>abstract class</code></td><td><code>interface</code></td></tr><tr><td>Utilisation</td><td><code>extends</code> (une seule)</td><td><code>implements</code> (autant qu'on veut)</td></tr><tr><td>Attributs</td><td>tous</td><td>seulement des constantes</td></tr><tr><td>Méthodes</td><td>écrites ou abstraites</td><td>abstraites (sauf <code>default</code>)</td></tr><tr><td><code>new</code> possible ?</td><td>non</td><td>non</td></tr></table></div>
<p>Une méthode <b>abstraite</b> n'a pas de corps : elle finit par <code>;</code> et oblige les classes filles à l'écrire.</p>`,
  questions: [
    { q: 'Quelle déclaration de méthode abstraite est correcte ?', choix: ['<code>public abstract int embarquer(int n) { }</code>', '<code>public abstract int embarquer(int n);</code>', '<code>public int abstract embarquer(int n);</code>'], bonne: 1, pourquoi: 'Pas d\'accolades, même vides : « abstract methods cannot have a body ».' },
    { q: 'La classe <code>Forme</code> est abstraite. Quelles lignes compilent ?', choix: ['<code>Forme f = new Forme();</code>', '<code>Forme f = new Cercle(2);</code>', '<code>Forme[] t = new Forme[10];</code>'], bonne: [1, 2], pourquoi: 'On ne peut pas créer une Forme, mais on peut déclarer des variables et des tableaux de ce type. Le tableau ne crée aucune forme, seulement 10 cases à null.' },
    { q: 'Une classe hérite d\'une classe abstraite mais n\'écrit pas toutes les méthodes abstraites. Que se passe-t-il ?', choix: ['Erreur, sauf si elle est elle-même déclarée abstract', 'Les méthodes manquantes ne font rien', 'Erreur à l\'exécution'], bonne: 0, pourquoi: '« Voiture is not abstract and does not override abstract method… ». IntelliJ propose de les créer : ampoule rouge, implement methods.' },
    { q: 'Quel en-tête est correct ?', choix: ['<code>class Voiture extends MoyenDeTransport, Reparable</code>', '<code>class Voiture implements Reparable extends MoyenDeTransport</code>', '<code>class Voiture extends MoyenDeTransport implements Reparable, Taxable</code>'], bonne: 2, pourquoi: '<code>extends</code> d\'abord, avec une seule classe, puis <code>implements</code> avec la liste des interfaces.' },
    { q: 'À quoi sert une classe qu\'on ne peut pas instancier ?', choix: ['À rien', 'À factoriser ce qui est commun et à imposer des méthodes aux filles', 'À aller plus vite'], bonne: 1, pourquoi: 'Un « moyen de transport » tout court n\'existe pas, mais tous ont des places. Les filles héritent du commun et complètent le reste.' },
  ],
  indices: ['Abstrait = incomplet. On ne fabrique pas un objet incomplet.', 'Type déclaré et type réel : seul le type réel (après <code>new</code>) doit être concret.', '<code>extends</code> une mère, <code>implements</code> des contrats.'],
  explication: '<p>Pour choisir : une <b>classe abstraite</b> dit ce que l\'objet <b>est</b> (une voiture est un moyen de transport). Une <b>interface</b> dit ce qu\'il <b>sait faire</b> (il est réparable, comparable, cliquable).</p>',
});
X.push({
  id: 'java-forme', niveau: 5, diff: 3, type: 'java', fichier: 'Formes.java', titre: 'Cercles et rectangles',
  consigne: R`<p>La classe abstraite <code>Forme</code> existe. Écris, dans le même fichier :</p>
<ul><li><code>Cercle</code> : constructeur <code>Cercle(double rayon)</code>, aire π × r² (<code>Math.PI</code>) ;</li><li><code>Rectangle</code> : constructeur <code>Rectangle(double l, double h)</code>, aire l × h ;</li>
<li><code>Formes</code> avec <code>static Forme plusGrande(Forme[] t)</code> : la forme de plus grande aire, ou <code>null</code> si le tableau est vide.</li></ul>`,
  prelude: J`
public abstract class Forme {
    private String nom;
    public Forme(String nom) { this.nom = nom; }
    public abstract double aire();
    @Override
    public String toString() { return nom + " d'aire " + Math.round(aire() * 100) / 100.0; }
}
`,
  exemple: { code: 'Forme[] t = { new Rectangle(2, 3), new Cercle(1.5), new Rectangle(1, 1) };\nSystem.out.println(t[0]);\nSystem.out.println(Formes.plusGrande(t));', sortie: 'rectangle d\'aire 6.0\ncercle d\'aire 7.07' },
  depart: J`
// le nom à donner à la mère : "cercle" ou "rectangle"

public class Formes {
    public static Forme plusGrande(Forme[] t) {
        return null;
    }
}
`,
  solution: J`
class Cercle extends Forme {
    private double rayon;

    public Cercle(double rayon) {
        super("cercle");
        this.rayon = rayon;
    }

    @Override
    public double aire() {
        return Math.PI * rayon * rayon;
    }
}

class Rectangle extends Forme {
    private double l, h;

    public Rectangle(double l, double h) {
        super("rectangle");
        this.l = l;
        this.h = h;
    }

    @Override
    public double aire() {
        return l * h;
    }
}

public class Formes {
    public static Forme plusGrande(Forme[] t) {
        Forme meilleure = null;
        for (Forme f : t) {
            if (meilleure == null || f.aire() > meilleure.aire()) {
                meilleure = f;
            }
        }
        return meilleure;
    }
}
`,
  indices: ['Une classe abstraite a quand même un constructeur : appelle-le avec <code>super("cercle");</code>.', 'L\'aire s\'écrit <code>public double aire()</code>, sans le mot <code>abstract</code>.', 'Le champion : pars de <code>null</code>, et remplace-le si <code>meilleure == null || f.aire() &gt; meilleure.aire()</code>.'],
  explication: '<p><code>toString</code> est écrite une seule fois, dans <code>Forme</code>, et appelle <code>aire()</code> sans savoir laquelle sera exécutée. Une classe abstraite peut donc utiliser des méthodes qu\'elle n\'a pas encore écrites.</p>',
  tests: [
    { nom: 'Les aires', main: 'System.out.println(new Cercle(1));\nSystem.out.println(new Rectangle(2, 3.5));\nForme f = new Cercle(10);\nSystem.out.println(f.aire() > 314 && f.aire() < 315);' },
    { nom: 'La plus grande', main: 'Forme[] t = { new Rectangle(2, 3), new Cercle(1.5), new Rectangle(1, 1) };\nSystem.out.println(Formes.plusGrande(t));\nSystem.out.println(Formes.plusGrande(new Forme[] { new Rectangle(1, 1) }));\nSystem.out.println(Formes.plusGrande(new Forme[0]));' },
  ],
});
X.push({
  id: 'java-embarquer', niveau: 5, diff: 3, type: 'java', fichier: 'Voiture.java', titre: 'Séance 2 : embarquer et débarquer',
  consigne: R`<p>Écris <code>Voiture extends MoyenDeTransport</code>, avec un constructeur <code>Voiture(int nombrePlaces)</code>.</p>
<ul><li><code>int embarquer(int n)</code> : fait monter autant de personnes que possible, et renvoie le nombre de personnes <b>restées dehors</b> (0 si tout le monde est monté) ;</li>
<li><code>int debarquer(int n)</code> : fait descendre autant de personnes que possible, et renvoie ce qu'il manquait (0 si tout va bien).</li></ul>
<p>Les attributs de la mère sont <code>protected</code> : tu peux les utiliser directement.</p>`,
  prelude: J`
public abstract class MoyenDeTransport {
    protected int nombreDePlacesMaxi;
    protected int nombreDePlacesOccupees;      // 0 au départ
    public MoyenDeTransport(int max) { nombreDePlacesMaxi = max; }
    public void augmenterCapacite(int n) { nombreDePlacesMaxi += n; }
    public int getOccupees() { return nombreDePlacesOccupees; }
    public abstract int embarquer(int n);
    public abstract int debarquer(int n);
}
`,
  exemple: { code: 'Voiture v = new Voiture(5);\nSystem.out.println(v.embarquer(3));   // 3 montent\nSystem.out.println(v.embarquer(4));   // 2 montent, 2 restent dehors\nSystem.out.println(v.getOccupees());', sortie: '0\n2\n5' },
  depart: J`
public class Voiture extends MoyenDeTransport {

}
`,
  solution: J`
public class Voiture extends MoyenDeTransport {
    public Voiture(int nombrePlaces) {
        super(nombrePlaces);
    }

    @Override
    public int embarquer(int n) {
        int libres = nombreDePlacesMaxi - nombreDePlacesOccupees;
        int montent = Math.min(n, libres);
        nombreDePlacesOccupees += montent;
        return n - montent;
    }

    @Override
    public int debarquer(int n) {
        int descendent = Math.min(n, nombreDePlacesOccupees);
        nombreDePlacesOccupees -= descendent;
        return n - descendent;
    }
}
`,
  indices: ['Calcule d\'abord le nombre de places libres.', '<code>Math.min(n, libres)</code> personnes peuvent monter. Les autres restent dehors : <code>n - montent</code>.', 'Même idée pour débarquer, avec le nombre de personnes présentes à la place des places libres.'],
  explication: '<p>Attention, le corrigé distribué en cours renvoie <code>nombreDePlacesMaxi - nombreDePlacesOccupees</code>, c\'est-à-dire le nombre de places qui <b>restaient</b>, et non le nombre de personnes restées dehors comme l\'annonce son commentaire. Avec 3 présents, 5 places et 4 arrivants, les deux valent 2, ce qui cache l\'erreur ; avec 6 arrivants, la bonne réponse est 4.</p>',
  tests: [
    { nom: 'Embarquer', main: 'Voiture v = new Voiture(5);\nSystem.out.println(v.embarquer(3) + " " + v.getOccupees());\nSystem.out.println(v.embarquer(6) + " " + v.getOccupees());\nSystem.out.println(v.embarquer(1) + " " + v.getOccupees());\nv.augmenterCapacite(2);\nSystem.out.println(v.embarquer(2) + " " + v.getOccupees());' },
    { nom: 'Débarquer', main: 'MoyenDeTransport m = new Voiture(7);\nm.embarquer(4);\nSystem.out.println(m.debarquer(1) + " " + m.getOccupees());\nSystem.out.println(m.debarquer(10) + " " + m.getOccupees());\nSystem.out.println(m.debarquer(0) + " " + m.getOccupees());' },
  ],
});
X.push({
  id: 'java-reparable', niveau: 5, diff: 3, type: 'java', fichier: 'Voiture.java', titre: 'Séance 2 : Reparable et Taxable',
  consigne: R`<p>Une voiture sait être réparée <b>et</b> taxée : deux interfaces. Écris la classe <code>Voiture</code> (constructeur <code>Voiture(int puissance)</code>) qui implémente les deux :</p>
<ul><li><code>changerLesPneus(int nbMinutes, double prixMinute)</code> : le prix du temps passé, <b>augmenté de la TVA</b> (<code>TVA</code> est la constante de l'interface, en pourcentage) ;</li>
<li><code>taxe()</code> : 2 € par cheval jusqu'à 100 chevaux, 5 € pour <b>chaque cheval au-delà</b>.</li></ul>`,
  prelude: J`
public interface Reparable {
    double TVA = 20.0;                  // implicitement public static final
    double changerLesPneus(int nbMinutes, double prixMinute);
}
// ===== Taxable.java =====
public interface Taxable {
    double taxe();
}
`,
  exemple: { code: 'Voiture v = new Voiture(110);\nSystem.out.println(v.changerLesPneus(30, 2));\nSystem.out.println(v.taxe());', sortie: '72.0\n250.0' },
  depart: J`
public class Voiture {
    private int puissance;

    public Voiture(int puissance) {
        this.puissance = puissance;
    }
}
`,
  solution: J`
public class Voiture implements Reparable, Taxable {
    private int puissance;

    public Voiture(int puissance) {
        this.puissance = puissance;
    }

    @Override
    public double changerLesPneus(int nbMinutes, double prixMinute) {
        return nbMinutes * prixMinute * (1 + TVA / 100);
    }

    @Override
    public double taxe() {
        if (puissance <= 100) {
            return 2 * puissance;
        }
        return 200 + 5 * (puissance - 100);
    }
}
`,
  indices: ['<code>public class Voiture implements Reparable, Taxable</code>', 'Les méthodes d\'une interface sont publiques : écris <code>public</code> dans ta classe, sinon « attempting to assign weaker access privileges ».', '<code>TVA</code> est héritée de l\'interface, utilise-la telle quelle : <code>(1 + TVA / 100)</code>.'],
  explication: '<p>Une interface est un <b>type</b> : <code>Taxable t = new Voiture(110);</code> est correct, et <code>t.taxe()</code> marche. Le Trésor public n\'a pas besoin de savoir que c\'est une voiture, seulement que c\'est taxable.</p>',
  tests: [
    { nom: 'Réparation', main: 'Reparable r = new Voiture(90);\nSystem.out.println(r.changerLesPneus(30, 2));\nSystem.out.println(r.changerLesPneus(0, 2));\nSystem.out.println(r.changerLesPneus(10, 1.5));' },
    { nom: 'Taxe', main: 'Taxable[] t = { new Voiture(75), new Voiture(100), new Voiture(110) };\nfor (Taxable x : t) {\n    System.out.println(x.taxe());\n}' },
    { nom: 'Les deux types', main: 'Voiture v = new Voiture(60);\nSystem.out.println(v instanceof Reparable);\nSystem.out.println(v instanceof Taxable);\nSystem.out.println(Reparable.TVA);' },
  ],
});
X.push({
  id: 'java-comparable', niveau: 5, diff: 3, type: 'java', fichier: 'Personne.java', titre: 'Rendre des objets comparables',
  consigne: R`<p><code>Collections.sort(liste)</code> sait trier n'importe quels objets, à condition qu'ils implémentent l'interface <code>Comparable</code>, c'est-à-dire la méthode :</p>
<pre><code class="java">public int compareTo(Personne autre)
// négatif : je passe avant ; 0 : pareil ; positif : je passe après</code></pre>
<p>Rends <code>Personne</code> comparable : par <b>âge croissant</b>, et à âge égal par <b>nom alphabétique</b>.</p>`,
  exemple: { code: 'ArrayList<Personne> l = new ArrayList<>();\nl.add(new Personne("lea", 30));\nl.add(new Personne("bob", 26));\nl.add(new Personne("alice", 30));\nCollections.sort(l);\nSystem.out.println(l);', sortie: '[bob(26), alice(30), lea(30)]' },
  depart: J`
public class Personne {
    private String nom;
    private int age;

    public Personne(String nom, int age) {
        this.nom = nom;
        this.age = age;
    }

    @Override
    public String toString() {
        return nom + "(" + age + ")";
    }
}
`,
  solution: J`
public class Personne implements Comparable<Personne> {
    private String nom;
    private int age;

    public Personne(String nom, int age) {
        this.nom = nom;
        this.age = age;
    }

    @Override
    public int compareTo(Personne autre) {
        if (age != autre.age) {
            return age - autre.age;
        }
        return nom.compareTo(autre.nom);
    }

    @Override
    public String toString() {
        return nom + "(" + age + ")";
    }
}
`,
  indices: ['En-tête : <code>public class Personne implements Comparable&lt;Personne&gt;</code>.', 'Pour un ordre croissant sur des entiers, <code>return age - autre.age;</code> donne le bon signe.', '<code>String</code> est déjà comparable : <code>nom.compareTo(autre.nom)</code>.'],
  explication: '<p>L\'ordre est dans la classe, le tri est dans la bibliothèque : chacun son travail. <code>TreeSet</code> et <code>TreeMap</code> utilisent le même <code>compareTo</code>, et considèrent deux objets comme identiques s\'il renvoie 0.</p><p>L\'ordre des <code>String</code> suit les codes des caractères : <code>"Zoé"</code> passe avant <code>"alice"</code>, car les majuscules sont devant.</p>',
  tests: [
    { nom: 'Trier une liste', main: 'ArrayList<Personne> l = new ArrayList<>();\nl.add(new Personne("lea", 30));\nl.add(new Personne("bob", 26));\nl.add(new Personne("alice", 30));\nl.add(new Personne("zoe", 5));\nCollections.sort(l);\nSystem.out.println(l);' },
    { nom: 'Le signe du résultat', main: 'Personne a = new Personne("a", 10), b = new Personne("b", 12), c = new Personne("b", 10);\nSystem.out.println(a.compareTo(b) < 0);\nSystem.out.println(b.compareTo(a) > 0);\nSystem.out.println(a.compareTo(c) < 0);\nSystem.out.println(a.compareTo(new Personne("a", 10)) == 0);' },
    { nom: 'Dans un TreeSet', main: 'TreeSet<Personne> s = new TreeSet<>();\ns.add(new Personne("lea", 30));\ns.add(new Personne("bob", 26));\ns.add(new Personne("lea", 30));\nSystem.out.println(s.size() + " " + s.first());' },
  ],
});
X.push({
  id: 'java-final-quiz', niveau: 5, diff: 3, type: 'quiz', lang: 'java', titre: 'final, visibilités et paquetages',
  consigne: R`<div class="scroll"><table class="procs"><tr><th>Visible depuis…</th><th>la classe</th><th>le même paquetage</th><th>une fille ailleurs</th><th>partout</th></tr><tr><td><code>public</code></td><td>oui</td><td>oui</td><td>oui</td><td>oui</td></tr><tr><td><code>protected</code></td><td>oui</td><td>oui</td><td>oui</td><td>non</td></tr><tr><td>(rien)</td><td>oui</td><td>oui</td><td>non</td><td>non</td></tr><tr><td><code>private</code></td><td>oui</td><td>non</td><td>non</td><td>non</td></tr></table></div>
<p>Un <b>paquetage</b> est un dossier de classes : <code>package model;</code> en première ligne, dans <code>model/Joueur.java</code>.</p>`,
  questions: [
    { q: 'Que veut dire <code>final</code> devant une <b>méthode</b> ?', choix: ['Elle ne peut pas être redéfinie par une classe fille', 'Elle ne peut être appelée qu\'une fois', 'Elle ne renvoie rien'], bonne: 0, pourquoi: 'C\'est l\'étape 14 de la séance 2 : <code>final acheter()</code> dans Personne empêche celle de Pilote de compiler.' },
    { q: 'Et devant une <b>classe</b> ?', choix: ['On ne peut pas l\'instancier', 'On ne peut pas en hériter', 'Elle n\'a qu\'un objet'], bonne: 1, pourquoi: 'Exemple : <code>String</code> est final. Ne pas confondre avec <code>abstract</code>, qui interdit <code>new</code>.' },
    { q: 'Ce code compile-t-il ?', code: 'final Personne p = new Personne("bob", 26);\np.setAge(27);', choix: ['Non, p est constante', 'Oui : c\'est l\'adresse qui est constante, pas l\'objet'], bonne: 1, pourquoi: '<code>p = new Personne(…)</code> serait refusé, mais l\'objet lui-même peut changer.' },
    { q: 'L\'attribut <code>int age;</code> (sans mot de visibilité) d\'une classe du paquetage <code>model</code> est lisible dans <code>Main</code>, qui n\'est dans aucun paquetage. Vrai ?', choix: ['Oui, il n\'est pas private', 'Non : sans mot-clé, il est réservé au paquetage model'], bonne: 1, pourquoi: 'C\'est la question 11 de l\'examen. L\'absence de mot-clé ne veut <b>pas</b> dire public.' },
    { q: 'Pour utiliser <code>ArrayList</code>, quelle ligne faut-il en haut du fichier ?', reponses: ['import java.util.ArrayList;', 'import java.util.*;', 'import java.util.ArrayList', 'import java.util.*'], pourquoi: 'Seul <code>java.lang</code> (String, Math, System…) est importé d\'office. L\'ordre du fichier : <code>package</code>, puis les <code>import</code>, puis la classe.' },
    { q: 'Dans quel ordre doit-on écrire ces mots pour une constante publique ?', choix: ['<code>public static final double TVA = 20;</code>', '<code>double public TVA final = 20;</code>', '<code>final TVA = 20;</code>'], bonne: 0, pourquoi: 'Visibilité, static, final, type, NOM. Elle s\'utilise ensuite par le nom de la classe : <code>Facture.TVA</code>.' },
  ],
  indices: ['<code>final</code> = « ne changera plus » : la valeur, la redéfinition ou l\'héritage selon l\'endroit.', 'Du plus fermé au plus ouvert : private, (rien), protected, public.', 'Une classe sans <code>package</code> est dans le paquetage « par défaut », différent de <code>model</code>.'],
  explication: '<p>Habitude saine : attributs <code>private</code>, méthodes utiles aux autres <code>public</code>, et <code>protected</code> seulement quand une classe fille en a vraiment besoin.</p>',
});

/* ======================= Niveau 7 : exceptions et saisies ======================= */
const ES = J`
// la classe ES du cours : lire au clavier
public class ES {
    private static java.io.BufferedReader clavier =
        new java.io.BufferedReader(new java.io.InputStreamReader(System.in));

    public static String lireChaine(String message) {
        System.out.print(message + " : ");
        try {
            return clavier.readLine();
        } catch (java.io.IOException e) {
            return "";
        }
    }
    public static int lireEntier(String message) {
        return Integer.parseInt(lireChaine(message).trim());
    }
    public static double lireDouble(String message) {
        return Double.parseDouble(lireChaine(message).trim());
    }
}
`;
X.push({
  id: 'java-exception-quiz', niveau: 6, diff: 3, type: 'quiz', lang: 'java', titre: 'try, catch, finally',
  consigne: R`<pre><code class="java">try {
    // instructions qui peuvent échouer
} catch (ArithmeticException e) {     // du plus précis…
    System.out.println("calcul impossible");
} catch (Exception e) {               // …au plus général, toujours en dernier
    System.out.println("autre problème : " + e.getMessage());
} finally {
    // exécuté dans tous les cas (facultatif)
}</code></pre>
<p>Dès qu'une exception est levée, la suite du <code>try</code> est <b>sautée</b>. Si aucun <code>catch</code> ne convient, elle remonte à la méthode appelante, et arrête le programme si personne ne l'attrape.</p>`,
  questions: [
    { q: 'Qu\'affiche ce code ?', code: 'try {\n    System.out.print("A");\n    int x = 1 / 0;\n    System.out.print("B");\n} catch (ArithmeticException e) {\n    System.out.print("C");\n} finally {\n    System.out.print("D");\n}\nSystem.out.print("E");', reponses: ['ACDE'], pourquoi: 'B est sauté. Le programme continue normalement après le bloc : E est affiché.' },
    { q: 'Et si on remplace <code>1 / 0</code> par <code>1 / 1</code> ?', reponses: ['ABDE'], pourquoi: 'Aucune exception : le catch est ignoré, mais <code>finally</code> a toujours lieu.' },
    { q: 'Pourquoi ce code ne compile-t-il pas ?', code: 'try {\n    calculer();\n} catch (Exception e) {\n    …\n} catch (ArithmeticException e) {\n    …\n}', choix: ['On ne peut mettre qu\'un catch', 'Le deuxième catch ne servirait jamais : Exception a déjà tout attrapé', 'Il manque finally'], bonne: 1, pourquoi: '« exception ArithmeticException has already been caught ». Les classes filles d\'abord, la mère en voiture-balai.' },
    { q: 'Quelle différence entre <code>throw</code> et <code>throws</code> ?', choix: ['Aucune', '<code>throw</code> lance une exception, <code>throws</code> annonce dans l\'en-tête que la méthode peut en laisser passer une', '<code>throws</code> en lance plusieurs'], bonne: 1, pourquoi: '<code>throw new MonException();</code> dans le corps, <code>public int calculer() throws MonException</code> dans l\'en-tête.' },
    { q: 'Quelles exceptions le compilateur t\'<b>oblige</b> à traiter (catch ou throws) ?', choix: ['Les <code>IOException</code>', 'Les <code>NullPointerException</code>', 'Celles que tu crées avec <code>extends Exception</code>', 'Les <code>ArithmeticException</code>'], bonne: [0, 2], pourquoi: 'Les filles de <code>RuntimeException</code> (null, division par zéro, index, cast) sont des erreurs de programmation : pas d\'obligation. Les autres sont « vérifiées » (checked).' },
    { q: 'Que penser de <code>catch (Exception e) { }</code> vide ?', choix: ['C\'est la bonne façon d\'éviter les plantages', 'C\'est une erreur de compilation', 'L\'erreur est cachée : le programme continue avec des données fausses'], bonne: 2, pourquoi: 'Affiche au moins <code>e.getMessage()</code>, ou <code>e.printStackTrace()</code> pour savoir d\'où ça vient.' },
  ],
  indices: ['Suis le code instruction par instruction, et saute au <code>catch</code> au moment exact où l\'erreur arrive.', '<code>catch (Exception e)</code> attrape aussi toutes les classes filles : c\'est du polymorphisme.', '<code>throw</code> agit, <code>throws</code> prévient.'],
  explication: '<p>Une exception est un <b>objet</b>, créé avec <code>new</code>, qui hérite d\'<code>Exception</code>. Elle transporte un message et la liste des appels en cours (la trace).</p>',
});
X.push({
  id: 'java-fraction', niveau: 6, diff: 2, type: 'java', fichier: 'Calcul.java', titre: 'Séance 3 : attraper la division par zéro',
  consigne: R`<p><code>Fraction.calculer()</code> divise le numérateur par le dénominateur. Si le dénominateur vaut 0, Java lève une <code>ArithmeticException</code>.</p>
<p>Écris <code>static String essayer(Fraction f)</code> qui renvoie <code>"resultat : 3"</code>, ou <code>"division par zero impossible"</code> si l'exception est levée. Utilise <code>try</code> et <code>catch</code>, pas un <code>if</code>.</p>`,
  prelude: J`
public class Fraction {
    private int num, deno;
    public Fraction(int num, int deno) { this.num = num; this.deno = deno; }
    public int calculer() { return num / deno; }
}
`,
  exemple: { code: 'System.out.println(Calcul.essayer(new Fraction(7, 2)));\nSystem.out.println(Calcul.essayer(new Fraction(7, 0)));\nSystem.out.println("le programme continue");', sortie: 'resultat : 3\ndivision par zero impossible\nle programme continue' },
  depart: J`
public class Calcul {
    public static String essayer(Fraction f) {
        return "resultat : " + f.calculer();
    }
}
`,
  solution: J`
public class Calcul {
    public static String essayer(Fraction f) {
        try {
            return "resultat : " + f.calculer();
        } catch (ArithmeticException e) {
            return "division par zero impossible";
        }
    }
}
`,
  indices: ['Place la ligne qui peut échouer dans <code>try { … }</code>.', 'Le bloc suivant : <code>catch (ArithmeticException e) { return "…"; }</code>', 'Un <code>return</code> dans chaque bloc : la méthode renvoie toujours quelque chose.'],
  explication: '<p>L\'exception est née dans <code>Fraction.calculer</code>, qui ne l\'attrape pas. Elle remonte donc à la méthode appelante : c\'est là que se trouve le <code>catch</code>.</p><p>Avec des <code>double</code>, pas d\'exception : <code>7.0 / 0</code> donne <code>Infinity</code>.</p>',
  tests: [
    { nom: 'Division possible', main: 'System.out.println(Calcul.essayer(new Fraction(7, 2)));\nSystem.out.println(Calcul.essayer(new Fraction(0, 5)));' },
    { nom: 'Division par zéro', main: 'System.out.println(Calcul.essayer(new Fraction(7, 0)));\nSystem.out.println("le programme continue");' },
    { nom: 'try et catch', requis: /try\s*\{[\s\S]*\}\s*catch\s*\(/, message: 'Utilise un bloc try { … } catch (ArithmeticException e) { … }.' },
  ],
});
X.push({
  id: 'java-monexception', niveau: 6, diff: 3, type: 'java', fichier: 'Compte.java', titre: 'Créer sa propre exception',
  consigne: R`<p>Dans le même fichier, écris :</p>
<ol><li><code>SoldeException extends Exception</code>, avec un constructeur <code>SoldeException(double manque)</code> qui donne à la mère le message <code>"il manque 20.0 euros"</code> ;</li>
<li>la méthode <code>void retirer(double somme) throws SoldeException</code> de <code>Compte</code> : si le solde est insuffisant, elle <b>lance</b> l'exception et ne retire rien.</li></ol>
<p><code>super(message)</code> range le message dans l'exception ; <code>e.getMessage()</code> le relit.</p>`,
  exemple: { code: 'Compte c = new Compte(100);\ntry {\n    c.retirer(30);\n    System.out.println(c.getSolde());\n    c.retirer(90);\n    System.out.println("jamais affiche");\n} catch (SoldeException e) {\n    System.out.println("Refus : " + e.getMessage());\n}\nSystem.out.println(c.getSolde());', sortie: '70.0\nRefus : il manque 20.0 euros\n70.0' },
  depart: J`
class SoldeException {

}

public class Compte {
    private double solde;

    public Compte(double solde) {
        this.solde = solde;
    }

    public double getSolde() {
        return solde;
    }

    public void retirer(double somme) {
        solde -= somme;
    }
}
`,
  solution: J`
class SoldeException extends Exception {
    public SoldeException(double manque) {
        super("il manque " + manque + " euros");
    }
}

public class Compte {
    private double solde;

    public Compte(double solde) {
        this.solde = solde;
    }

    public double getSolde() {
        return solde;
    }

    public void retirer(double somme) throws SoldeException {
        if (somme > solde) {
            throw new SoldeException(somme - solde);
        }
        solde -= somme;
    }
}
`,
  indices: ['Une exception est une classe ordinaire : <code>class SoldeException extends Exception</code>, avec un constructeur qui appelle <code>super("…")</code>.', '<code>throw new SoldeException(somme - solde);</code> arrête la méthode sur-le-champ, comme un <code>return</code>.', 'Si tu oublies <code>throws SoldeException</code> dans l\'en-tête : « unreported exception SoldeException; must be caught or declared to be thrown ».'],
  explication: '<p>Renvoyer <code>false</code>, comme dans <code>donnerArgent</code>, peut être ignoré par distraction. Une exception vérifiée, non : le compilateur oblige l\'appelant à s\'en occuper. Et elle peut transporter des détails, comme la somme qui manque.</p>',
  tests: [
    { nom: 'Retrait accepté puis refusé', main: 'Compte c = new Compte(100);\ntry {\n    c.retirer(30);\n    System.out.println(c.getSolde());\n    c.retirer(90);\n    System.out.println("jamais affiche");\n} catch (SoldeException e) {\n    System.out.println("Refus : " + e.getMessage());\n}\nSystem.out.println(c.getSolde());' },
    { nom: 'Vider le compte', main: 'Compte c = new Compte(50);\nc.retirer(50);\nSystem.out.println(c.getSolde());' },
    { nom: 'C\'est une Exception', main: 'Exception e = new SoldeException(12.5);\nSystem.out.println(e.getMessage());' },
  ],
});
X.push({
  id: 'java-saisie', niveau: 6, diff: 3, type: 'java', fichier: 'Clavier.java', titre: 'Séance 3 : une saisie qui ne plante pas',
  consigne: R`<p><code>Integer.parseInt("abc")</code> lève une <code>NumberFormatException</code>. Écris <code>static int lireEntre(String message, int min, int max)</code> :</p>
<ul><li>demande une ligne avec <code>ES.lireChaine(message)</code> ;</li>
<li>si ce n'est pas un entier : affiche <code>Ce n'est pas un nombre</code> et recommence ;</li>
<li>s'il n'est pas entre <code>min</code> et <code>max</code> inclus : affiche <code>Entre 1 et 10 !</code> (avec les vraies bornes) et recommence ;</li>
<li>sinon, renvoie-le.</li></ul>`,
  prelude: ES,
  exemple: { avant: 'Si l\'utilisateur tape <code>abc</code>, puis <code>42</code>, puis <code>7</code> :', sortie: 'Ton choix : Ce n\'est pas un nombre\nTon choix : Entre 1 et 10 !\nTon choix : ok 7', note: 'Ce que l\'utilisateur tape n\'apparaît pas dans la sortie du test.' },
  depart: J`
public class Clavier {
    public static int lireEntre(String message, int min, int max) {
        String ligne = ES.lireChaine(message);
        return Integer.parseInt(ligne);
    }
}
`,
  solution: J`
public class Clavier {
    public static int lireEntre(String message, int min, int max) {
        while (true) {
            String ligne = ES.lireChaine(message);
            try {
                int n = Integer.parseInt(ligne.trim());
                if (n >= min && n <= max) {
                    return n;
                }
                System.out.println("Entre " + min + " et " + max + " !");
            } catch (NumberFormatException e) {
                System.out.println("Ce n'est pas un nombre");
            }
        }
    }
}
`,
  indices: ['Une boucle <code>while (true)</code> qui se termine par le <code>return</code> quand tout va bien.', 'Le <code>try</code> est <b>dans</b> la boucle : après une erreur, on repart au début de la boucle.', 'Dans le <code>try</code> : convertis, teste les bornes, <code>return n;</code>. Le message des bornes est juste après le <code>if</code>.'],
  explication: '<p>Si le <code>try</code> entourait la boucle, la première erreur ferait sortir de la boucle. L\'endroit du <code>try</code> décide de ce qui est recommencé.</p><p>La classe <code>ES</code> du cours quitte le programme (<code>System.exit(1)</code>) à la première faute de frappe : cette méthode est une bien meilleure idée.</p>',
  tests: [
    { nom: 'Trois essais', stdin: 'abc\n42\n7\n', main: 'System.out.println("ok " + Clavier.lireEntre("Ton choix", 1, 10));' },
    { nom: 'Du premier coup, aux bornes', stdin: '1\n10\n', main: 'System.out.println("ok " + Clavier.lireEntre("Ton choix", 1, 10));\nSystem.out.println("ok " + Clavier.lireEntre("Encore", 1, 10));' },
    { nom: 'Décimal, vide, négatif', stdin: '3.5\n\n-2\n0\n', main: 'System.out.println("ok " + Clavier.lireEntre("Case", 0, 8));' },
  ],
});
X.push({
  id: 'java-mystere', niveau: 6, diff: 3, type: 'java', classe: 'Mystere', fichier: 'Mystere.java', titre: 'Le nombre mystère',
  consigne: R`<p>Écris le programme complet. Il tire un nombre entre 1 et 100, et le joueur a <b>5 essais</b> :</p>
<ul><li>chaque essai est lu avec <code>ES.lireEntier("Essai 1")</code>, puis « Essai 2 »… ;</li><li>réponses : <code>Plus grand</code> ou <code>Plus petit</code> ;</li>
<li>trouvé : <code>Gagne en 3 essais</code>, et le programme s'arrête ;</li><li>après 5 échecs : <code>Perdu, c'etait 73</code>.</li></ul>`,
  prelude: ES,
  exemple: { avant: 'Le nombre est 73, le joueur tape 50, 80, 73 :', sortie: 'Essai 1 : Plus grand\nEssai 2 : Plus petit\nEssai 3 : Gagne en 3 essais' },
  depart: J`
public class Mystere {
    public static void main(String[] args) {
        int secret = (int) (1 + Math.random() * 100);

    }
}
`,
  solution: J`
public class Mystere {
    public static void main(String[] args) {
        int secret = (int) (1 + Math.random() * 100);
        for (int i = 1; i <= 5; i++) {
            int n = ES.lireEntier("Essai " + i);
            if (n == secret) {
                System.out.println("Gagne en " + i + " essais");
                return;
            }
            if (n < secret) {
                System.out.println("Plus grand");
            } else {
                System.out.println("Plus petit");
            }
        }
        System.out.println("Perdu, c'etait " + secret);
    }
}
`,
  indices: ['Une boucle <code>for</code> de 1 à 5 : son compteur sert aussi dans les messages.', '<code>return;</code> dans <code>main</code> termine le programme.', '« Plus grand » veut dire que le secret est plus grand que ce qu\'on a tapé : <code>n &lt; secret</code>.'],
  explication: '<p>En jouant au milieu à chaque fois (50, 75, 62…), 7 essais suffisent toujours pour 100 nombres : c\'est la recherche dichotomique, déjà vue en structures de données.</p>',
  tests: [{ nom: 'Gagné au troisième', rand: [0.725], stdin: '50\n80\n73\n' }, { nom: 'Perdu', rand: [0.725], stdin: '1\n2\n3\n4\n5\n' }, { nom: 'Gagné au dernier', rand: [0], stdin: '50\n25\n12\n6\n1\n' }, { nom: 'Gagné tout de suite', rand: [0.999], stdin: '100\n' }],
});
X.push({
  id: 'java-fichier', niveau: 6, diff: 4, type: 'java', fichier: 'Lecture.java', titre: 'Lire un fichier ligne par ligne',
  consigne: R`<p>Chaque ligne de <code>notes.txt</code> contient un nom et une note séparés par <code>;</code>. Écris <code>static double moyenne(String fichier) throws IOException</code> : la moyenne des notes. Une ligne dont la note n'est pas un nombre est <b>ignorée</b>, avec le message <code>ligne ignoree : Lea;absente</code>. Aucune note valable : renvoie 0.</p>
<pre><code class="java">try (BufferedReader f = new BufferedReader(new FileReader("notes.txt"))) {
    String ligne;
    while ((ligne = f.readLine()) != null) {   // null : fin du fichier
        …
    }
}                                              // le fichier est fermé tout seul</code></pre>
<p><code>ligne.split(";")</code> découpe en tableau.</p>`,
  files: { 'notes.txt': 'Alice;15\nBob;9.5\nLea;absente\nZoe;12\n' }, ouvrirFourni: true,
  exemple: { code: 'System.out.println(Lecture.moyenne("notes.txt"));', sortie: 'ligne ignoree : Lea;absente\n12.166666666666666' },
  depart: J`
import java.io.*;

public class Lecture {
    public static double moyenne(String fichier) throws IOException {
        return 0;
    }
}
`,
  solution: J`
import java.io.*;

public class Lecture {
    public static double moyenne(String fichier) throws IOException {
        double somme = 0;
        int nb = 0;
        try (BufferedReader f = new BufferedReader(new FileReader(fichier))) {
            String ligne;
            while ((ligne = f.readLine()) != null) {
                try {
                    somme += Double.parseDouble(ligne.split(";")[1]);
                    nb++;
                } catch (NumberFormatException e) {
                    System.out.println("ligne ignoree : " + ligne);
                }
            }
        }
        return nb == 0 ? 0 : somme / nb;
    }
}
`,
  indices: ['<code>String[] morceaux = ligne.split(";");</code> : le nom est dans <code>morceaux[0]</code>, la note dans <code>morceaux[1]</code>.', 'Deux <code>try</code> imbriqués : celui du fichier, et un petit, <b>dans</b> la boucle, autour de <code>Double.parseDouble</code>.', 'Évite la division par zéro à la fin : <code>if (nb == 0) return 0;</code>.'],
  explication: '<p>L\'en-tête annonce <code>throws IOException</code> : si le fichier n\'existe pas, c\'est à l\'appelant de décider quoi faire. Le <code>NumberFormatException</code>, lui, est traité sur place parce qu\'on sait quoi faire.</p><p>Le <code>try (…)</code> avec parenthèses (« try-with-resources ») ferme le fichier même si une exception survient.</p>',
  tests: [
    { nom: 'Le fichier de l\'exemple', main: 'System.out.println(Lecture.moyenne("notes.txt"));' }, { nom: 'Aucune note valable', files: { 'notes.txt': 'Lea;absente\n' }, main: 'System.out.println(Lecture.moyenne("notes.txt"));' },
    { nom: 'Un autre fichier', files: { 'tp.txt': 'A;20\nB;10\n' }, main: 'System.out.println(Lecture.moyenne("tp.txt"));' },
    { nom: 'Fichier absent', main: 'try {\n    Lecture.moyenne("rien.txt");\n} catch (FileNotFoundException e) {\n    System.out.println("fichier introuvable");\n}' },
  ],
});

X.push({
  id: 'java-serialiser', niveau: 6, diff: 4, type: 'java', fichier: 'Stock.java', titre: 'TP8 : enregistrer des objets',
  consigne: R`<p>La <b>sérialisation</b> transforme un objet en suite d'octets. Elle permet de ranger une liste entière dans un fichier en une ligne, à condition que la classe des éléments dise <code>implements Serializable</code> (<code>Conteneur</code> le fait déjà).</p>
<pre><code class="java">new ObjectOutputStream(new FileOutputStream(nom))   // .writeObject(objet) : écrire
new ObjectInputStream(new FileInputStream(nom))     // .readObject() : relire, renvoie un Object</code></pre>
<ol><li><code>static void sauver(ArrayList&lt;Conteneur&gt; l, String nom) throws IOException</code> ;</li>
<li><code>static ArrayList&lt;Conteneur&gt; charger(String nom)</code> : relit la liste. Si le fichier n'existe pas ou est illisible, affiche <code>aucun stock</code> et renvoie une liste <b>vide</b> (jamais <code>null</code>).</li></ol>`,
  prelude: J`
import java.io.Serializable;

public class Conteneur implements Serializable {
    private String destinataire;
    private int poids;
    public Conteneur(String destinataire, int poids) { this.destinataire = destinataire; this.poids = poids; }
    public int getPoids() { return poids; }
    @Override
    public String toString() { return destinataire + "(" + poids + ")"; }
}
`,
  exemple: { code: 'ArrayList<Conteneur> l = new ArrayList<>(List.of(new Conteneur("Lille", 10), new Conteneur("Paris", 25)));\nStock.sauver(l, "stock.bin");\nSystem.out.println(Stock.charger("stock.bin"));\nSystem.out.println(Stock.charger("rien.bin").size());', sortie: '[Lille(10), Paris(25)]\naucun stock\n0' },
  depart: J`
import java.io.*;
import java.util.ArrayList;

public class Stock {
    public static void sauver(ArrayList<Conteneur> l, String nom) throws IOException {

    }

    public static ArrayList<Conteneur> charger(String nom) {
        return new ArrayList<>();
    }
}
`,
  solution: J`
import java.io.*;
import java.util.ArrayList;

public class Stock {
    public static void sauver(ArrayList<Conteneur> l, String nom) throws IOException {
        try (ObjectOutputStream sortie = new ObjectOutputStream(new FileOutputStream(nom))) {
            sortie.writeObject(l);
        }
    }

    public static ArrayList<Conteneur> charger(String nom) {
        try (ObjectInputStream entree = new ObjectInputStream(new FileInputStream(nom))) {
            return (ArrayList<Conteneur>) entree.readObject();
        } catch (IOException | ClassNotFoundException e) {
            System.out.println("aucun stock");
            return new ArrayList<>();
        }
    }
}
`,
  indices: ['Sauver : crée le flux dans un <code>try (…)</code>, puis <code>sortie.writeObject(l);</code>. Les parenthèses du try ferment le fichier.', '<code>readObject()</code> renvoie un <code>Object</code> : transtype avec <code>(ArrayList&lt;Conteneur&gt;) entree.readObject()</code>.', '<code>readObject</code> peut lever deux exceptions vérifiées : <code>catch (IOException | ClassNotFoundException e)</code>.'],
  explication: '<p>La barre <code>|</code> attrape plusieurs exceptions dans le même bloc. Le transtypage provoque un avertissement (« unchecked cast ») : le compilateur ne peut pas vérifier le contenu de la liste, ce n\'est pas une erreur.</p><p>Sans <code>implements Serializable</code>, l\'écriture lève <code>NotSerializableException</code>. Cette interface est <b>vide</b> : elle sert seulement d\'étiquette d\'autorisation.</p>',
  tests: [
    { nom: 'Sauver puis relire', main: 'ArrayList<Conteneur> l = new ArrayList<>(List.of(new Conteneur("Lille", 10), new Conteneur("Paris", 25)));\nStock.sauver(l, "stock.bin");\nl.clear();\nArrayList<Conteneur> r = Stock.charger("stock.bin");\nSystem.out.println(r);\nSystem.out.println(r.size() + " " + r.get(1).getPoids());' },
    { nom: 'Fichier absent', main: 'ArrayList<Conteneur> r = Stock.charger("rien.bin");\nSystem.out.println(r.size());' },
    { nom: 'Fichier abîmé', files: { 'faux.bin': 'ceci n\'est pas une liste' }, main: 'System.out.println(Stock.charger("faux.bin").size());' },
  ],
});

/* ======================= Niveau 8 : collections ======================= */
X.push({
  id: 'java-tableaux', niveau: 7, diff: 2, type: 'java', fichier: 'Tableaux.java', titre: 'Les tableaux',
  consigne: R`<pre><code class="java">int[] t = new int[10];            // 10 cases à 0, taille fixe pour toujours
int[] u = {4, 8, 15};             // déclaré et rempli
u.length                          // 3, sans parenthèses (contrairement à String)</code></pre>
<ol><li><code>static int indiceMax(int[] t)</code> : l'indice de la plus grande valeur (la première en cas d'égalité), <code>-1</code> si le tableau est vide ;</li>
<li><code>static int[] inverse(int[] t)</code> : un <b>nouveau</b> tableau à l'envers, sans modifier <code>t</code>.</li></ol>`,
  exemple: { code: 'int[] t = {4, 15, 8};\nSystem.out.println(Tableaux.indiceMax(t));\nSystem.out.println(Arrays.toString(Tableaux.inverse(t)));', sortie: '1\n[8, 15, 4]' },
  depart: J`
public class Tableaux {
    public static int indiceMax(int[] t) {
        return -1;
    }

    public static int[] inverse(int[] t) {
        return t;
    }
}
`,
  solution: J`
public class Tableaux {
    public static int indiceMax(int[] t) {
        if (t.length == 0) {
            return -1;
        }
        int max = 0;
        for (int i = 1; i < t.length; i++) {
            if (t[i] > t[max]) {
                max = i;
            }
        }
        return max;
    }

    public static int[] inverse(int[] t) {
        int[] r = new int[t.length];
        for (int i = 0; i < t.length; i++) {
            r[i] = t[t.length - 1 - i];
        }
        return r;
    }
}
`,
  indices: ['Retiens l\'<b>indice</b> du meilleur, pas sa valeur : compare <code>t[i]</code> à <code>t[max]</code>.', 'Crée le résultat avec la même taille : <code>new int[t.length]</code>.', 'La case i reçoit la case symétrique : <code>t[t.length - 1 - i]</code>. Avec <code>t.length - i</code>, tu sors du tableau dès le premier tour.'],
  explication: '<p><code>System.out.println(t)</code> affiche <code>[I@1b6d3586</code> : un tableau est un objet sans <code>toString</code> utile. D\'où <code>Arrays.toString(t)</code>.</p><p>Comme un tableau est un objet, <code>inverse</code> aurait pu modifier l\'original : c\'est l\'énoncé qui l\'interdit, et le test le vérifie.</p>',
  tests: [
    { nom: 'indiceMax', main: 'System.out.println(Tableaux.indiceMax(new int[] {4, 15, 8}));\nSystem.out.println(Tableaux.indiceMax(new int[] {-5, -2, -9}));\nSystem.out.println(Tableaux.indiceMax(new int[] {7, 7}));\nSystem.out.println(Tableaux.indiceMax(new int[0]));' },
    { nom: 'inverse', main: 'int[] t = {1, 2, 3, 4};\nSystem.out.println(Arrays.toString(Tableaux.inverse(t)));\nSystem.out.println(Arrays.toString(t));\nSystem.out.println(Tableaux.inverse(new int[0]).length);' },
  ],
});
X.push({
  id: 'java-arraylist', niveau: 7, diff: 3, type: 'java', fichier: 'Listes.java', titre: 'Séance 3 : ArrayList',
  consigne: R`<div class="scroll"><table class="procs"><tr><td><code>l.add(x)</code></td><td>ajoute à la fin</td></tr><tr><td><code>l.get(i)</code>, <code>l.size()</code></td><td>l'élément i, le nombre d'éléments</td></tr><tr><td><code>l.contains(x)</code></td><td>est-il dedans ? (utilise <code>equals</code>)</td></tr><tr><td><code>l.remove(i)</code></td><td>enlève, et décale les suivants</td></tr></table></div>
<ol><li><code>static ArrayList&lt;String&gt; sansDoublons(ArrayList&lt;String&gt; l)</code> : une nouvelle liste où chaque mot n'apparaît qu'une fois, dans l'ordre de première apparition ;</li>
<li><code>static void retirerCourts(ArrayList&lt;String&gt; l, int n)</code> : enlève <b>de la liste reçue</b> tous les mots de moins de <code>n</code> lettres.</li></ol>`,
  exemple: { code: 'ArrayList<String> l = new ArrayList<>(List.of("le", "un", "lion", "le", "chat"));\nSystem.out.println(Listes.sansDoublons(l));\nListes.retirerCourts(l, 3);\nSystem.out.println(l);', sortie: '[le, un, lion, chat]\n[lion, chat]' },
  depart: J`
import java.util.ArrayList;

public class Listes {
    public static ArrayList<String> sansDoublons(ArrayList<String> l) {
        return l;
    }

    public static void retirerCourts(ArrayList<String> l, int n) {

    }
}
`,
  solution: J`
import java.util.ArrayList;

public class Listes {
    public static ArrayList<String> sansDoublons(ArrayList<String> l) {
        ArrayList<String> r = new ArrayList<>();
        for (String mot : l) {
            if (!r.contains(mot)) {
                r.add(mot);
            }
        }
        return r;
    }

    public static void retirerCourts(ArrayList<String> l, int n) {
        for (int i = l.size() - 1; i >= 0; i--) {
            if (l.get(i).length() < n) {
                l.remove(i);
            }
        }
    }
}
`,
  indices: ['sansDoublons : ajoute un mot au résultat seulement si <code>!r.contains(mot)</code>.', 'Enlever pendant un <code>for (String m : l)</code> lève une <code>ConcurrentModificationException</code>.', 'Parcours les indices <b>à l\'envers</b> : le décalage ne concerne alors que des cases déjà vues. En avant, deux mots courts de suite : le second est sauté.'],
  explication: '<p>Trois façons correctes de retirer en parcourant : à l\'envers, avec un <code>Iterator</code> et <code>it.remove()</code>, ou <code>l.removeIf(m -&gt; m.length() &lt; n);</code>.</p><p>Piège : sur une <code>ArrayList&lt;Integer&gt;</code>, <code>l.remove(5)</code> enlève la case 5, et <code>l.remove(Integer.valueOf(5))</code> enlève la valeur 5.</p>',
  tests: [
    { nom: 'sansDoublons', main: 'ArrayList<String> l = new ArrayList<>(List.of("le", "un", "lion", "le", "chat", "chat"));\nSystem.out.println(Listes.sansDoublons(l));\nSystem.out.println(l.size());\nSystem.out.println(Listes.sansDoublons(new ArrayList<String>()));' },
    { nom: 'retirerCourts', main: 'ArrayList<String> l = new ArrayList<>(List.of("le", "un", "ane", "de", "chat", "a"));\nListes.retirerCourts(l, 3);\nSystem.out.println(l);\nListes.retirerCourts(l, 10);\nSystem.out.println(l);' },
  ],
});
X.push({
  id: 'java-collections-quiz', niveau: 7, diff: 3, type: 'quiz', lang: 'java', titre: 'Quelle collection choisir ?',
  consigne: R`<div class="scroll"><table class="procs"><tr><th>Famille</th><th>Idée</th><th>Classes</th></tr><tr><td><code>List</code></td><td>ordonnée, numérotée, doublons permis</td><td><code>ArrayList</code>, <code>LinkedList</code></td></tr><tr><td><code>Set</code></td><td>pas de doublon</td><td><code>HashSet</code> (sans ordre), <code>TreeSet</code> (trié)</td></tr><tr><td><code>Map</code></td><td>clé → valeur</td><td><code>HashMap</code>, <code>TreeMap</code> (clés triées)</td></tr><tr><td><code>Deque</code></td><td>pile ou file</td><td><code>ArrayDeque</code></td></tr></table></div>
<p>Une collection contient des <b>objets</b>. Pour les types primitifs, on utilise les classes enveloppes : <code>ArrayList&lt;Integer&gt;</code>, <code>&lt;Double&gt;</code>…</p>`,
  questions: [
    { q: 'Quel défaut des tableaux pousse à utiliser une <code>ArrayList</code> ?', choix: ['Ils ne contiennent que des entiers', 'Leur taille est fixée à la création', 'On ne peut pas les parcourir'], bonne: 1, pourquoi: 'L\'ArrayList grandit toute seule. <code>T = new int[20];</code> créerait un nouveau tableau vide et perdrait les anciennes valeurs.' },
    { q: 'Qu\'affiche ce code ?', code: 'TreeSet<String> s = new TreeSet<>();\ns.add("omar"); s.add("eytan"); s.add("omar");\nSystem.out.println(s);', choix: ['[omar, eytan, omar]', '[omar, eytan]', '[eytan, omar]'], bonne: 2, pourquoi: 'Sans doublon, et trié. C\'est la technique de la question 18 de l\'examen.' },
    { q: 'Tu veux retrouver un joueur à partir de son numéro, vite. Tu choisis :', choix: ['<code>HashMap&lt;Integer, Joueur&gt;</code>', '<code>ArrayList&lt;Joueur&gt;</code> avec une boucle', '<code>TreeSet&lt;Joueur&gt;</code>'], bonne: 0, pourquoi: '<code>m.put(7, j)</code> puis <code>m.get(7)</code>, sans parcourir. <code>get</code> renvoie <code>null</code> si la clé n\'existe pas.' },
    { q: 'Pourquoi <code>ArrayList&lt;int&gt;</code> ne compile-t-il pas ?', choix: ['int s\'écrit avec une majuscule', 'int est un type primitif, pas une classe : il faut Integer', 'Il manque new'], bonne: 1, pourquoi: 'Java convertit tout seul dans les deux sens : <code>l.add(5)</code> et <code>int n = l.get(0)</code> marchent (autoboxing).' },
    { q: '<code>contains</code> répond toujours false sur ta <code>ArrayList&lt;Personne&gt;</code>, alors que la personne y est. Que manque-t-il ?', choix: ['Un tri', 'La méthode <code>equals</code> dans Personne', 'Un <code>toString</code>'], bonne: 1, pourquoi: 'Sans elle, Java compare les adresses. C\'est ce que montre le message « EQUALS EN COURS » du TP.' },
    { q: 'Et avec un <code>HashSet&lt;Personne&gt;</code>, que faut-il en plus ?', reponses: ['hashCode', 'hashCode()', 'la méthode hashCode'], pourquoi: 'Le HashSet range par <code>hashCode</code>, puis compare avec <code>equals</code>. Les deux se redéfinissent toujours ensemble.' },
  ],
  indices: ['Pose trois questions : des doublons ? un ordre ? une recherche par clé ?', '<b>Tree</b> = trié, <b>Hash</b> = rapide mais sans ordre.', 'Minuscule : type primitif. Majuscule : classe.'],
  explication: '<p>Déclare avec le type le plus général : <code>List&lt;Personne&gt; l = new ArrayList&lt;&gt;();</code>. Tu pourras changer d\'implémentation en modifiant un seul mot.</p>',
});
const EQUIPE = J`
public abstract class Personne {
    private String nom;
    private Ecurie sonEcurie;
    private Voiture saVoiture;
    public Personne(String nom) { this.nom = nom; }
    public String getNom() { return nom; }
    public Ecurie getSonEcurie() { return sonEcurie; }
    public void setSonEcurie(Ecurie e) { sonEcurie = e; }
    public Voiture getSaVoiture() { return saVoiture; }
    public void setSaVoiture(Voiture v) { saVoiture = v; }
    public abstract boolean estCompatible(Voiture v);   // ai-je le droit de conduire v ?
    @Override
    public String toString() { return nom; }
}
// ===== Pilote.java =====
public class Pilote extends Personne {
    public Pilote(String nom) { super(nom); }
    @Override
    public boolean estCompatible(Voiture v) { return v instanceof Formule1; }
}
// ===== Technicien.java =====
public class Technicien extends Personne {
    public Technicien(String nom) { super(nom); }
    @Override
    public boolean estCompatible(Voiture v) { return v instanceof Camion; }
}
// ===== Voiture.java =====
public class Voiture {
    private String modele;
    private Personne sonConducteur;
    public Voiture(String modele) { this.modele = modele; }
    public Personne getSonConducteur() { return sonConducteur; }
    public void setSonConducteur(Personne p) { sonConducteur = p; }
    @Override
    public String toString() { return modele; }
}
// ===== Formule1.java =====
public class Formule1 extends Voiture { public Formule1(String m) { super(m); } }
// ===== Camion.java =====
public class Camion extends Voiture { public Camion(String m) { super(m); } }
`;
X.push({
  id: 'java-embaucher', niveau: 7, diff: 4, type: 'java', fichier: 'Ecurie.java', titre: 'Séance 3 : l\'écurie embauche',
  consigne: R`<p>Écris la classe <code>Ecurie</code> :</p>
<ul><li>un <code>nom</code> et une <code>ArrayList&lt;Personne&gt; equipe</code>, créée dans le constructeur <code>Ecurie(String nom)</code> ;</li>
<li><code>toString()</code> : <code>Aston [Alonso, Stroll]</code> ;</li>
<li><code>boolean embaucher(Personne p)</code>, qui met à jour les <b>deux côtés</b> de l'association et affiche un message :</li></ul>
<pre class="out">Alonso embauche par Aston
Alonso fait deja partie de l'equipe
Alonso travaille deja pour Aston</pre>
<p>La deuxième ligne : il est déjà dans <b>cette</b> écurie. La troisième : il est dans <b>une autre</b>.</p>`,
  prelude: J`
public class Personne {
    private String nom;
    private Ecurie sonEcurie;            // null s'il est libre
    public Personne(String nom) { this.nom = nom; }
    public String getNom() { return nom; }
    public Ecurie getSonEcurie() { return sonEcurie; }
    public void setSonEcurie(Ecurie e) { sonEcurie = e; }
    @Override
    public String toString() { return nom; }
}
`,
  exemple: { code: 'Ecurie aston = new Ecurie("Aston"), alpine = new Ecurie("Alpine");\nPersonne p = new Personne("Alonso");\naston.embaucher(p);\naston.embaucher(p);\nalpine.embaucher(p);\nSystem.out.println(aston + " " + alpine);', sortie: 'Alonso embauche par Aston\nAlonso fait deja partie de l\'equipe\nAlonso travaille deja pour Aston\nAston [Alonso] Alpine []' },
  depart: J`
import java.util.ArrayList;

public class Ecurie {
    private String nom;
    private ArrayList<Personne> equipe;

}
`,
  solution: J`
import java.util.ArrayList;

public class Ecurie {
    private String nom;
    private ArrayList<Personne> equipe;

    public Ecurie(String nom) {
        this.nom = nom;
        equipe = new ArrayList<>();
    }

    public String getNom() {
        return nom;
    }

    public boolean embaucher(Personne p) {
        if (equipe.contains(p)) {
            System.out.println(p.getNom() + " fait deja partie de l'equipe");
            return false;
        }
        if (p.getSonEcurie() != null) {
            System.out.println(p.getNom() + " travaille deja pour " + p.getSonEcurie().getNom());
            return false;
        }
        equipe.add(p);
        p.setSonEcurie(this);
        System.out.println(p.getNom() + " embauche par " + nom);
        return true;
    }

    @Override
    public String toString() {
        return nom + " " + equipe;
    }
}
`,
  indices: ['N\'oublie pas <code>equipe = new ArrayList&lt;&gt;();</code> dans le constructeur, sinon <code>equipe.add</code> lève une NullPointerException.', '« Déjà ici » : <code>equipe.contains(p)</code> ou <code>p.getSonEcurie() == this</code>. « Ailleurs » : <code>p.getSonEcurie() != null</code>.', 'Coller une liste à une chaîne affiche déjà <code>[Alonso, Stroll]</code>.'],
  explication: '<p>Dans le TP, une personne « simple » ne doit pas être embauchée. Deux solutions : un test <code>instanceof</code> (version 1), ou deux méthodes <code>embaucher(Pilote p)</code> et <code>embaucher(Technicien t)</code> qui appellent une méthode <code>private</code> commune (version 2). La version 2 est meilleure : l\'erreur est vue <b>à la compilation</b>.</p>',
  tests: [
    { nom: 'Embauches', main: 'Ecurie aston = new Ecurie("Aston"), alpine = new Ecurie("Alpine");\nPersonne p = new Personne("Alonso"), q = new Personne("Stroll");\nSystem.out.println(aston.embaucher(p));\nSystem.out.println(aston.embaucher(p));\nSystem.out.println(alpine.embaucher(p));\nSystem.out.println(aston.embaucher(q));\nSystem.out.println(aston);\nSystem.out.println(alpine);' },
    { nom: 'Les deux côtés', main: 'Ecurie e = new Ecurie("Haas");\nPersonne p = new Personne("Ocon");\ne.embaucher(p);\nSystem.out.println(p.getSonEcurie() == e);' },
  ],
});
X.push({
  id: 'java-affecter', niveau: 7, diff: 4, type: 'java', fichier: 'Ecurie.java', titre: 'Séance 3 : affecter la flotte',
  consigne: R`<p>L'écurie a une <code>equipe</code> et une <code>flotte</code>. Écris <code>boolean affecter(int indP, int indV)</code> : la personne n° <code>indP</code> de l'équipe conduira la voiture n° <code>indV</code> de la flotte. Renvoie <code>false</code> sans rien changer si :</p>
<ul><li>un des indices n'existe pas ;</li><li>la personne ou la voiture est déjà affectée ;</li><li>elles ne vont pas ensemble : utilise <code>p.estCompatible(v)</code>, une méthode <b>abstraite</b> que pilotes et techniciens écrivent chacun à leur façon.</li></ul>
<p>Écris aussi <code>int nbLibres()</code> : le nombre de personnes sans véhicule.</p>`,
  prelude: EQUIPE,
  exemple: { code: 'Ecurie e = new Ecurie();\ne.equipe.add(new Pilote("Alonso"));\ne.equipe.add(new Technicien("Marie"));\ne.flotte.add(new Camion("Volvo"));\nSystem.out.println(e.affecter(0, 0));   // un pilote ne conduit pas de camion\nSystem.out.println(e.affecter(1, 0));\nSystem.out.println(e.nbLibres());', sortie: 'false\ntrue\n1' },
  depart: J`
import java.util.ArrayList;

public class Ecurie {
    public ArrayList<Personne> equipe = new ArrayList<>();
    public ArrayList<Voiture> flotte = new ArrayList<>();

    public boolean affecter(int indP, int indV) {
        return false;
    }

    public int nbLibres() {
        return 0;
    }
}
`,
  solution: J`
import java.util.ArrayList;

public class Ecurie {
    public ArrayList<Personne> equipe = new ArrayList<>();
    public ArrayList<Voiture> flotte = new ArrayList<>();

    public boolean affecter(int indP, int indV) {
        if (indP < 0 || indP >= equipe.size() || indV < 0 || indV >= flotte.size()) {
            return false;
        }
        Personne p = equipe.get(indP);
        Voiture v = flotte.get(indV);
        if (p.getSaVoiture() != null || v.getSonConducteur() != null || !p.estCompatible(v)) {
            return false;
        }
        p.setSaVoiture(v);
        v.setSonConducteur(p);
        return true;
    }

    public int nbLibres() {
        int n = 0;
        for (Personne p : equipe) {
            if (p.getSaVoiture() == null) {
                n++;
            }
        }
        return n;
    }
}
`,
  indices: ['Commence par les indices : de 0 à <code>size() - 1</code>. Sinon, <code>get</code> lève une <code>IndexOutOfBoundsException</code>.', 'Récupère les deux objets dans des variables <code>p</code> et <code>v</code> : la suite devient lisible.', 'Pas d\'<code>instanceof</code> ici : <code>!p.estCompatible(v)</code> suffit, chaque classe connaît sa règle.'],
  explication: '<p>Compare avec <code>if (p instanceof Pilote && v instanceof Formule1 || p instanceof Technicien && …)</code> : à chaque nouveau métier, il faudrait rallonger la condition. Avec la méthode abstraite, le nouveau métier apporte sa règle, et le compilateur vérifie qu\'il ne l\'oublie pas.</p>',
  tests: [
    { nom: 'Compatibilité', main: 'Ecurie e = new Ecurie();\ne.equipe.add(new Pilote("Alonso"));\ne.equipe.add(new Technicien("Marie"));\ne.flotte.add(new Camion("Volvo"));\ne.flotte.add(new Formule1("AMR25"));\nSystem.out.println(e.affecter(0, 0) + " " + e.affecter(1, 1));\nSystem.out.println(e.affecter(0, 1) + " " + e.affecter(1, 0));\nSystem.out.println(e.equipe.get(0).getSaVoiture() + " " + e.flotte.get(0).getSonConducteur());' },
    { nom: 'Déjà affectés', main: 'Ecurie e = new Ecurie();\ne.equipe.add(new Pilote("Alonso"));\ne.equipe.add(new Pilote("Stroll"));\ne.flotte.add(new Formule1("AMR25"));\ne.flotte.add(new Formule1("AMR24"));\nSystem.out.println(e.nbLibres());\nSystem.out.println(e.affecter(0, 0));\nSystem.out.println(e.affecter(0, 1));\nSystem.out.println(e.affecter(1, 0));\nSystem.out.println(e.nbLibres());' },
    { nom: 'Indices faux', main: 'Ecurie e = new Ecurie();\ne.equipe.add(new Pilote("Alonso"));\ne.flotte.add(new Formule1("AMR25"));\nSystem.out.println(e.affecter(-1, 0));\nSystem.out.println(e.affecter(1, 0));\nSystem.out.println(e.affecter(0, 1));' },
  ],
});
X.push({
  id: 'java-tri', niveau: 7, diff: 3, type: 'java', fichier: 'Classement.java', titre: 'Trier de plusieurs façons',
  consigne: R`<p><code>Comparable</code> donne <b>un</b> ordre à la classe. Pour en avoir d'autres, on fournit un <b>comparateur</b>, souvent écrit avec une <b>lambda</b> :</p>
<pre><code class="java">liste.sort((a, b) -> a.getAge() - b.getAge());     // croissant
liste.sort((a, b) -> b.getAge() - a.getAge());     // décroissant : on inverse a et b</code></pre>
<ol><li><code>static void parNom(ArrayList&lt;Pilote&gt; l)</code> : ordre alphabétique ;</li><li><code>static void parGP(ArrayList&lt;Pilote&gt; l)</code> : du plus grand nombre de GP au plus petit ; à égalité, par nom.</li></ol>`,
  prelude: J`
public class Pilote {
    private String nom;
    private int nbGP;
    public Pilote(String nom, int nbGP) { this.nom = nom; this.nbGP = nbGP; }
    public String getNom() { return nom; }
    public int getNbGP() { return nbGP; }
    @Override
    public String toString() { return nom + ":" + nbGP; }
}
`,
  exemple: { code: 'ArrayList<Pilote> l = new ArrayList<>(List.of(new Pilote("Ocon", 150), new Pilote("Alonso", 400), new Pilote("Gasly", 150)));\nClassement.parGP(l);\nSystem.out.println(l);', sortie: '[Alonso:400, Gasly:150, Ocon:150]' },
  depart: J`
import java.util.*;

public class Classement {
    public static void parNom(ArrayList<Pilote> l) {

    }

    public static void parGP(ArrayList<Pilote> l) {

    }
}
`,
  solution: J`
import java.util.*;

public class Classement {
    public static void parNom(ArrayList<Pilote> l) {
        l.sort((a, b) -> a.getNom().compareTo(b.getNom()));
    }

    public static void parGP(ArrayList<Pilote> l) {
        l.sort((a, b) -> {
            if (a.getNbGP() != b.getNbGP()) {
                return b.getNbGP() - a.getNbGP();
            }
            return a.getNom().compareTo(b.getNom());
        });
    }
}
`,
  indices: ['Les chaînes se comparent avec <code>compareTo</code>, pas avec une soustraction.', 'Une lambda de plusieurs lignes prend des accolades et un <code>return</code> : <code>(a, b) -&gt; { … return …; }</code>', 'Décroissant : <code>b.getNbGP() - a.getNbGP()</code>. L\'égalité se règle ensuite avec le nom, en ordre normal.'],
  explication: '<p>Version moderne : <code>l.sort(Comparator.comparingInt(Pilote::getNbGP).reversed().thenComparing(Pilote::getNom));</code>.</p><p>Une lambda est une façon courte d\'écrire un objet qui implémente une interface à <b>une seule</b> méthode, ici <code>Comparator</code>. La simulation de chargement du TP8 trie les conteneurs ainsi.</p>',
  tests: [
    { nom: 'Par nom', main: 'ArrayList<Pilote> l = new ArrayList<>(List.of(new Pilote("Ocon", 150), new Pilote("Alonso", 400), new Pilote("Gasly", 150)));\nClassement.parNom(l);\nSystem.out.println(l);' },
    { nom: 'Par GP', main: 'ArrayList<Pilote> l = new ArrayList<>(List.of(new Pilote("Ocon", 150), new Pilote("Hadjar", 20), new Pilote("Alonso", 400), new Pilote("Gasly", 150)));\nClassement.parGP(l);\nSystem.out.println(l);' },
  ],
});
X.push({
  id: 'java-map', niveau: 7, diff: 3, type: 'java', fichier: 'Mots.java', titre: 'Compter avec une Map',
  consigne: R`<pre><code class="java">m.put("chat", 1);                    // range ou remplace
m.get("chat")                        // 1, ou null si la clé n'existe pas
m.containsKey("chat")
m.getOrDefault("chien", 0)           // 0 si la clé n'existe pas
for (String cle : m.keySet()) { … }</code></pre>
<ol><li><code>static TreeMap&lt;String, Integer&gt; compter(String texte)</code> : combien de fois chaque mot apparaît. Les mots sont séparés par un espace, et on ignore les majuscules ;</li>
<li><code>static String plusFrequent(TreeMap&lt;String, Integer&gt; m)</code> : le mot le plus fréquent (le premier dans l'ordre alphabétique en cas d'égalité), <code>null</code> si la map est vide.</li></ol>`,
  exemple: { code: 'TreeMap<String, Integer> m = Mots.compter("Le chat voit le chien et le chat part");\nSystem.out.println(m);\nSystem.out.println(Mots.plusFrequent(m));', sortie: '{chat=2, chien=1, et=1, le=3, part=1, voit=1}\nle' },
  depart: J`
import java.util.*;

public class Mots {
    public static TreeMap<String, Integer> compter(String texte) {
        TreeMap<String, Integer> m = new TreeMap<>();

        return m;
    }

    public static String plusFrequent(TreeMap<String, Integer> m) {
        return null;
    }
}
`,
  solution: J`
import java.util.*;

public class Mots {
    public static TreeMap<String, Integer> compter(String texte) {
        TreeMap<String, Integer> m = new TreeMap<>();
        for (String mot : texte.toLowerCase().split(" ")) {
            m.put(mot, m.getOrDefault(mot, 0) + 1);
        }
        return m;
    }

    public static String plusFrequent(TreeMap<String, Integer> m) {
        String meilleur = null;
        for (String mot : m.keySet()) {
            if (meilleur == null || m.get(mot) > m.get(meilleur)) {
                meilleur = mot;
            }
        }
        return meilleur;
    }
}
`,
  indices: ['Découpe : <code>texte.toLowerCase().split(" ")</code> donne un tableau de mots.', 'Une ligne suffit pour compter : <code>m.put(mot, m.getOrDefault(mot, 0) + 1);</code>', 'Pour le plus fréquent, compare avec <code>&gt;</code> strict : à égalité, le premier rencontré reste (et la TreeMap parcourt par ordre alphabétique).'],
  explication: '<p>Avec une <code>HashMap</code>, le résultat serait le même, mais affiché dans un ordre imprévisible.</p><p>Piège : <code>m.get(a) == m.get(b)</code> compare deux <b>objets</b> Integer. Ça marche pour les petites valeurs (jusqu\'à 127), puis plus du tout. Utilise <code>equals</code>.</p>',
  tests: [
    { nom: 'compter', main: 'System.out.println(Mots.compter("Le chat voit le chien et le chat part"));\nSystem.out.println(Mots.compter("a A a"));' },
    { nom: 'plusFrequent', main: 'System.out.println(Mots.plusFrequent(Mots.compter("le chat et le chien")));\nSystem.out.println(Mots.plusFrequent(Mots.compter("zebre ane ane zebre")));\nSystem.out.println(Mots.plusFrequent(new TreeMap<String, Integer>()));' },
  ],
});

/* ======================= Niveau 9 : fenêtres et événements ======================= */
const SWING = 'import javax.swing.*;\nimport java.awt.*;\nimport java.awt.event.*;\n';
X.push({
  id: 'java-swing-quiz', niveau: 8, diff: 2, type: 'quiz', lang: 'java', titre: 'Fenêtres, conteneurs, écouteurs',
  consigne: R`<p>Un <b>composant</b> est un élément graphique (<code>JButton</code>, <code>JLabel</code>, <code>JComboBox</code>). Un <b>conteneur</b> en contient d'autres (<code>JFrame</code> la fenêtre, <code>JPanel</code> un panneau). Un <b>layout</b> décide où vont les composants.</p>
<div class="scroll"><table class="procs"><tr><td><code>BorderLayout</code></td><td>5 zones : NORTH, SOUTH, EAST, WEST, CENTER. Par défaut dans une <code>JFrame</code></td></tr><tr><td><code>GridLayout(3, 3)</code></td><td>une grille de cases égales</td></tr><tr><td><code>FlowLayout</code></td><td>à la suite, comme du texte. Par défaut dans un <code>JPanel</code></td></tr></table></div>`,
  questions: [
    { q: 'Tu ajoutes deux boutons à une JFrame avec <code>add(b1); add(b2);</code>. Pourquoi ne vois-tu que le second ?', choix: ['Une fenêtre n\'a qu\'un bouton', 'Sans zone précisée, ils vont tous les deux au CENTER : le second remplace le premier', 'Il manque un import'], bonne: 1, pourquoi: 'C\'est la démonstration de l\'étape 5. Remèdes : préciser une zone, changer de layout, ou passer par un JPanel.' },
    { q: 'Ta fenêtre est créée, mais rien n\'apparaît. Que manque-t-il le plus souvent ?', reponses: ['setVisible(true)', 'setVisible(true);', 'f.setVisible(true)', 'f.setVisible(true);', 'setVisible'], pourquoi: 'Une JFrame est invisible à sa création. Appelle-le en dernier, quand tout est ajouté.' },
    { q: 'Pour réagir à un clic, quelle interface implémente-t-on ?', choix: ['<code>ActionListener</code>, méthode <code>actionPerformed</code>', '<code>ClickListener</code>, méthode <code>onClick</code>', '<code>Runnable</code>, méthode <code>run</code>'], bonne: 0, pourquoi: 'Puis on associe : <code>bouton.addActionListener(ecouteur);</code>. Sans cette ligne, l\'écouteur n\'entend rien.' },
    { q: 'Dans <code>actionPerformed(ActionEvent e)</code>, comment savoir quel bouton a été cliqué ?', choix: ['<code>e.getButton()</code>', '<code>this</code>', '<code>(JButton) e.getSource()</code>'], bonne: 2, pourquoi: '<code>getSource()</code> renvoie un <code>Object</code> : il faut le transtyper.' },
    { q: 'Dans le modèle MVC, où range-t-on la classe <code>EcouteurBouton</code> ?', choix: ['model', 'view', 'control'], bonne: 2, pourquoi: '<b>Modèle</b> : les données et les règles. <b>Vue</b> : ce qu\'on voit. <b>Contrôleur</b> : ce qui réagit aux actions.' },
    { q: 'Qu\'est-ce qu\'un écouteur <b>anonyme</b> ?', choix: ['Un objet d\'une classe sans nom, écrite sur place : <code>new ActionListener() { … }</code>', 'Un écouteur qui n\'écoute rien', 'Une classe private'], bonne: 0, pourquoi: 'Les trois formes du cours : classe <b>externe</b>, la fenêtre elle-même (<b>interne</b>, <code>this</code>), <b>anonyme</b>. En Java moderne, une lambda : <code>e -&gt; …</code>.' },
    { q: 'À quoi sert <code>WindowAdapter</code> ?', choix: ['À changer la taille de la fenêtre', 'À n\'écrire que la méthode utile, au lieu des 7 de <code>WindowListener</code>', 'À fermer le programme'], bonne: 1, pourquoi: 'C\'est une classe qui implémente déjà l\'interface avec des méthodes vides. On ne redéfinit que <code>windowClosing</code>.' },
  ],
  indices: ['Conteneur = la bouteille, composant = l\'eau.', 'Un événement a une source (le bouton) et un écouteur (ton objet).', 'MVC : données, affichage, réaction.'],
  explication: '<p>La question à se poser en codant une interface, d\'après le sujet : où suis-je ? Quelle information me manque ? Existe-t-il un <b>chemin</b> d\'objets jusqu\'à elle ? S\'il n\'existe pas, on l\'ouvre avec un attribut et un constructeur.</p>',
});
X.push({
  id: 'java-fenetre', niveau: 8, diff: 2, type: 'java', fichier: 'Fenetre.java', titre: 'Séance 4 : la fenêtre du morpion',
  consigne: R`<p>Écris <code>Fenetre extends JFrame</code>, dont le constructeur <code>Fenetre(int largeur, int hauteur)</code> :</p>
<ul><li>fixe la taille (<code>setSize</code>) et le titre <code>Morpion</code> (<code>setTitle</code>) ;</li>
<li>arrête le programme à la fermeture : <code>setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);</code> ;</li>
<li>place un <code>JLabel</code> « Aux rouges de jouer » au nord et un <code>JButton</code> « reset » au sud : <code>add(composant, BorderLayout.NORTH);</code>.</li></ul>
<p>C'est le test qui la rend visible.</p>`,
  exemple: { code: 'Fenetre f = new Fenetre(300, 160);\nf.setVisible(true);', fenetre: 'JFrame f = new JFrame("Morpion"); f.setSize(300, 160); f.add(new JLabel("Aux rouges de jouer"), BorderLayout.NORTH); f.add(new JButton("reset"), BorderLayout.SOUTH); f.setVisible(true);' },
  depart: SWING + J`

public class Fenetre extends JFrame {

}
`,
  solution: SWING + J`

public class Fenetre extends JFrame {
    public Fenetre(int largeur, int hauteur) {
        setSize(largeur, hauteur);
        setTitle("Morpion");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        add(new JLabel("Aux rouges de jouer"), BorderLayout.NORTH);
        add(new JButton("reset"), BorderLayout.SOUTH);
    }
}
`,
  indices: ['Tout se passe dans le constructeur. <code>setSize</code> est une méthode <b>héritée</b> de JFrame : pas besoin d\'objet devant.', '<code>add(new JLabel("Aux rouges de jouer"), BorderLayout.NORTH);</code>', 'Respecte les majuscules : <code>JLabel</code>, <code>JButton</code>, <code>BorderLayout.SOUTH</code>.'],
  explication: '<p>« Une Fenetre <b>est une</b> JFrame » : en héritant, tu reçois des centaines de méthodes déjà écrites. C\'est la première fois que tu hérites d\'une classe que tu n\'as pas écrite.</p><p>Pour centrer la fenêtre : <code>setLocationRelativeTo(null);</code>, plus court que le calcul avec <code>Toolkit</code> du sujet.</p>',
  tests: [
    { nom: 'La fenêtre', fenetre: true, main: 'Fenetre f = new Fenetre(300, 160);\nf.setVisible(true);\nSystem.out.println(f.getTitle() + " " + f.getWidth() + "x" + f.getHeight());' },
    { nom: 'Fermer arrête le programme', main: 'Fenetre f = new Fenetre(200, 100);\nSystem.out.println(f.getDefaultCloseOperation() == JFrame.EXIT_ON_CLOSE);' },
  ],
});
X.push({
  id: 'java-grille', niveau: 8, diff: 3, type: 'java', fichier: 'Grille.java', titre: 'Séance 4 : la grille de 9 boutons',
  consigne: R`<p>Écris <code>Grille extends JPanel</code> :</p>
<ul><li>un attribut <code>private JButton[][] lesBoutons</code>, un tableau 3 × 3 ;</li>
<li>le constructeur applique un <code>GridLayout(3, 3)</code> au panneau, crée les 9 boutons (texte vide), les range dans le tableau <b>et</b> les ajoute au panneau ;</li><li>le getter <code>getLesBoutons()</code>.</li></ul>`,
  exemple: { code: 'Grille g = new Grille();\ng.getLesBoutons()[0][2].setText("X");\ng.getLesBoutons()[1][1].setText("O");', fenetre: 'JFrame f = new JFrame("Test"); f.setSize(220, 220); JPanel p = new JPanel(new GridLayout(3, 3)); for (int i = 0; i < 9; i++) p.add(new JButton(i == 2 ? "X" : i == 4 ? "O" : "")); f.add(p); f.setVisible(true);' },
  depart: SWING + J`

public class Grille extends JPanel {
    private JButton[][] lesBoutons;

}
`,
  solution: SWING + J`

public class Grille extends JPanel {
    private JButton[][] lesBoutons;

    public Grille() {
        lesBoutons = new JButton[3][3];
        setLayout(new GridLayout(3, 3));
        for (int i = 0; i < 3; i++) {
            for (int j = 0; j < 3; j++) {
                lesBoutons[i][j] = new JButton("");
                add(lesBoutons[i][j]);
            }
        }
    }

    public JButton[][] getLesBoutons() {
        return lesBoutons;
    }
}
`,
  indices: ['<code>new JButton[3][3]</code> crée 9 cases <b>vides</b> (null), aucun bouton. Il faut un <code>new JButton("")</code> par case.', 'Deux boucles imbriquées, i pour la ligne, j pour la colonne.', 'Dans la boucle : <code>lesBoutons[i][j] = new JButton(""); add(lesBoutons[i][j]);</code>. Le même bouton doit être à l\'écran et dans le tableau.'],
  explication: '<p>Le tableau ne sert pas à l\'affichage : il garde un moyen de <b>retrouver</b> les boutons, pour lire ou effacer leur texte plus tard.</p><p>La grille se remplit ligne par ligne, dans l\'ordre des <code>add</code>. C\'est pour cela que la boucle des lignes est à l\'extérieur.</p>',
  tests: [
    { nom: 'L\'aperçu', fenetre: true, main: 'Grille g = new Grille();\ng.getLesBoutons()[0][2].setText("X");\ng.getLesBoutons()[1][1].setText("O");\ng.getLesBoutons()[2][0].setText("X");\nJFrame f = new JFrame("Test");\nf.setSize(220, 220);\nf.add(g, BorderLayout.CENTER);\nf.setVisible(true);' },
    { nom: 'Le tableau', main: 'Grille g = new Grille();\nJButton[][] t = g.getLesBoutons();\nSystem.out.println(t.length + " " + t[0].length + " " + g.getComponentCount());\nSystem.out.println("[" + t[2][2].getText() + "]");\nSystem.out.println(g.getComponent(5) == t[1][2]);' },
  ],
});
X.push({
  id: 'java-ecouteur', niveau: 8, diff: 3, type: 'java', fichier: 'EcouteurBouton.java', titre: 'Séance 4 : un écouteur pour les clics',
  consigne: R`<p>Écris l'écouteur <b>externe</b> <code>EcouteurBouton implements ActionListener</code>. Il retient à qui c'est le tour : <code>private char xo = 'X';</code>. À chaque clic :</p>
<ul><li>si la case est déjà prise (texte non vide), il ne se passe rien ;</li><li>sinon, écris le symbole sur le bouton, en rouge (<code>Color.RED</code>) pour X, en orange (<code>Color.ORANGE</code>) pour O : <code>b.setForeground(…)</code> ;</li><li>puis c'est le tour de l'autre.</li></ul>
<p>Le même écouteur est partagé par tous les boutons.</p>`,
  exemple: { avant: 'Clics sur le bouton 1, puis 3, puis encore 1 :', fenetre: 'JFrame f = new JFrame("Test"); f.setSize(240, 90); f.setLayout(new GridLayout(1, 3)); JButton a = new JButton("X"), b = new JButton(""), c = new JButton("O"); a.setForeground(Color.RED); c.setForeground(Color.ORANGE); f.add(a); f.add(b); f.add(c); f.setVisible(true);' },
  depart: SWING + J`

public class EcouteurBouton implements ActionListener {
    private char xo = 'X';

    @Override
    public void actionPerformed(ActionEvent e) {
        System.out.println("clic sur bouton");
    }
}
`,
  solution: SWING + J`

public class EcouteurBouton implements ActionListener {
    private char xo = 'X';

    @Override
    public void actionPerformed(ActionEvent e) {
        JButton b = (JButton) e.getSource();
        if (!b.getText().equals("")) {
            return;
        }
        b.setText("" + xo);
        if (xo == 'X') {
            b.setForeground(Color.RED);
            xo = 'O';
        } else {
            b.setForeground(Color.ORANGE);
            xo = 'X';
        }
    }
}
`,
  indices: ['Récupère le bouton cliqué : <code>JButton b = (JButton) e.getSource();</code>', 'Case prise : <code>!b.getText().equals("")</code>, puis <code>return;</code>.', '<code>setText</code> attend une String, et <code>xo</code> est un char : <code>b.setText("" + xo);</code>. Change <code>xo</code> à la fin, après t\'en être servi.'],
  explication: '<p>Le tour de jeu est dans l\'écouteur, pas dans le bouton : comme il est <b>unique</b>, il se souvient d\'un clic à l\'autre. Avec un <code>new EcouteurBouton()</code> par bouton, chacun commencerait par X.</p><p>Le sujet utilise <code>setSelected(true)</code> pour marquer les cases jouées. Tester le texte évite une information en double.</p>',
  tests: [
    { nom: 'Trois clics', fenetre: true, main: 'JFrame f = new JFrame("Test");\nf.setSize(240, 90);\nf.setLayout(new GridLayout(1, 3));\nEcouteurBouton ec = new EcouteurBouton();\nJButton[] t = new JButton[3];\nfor (int i = 0; i < 3; i++) {\n    t[i] = new JButton("");\n    t[i].addActionListener(ec);\n    f.add(t[i]);\n}\nf.setVisible(true);\nt[0].doClick();\nt[2].doClick();\nt[0].doClick();\nfor (JButton b : t) {\n    System.out.println("[" + b.getText() + "]");\n}' },
    { nom: 'Les tours alternent', main: 'EcouteurBouton ec = new EcouteurBouton();\nfor (int i = 0; i < 5; i++) {\n    JButton b = new JButton("");\n    b.addActionListener(ec);\n    b.doClick();\n    b.doClick();\n    System.out.println(b.getText() + " " + b.getForeground().equals(Color.RED));\n}' },
  ],
});
X.push({
  id: 'java-victoire', niveau: 8, diff: 4, type: 'java', fichier: 'Arbitre.java', titre: 'Séance 4 : détecter la victoire',
  consigne: R`<p>Écris <code>static int detecterVictoire(String[][] t)</code> : <code>t</code> contient le texte des 9 boutons (<code>"X"</code>, <code>"O"</code> ou <code>""</code>). Renvoie <code>1</code> si X a trois cases alignées, <code>2</code> si c'est O, <code>0</code> sinon.</p>
<p>Huit alignements : 3 lignes, 3 colonnes, 2 diagonales. Une petite méthode privée <code>aligne(a, b, c)</code> évite de tout recopier.</p>`,
  exemple: { code: 'String[][] t = { {"", "O", ""},\n                 {"X", "X", "X"},\n                 {"O", "", ""} };\nSystem.out.println(Arbitre.detecterVictoire(t));', sortie: '1' },
  depart: J`
public class Arbitre {
    private static boolean aligne(String a, String b, String c) {
        return false;
    }

    public static int detecterVictoire(String[][] t) {
        return 0;
    }
}
`,
  solution: J`
public class Arbitre {
    private static boolean aligne(String a, String b, String c) {
        return !a.equals("") && a.equals(b) && b.equals(c);
    }

    public static int detecterVictoire(String[][] t) {
        String gagnant = "";
        for (int i = 0; i < 3; i++) {
            if (aligne(t[i][0], t[i][1], t[i][2])) gagnant = t[i][0];
            if (aligne(t[0][i], t[1][i], t[2][i])) gagnant = t[0][i];
        }
        if (aligne(t[0][0], t[1][1], t[2][2])) gagnant = t[1][1];
        if (aligne(t[0][2], t[1][1], t[2][0])) gagnant = t[1][1];
        if (gagnant.equals("X")) return 1;
        if (gagnant.equals("O")) return 2;
        return 0;
    }
}
`,
  indices: ['Trois cases vides sont égales entre elles : <code>aligne</code> doit d\'abord vérifier que la première n\'est pas vide.', 'Une seule boucle sur i traite la ligne i (<code>t[i][0], t[i][1], t[i][2]</code>) et la colonne i (<code>t[0][i], t[1][i], t[2][i]</code>).', 'Les diagonales : (0,0) (1,1) (2,2) et (0,2) (1,1) (2,0).'],
  explication: '<p>La méthode distribuée en cours contient un bug : <code>for (ligne = 0; ligne &lt; 3 && !victoire && !T[ligne][0].getText().equals(""); ligne++)</code>. La boucle <b>s\'arrête</b> à la première ligne dont la première case est vide, au lieu de passer à la suivante. La position de l\'exemple n\'est donc pas détectée ! La condition « case non vide » doit être dans le <code>if</code>, pas dans le <code>for</code>.</p>',
  tests: [
    { nom: 'Ligne du milieu, première case vide', main: 'String[][] t = { {"", "O", ""}, {"X", "X", "X"}, {"O", "", ""} };\nSystem.out.println(Arbitre.detecterVictoire(t));' },
    { nom: 'Toutes les positions gagnantes', main: 'int[][] g = { {0,1,2}, {3,4,5}, {6,7,8}, {0,3,6}, {1,4,7}, {2,5,8}, {0,4,8}, {2,4,6} };\nfor (int n = 0; n < 8; n++) {\n    String[][] t = { {"","",""}, {"","",""}, {"","",""} };\n    for (int c : g[n]) {\n        t[c / 3][c % 3] = n % 2 == 0 ? "X" : "O";\n    }\n    System.out.print(Arbitre.detecterVictoire(t) + " ");\n}\nSystem.out.println();' },
    { nom: 'Pas de gagnant', main: 'String[][] vide = { {"","",""}, {"","",""}, {"","",""} };\nSystem.out.println(Arbitre.detecterVictoire(vide));\nString[][] nul = { {"X","O","X"}, {"X","O","O"}, {"O","X","X"} };\nSystem.out.println(Arbitre.detecterVictoire(nul));' },
  ],
});
X.push({
  id: 'java-score', niveau: 8, diff: 3, type: 'java', fichier: 'Fenetre.java', titre: 'Séance 4 : score et écouteurs anonymes',
  consigne: R`<p>Une fenêtre (titre <code>Score</code>, taille 260 × 100) avec un <code>FlowLayout</code> et, dans cet ordre : un <code>JLabel</code> <code>0</code>, un bouton <code>+1</code>, un bouton <code>reset</code>. Chaque bouton a son écouteur <b>anonyme</b> (ou une lambda) :</p>
<pre><code class="java">bouton.addActionListener(new ActionListener() {
    @Override
    public void actionPerformed(ActionEvent e) {
        …
    }
});</code></pre>
<p>Le premier augmente le score et met à jour le texte, le second remet à 0. Garde les boutons dans des attributs, avec les getters <code>getPlus()</code> et <code>getReset()</code>.</p>`,
  exemple: { avant: 'Après trois clics sur +1 :', fenetre: 'JFrame f = new JFrame("Score"); f.setSize(260, 100); f.setLayout(new FlowLayout()); f.add(new JLabel("3")); f.add(new JButton("+1")); f.add(new JButton("reset")); f.setVisible(true);' },
  depart: SWING + J`

public class Fenetre extends JFrame {
    private int valeur = 0;
    private JLabel leScore = new JLabel("0");
    private JButton plus = new JButton("+1");
    private JButton reset = new JButton("reset");

    public Fenetre() {
        setTitle("Score");
        setSize(260, 100);

    }

    public JButton getPlus() {
        return plus;
    }

    public JButton getReset() {
        return reset;
    }
}
`,
  solution: SWING + J`

public class Fenetre extends JFrame {
    private int valeur = 0;
    private JLabel leScore = new JLabel("0");
    private JButton plus = new JButton("+1");
    private JButton reset = new JButton("reset");

    public Fenetre() {
        setTitle("Score");
        setSize(260, 100);
        setLayout(new FlowLayout());
        add(leScore);
        add(plus);
        add(reset);
        plus.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                valeur++;
                leScore.setText("" + valeur);
            }
        });
        reset.addActionListener(e -> {
            valeur = 0;
            leScore.setText("0");
        });
    }

    public JButton getPlus() {
        return plus;
    }

    public JButton getReset() {
        return reset;
    }
}
`,
  indices: ['<code>setLayout(new FlowLayout());</code> puis trois <code>add(…)</code> sans zone.', 'L\'écouteur anonyme est écrit <b>dans</b> la classe Fenetre : il peut modifier <code>valeur</code> et <code>leScore</code> directement.', 'Changer <code>valeur</code> ne change pas l\'écran : il faut aussi <code>leScore.setText("" + valeur);</code>. Fais attention à la fin : <code>});</code>'],
  explication: '<p>Une classe anonyme voit les attributs de la classe qui l\'entoure : le « chemin » vers l\'information est gratuit. Avec un écouteur externe, il aurait fallu lui donner la fenêtre dans son constructeur.</p><p>La lambda <code>e -&gt; { … }</code> est la forme courte, possible parce qu\'<code>ActionListener</code> n\'a qu\'une méthode.</p>',
  tests: [
    { nom: 'Au départ', fenetre: true, main: 'new Fenetre().setVisible(true);' },
    { nom: 'Trois clics', fenetre: true, main: 'Fenetre f = new Fenetre();\nf.setVisible(true);\nf.getPlus().doClick();\nf.getPlus().doClick();\nf.getPlus().doClick();' },
    { nom: 'Reset', fenetre: true, main: 'Fenetre f = new Fenetre();\nf.setVisible(true);\nf.getPlus().doClick();\nf.getPlus().doClick();\nf.getReset().doClick();' },
    { nom: 'Reset puis un clic', fenetre: true, main: 'Fenetre f = new Fenetre();\nf.setVisible(true);\nf.getPlus().doClick();\nf.getPlus().doClick();\nf.getReset().doClick();\nf.getPlus().doClick();' },
  ],
});
X.push({
  id: 'java-morpion', niveau: 8, diff: 5, type: 'java', fichier: 'EcouteurBouton.java', titre: 'Séance 4 : le morpion complet',
  consigne: R`<p>Assemble tout. L'écouteur reçoit la grille dans son constructeur (c'est le « chemin » du sujet). <code>actionPerformed</code> doit :</p>
<ol><li>ne rien faire si la partie est terminée ou si la case est prise ;</li><li>poser le symbole et changer de tour ;</li>
<li>appeler <code>saGrille.gagnant()</code> : 1 pour X, 2 pour O, 0 pour personne ;</li>
<li>en cas de victoire, afficher la boîte <code>JOptionPane.showMessageDialog(null, "Les rouges ont gagne")</code> (ou <code>"Les jaunes ont gagne"</code> pour O) et terminer la partie.</li></ol>
<p>Écris aussi <code>void recommencer()</code> : les 9 cases sont vidées, la partie reprend, X commence.</p>`,
  prelude: SWING + J`

public class Grille extends JPanel {
    private JButton[][] lesBoutons = new JButton[3][3];
    private EcouteurBouton monEcouteur = new EcouteurBouton(this);

    public Grille() {
        setLayout(new GridLayout(3, 3));
        for (int i = 0; i < 9; i++) {
            lesBoutons[i / 3][i % 3] = new JButton("");
            lesBoutons[i / 3][i % 3].addActionListener(monEcouteur);
            add(lesBoutons[i / 3][i % 3]);
        }
    }
    public JButton[][] getLesBoutons() { return lesBoutons; }
    public EcouteurBouton getMonEcouteur() { return monEcouteur; }

    public int gagnant() {
        int[][] g = { {0,1,2}, {3,4,5}, {6,7,8}, {0,3,6}, {1,4,7}, {2,5,8}, {0,4,8}, {2,4,6} };
        for (int[] c : g) {
            String a = texte(c[0]);
            if (!a.equals("") && a.equals(texte(c[1])) && a.equals(texte(c[2]))) return a.equals("X") ? 1 : 2;
        }
        return 0;
    }
    private String texte(int n) { return lesBoutons[n / 3][n % 3].getText(); }
}
`,
  exemple: { avant: 'Les rouges gagnent sur la diagonale. Une boîte « Les rouges ont gagne » s\'ouvre, puis :', fenetre: 'JFrame f = new JFrame("Morpion"); f.setSize(220, 220); f.setLayout(new GridLayout(3, 3)); String[] t = {"X", "O", "O", "", "X", "", "", "", "X"}; for (String s : t) f.add(new JButton(s)); f.setVisible(true);' },
  depart: SWING + J`

public class EcouteurBouton implements ActionListener {
    private char xo = 'X';
    private boolean jeuTermine = false;
    private Grille saGrille;

    public EcouteurBouton(Grille g) {
        saGrille = g;
    }

    @Override
    public void actionPerformed(ActionEvent e) {

    }

    public void recommencer() {

    }
}
`,
  solution: SWING + J`

public class EcouteurBouton implements ActionListener {
    private char xo = 'X';
    private boolean jeuTermine = false;
    private Grille saGrille;

    public EcouteurBouton(Grille g) {
        saGrille = g;
    }

    @Override
    public void actionPerformed(ActionEvent e) {
        JButton b = (JButton) e.getSource();
        if (jeuTermine || !b.getText().equals("")) {
            return;
        }
        b.setText("" + xo);
        xo = xo == 'X' ? 'O' : 'X';
        switch (saGrille.gagnant()) {
            case 1:
                JOptionPane.showMessageDialog(null, "Les rouges ont gagne");
                jeuTermine = true;
                break;
            case 2:
                JOptionPane.showMessageDialog(null, "Les jaunes ont gagne");
                jeuTermine = true;
                break;
        }
    }

    public void recommencer() {
        for (JButton[] ligne : saGrille.getLesBoutons()) {
            for (JButton b : ligne) {
                b.setText("");
            }
        }
        jeuTermine = false;
        xo = 'X';
    }
}
`,
  indices: ['Une seule condition de sortie en haut : <code>if (jeuTermine || !b.getText().equals("")) { return; }</code>', 'Pose d\'abord le symbole, demande le gagnant <b>ensuite</b> : c\'est le nouveau coup qui peut gagner.', '<code>recommencer</code> parcourt <code>saGrille.getLesBoutons()</code> avec deux boucles, puis remet <code>jeuTermine</code> à false et <code>xo</code> à \'X\'.'],
  explication: '<p>La grille crée l\'écouteur en lui donnant <code>this</code>, l\'écouteur garde la grille dans un attribut : le chemin marche dans les deux sens. Pour le score, il faudrait de la même façon que la grille connaisse la fenêtre.</p><p>Essaie le vrai morpion sur ton ordinateur : copie ces deux classes et une fenêtre, tout fonctionnera.</p>',
  tests: [
    { nom: 'Victoire des rouges', fenetre: true, dialogues: true, main: 'Grille g = new Grille();\nJFrame f = new JFrame("Morpion");\nf.setSize(220, 220);\nf.add(g);\nf.setVisible(true);\nJButton[][] t = g.getLesBoutons();\nt[0][0].doClick();\nt[0][1].doClick();\nt[1][1].doClick();\nt[0][2].doClick();\nt[2][2].doClick();\nt[2][0].doClick();   // trop tard, la partie est finie' },
    { nom: 'Victoire des jaunes, case prise', dialogues: true, main: 'Grille g = new Grille();\nJButton[][] t = g.getLesBoutons();\nint[] coups = {0, 0, 3, 1, 4, 8, 5, 6, 7};\nfor (int c : coups) {\n    t[c / 3][c % 3].doClick();\n}\nfor (JButton[] ligne : t) {\n    System.out.println("[" + ligne[0].getText() + "][" + ligne[1].getText() + "][" + ligne[2].getText() + "]");\n}' },
    { nom: 'Recommencer', dialogues: true, main: 'Grille g = new Grille();\nJButton[][] t = g.getLesBoutons();\nint[] coups = {0, 3, 1, 4, 2};\nfor (int c : coups) t[c / 3][c % 3].doClick();\ng.getMonEcouteur().recommencer();\nSystem.out.println("[" + t[0][0].getText() + "]");\nt[2][2].doClick();\nt[2][1].doClick();\nSystem.out.println(t[2][2].getText() + t[2][1].getText());' },
  ],
});
X.push({
  id: 'java-paint', niveau: 8, diff: 4, type: 'java', fichier: 'ZoneGraphique.java', titre: 'TP Paint : dessiner des formes',
  consigne: R`<p>Le TP Paint range des <code>Forme</code> dans une collection, et la zone de dessin les redessine toutes. Pour dessiner, on redéfinit <code>paintComponent</code> d'un <code>JPanel</code> : Swing l'appelle tout seul quand il faut afficher, et fournit le « pinceau » <code>Graphics</code>.</p>
<div class="scroll"><table class="procs"><tr><td><code>g.setColor(Color.RED)</code></td><td>change la couleur</td></tr><tr><td><code>g.drawLine(x1, y1, x2, y2)</code></td><td>un trait entre deux points</td></tr><tr><td><code>g.drawOval(x, y, largeur, hauteur)</code></td><td>un ovale dans un rectangle</td></tr></table></div>
<p>Écris dans le même fichier :</p>
<ul><li><code>Droite</code> et <code>Cercle</code>, qui héritent de <code>Forme</code> (même constructeur à 5 paramètres). Les points (xi, yi) et (xf, yf) sont les deux extrémités de la droite, ou deux coins opposés du rectangle qui entoure le cercle ;</li>
<li><code>ZoneGraphique extends JPanel</code>, avec <code>ajouter(Forme f)</code> (range la forme, puis <code>repaint()</code>), <code>effacerDerniere()</code> (ne fait rien si c'est vide) et <code>paintComponent</code>, qui demande à chaque forme de se dessiner.</li></ul>`,
  prelude: SWING + J`

public abstract class Forme {
    protected int xi, yi, xf, yf;
    protected Color col;
    public Forme(int xi, int yi, int xf, int yf, Color col) {
        this.xi = xi; this.yi = yi; this.xf = xf; this.yf = yf; this.col = col;
    }
    public abstract void dessiner(Graphics g);
}
`,
  exemple: { code: 'ZoneGraphique z = new ZoneGraphique();\nz.ajouter(new Droite(10, 90, 190, 90, Color.BLACK));\nz.ajouter(new Cercle(60, 20, 120, 80, Color.RED));', fenetre: 'class P extends JPanel { protected void paintComponent(Graphics g) { super.paintComponent(g); g.setColor(Color.BLACK); g.drawLine(10, 90, 190, 90); g.setColor(Color.RED); g.drawOval(60, 20, 60, 60); } } JFrame f = new JFrame("Paint"); f.setSize(220, 160); f.add(new P()); f.setVisible(true);' },
  depart: SWING + J`
import java.util.ArrayList;

// Droite et Cercle

public class ZoneGraphique extends JPanel {
    private ArrayList<Forme> formes = new ArrayList<>();

    public void ajouter(Forme f) {

    }

    public void effacerDerniere() {

    }

    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);       // efface le fond

    }
}
`,
  solution: SWING + J`
import java.util.ArrayList;

class Droite extends Forme {
    public Droite(int xi, int yi, int xf, int yf, Color col) {
        super(xi, yi, xf, yf, col);
    }

    @Override
    public void dessiner(Graphics g) {
        g.setColor(col);
        g.drawLine(xi, yi, xf, yf);
    }
}

class Cercle extends Forme {
    public Cercle(int xi, int yi, int xf, int yf, Color col) {
        super(xi, yi, xf, yf, col);
    }

    @Override
    public void dessiner(Graphics g) {
        g.setColor(col);
        g.drawOval(Math.min(xi, xf), Math.min(yi, yf), Math.abs(xf - xi), Math.abs(yf - yi));
    }
}

public class ZoneGraphique extends JPanel {
    private ArrayList<Forme> formes = new ArrayList<>();

    public void ajouter(Forme f) {
        formes.add(f);
        repaint();
    }

    public void effacerDerniere() {
        if (!formes.isEmpty()) {
            formes.remove(formes.size() - 1);
            repaint();
        }
    }

    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);       // efface le fond
        for (Forme f : formes) {
            f.dessiner(g);
        }
    }
}
`,
  indices: ['<code>drawOval</code> attend le coin <b>en haut à gauche</b>, puis une largeur et une hauteur, pas un second point : <code>Math.abs(xf - xi)</code>.', 'Si l\'utilisateur a tracé de droite à gauche, xf est plus petit que xi : le coin est <code>Math.min(xi, xf)</code>, <code>Math.min(yi, yf)</code>.', '<code>paintComponent</code> : une boucle <code>for (Forme f : formes) { f.dessiner(g); }</code>. Toujours pas d\'<code>instanceof</code>.'],
  explication: '<p>Une fenêtre ne garde pas ses dessins : dès qu\'elle est cachée puis réaffichée, tout est à refaire. C\'est pour cela qu\'on range les formes (le <b>modèle</b>) et qu\'on les redessine (la <b>vue</b>). Effacer une forme, c\'est l\'enlever de la liste, puis <code>repaint()</code>.</p><p>N\'appelle jamais <code>paintComponent</code> toi-même : <code>repaint()</code> demande à Swing de le faire. Dans le TP, un <code>MouseListener</code> (le <b>contrôleur</b>) note le point de départ dans <code>mousePressed</code> et crée la forme dans <code>mouseReleased</code>.</p>',
  tests: [
    { nom: 'Une droite et un cercle', fenetre: true, main: 'ZoneGraphique z = new ZoneGraphique();\nJFrame f = new JFrame("Paint");\nf.setSize(220, 160);\nf.add(z);\nz.ajouter(new Droite(10, 90, 190, 90, Color.BLACK));\nz.ajouter(new Cercle(60, 20, 120, 80, Color.RED));\nf.setVisible(true);' },
    { nom: 'Tracé de droite à gauche', fenetre: true, main: 'ZoneGraphique z = new ZoneGraphique();\nJFrame f = new JFrame("Paint");\nf.setSize(220, 160);\nf.add(z);\nz.ajouter(new Cercle(120, 80, 60, 20, Color.BLUE));\nz.ajouter(new Droite(190, 100, 10, 10, Color.RED));\nf.setVisible(true);' },
    { nom: 'Redessiner après un changement', requis: /formes\.add[\s\S]*repaint\s*\([\s\S]*formes\.remove[\s\S]*repaint\s*\(/, message: 'Appelle repaint() après avoir modifié la liste, dans ajouter et dans effacerDerniere : sinon l\'écran ne change pas.' },
    { nom: 'Effacer la dernière', fenetre: true, main: 'ZoneGraphique z = new ZoneGraphique();\nJFrame f = new JFrame("Paint");\nf.setSize(220, 160);\nf.add(z);\nz.effacerDerniere();\nz.ajouter(new Cercle(60, 20, 120, 80, Color.RED));\nz.ajouter(new Droite(10, 90, 190, 90, Color.BLACK));\nz.effacerDerniere();\nf.setVisible(true);' },
  ],
});
const HORLOGE = J`
public class Fenetre extends JFrame implements Runnable {
    private JLabel lab, lab2;
    private SimpleDateFormat s;
    private Date date;
    private JButton b;
    private int typeAffichage;

    public Fenetre() {
        typeAffichage = 1;
        setLayout(new GridLayout(1, 3));
        s = new SimpleDateFormat("HH:mm:ss");
        setSize(300, 200);
        lab2 = new JLabel("00:00:00");
        b = new JButton("CHANGE");
        b.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent actionEvent) {
                typeAffichage++;
                System.out.println("*" + typeAffichage + "*");
            }
        });
        lab = new JLabel(System.getProperty("user.home"));
        add(lab); add(lab2); add(b);
        setVisible(true);
    }

    @Override
    public void run() {
        int i = 1; long reste;
        do {
            date = new Date();
            reste = 24*60*60 - (date.getHours()*60*60 + date.getMinutes()*60 + date.getSeconds());
            if (typeAffichage % 2 == 1) lab2.setText(s.format(date));
            else lab2.setText(reste + "");
            if (i++ % 2 == 0) this.getContentPane().setBackground(Color.YELLOW);
            else this.getContentPane().setBackground(Color.cyan);
            try { Thread.sleep(1000); } catch (InterruptedException e) { }
            System.out.println("TOP sera écrit à chaque seconde");
        } while (true);
    }
}

public class Main {
    public static void main(String[] args) {
        Fenetre f = new Fenetre();
        f.run();
    }
}
`;
X.push({
  id: 'java-horloge-quiz', niveau: 8, diff: 4, type: 'quiz', lang: 'java', titre: 'Quiz de fin de semestre : l\'horloge',
  consigne: R`<p>Le document « exercice pour quizz » du cours. Lis le code en entier avant de répondre.</p><pre><code class="java">${HORLOGE.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>`,
  questions: [
    { q: 'Combien de fichiers <code>.class</code> la compilation produit-elle ?', reponses: ['3', 'trois'], pourquoi: '<code>Fenetre.class</code>, <code>Main.class</code> et <code>Fenetre$1.class</code> pour la classe <b>anonyme</b> de l\'écouteur.' },
    { q: 'Que montre <code>lab2</code> juste après le démarrage ?', choix: ['Le nombre de secondes avant minuit', 'L\'heure actuelle, comme 14:05:32', 'Toujours 00:00:00'], bonne: 1, pourquoi: '<code>typeAffichage</code> vaut 1, donc 1 % 2 == 1 : on affiche l\'heure au format <code>HH:mm:ss</code>.' },
    { q: 'Que s\'affiche-t-il dans la <b>console</b> au premier clic sur CHANGE ?', reponses: ['*2*'], pourquoi: 'On ajoute 1 avant d\'afficher. Le label passera aux secondes restantes au prochain tour de boucle.' },
    { q: 'Quelle est la première couleur de fond ?', choix: ['Cyan', 'Jaune', 'Gris'], bonne: 0, pourquoi: 'Au premier tour i vaut 1. <code>i++ % 2</code> utilise l\'ancienne valeur : 1 % 2 vaut 1, donc branche <code>else</code>.' },
    { q: 'Pourquoi <code>Thread.sleep</code> est-il dans un <code>try</code> ?', choix: ['Pour que ça aille plus vite', 'Il peut lever InterruptedException, une exception vérifiée : le compilateur l\'exige', 'C\'est facultatif'], bonne: 1, pourquoi: 'Sans try ni throws : « unreported exception InterruptedException; must be caught or declared to be thrown ».' },
    { q: 'La classe implémente <code>Runnable</code>, mais <code>main</code> appelle <code>f.run()</code>. Y a-t-il un nouveau thread ?', choix: ['Oui, Runnable le crée', 'Non : il faudrait <code>new Thread(f).start()</code>. Ici la boucle occupe le thread principal'], bonne: 1, pourquoi: 'Toute ligne placée après <code>f.run();</code> ne serait jamais exécutée. Seul <code>start()</code> lance un thread.' },
  ],
  indices: ['Compte les classes, y compris celles qui n\'ont pas de nom.', 'Déroule un tour de boucle à la main, avec les valeurs de départ.', '<code>run()</code> est une méthode comme une autre. C\'est <code>start()</code> qui crée un fil d\'exécution.'],
  explication: '<p>Méthode pour ce genre de question : écris sur ta feuille la valeur de chaque variable, ligne après ligne. La plupart des pièges sont dans les <code>i++</code>, les <code>% 2</code> et l\'ordre des instructions.</p>',
});

/* ======================= Niveau 10 : examen ======================= */
const ec = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
X.push({
  id: 'java-transport-quiz', niveau: 9, diff: 3, type: 'quiz', lang: 'java', titre: 'Quiz : MoyenDeTransport, Voiture, Taxi',
  consigne: R`<p>Le document « classes Java pour le quizz ».</p><pre><code class="java">${ec(J`
package transport;
public abstract class MoyenDeTransport {
    protected int nbPassagersMax;
    protected int nbPassagersActuel;
    public MoyenDeTransport(int nbPM, int nbPA) { nbPassagersMax = nbPM; nbPassagersActuel = nbPA; }
    public abstract void embarquerDesPassagers(int n);
    public String toString() { return " {nbPassagersMax=" + nbPassagersMax + ", nbPassagersActuel=" + nbPassagersActuel + "}"; }
}

public class Voiture extends MoyenDeTransport {
    protected String marque;
    protected int km;
    public Voiture(String m, int k, int nbPassaMax, int nbPass) { super(nbPassaMax, nbPass); marque = m; km = k; }
    public int getKm() { return km; }
    public final void rouler() { ++km; }
    public String toString() { return "Voiture{" + "marque=" + marque + ", km=" + km + super.toString() + '}'; }
    public final void embarquerDesPassagers(int n) {
        try {
            if (nbPassagersActuel + n <= nbPassagersMax) {
                nbPassagersActuel += n;
                System.out.println("SUCCES: " + n + " passager(s) bien embarqué(s)");
            } else throw new CapaciteDepasseeException();
        } catch (Exception e) { System.out.println(e); }
    }
}

public class Taxi extends Voiture {
    private double prixKilometrique;
    public Taxi(String m, int km, double pk, int NbPM, int nbPA) { super(m, km, NbPM, nbPA); prixKilometrique = pk; }
    public String toString() { return "Taxi{" + super.toString() + " prixKilometrique=" + prixKilometrique + '}'; }
}

public class CapaciteDepasseeException extends Exception {       // paquetage MesExceptions
    public String toString() { return "désolé, plus assez de places !! "; }
}`)}</code></pre>`,
  questions: [
    { q: 'Qu\'affiche <code>System.out.println(new Voiture("VW", 10, 5, 2));</code> ?', reponses: ['Voiture{marque=VW, km=10 {nbPassagersMax=5, nbPassagersActuel=2}}'], pourquoi: '<code>super.toString()</code> ajoute le texte de MoyenDeTransport, qui commence par un espace. Deux accolades fermantes à la fin.' },
    { q: 'Qu\'affiche ce code ?', code: 'Taxi t = new Taxi("Dacia", 0, 1.5, 4, 3);\nt.embarquerDesPassagers(2);', choix: ['SUCCES: 2 passager(s) bien embarqué(s)', 'Le programme s\'arrête sur une exception', 'désolé, plus assez de places !!'], bonne: 2, pourquoi: '3 + 2 dépasse 4 : l\'exception est lancée <b>et attrapée</b> dans la même méthode. <code>println(e)</code> appelle son <code>toString</code>.' },
    { q: 'Peut-on redéfinir <code>rouler()</code> dans <code>Taxi</code> ?', choix: ['Oui', 'Non, elle est final'], bonne: 1, pourquoi: '« rouler() in Taxi cannot override rouler() in Voiture: overridden method is final ».' },
    { q: '<code>MoyenDeTransport m = new MoyenDeTransport(5, 0);</code> : correct ?', choix: ['Oui, il a un constructeur', 'Non, la classe est abstraite'], bonne: 1, pourquoi: 'Son constructeur ne sert qu\'aux filles, par <code>super(…)</code>.' },
    { q: 'Dans une méthode de <code>Taxi</code>, peut-on écrire <code>km++;</code> ?', choix: ['Oui : km est protected et Taxi hérite de Voiture', 'Non, il faut setKm'], bonne: 0, pourquoi: '<code>protected</code> est visible dans les classes filles. <code>prixKilometrique</code>, private, ne serait pas visible dans une fille de Taxi.' },
    { q: 'Pourquoi <code>Voiture</code> a-t-elle besoin de <code>import MesExceptions.CapaciteDepasseeException;</code> ?', choix: ['Parce que c\'est une exception', 'Parce que cette classe est dans un autre paquetage', 'Pour pouvoir en hériter'], bonne: 1, pourquoi: 'Les classes du même paquetage se voient sans import, les autres non.' },
  ],
  indices: ['Pour un <code>toString</code> en cascade, remplace chaque <code>super.toString()</code> par le texte de la mère, espaces compris.', 'Suis l\'exception : où est-elle lancée, où est le premier catch qui convient ?', 'Repère les mots-clés <code>final</code>, <code>abstract</code>, <code>protected</code> : chacun fait l\'objet d\'une question.'],
  explication: '<p>Défaut de ce code : en attrapant sa propre exception, <code>embarquerDesPassagers</code> empêche l\'appelant de savoir que l\'embarquement a échoué. Un <code>throws</code> aurait été plus utile.</p>',
});
const QUID = J`
package model;                                         // toutes ces classes sont dans model
public abstract class Personnage {
    protected String nom;
    int age;
    public Personnage(String n, int a) { nom = n; age = a; }
    public String toString() { return "nom=" + nom + " age=" + age; }
    public String getNom() { return nom; }
    public void aUnTrucADire(String m) { System.out.println(this.nom + ":" + m); }
    public boolean equal(Object o) { return nom.equals(((Personnage) o).nom); }
}
public class Joueur extends Personnage implements Comparable {
    private static int N;
    private int numero;
    private boolean possedeLeBallon;
    private boolean membreDuneEquipe;
    public Joueur(String name, int age) { super(name, age); this.numero = ++N; }
    public String toString() {
        return "{" + super.toString() + " numero=" + numero + "} " + (possedeLeBallon ? " j'ai le ballon " : "");
    }
    public boolean equals(Object o) { return this.numero == ((Joueur) o).numero; }
    public int compareTo(Object o) { return nom.compareTo(((Joueur) o).nom); }
    public void aUnTrucADire(String m) { System.out.println("<" + this.nom + ">:" + m); }
    // … getters et setters …
}
public class Lanceur extends Joueur {
    public Lanceur(String name, int age) { super(name, age); }
    public String toString() { return "\n" + super.toString() + "(lanceur)"; }
}
public class Attrapeur extends Lanceur {
    public static final int nbCoupsMAX = 3;
    private int nbCoups;
    public Attrapeur(String name, int age) { super(name, age); nbCoups = 0; }
    public String toString() { return super.toString() + "(attrapeur)"; }
}`;
X.push({
  id: 'java-quidditch-quiz', niveau: 9, diff: 4, type: 'quiz', lang: 'java', titre: 'Examen 2025 : Quidditch, les personnages',
  consigne: R`<p>Sujet du 17 décembre 2025, première moitié (questions 1, 12 à 19). Le <code>main</code>, dans la classe <code>Main</code>, hors du paquetage <code>model</code> :</p>
<pre><code class="java">Lanceur l1 = new Lanceur("Yassine", 15);          // ligne 8, puis dans l'ordre :
// l2 Louis 16, l3 Eytan 17, l4 Felix 15, l5 Omar 16, l6 Joseph 17
Attrapeur a1 = new Attrapeur("Rayan", 14), a2 = new Attrapeur("Malone", 15);
System.out.println(l1);                           // ligne 17
…                                                 // AL contient les 8 joueurs
Lanceur l7 = new Lanceur("Bob", 17);
Personnage l8 = new Lanceur("Bob", 18);
System.out.println("***" + l7.equals(l8) + "***");   // ligne 36
l8.aUnTrucADire("je suis prêt");                  // ligne 37
TreeSet&lt;Joueur&gt; arbre = new TreeSet&lt;&gt;();
arbre.addAll(AL);
for (Joueur j : arbre) System.out.println(j.getNom());   // ligne 40
if (a1 instanceof Personnage) System.out.println("vrai"); else System.out.println("faux");</code></pre>
<pre><code class="java">${ec(QUID)}</code></pre>`,
  questions: [
    { q: 'Question 1 : après une ligne vide, qu\'affiche la ligne 17 ?', reponses: ['{nom=Yassine age=15 numero=1} (lanceur)'], pourquoi: 'Trois <code>toString</code> en cascade. L\'espace après <code>}</code> vient de Joueur, et le <code>\\n</code> de Lanceur donne la ligne vide. Yassine n\'a pas le ballon.' },
    { q: 'Question 12 : quelle est la classe mère de <code>Lanceur</code> ?', reponses: ['Joueur'], pourquoi: 'La mère directe, celle qui suit <code>extends</code>.' },
    { q: 'Question 13 : et celle de <code>Personnage</code> ?', reponses: ['Object', 'java.lang.Object'], pourquoi: 'Pas de <code>extends</code> : c\'est <code>Object</code>.' },
    { q: 'Question 14 : ligne 8, peut-on remplacer <code>Lanceur l1</code> par <code>Joueur l1</code> ?', choix: ['Oui : un Lanceur est un Joueur', 'Non : les types doivent être identiques'], bonne: 0, pourquoi: 'L\'affichage ne changerait même pas, puisque le type réel reste Lanceur.' },
    { q: 'Question 15 : peut-on écrire <code>Personnage p1 = new Personnage("SONIC", 30);</code> ?', choix: ['Oui, le constructeur est public', 'Non, Personnage est abstraite'], bonne: 1, pourquoi: '« Personnage is abstract; cannot be instantiated ».' },
    { q: 'Question 16 : qu\'affiche la ligne 36 ?', reponses: ['***false***'], pourquoi: '<code>equals</code> de Joueur compare les <b>numéros</b>, tous différents. Le piège : <code>equal</code> (sans s) de Personnage compare les noms, mais elle n\'est jamais appelée.' },
    { q: 'Question 17 : qu\'affiche la ligne 37 ?', choix: ['Bob:je suis prêt', '&lt;Bob&gt;:je suis prêt', 'Erreur : l8 est un Personnage'], bonne: 1, pourquoi: 'Le type <b>réel</b> de l8 est Lanceur, qui hérite de la version de Joueur.' },
    { q: 'Question 18 : les trois premiers noms affichés par la ligne 40, séparés par des virgules ?', reponses: ['Eytan, Felix, Joseph', 'Eytan,Felix,Joseph', 'Eytan Felix Joseph'], pourquoi: 'Le TreeSet trie avec <code>compareTo</code>, par nom : Eytan, Felix, Joseph, Louis, Malone, Omar, Rayan, Yassine.' },
    { q: 'Question 19 : et la dernière ligne ?', reponses: ['vrai'], pourquoi: 'Attrapeur → Lanceur → Joueur → Personnage : <code>instanceof</code> remonte toute la famille.' },
  ],
  indices: ['Dessine l\'arbre : Object, Personnage, Joueur, Lanceur, Attrapeur.', 'Pour chaque appel, pars de la classe réelle et remonte jusqu\'à trouver la méthode.', 'Lis les noms des méthodes lettre par lettre : <code>equal</code> n\'est pas <code>equals</code>.'],
  explication: '<p>L\'examen se fait sans ordinateur : entraîne-toi à écrire les affichages à la main, espaces compris.</p><p><code>@Override</code> au-dessus de <code>equal</code> aurait signalé la faute de frappe à la compilation. C\'est tout l\'intérêt de l\'annotation.</p>',
});
X.push({
  id: 'java-quidditch-quiz2', niveau: 9, diff: 5, type: 'quiz', lang: 'java', titre: 'Examen 2025 : Quidditch, la partie',
  consigne: R`<p>Deuxième moitié (questions 3 à 11, 20 et 21). Les classes de l'exercice précédent, plus :</p>
<pre><code class="java">${ec(J`
public class Grandeurs {                                   // paquetage model
    private static int NOMBRE_MAX_JOUEURS_PAR_EQUIPE;      // AL.size() / 2, donc 4
    private static int NOMBRE_ATTRAPEURS_PAR_EQUIPE;
    public static void setNombreAttrapeursParEquipe() {
        switch (NOMBRE_MAX_JOUEURS_PAR_EQUIPE) {
            case 1: case 2: case 3: case 4: NOMBRE_ATTRAPEURS_PAR_EQUIPE = 1; break;
            case 5: case 6: case 7:         NOMBRE_ATTRAPEURS_PAR_EQUIPE = 2; break;
            default:                        NOMBRE_ATTRAPEURS_PAR_EQUIPE = 3;
        }
    }
}
public class Equipe {                                      // paquetage model
    private Joueur lesJoueurs[];
    private int score;
    private String nom;
    // remplirJoueurs : tire au hasard des joueurs libres, (max - attrapeurs) lanceurs et les attrapeurs
    public void joueUnePartieContre(Equipe adv, Fenetre f) {
        …
        lesEquipes[qui].lesJoueurs[k].setPossedeLeBallon(true);                         // ligne 165
        System.out.println("\nEQUIPE QUI COMMENCE : " + lesEquipes[qui].getNom());      // ligne 166
        do {
            … // le ballon passe à un joueur au hasard de l'AUTRE équipe
            f.getPg().add(new JLabel(lesEquipes[e].lesJoueurs[k].getNom()));            // ligne 179
            if (lesEquipes[e].lesJoueurs[k] instanceof Attrapeur) {    // l'attrapeur vient de recevoir
                if (((Attrapeur) lesEquipes[e].lesJoueurs[k]).getNbCoups() == Attrapeur.nbCoupsMAX - 1)
                    PartieTerminee = true;
                … // nbCoups + 1
                lesEquipes[e].score++;
            }
        } while (!PartieTerminee);
    }
}`)}</code></pre>`,
  questions: [
    { q: 'Question 5 : composition d\'une équipe ?', choix: ['4 joueurs : 3 lanceurs et 1 attrapeur', '8 joueurs : 6 lanceurs et 2 attrapeurs', '4 joueurs : 2 lanceurs et 2 attrapeurs'], bonne: 0, pourquoi: '8 joueurs / 2 = 4. Le <code>switch</code> sans break entre les cas 1 à 4 donne 1 attrapeur.' },
    { q: 'Question 3, sans le mélange : la liste AL est dans cet ordre, et le hasard tire 0, puis 7, puis 2, puis 1. Qui compose l\'équipe e1 ?', code: '// l1 à l6 : Yassine, Louis, Eytan, Felix, Omar, Joseph\n// a1, a2 : Rayan, Malone\nAL.add(l1); AL.add(l2); AL.add(l3); AL.add(l4);\nAL.add(l5); AL.add(l6); AL.add(a1); AL.add(a2);', choix: ['Louis, Malone, Felix, Eytan', 'Yassine, Rayan, Louis, Eytan', 'Yassine, Malone, Eytan, Louis'], bonne: 2, pourquoi: 'Les indices commencent à 0. Les quatre sont acceptés : trois lanceurs et un attrapeur. Dans le vrai sujet, la ligne 22 mélange la liste et la ligne 31 affiche e2 : la réponse exacte est donc imprévisible.' },
    { q: 'Question 4 : quels joueurs ne sont jamais censés être dans la même équipe ?', choix: ['Yassine et Louis', 'Rayan et Malone', 'Bob et Bob'], bonne: 1, pourquoi: 'Les deux seuls attrapeurs, et il en faut un par équipe. (En réalité le code a un défaut, corrigé dans l\'exercice « composer une équipe ».)' },
    { q: 'Question 6 : quels scores finaux sont <b>impossibles</b> ?', choix: ['3-3', '2-2', '4-3', '3-1', '2-3', '3-0'], bonne: [0, 1, 2], pourquoi: 'La partie s\'arrête dès qu\'un attrapeur a 3 points : une seule équipe a exactement 3, l\'autre a 0, 1 ou 2.' },
    { q: 'Question 7 : ligne 166, peut-on remplacer <code>.getNom()</code> par <code>.nom</code> ?', choix: ['Oui : c\'est l\'attribut private de Equipe, et on est dans Equipe', 'Non, il est private'], bonne: 0, pourquoi: 'On demande le nom d\'une <b>équipe</b>. <code>private</code> autorise tout le code de la même classe, même pour un autre objet.' },
    { q: 'Question 8 : et ligne 179, <code>lesJoueurs[k].nom</code> ?', choix: ['Non, Equipe n\'hérite pas de Personnage', 'Oui : nom est protected et Equipe est dans le même paquetage'], bonne: 1, pourquoi: 'On oublie souvent que <code>protected</code> ouvre aussi à tout le paquetage.' },
    { q: 'Question 9 : ligne 165, <code>.possedeLeBallon = true</code> à la place du setter ?', choix: ['Oui, même paquetage', 'Non : l\'attribut est private dans Joueur'], bonne: 1, pourquoi: '« possedeLeBallon has private access in Joueur ».' },
    { q: 'Question 10 : dans <code>Equipe</code>, peut-on écrire <code>System.out.println(j.age);</code> avec <code>Joueur j</code> ?', choix: ['Oui : age n\'a pas de mot-clé, il est visible dans le paquetage model', 'Non'], bonne: 0, pourquoi: 'Visibilité « paquetage ».' },
    { q: 'Question 11 : et dans <code>Main</code>, <code>System.out.println(l1.age);</code> ?', choix: ['Oui', 'Non : Main n\'est pas dans model'], bonne: 1, pourquoi: '« age is not public in Personnage; cannot be accessed from outside package ».' },
    { q: 'Question 20 : quelles affirmations sont justes ?', choix: ['La première équipe arrivée à 3 gagne', 'Il faut 2 points d\'écart', 'La partie est gagnée quand un attrapeur a reçu 3 fois le ballon', 'Tous les lanceurs doivent avoir reçu le ballon'], bonne: [0, 2], pourquoi: 'C\'est la même chose dite de deux façons : chaque réception par l\'attrapeur vaut un point.' },
    { q: 'Question 21 : avec deux lanceurs de plus dans AL (10 joueurs), composition prévue d\'une équipe ?', choix: ['5 joueurs : 4 lanceurs, 1 attrapeur', '5 joueurs : 3 lanceurs, 2 attrapeurs', '10 joueurs'], bonne: 1, pourquoi: '10 / 2 = 5, et le <code>case 5</code> donne 2 attrapeurs. Mais il n\'y a que 2 attrapeurs en tout : la deuxième équipe ne pourrait jamais se remplir, et le <code>do while</code> tournerait sans fin.' },
  ],
  indices: ['Pour les questions de visibilité : 1. dans quelle classe est écrite la ligne ? 2. dans quelle classe est l\'attribut ? 3. quel mot-clé ?', 'Même classe : tout est permis. Même paquetage : tout sauf private. Ailleurs : public seulement (et protected pour les filles).', 'Pour le score, cherche la condition qui arrête la boucle.'],
  explication: '<p>Cinq questions sur 21 portent sur les visibilités : apprends le tableau du niveau 6 par cœur, ce sont des points faciles.</p>',
});
X.push({
  id: 'java-joueur', niveau: 9, diff: 4, type: 'java', fichier: 'Joueur.java', titre: 'Examen : réécrire Joueur proprement',
  consigne: R`<p>Écris <code>Joueur extends Personnage implements Comparable&lt;Joueur&gt;</code>, en version moderne et sans les défauts du sujet :</p>
<ul><li>un <code>numero</code> unique (1, 2, 3…) et <code>possedeLeBallon</code> avec son setter <code>setPossedeLeBallon(boolean b)</code> ;</li>
<li><code>toString()</code> : <code>{nom=Yassine age=15 numero=1}</code>, suivi de <code> a le ballon</code> s'il l'a ;</li>
<li><code>equals(Object o)</code> : même numéro. Elle doit renvoyer <code>false</code> pour <code>null</code> ou une autre classe, au lieu de planter ;</li>
<li><code>compareTo(Joueur j)</code> : par nom, puis par numéro pour deux homonymes.</li></ul>`,
  prelude: J`
public abstract class Personnage {
    protected String nom;
    protected int age;
    public Personnage(String nom, int age) { this.nom = nom; this.age = age; }
    public String getNom() { return nom; }
    @Override
    public String toString() { return "nom=" + nom + " age=" + age; }
}
`,
  exemple: { code: 'Joueur a = new Joueur("Yassine", 15), b = new Joueur("Bob", 17), c = new Joueur("Bob", 18);\na.setPossedeLeBallon(true);\nSystem.out.println(a);\nSystem.out.println(b.equals(c) + " " + b.equals("Bob"));\nSystem.out.println(new TreeSet<Joueur>(List.of(c, b, a)));', sortie: '{nom=Yassine age=15 numero=1} a le ballon\nfalse false\n[{nom=Bob age=17 numero=2}, {nom=Bob age=18 numero=3}, {nom=Yassine age=15 numero=1} a le ballon]' },
  depart: 'public class Joueur {\n\n}\n',
  solution: J`
public class Joueur extends Personnage implements Comparable<Joueur> {
    private static int N;
    private int numero;
    private boolean possedeLeBallon;

    public Joueur(String nom, int age) {
        super(nom, age);
        numero = ++N;
    }

    public void setPossedeLeBallon(boolean b) {
        possedeLeBallon = b;
    }

    @Override
    public String toString() {
        return "{" + super.toString() + " numero=" + numero + "}" + (possedeLeBallon ? " a le ballon" : "");
    }

    @Override
    public boolean equals(Object o) {
        return o instanceof Joueur j && numero == j.numero;
    }

    @Override
    public int hashCode() {
        return numero;
    }

    @Override
    public int compareTo(Joueur j) {
        int c = nom.compareTo(j.nom);
        if (c != 0) {
            return c;
        }
        return numero - j.numero;
    }
}
`,
  indices: ['L\'en-tête : <code>public class Joueur extends Personnage implements Comparable&lt;Joueur&gt;</code>, puis le compteur <code>static</code> comme d\'habitude.', 'equals en une ligne : <code>return o instanceof Joueur j && numero == j.numero;</code>', 'compareTo : si les noms diffèrent, leur comparaison ; sinon <code>numero - j.numero</code>.'],
  explication: '<p>Dans la version du sujet, deux homonymes donnent <code>compareTo == 0</code> : un <code>TreeSet</code> n\'en garderait qu\'un, Bob perdrait son frère. Et <code>((Joueur) o).numero</code> sans vérification lève une <code>ClassCastException</code>.</p><p>Bonne règle : <code>compareTo</code> doit renvoyer 0 exactement quand <code>equals</code> dit vrai.</p>',
  tests: [
    { nom: 'Affichage', main: 'Joueur a = new Joueur("Yassine", 15), b = new Joueur("Bob", 17);\na.setPossedeLeBallon(true);\nSystem.out.println(a);\nSystem.out.println(b);\na.setPossedeLeBallon(false);\nSystem.out.println(a);' },
    { nom: 'equals', main: 'Joueur a = new Joueur("Bob", 17), b = new Joueur("Bob", 17);\nSystem.out.println(a.equals(a));\nSystem.out.println(a.equals(b));\nSystem.out.println(a.equals(null));\nSystem.out.println(a.equals("Bob"));' },
    { nom: 'Tri et TreeSet', main: 'Joueur a = new Joueur("Omar", 16), b = new Joueur("Bob", 17), c = new Joueur("Bob", 18), d = new Joueur("Eytan", 17);\nTreeSet<Joueur> s = new TreeSet<>();\ns.add(c);\ns.add(a);\ns.add(d);\ns.add(b);\ns.add(a);\nfor (Joueur j : s) {\n    System.out.println(j);\n}' },
  ],
});
X.push({
  id: 'java-equipe', niveau: 9, diff: 5, type: 'java', fichier: 'Equipe.java', titre: 'Examen : composer une équipe sans bug',
  consigne: R`<p>Le <code>remplirJoueurs</code> du sujet a deux défauts :</p>
<ol><li>une variable <b>locale</b> <code>nbJoueursActuel</code> cache l'attribut du même nom : <code>toString</code> affiche toujours 0 ;</li>
<li>un <code>Attrapeur</code> est aussi un <code>Lanceur</code> (il en hérite) : il peut prendre une place de lanceur, et une équipe se retrouve avec deux attrapeurs.</li></ol>
<p>Corrige <code>remplir</code>. Elle parcourt la liste dans l'ordre et prend les joueurs <b>libres</b> tant qu'il reste une place de leur catégorie : <code>nbLanceurs</code> lanceurs et <code>nbAttrapeurs</code> attrapeurs. Elle renvoie <code>true</code> si l'équipe est complète.</p>`,
  prelude: J`
public class Joueur {
    private String nom;
    private boolean membreDuneEquipe;
    public Joueur(String nom) { this.nom = nom; }
    public String getNom() { return nom; }
    public boolean getMembreDuneEquipe() { return membreDuneEquipe; }
    public void setMembreDuneEquipe(boolean b) { membreDuneEquipe = b; }
}
// ===== Lanceur.java =====
public class Lanceur extends Joueur { public Lanceur(String nom) { super(nom); } }
// ===== Attrapeur.java =====
public class Attrapeur extends Lanceur { public Attrapeur(String nom) { super(nom); } }
`,
  exemple: { code: 'ArrayList<Joueur> al = new ArrayList<>(List.of(new Attrapeur("Rayan"), new Attrapeur("Malone"),\n    new Lanceur("Yassine"), new Lanceur("Louis"), new Lanceur("Eytan"), new Lanceur("Felix")));\nEquipe e1 = new Equipe("FGES1"), e2 = new Equipe("FGES2");\nSystem.out.println(e1.remplir(al, 2, 1) + " " + e1);\nSystem.out.println(e2.remplir(al, 2, 1) + " " + e2);', sortie: 'true FGES1 (3) : Rayan Yassine Louis\ntrue FGES2 (3) : Malone Eytan Felix' },
  depart: J`
import java.util.ArrayList;

public class Equipe {
    private String nom;
    private int nbJoueursActuel;
    private Joueur[] lesJoueurs = new Joueur[10];

    public Equipe(String nom) {
        this.nom = nom;
    }

    public boolean remplir(ArrayList<Joueur> alj, int nbLanceurs, int nbAttrapeurs) {
        int nbJoueursActuel = 0, lanceurs = 0, attrapeurs = 0;
        for (Joueur j : alj) {
            if (j instanceof Lanceur && lanceurs < nbLanceurs
                    || j instanceof Attrapeur && attrapeurs < nbAttrapeurs) {
                lesJoueurs[nbJoueursActuel++] = j;
                j.setMembreDuneEquipe(true);
                if (j instanceof Attrapeur) attrapeurs++;
                else lanceurs++;
            }
        }
        return nbJoueursActuel == nbLanceurs + nbAttrapeurs;
    }

    @Override
    public String toString() {
        String s = nom + " (" + nbJoueursActuel + ") :";
        for (int i = 0; i < nbJoueursActuel; i++) {
            s += " " + lesJoueurs[i].getNom();
        }
        return s;
    }
}
`,
  solution: J`
import java.util.ArrayList;

public class Equipe {
    private String nom;
    private int nbJoueursActuel;
    private Joueur[] lesJoueurs = new Joueur[10];

    public Equipe(String nom) {
        this.nom = nom;
    }

    public boolean remplir(ArrayList<Joueur> alj, int nbLanceurs, int nbAttrapeurs) {
        int lanceurs = 0, attrapeurs = 0;
        for (Joueur j : alj) {
            if (j.getMembreDuneEquipe()) {
                continue;
            }
            boolean pris = false;
            if (j instanceof Attrapeur) {
                if (attrapeurs < nbAttrapeurs) {
                    attrapeurs++;
                    pris = true;
                }
            } else if (lanceurs < nbLanceurs) {
                lanceurs++;
                pris = true;
            }
            if (pris) {
                lesJoueurs[nbJoueursActuel++] = j;
                j.setMembreDuneEquipe(true);
            }
        }
        return lanceurs == nbLanceurs && attrapeurs == nbAttrapeurs;
    }

    @Override
    public String toString() {
        String s = nom + " (" + nbJoueursActuel + ") :";
        for (int i = 0; i < nbJoueursActuel; i++) {
            s += " " + lesJoueurs[i].getNom();
        }
        return s;
    }
}
`,
  indices: ['Enlève <code>nbJoueursActuel</code> de la déclaration <code>int …;</code> : sans le mot <code>int</code>, c\'est l\'attribut qui est utilisé.', 'Teste <code>instanceof Attrapeur</code> <b>en premier</b>, et le lanceur dans le <code>else</code> : la classe la plus précise d\'abord, comme pour les <code>catch</code>.', 'Saute les joueurs déjà pris : <code>if (j.getMembreDuneEquipe()) continue;</code>'],
  explication: '<p>Déclarer une variable locale du même nom qu\'un attribut s\'appelle le <b>masquage</b> (shadowing). Aucun message, aucune erreur : seulement un attribut qui reste à 0. IntelliJ colore différemment attributs et variables locales, regarde la couleur.</p>',
  tests: [
    { nom: 'Deux attrapeurs en tête de liste', main: 'ArrayList<Joueur> al = new ArrayList<>(List.of(new Attrapeur("Rayan"), new Attrapeur("Malone"), new Lanceur("Yassine"), new Lanceur("Louis"), new Lanceur("Eytan"), new Lanceur("Felix")));\nEquipe e1 = new Equipe("FGES1"), e2 = new Equipe("FGES2");\nSystem.out.println(e1.remplir(al, 2, 1) + " " + e1);\nSystem.out.println(e2.remplir(al, 2, 1) + " " + e2);' },
    { nom: 'Les 8 joueurs de l\'examen', main: 'ArrayList<Joueur> al = new ArrayList<>();\nfor (String n : new String[] {"Yassine", "Louis", "Eytan", "Felix", "Omar", "Joseph"}) al.add(new Lanceur(n));\nal.add(new Attrapeur("Rayan"));\nal.add(new Attrapeur("Malone"));\nEquipe e1 = new Equipe("FGES1"), e2 = new Equipe("FGES2");\nSystem.out.println(e1.remplir(al, 3, 1) + " " + e1);\nSystem.out.println(e2.remplir(al, 3, 1) + " " + e2);' },
    { nom: 'Pas assez d\'attrapeurs', main: 'ArrayList<Joueur> al = new ArrayList<>(List.of(new Lanceur("Yassine"), new Lanceur("Louis"), new Attrapeur("Rayan")));\nEquipe e = new Equipe("FGES3");\nSystem.out.println(e.remplir(al, 1, 2) + " " + e);' },
  ],
});
X.push({
  id: 'java-conteneurs', niveau: 9, diff: 4, type: 'java', fichier: 'Plateforme.java', titre: 'TP8 : empiler des conteneurs',
  consigne: R`<p>Un porte-conteneurs est une grille d'emplacements, et chaque emplacement est une <b>pile</b>. <code>ArrayDeque</code> sert de pile : <code>push(x)</code> pose dessus, <code>pop()</code> enlève celui du dessus, <code>size()</code>, <code>isEmpty()</code>.</p>
<p>Complète <code>Plateforme</code> :</p>
<ul><li>le constructeur crée une pile dans <b>chaque</b> case du tableau ;</li>
<li><code>boolean charger(Conteneur c, int l, int col)</code> : pose le conteneur, ou renvoie <code>false</code> si la pile a déjà <code>hauteurMax</code> conteneurs ;</li>
<li><code>Conteneur decharger(int l, int col)</code> : enlève et renvoie celui du dessus, <code>null</code> si la pile est vide ;</li>
<li><code>int poidsPile(int l, int col)</code> : la somme des poids.</li></ul>`,
  prelude: J`
public class Conteneur {
    private String destinataire;
    private int poids;
    public Conteneur(String destinataire, int poids) { this.destinataire = destinataire; this.poids = poids; }
    public int getPoids() { return poids; }
    @Override
    public String toString() { return destinataire + "(" + poids + ")"; }
}
`,
  exemple: { code: 'Plateforme p = new Plateforme(2, 3, 2);\nSystem.out.println(p.charger(new Conteneur("Lille", 10), 0, 1));\nSystem.out.println(p.charger(new Conteneur("Paris", 25), 0, 1));\nSystem.out.println(p.charger(new Conteneur("Lyon", 5), 0, 1));\nSystem.out.println(p.poidsPile(0, 1));\nSystem.out.println(p.decharger(0, 1));', sortie: 'true\ntrue\nfalse\n35\nParis(25)' },
  depart: J`
import java.util.ArrayDeque;

public class Plateforme {
    private int hauteurMax;
    private ArrayDeque<Conteneur>[][] piles;

    public Plateforme(int nbL, int nbC, int hauteurMax) {
        this.hauteurMax = hauteurMax;
        piles = new ArrayDeque[nbL][nbC];
    }

    public boolean charger(Conteneur c, int l, int col) {
        return false;
    }

    public Conteneur decharger(int l, int col) {
        return null;
    }

    public int poidsPile(int l, int col) {
        return 0;
    }
}
`,
  solution: J`
import java.util.ArrayDeque;

public class Plateforme {
    private int hauteurMax;
    private ArrayDeque<Conteneur>[][] piles;

    public Plateforme(int nbL, int nbC, int hauteurMax) {
        this.hauteurMax = hauteurMax;
        piles = new ArrayDeque[nbL][nbC];
        for (int i = 0; i < nbL; i++) {
            for (int j = 0; j < nbC; j++) {
                piles[i][j] = new ArrayDeque<>();
            }
        }
    }

    public boolean charger(Conteneur c, int l, int col) {
        if (piles[l][col].size() >= hauteurMax) {
            return false;
        }
        piles[l][col].push(c);
        return true;
    }

    public Conteneur decharger(int l, int col) {
        if (piles[l][col].isEmpty()) {
            return null;
        }
        return piles[l][col].pop();
    }

    public int poidsPile(int l, int col) {
        int somme = 0;
        for (Conteneur c : piles[l][col]) {
            somme += c.getPoids();
        }
        return somme;
    }
}
`,
  indices: ['<code>new ArrayDeque[nbL][nbC]</code> crée des cases à <code>null</code>. Deux boucles et un <code>new ArrayDeque&lt;&gt;()</code> par case, comme pour les boutons du morpion.', '<code>pop()</code> sur une pile vide lève <code>NoSuchElementException</code> : teste <code>isEmpty()</code> avant.', 'Une pile se parcourt avec un simple <code>for (Conteneur c : piles[l][col])</code>, sans rien enlever.'],
  explication: '<p>Le code du TP utilise <code>add</code>, qui range <b>à la fin</b> (comportement de file). Pour le poids total, ça ne change rien ; pour décharger, si : avec <code>push</code> et <code>pop</code>, le dernier posé est le premier sorti, comme dans un vrai port.</p>',
  tests: [
    { nom: 'Charger et peser', main: 'Plateforme p = new Plateforme(2, 3, 2);\nSystem.out.println(p.charger(new Conteneur("Lille", 10), 0, 1));\nSystem.out.println(p.charger(new Conteneur("Paris", 25), 0, 1));\nSystem.out.println(p.charger(new Conteneur("Lyon", 5), 0, 1));\nSystem.out.println(p.charger(new Conteneur("Lyon", 5), 1, 2));\nSystem.out.println(p.poidsPile(0, 1) + " " + p.poidsPile(1, 2) + " " + p.poidsPile(0, 0));' },
    { nom: 'Décharger', main: 'Plateforme p = new Plateforme(1, 1, 5);\np.charger(new Conteneur("Lille", 10), 0, 0);\np.charger(new Conteneur("Paris", 25), 0, 0);\nSystem.out.println(p.decharger(0, 0));\nSystem.out.println(p.decharger(0, 0));\nSystem.out.println(p.decharger(0, 0));' },
  ],
});
X.push({
  id: 'java-barycentre', niveau: 9, diff: 5, type: 'java', fichier: 'Equilibre.java', titre: 'TP8 : l\'équilibre du navire',
  consigne: R`<p>Le navire est stable si son <b>barycentre</b> est proche de son centre. <code>poids[i][j]</code> est le poids de la pile à la ligne i, colonne j. Un emplacement mesure 50 de large et 80 de haut : le centre de la case (i, j) est en <code>x = 25 + 50 × j</code> et <code>y = 40 + 80 × i</code>.</p>
<ol><li><code>static double[] barycentre(int[][] poids)</code> : le tableau {xG, yG}, où xG est la moyenne des x <b>pondérée</b> par les poids (somme des poids × x, divisée par le poids total). Navire vide : <code>null</code>.</li>
<li><code>static int[] meilleurePlace(int[][] poids, int p)</code> : la case {i, j} où poser un conteneur de poids <code>p</code> pour que le barycentre soit le plus près possible du centre du navire. À égalité, la première en lisant ligne par ligne. Le tableau reçu ne doit pas être modifié à la fin.</li></ol>`,
  exemple: { code: 'int[][] t = { {10, 0, 30} };\nSystem.out.println(Arrays.toString(Equilibre.barycentre(t)));\nSystem.out.println(Arrays.toString(Equilibre.meilleurePlace(t, 20)));', sortie: '[100.0, 40.0]\n[0, 0]' },
  depart: J`
public class Equilibre {
    public static double[] barycentre(int[][] poids) {
        return null;
    }

    public static int[] meilleurePlace(int[][] poids, int p) {
        return null;
    }
}
`,
  solution: J`
public class Equilibre {
    public static double[] barycentre(int[][] poids) {
        double sommeX = 0, sommeY = 0, total = 0;
        for (int i = 0; i < poids.length; i++) {
            for (int j = 0; j < poids[i].length; j++) {
                sommeX += poids[i][j] * (25 + 50 * j);
                sommeY += poids[i][j] * (40 + 80 * i);
                total += poids[i][j];
            }
        }
        if (total == 0) {
            return null;
        }
        return new double[] { sommeX / total, sommeY / total };
    }

    public static int[] meilleurePlace(int[][] poids, int p) {
        double xC = poids[0].length * 50 / 2.0, yC = poids.length * 80 / 2.0;
        double mini = Double.MAX_VALUE;
        int[] place = null;
        for (int i = 0; i < poids.length; i++) {
            for (int j = 0; j < poids[i].length; j++) {
                poids[i][j] += p;                       // on essaie
                double[] g = barycentre(poids);
                poids[i][j] -= p;                       // on remet comme avant
                double d = Math.sqrt(Math.pow(g[0] - xC, 2) + Math.pow(g[1] - yC, 2));
                if (d < mini) {
                    mini = d;
                    place = new int[] { i, j };
                }
            }
        }
        return place;
    }
}
`,
  indices: ['Trois accumulateurs en <code>double</code> : somme des poids × x, somme des poids × y, total. Deux boucles imbriquées.', 'Pour essayer une place : ajoute p dans la case, calcule le barycentre, <b>enlève p</b>.', 'Le centre du navire est à la moitié de sa largeur (<code>nbColonnes * 50 / 2.0</code>) et de sa hauteur. La distance : <code>Math.sqrt(dx * dx + dy * dy)</code>.'],
  explication: '<p>Essayer toutes les cases et garder la meilleure s\'appelle un algorithme <b>glouton</b> quand on le répète conteneur après conteneur. Il ne trouve pas toujours l\'équilibre parfait, mais en triant d\'abord les conteneurs du plus lourd au plus léger (avec un <code>Comparator</code>), le résultat est très bon. C\'est ce que fait la classe <code>SimulationChargement</code>.</p>',
  tests: [
    { nom: 'Barycentre', main: 'System.out.println(Arrays.toString(Equilibre.barycentre(new int[][] { {10, 0, 30} })));\nSystem.out.println(Arrays.toString(Equilibre.barycentre(new int[][] { {5, 5}, {5, 5} })));\nSystem.out.println(Arrays.toString(Equilibre.barycentre(new int[][] { {0, 0}, {0, 7} })));\nSystem.out.println(Equilibre.barycentre(new int[2][2]) == null);' },
    { nom: 'Meilleure place', main: 'int[][] t = { {10, 0, 30} };\nSystem.out.println(Arrays.toString(Equilibre.meilleurePlace(t, 20)));\nSystem.out.println(Arrays.toString(t[0]));\nSystem.out.println(Arrays.toString(Equilibre.meilleurePlace(new int[3][3], 5)));\nSystem.out.println(Arrays.toString(Equilibre.meilleurePlace(new int[][] { {8, 0}, {0, 0} }, 8)));\nSystem.out.println(Arrays.toString(Equilibre.meilleurePlace(new int[2][2], 5)));\nSystem.out.println(Arrays.toString(Equilibre.meilleurePlace(new int[][] { {9, 0, 4}, {0, 2, 0} }, 6)));' },
  ],
});
})(typeof window !== 'undefined' ? window : globalThis);
