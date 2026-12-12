/* Cours résumé : programmation objet en Java */
(function (G) {
const H = String.raw;
G.COURS = G.COURS || {};
const ec = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const C = (lang, src) => `<pre><code class="${lang}">${ec(src.replace(/^\n/, '').replace(/\s+$/, ''))}</code></pre>`;

const SVG_REF = H`<figure class="diag"><svg viewBox="0 0 640 210" role="img" aria-label="Les variables p2 et p3 contiennent la même adresse : elles désignent le même objet bob. La variable p1 désigne un autre objet, alice" font-family="Inter, sans-serif" font-size="13">
<defs><marker id="jr-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>
<g stroke="currentColor" stroke-width="1.6" fill="none">
<rect x="40" y="34" width="90" height="34" rx="6"/><rect x="40" y="88" width="90" height="34" rx="6"/><rect x="40" y="142" width="90" height="34" rx="6"/>
<rect x="360" y="22" width="220" height="58" rx="10"/><rect x="360" y="112" width="220" height="58" rx="10"/>
<line x1="130" y1="51" x2="358" y2="51" marker-end="url(#jr-a)"/>
<line x1="130" y1="105" x2="358" y2="134" marker-end="url(#jr-a)"/>
<line x1="130" y1="159" x2="358" y2="148" marker-end="url(#jr-a)"/></g>
<g fill="currentColor"><text x="20" y="20" font-size="12">les variables</text><text x="360" y="14" font-size="12">les objets (créés par new)</text>
<g font-family="JetBrains Mono, monospace"><text x="85" y="56" text-anchor="middle">p1</text><text x="85" y="110" text-anchor="middle">p2</text><text x="85" y="164" text-anchor="middle">p3</text>
<text x="376" y="46">nom = "alice"</text><text x="376" y="66">age = 20</text><text x="376" y="136">nom = "bob"</text><text x="376" y="156">age = 26</text></g></g>
</svg><figcaption>Après <code>p3 = p2;</code> : trois variables, mais deux objets. Modifier l'objet par p3, c'est changer ce que voit p2.</figcaption></figure>`;

const SVG_UML = H`<figure class="diag"><svg viewBox="0 0 660 330" role="img" aria-label="Diagramme de classes : Pilote et Technicien héritent de Personne, Formule1 et Camion héritent de Voiture, une personne a zéro ou une voiture, une voiture a un moteur" font-family="Inter, sans-serif" font-size="13">
<g stroke="currentColor" stroke-width="1.6" fill="none">
<rect x="30" y="30" width="170" height="92" rx="8"/><line x1="30" y1="56" x2="200" y2="56"/><line x1="30" y1="98" x2="200" y2="98"/>
<rect x="300" y="30" width="150" height="92" rx="8"/><line x1="300" y1="56" x2="450" y2="56"/><line x1="300" y1="98" x2="450" y2="98"/>
<rect x="530" y="30" width="110" height="68" rx="8"/><line x1="530" y1="56" x2="640" y2="56"/>
<line x1="200" y1="76" x2="300" y2="76"/><path d="M450,64 l11,-6 l11,6 l-11,6 z" fill="currentColor"/><line x1="472" y1="64" x2="530" y2="64"/>
<rect x="10" y="220" width="100" height="62" rx="8"/><line x1="10" y1="246" x2="110" y2="246"/>
<rect x="134" y="220" width="110" height="62" rx="8"/><line x1="134" y1="246" x2="244" y2="246"/>
<rect x="290" y="220" width="100" height="62" rx="8"/><line x1="290" y1="246" x2="390" y2="246"/>
<rect x="410" y="220" width="100" height="62" rx="8"/><line x1="410" y1="246" x2="510" y2="246"/>
<path d="M115,122 l-9,15 h18 z"/><path d="M60,220 V180 H189 V220 M115,180 V137"/>
<path d="M375,122 l-9,15 h18 z"/><path d="M340,220 V180 H460 V220 M375,180 V137"/></g>
<g fill="currentColor" font-weight="700" text-anchor="middle"><text x="115" y="48">Personne</text><text x="375" y="48">Voiture</text><text x="585" y="48">Moteur</text><text x="60" y="238">Pilote</text><text x="189" y="238">Technicien</text><text x="340" y="238">Formule1</text><text x="460" y="238">Camion</text></g>
<g fill="currentColor" font-size="11" font-family="JetBrains Mono, monospace"><text x="38" y="72">- nom : String</text><text x="38" y="90">- argent : double</text><text x="38" y="114">+ acheter(Voiture)</text><text x="308" y="72">- marque : String</text><text x="308" y="90">- modele : String</text><text x="308" y="114">+ getModele()</text><text x="538" y="74">- puissance</text><text x="538" y="90">- carburant</text><text x="18" y="266">- nbGP</text><text x="142" y="266">- specialite</text><text x="298" y="266">- sponsor</text><text x="418" y="266">- poids</text></g>
<g fill="currentColor" font-size="11"><text x="206" y="70">0..1</text><text x="276" y="70">0..1</text><text x="516" y="80">1</text><text x="250" y="96" text-anchor="middle">possède</text></g>
</svg><figcaption>Triangle vide : héritage (« est un »). Trait simple : association (« connaît »). Losange plein : composition (« est fait de »).</figcaption></figure>`;

const SVG_MVC = H`<figure class="diag"><svg viewBox="0 0 640 220" role="img" aria-label="Le clic sur la vue prévient le contrôleur, qui modifie le modèle, puis la vue se redessine" font-family="Inter, sans-serif" font-size="13">
<defs><marker id="jm-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>
<g stroke="currentColor" stroke-width="1.6" fill="none"><rect x="20" y="60" width="160" height="84" rx="10"/><rect x="240" y="60" width="160" height="84" rx="10"/><rect x="460" y="60" width="160" height="84" rx="10"/>
<line x1="180" y1="88" x2="238" y2="88" marker-end="url(#jm-a)"/><line x1="400" y1="88" x2="458" y2="88" marker-end="url(#jm-a)"/><path d="M540,144 V186 H100 V146" marker-end="url(#jm-a)"/></g>
<g fill="currentColor" text-anchor="middle"><text x="100" y="90" font-weight="700">Vue</text><text x="100" y="110" font-size="12">Fenetre, Grille</text><text x="100" y="128" font-size="12">ce qu'on voit</text>
<text x="320" y="90" font-weight="700">Contrôleur</text><text x="320" y="110" font-size="12">EcouteurBouton</text><text x="320" y="128" font-size="12">ce qui réagit</text>
<text x="540" y="90" font-weight="700">Modèle</text><text x="540" y="110" font-size="12">Score, Joueur, Forme</text><text x="540" y="128" font-size="12">les données, les règles</text>
<text x="209" y="78" font-size="11">1. clic</text><text x="429" y="78" font-size="11">2. modifie</text><text x="320" y="204" font-size="11">3. l'écran est mis à jour avec les nouvelles données</text></g>
</svg><figcaption>Le modèle ne sait pas qu'une fenêtre existe : on pourrait le réutiliser dans une application de téléphone.</figcaption></figure>`;

G.COURS.java = {
titre: 'Programmation objet en Java : le cours en une histoire',
intro: H`<p>Le fil rouge : <b>Noé</b>, stagiaire dans une écurie de formule 1, écrit le logiciel qui gère l'équipe et ses véhicules. Il part d'une classe <code>Personne</code> et finit avec une écurie complète… et un morpion pour la pause.</p>`,
sections: [
{ id: 'j-fil', titre: 'Le fil rouge : Noé et l\'écurie', html: H`
<p>L'écurie a des pilotes, des techniciens, des formules 1 et des camions. Tout est dans un tableur : un technicien s'est retrouvé au volant d'une formule 1, et un pilote a été embauché deux fois. Noé doit écrire un logiciel qui rend ces erreurs <b>impossibles</b>. Son parcours :</p>
<ol>
<li>il apprend les bases du langage et à lire les <b>messages du compilateur</b> ;</li>
<li>il décrit une personne avec une <b>classe</b> et en fabrique avec <code>new</code> ;</li>
<li>il protège les données : c'est l'<b>encapsulation</b> ;</li>
<li>il relie les personnes à leur voiture : les <b>associations</b> ;</li>
<li>il distingue pilotes et techniciens grâce à l'<b>héritage</b> ;</li>
<li>il impose des règles avec les <b>classes abstraites</b> et les <b>interfaces</b> ;</li>
<li>il gère les erreurs avec les <b>exceptions</b> ;</li>
<li>il range l'équipe dans des <b>collections</b> ;</li>
<li>il ouvre enfin une <b>fenêtre</b>.</li></ol>
<div class="memo"><b>À retenir</b><p>Programmer « objet », c'est découper le problème en <b>objets qui savent des choses</b> (attributs) et <b>savent faire des choses</b> (méthodes), puis les faire travailler ensemble. Chaque objet est responsable de ses données : on lui demande, on ne se sert pas.</p></div>`},

{ id: 'j-bases', titre: '1. Les bases du langage', html: H`
${C('java', H`
public class Main {                               // dans le fichier Main.java
    public static void main(String[] args) {      // le programme commence ici
        String nom = "Alonso";
        int age = 43;
        double salaire = 1500.5;
        boolean titulaire = true;
        char initiale = 'A';
        System.out.println(nom + " a " + (age + 1) + " ans l'an prochain");
    }
}`)}
<p><code>javac Main.java</code> <b>compile</b> le source en bytecode (<code>Main.class</code>), <code>java Main</code> l'<b>exécute</b> dans la machine virtuelle. Le même <code>.class</code> tourne sous Windows, Mac ou Linux.</p>
<p>Java est <b>fortement typé</b> : chaque variable a un type, déclaré une fois, et le compilateur refuse les mélanges dangereux.</p>
<div class="tbl"><table><tr><th>Famille</th><th>Types</th><th>La variable contient…</th></tr>
<tr><td>types primitifs (minuscule)</td><td><code>int long double float char boolean byte short</code></td><td>la valeur</td></tr>
<tr><td>classes (majuscule)</td><td><code>String</code>, <code>Personne</code>, tableaux…</td><td>l'adresse d'un objet, ou <code>null</code></td></tr></table></div>
<h3>Les pièges de calcul</h3>
<ul><li><code>7 / 2</code> vaut 3 (deux entiers) ; <code>7 / 2.0</code> vaut 3,5.</li>
<li><code>(int) 6.9</code> vaut 6 : un transtypage <b>coupe</b>, il n'arrondit pas.</li>
<li><code>"total : " + 2 + 3</code> donne « total : 23 » ; avec <code>(2 + 3)</code>, « total : 5 ».</li>
<li><code>a = i++</code> : a reçoit l'ancienne valeur ; <code>a = ++i</code> : la nouvelle.</li></ul>
<h3>Conditions et boucles</h3>
${C('java', H`
if (age >= 18 && age < 65) { … } else if (age < 18) { … } else { … }

for (int i = 0; i < 10; i++) { … }        // nombre de tours connu
while (essais < 3) { … }                   // tant que
do { … } while (reponse != 1);             // au moins une fois

switch (couleur) {
    case 1: System.out.println("rouge"); break;    // sans break, on continue dans le cas suivant
    case 2: System.out.println("jaune"); break;
    default: System.out.println("inconnue");
}`)}
<h3>Les chaînes</h3>
<p><code>s.length()</code>, <code>s.charAt(0)</code>, <code>s.toLowerCase()</code>, <code>s.split(";")</code>, <code>s.equals(t)</code>. Une chaîne ne change jamais : chaque méthode en renvoie une <b>nouvelle</b>.</p>
<div class="memo"><b>À retenir</b><ul>
<li>Une classe publique par fichier, et le fichier porte son nom.</li>
<li>Deux chaînes se comparent avec <code>equals</code>, jamais avec <code>==</code>.</li>
<li>Lis la <b>première</b> erreur du compilateur : le fichier, la ligne, la raison. Les suivantes en sont souvent des conséquences.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-java-types-quiz">Quiz : types et calculs</a><a class="btn" href="#ex-java-premiers">Nombres premiers</a><a class="btn" href="#ex-java-palindrome">Palindrome</a><a class="btn" href="#ex-java-erreurs-quiz">Comprendre le compilateur</a></div>`},

{ id: 'j-classes', titre: '2. Classes et objets (séance 1)', html: H`
<p>Une <b>classe</b> est un plan. Un <b>objet</b>, ou <b>instance</b>, est fabriqué d'après ce plan avec <code>new</code>.</p>
<div class="fil"><b>Fil rouge : la première classe de Noé</b>${C('java', H`
public class Personne {
    String nom;                                    // attributs
    int age;
    double argent;

    public Personne() {                            // constructeur par défaut
        nom = "inconnu";
        age = -1;
    }
    public Personne(String nom, int age, double argent) {   // constructeur spécialisé
        this.nom = nom;                            // this.nom : l'attribut ; nom : le paramètre
        this.age = age;
        this.argent = argent;
    }
    public Personne(Personne p) {                  // constructeur par copie
        this(p.nom, p.age, p.argent);              // appelle le constructeur spécialisé
    }
    public boolean donnerArgent(double somme, Personne p) {
        if (somme < 0 || argent < somme) return false;
        argent -= somme;
        p.argent += somme;
        return true;
    }
}`)}${C('java', H`
Personne p1 = new Personne("alice", 20, 10);
Personne p2 = new Personne("bob", 26, 100);
p2.donnerArgent(12.5, p1);          // pendant l'appel, this est p2 et p est p1
System.out.println(p1.argent);      // 22.5`)}</div>
<h3>Le constructeur</h3>
<ul><li>Il porte le nom de la classe et n'a <b>aucun type de retour</b>, même pas <code>void</code>.</li>
<li>Si tu n'en écris aucun, Java en offre un sans paramètre. Dès que tu en écris un, ce cadeau disparaît.</li>
<li>On peut en écrire plusieurs, avec des paramètres différents : c'est une <b>surcharge</b>.</li></ul>
<h3>Une variable contient une adresse</h3>
${SVG_REF}
<p><code>p3 = p2</code> ne copie pas bob : les deux variables désignent le même objet. Pour une vraie copie, <code>p3 = new Personne(p2)</code>. Et <code>p1 == p2</code> compare les <b>adresses</b>, pas le contenu.</p>
<p>De la même façon, quand on donne un objet à une méthode, elle reçoit une copie de l'adresse : elle peut donc <b>modifier l'objet</b>. Avec un <code>int</code>, elle reçoit une copie de la valeur, et l'original ne bouge pas.</p>
<div class="memo"><b>À retenir</b><ul>
<li>Un <code>new</code> = un objet. Pas de <code>new</code>, pas d'objet.</li>
<li>Attribut non rempli : 0, <code>false</code> ou <code>null</code>. Variable <b>locale</b> non remplie : erreur de compilation.</li>
<li><code>NullPointerException</code> : ce qui est <b>à gauche du point</b> vaut <code>null</code>.</li>
<li>Pas de <code>free</code> : le ramasse-miettes libère les objets que plus personne ne désigne.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-java-personne">Les constructeurs</a><a class="btn" href="#ex-java-references-quiz">Quiz : les adresses</a><a class="btn" href="#ex-java-donner">Donner de l'argent</a><a class="btn" href="#ex-java-rectangle">Un rectangle</a></div>`},

{ id: 'j-encaps', titre: '3. Encapsulation : private, getters, setters', html: H`
<p>Rien n'empêche aujourd'hui d'écrire <code>p.age = -300;</code>. L'<b>encapsulation</b> ferme les attributs et n'ouvre que des portes contrôlées.</p>
${C('java', H`
private int age;                          // invisible hors de la classe

public int getAge() { return age; }       // getter : lire
public void setAge(int age) {             // setter : modifier, avec un contrôle
    if (age >= 0 && age <= 130) this.age = age;
}`)}
<ul><li>Un attribut avec getter et sans setter est en <b>lecture seule</b> : l'argent, le numéro de série d'un moteur.</li>
<li><code>private</code> protège contre les autres <b>classes</b>. Deux objets Personne peuvent lire leurs attributs privés : c'est pour cela que <code>p.argent</code> marche dans <code>donnerArgent</code>.</li>
<li>IntelliJ écrit tout ça : clic droit, Generate, Getter and Setter.</li></ul>
<h3>static : un seul exemplaire pour toute la classe</h3>
${C('java', H`
private static int nb;         // combien de personnes ont été créées
private int id;                // le numéro de celle-ci

public Personne() { id = ++nb; nom = "inconnu"; }
public Personne(String nom) { this(); this.nom = nom; }     // this() : le comptage est à un seul endroit

public static int getNb() { return nb; }                    // Personne.getNb()`)}
<p>Une méthode <code>static</code> n'a pas de <code>this</code> : elle ne peut pas toucher aux attributs ordinaires. C'est le sens du message « non-static variable cannot be referenced from a static context », qu'on rencontre en écrivant dans <code>main</code>. <code>Math.sqrt</code>, <code>Math.random</code> et <code>Integer.parseInt</code> sont static.</p>
<h3>Tirer au sort</h3>
<p><code>(int) (1 + Math.random() * 10)</code> donne un entier de 1 à 10. <code>Math.random()</code> est dans [0 ; 1[ ; les parenthèses autour du calcul sont indispensables.</p>
<div class="memo"><b>À retenir</b><ul>
<li>Par défaut : attributs <code>private</code>, méthodes utiles aux autres <code>public</code>.</li>
<li><code>static</code> = appartient à la classe. Sans <code>static</code> = chaque objet a le sien.</li>
<li><code>static final</code> = une constante, en majuscules : <code>AGE_MAX</code>.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-java-encapsuler">Encapsuler Personne</a><a class="btn" href="#ex-java-static-id">Un numéro unique</a><a class="btn" href="#ex-java-static-quiz">Quiz : static</a><a class="btn" href="#ex-java-parier">Le pari</a></div>`},

{ id: 'j-object', titre: '4. toString, equals, hashCode', html: H`
<p>Toutes les classes héritent de <code>Object</code>, qui fournit trois méthodes à <b>redéfinir</b> :</p>
<div class="tbl"><table><tr><th>Méthode</th><th>Version d'Object</th><th>Ta version</th></tr>
<tr><td><code>String toString()</code></td><td><code>Personne@1be6f5c3</code></td><td>un texte lisible</td></tr>
<tr><td><code>boolean equals(Object o)</code></td><td>compare les adresses</td><td>compare le contenu</td></tr>
<tr><td><code>int hashCode()</code></td><td>calculé d'après l'objet</td><td>le même nombre pour deux objets égaux</td></tr></table></div>
${C('java', H`
@Override
public String toString() {
    return "Personne{nom='" + nom + "', age=" + age + "}";      // renvoie, n'affiche pas
}

@Override
public boolean equals(Object o) {
    if (this == o) return true;
    if (!(o instanceof Personne autre)) return false;           // null ou autre classe
    return age == autre.age && nom.equals(autre.nom);
}

@Override
public int hashCode() { return Objects.hash(nom, age); }        // import java.util.Objects;`)}
<p><code>System.out.println(p)</code> et <code>"…" + p</code> appellent <code>toString</code> tout seuls. <code>liste.contains(p)</code> appelle <code>equals</code>. <code>HashSet</code> et <code>HashMap</code> utilisent <code>hashCode</code>, puis <code>equals</code>.</p>
<div class="memo"><b>À retenir</b><ul>
<li><code>@Override</code> n'est pas décoratif : il fait vérifier par le compilateur que tu redéfinis bien quelque chose. <code>equal</code> au lieu de <code>equals</code>, et il proteste.</li>
<li>Le paramètre d'<code>equals</code> est un <code>Object</code>. Avec <code>Personne</code>, c'est une surcharge, et les collections ne l'utilisent pas.</li>
<li>On redéfinit <code>equals</code> et <code>hashCode</code> <b>ensemble</b>.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-java-tostring">toString</a><a class="btn" href="#ex-java-equals">equals</a></div>`},

{ id: 'j-assoc', titre: '5. Relier des objets (séance 2)', html: H`
<p>Une personne <b>a une</b> voiture, une voiture <b>a un</b> moteur. En Java, une relation « a un » est un <b>attribut</b> du type de l'autre classe.</p>
${SVG_UML}
<p>L'association est <b>bidirectionnelle</b> quand chaque côté connaît l'autre. Il faut alors mettre à jour <b>les deux côtés</b>, toujours ensemble :</p>
<div class="fil"><b>Fil rouge : acheter une voiture</b>${C('java', H`
public boolean acheter(Voiture v) {
    if (saVoiture != null) {                       // je ne suis pas piéton
        System.out.println("impossible pour " + nom + ", il a deja la " + saVoiture.getModele());
        return false;
    }
    if (v.getSonProprio() != null) {               // elle est déjà vendue
        System.out.println("impossible, elle est a " + v.getSonProprio().getNom());
        return false;
    }
    saVoiture = v;                                 // mon côté
    v.setSonProprio(this);                         // son côté
    return true;
}`)}</div>
<h3>Le piège du toString en boucle</h3>
<p>Si la voiture affiche son moteur et que le moteur affiche sa voiture, les deux <code>toString</code> s'appellent sans fin : <code>StackOverflowError</code>. Remède : l'un des deux n'affiche que le modèle de l'autre. Et il faut prévoir le moteur libre, dont la voiture vaut <code>null</code>.</p>
<div class="memo"><b>À retenir</b><ul>
<li>« 0..1 » : un attribut, qui peut être <code>null</code>. « 0..* » : une collection.</li>
<li>Vérifie d'abord (les refus, un par un), modifie ensuite.</li>
<li><code>a.getB().getC()</code> se lit de gauche à droite. Chaque point peut lever une <code>NullPointerException</code>.</li>
<li>Vendre, c'est <b>trois</b> mises à jour : l'acheteur, la voiture, le vendeur.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-java-voiture">Voiture et moteur</a><a class="btn" href="#ex-java-moteur-tostring">toString sans boucle</a><a class="btn" href="#ex-java-acheter">Acheter</a><a class="btn" href="#ex-java-vendre">Vendre</a><a class="btn" href="#ex-java-association-quiz">Quiz : lire un diagramme</a></div>`},

{ id: 'j-heritage', titre: '6. L\'héritage (séance 2)', html: H`
<p>Un pilote <b>est une</b> personne, avec un nombre de Grands Prix en plus. La classe fille reçoit tout ce que la mère possède, et n'écrit que la différence.</p>
${C('java', H`
public class Pilote extends Personne {
    private int nbGP;

    public Pilote(String nom, int age) {
        super(nom, age);                 // construit d'abord la partie Personne : 1re ligne obligatoire
    }
    public void courirUnGp() { nbGP++; }

    @Override
    public String toString() {           // redéfinition : on complète celle de la mère
        return super.toString() + " Pilote{" + nbGP + " GP}";
    }
}`)}
<div class="tbl"><table><tr><th></th><th>Surcharge (overloading)</th><th>Redéfinition (overriding)</th></tr>
<tr><td>Où ?</td><td>dans la même classe (ou une fille)</td><td>dans une classe fille</td></tr>
<tr><td>Nom</td><td>le même</td><td>le même</td></tr>
<tr><td>Paramètres</td><td><b>différents</b></td><td><b>identiques</b></td></tr>
<tr><td>Choisie…</td><td>à la compilation, d'après les arguments</td><td>à l'exécution, d'après l'objet réel</td></tr></table></div>
<ul><li>Java a l'héritage <b>simple</b> : une seule classe mère. Sans <code>extends</code>, la mère est <code>Object</code>.</li>
<li>Les attributs privés de la mère existent dans la fille, mais elle n'y a pas accès directement : passe par <code>super(…)</code> et les getters.</li>
<li><code>protected</code> : accessible dans la classe, ses filles, et tout le paquetage.</li>
<li>L'ordre de construction : Object, puis la mère, puis la fille.</li>
<li>Une méthode redéfinie ne peut pas être <b>moins</b> visible que l'originale.</li></ul>
<div class="memo"><b>À retenir</b><ul>
<li>« Est un » → <code>extends</code>. « A un » → attribut. Dis la phrase en français avant de coder.</li>
<li>« constructor Personne in class Personne cannot be applied to given types » = il manque <code>super(…)</code>.</li>
<li><code>super.methode()</code> = la version de la mère. Sans <code>super.</code>, la méthode s'appelle elle-même sans fin.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-java-pilote">Pilote</a><a class="btn" href="#ex-java-heritage-quiz">Quiz : les règles</a></div>`},

{ id: 'j-poly', titre: '7. Le polymorphisme', html: H`
${C('java', H`
Personne p = new Pilote("Alonso", 43);     // type déclaré : Personne ; type réel : Pilote

System.out.println(p);                     // toString de Pilote
p.courirUnGp();                            // ERREUR : le compilateur ne voit qu'une Personne
((Pilote) p).courirUnGp();                 // transtypage : « crois-moi, c'est un pilote »
if (p instanceof Pilote pil) {             // vérifier d'abord, sinon ClassCastException
    pil.courirUnGp();
}`)}
<div class="memo"><b>La phrase à savoir</b><p>Le type <b>déclaré</b> autorise (à la compilation), le type <b>réel</b> choisit (à l'exécution).</p></div>
<p>L'intérêt : traiter ensemble des objets différents. La boucle ci-dessous marche pour toutes les sortes de véhicules, y compris celles qui n'existent pas encore.</p>
${C('java', H`
double total = 0;
for (Vehicule v : file) {
    total += v.prix();          // camion, moto, voiture : chacun sa version
}`)}
<div class="fil"><b>Fil rouge : à chacun sa catégorie</b><p>Un pilote ne doit acheter qu'une formule 1. Noé redéfinit <code>acheter</code> dans <code>Pilote</code>, sans recopier le code de l'achat :</p>${C('java', H`
@Override
public boolean acheter(Voiture v) {            // même en-tête que dans Personne
    if (v instanceof Formule1) return super.acheter(v);
    System.out.println("achat croise interdit");
    return false;
}`)}</div>
<p><code>instanceof</code> accepte la classe et ses filles ; <code>p.getClass()</code> donne la classe exacte. <code>null instanceof X</code> est toujours faux.</p>
<div class="memo"><b>À retenir</b><ul>
<li>Vers le haut (fille vers mère) : automatique et sans risque. Vers le bas : transtypage, qui peut échouer.</li>
<li>Une longue suite de <code>instanceof</code> est un signe : il manque sans doute une méthode redéfinie.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-java-parc">Le péage</a><a class="btn" href="#ex-java-poly-quiz">Quiz : déclaré ou réel</a><a class="btn" href="#ex-java-acheter-pilote">Achats croisés</a><a class="btn" href="#ex-java-vendre-pilote">Ventes entre pilotes</a></div>`},

{ id: 'j-abstrait', titre: '8. Classes abstraites et interfaces', html: H`
<p>Un « moyen de transport » tout court n'existe pas : c'est une idée commune à la voiture, au bus, à la moto. Une <b>classe abstraite</b> regroupe ce qui est commun et <b>impose</b> le reste aux filles.</p>
${C('java', H`
public abstract class MoyenDeTransport {
    protected int placesMaxi, placesOccupees;
    public void augmenterCapacite(int n) { placesMaxi += n; }    // écrite, donc héritée
    public abstract int embarquer(int n);                        // pas de corps : à écrire dans les filles
}

public interface Reparable {
    double TVA = 20.0;                                           // constante (public static final)
    double changerLesPneus(int minutes, double prixMinute);      // public abstract, sans l'écrire
}

public class Voiture extends MoyenDeTransport implements Reparable, Taxable { … }`)}
<div class="tbl"><table><tr><th></th><th>Classe abstraite</th><th>Interface</th></tr>
<tr><td>Répond à</td><td>qu'est-ce que c'est ?</td><td>que sait-il faire ?</td></tr>
<tr><td>Combien par classe</td><td>une (<code>extends</code>)</td><td>plusieurs (<code>implements</code>)</td></tr>
<tr><td>Attributs</td><td>oui</td><td>constantes seulement</td></tr>
<tr><td>Constructeur</td><td>oui, pour les filles</td><td>non</td></tr>
<tr><td><code>new</code></td><td>interdit</td><td>interdit</td></tr>
<tr><td>Comme type de variable</td><td>oui</td><td>oui</td></tr></table></div>
<h3>Comparable : l'interface qui permet de trier</h3>
${C('java', H`
public class Personne implements Comparable<Personne> {
    @Override
    public int compareTo(Personne autre) {          // négatif : avant ; 0 : égal ; positif : après
        if (age != autre.age) return age - autre.age;
        return nom.compareTo(autre.nom);
    }
}
Collections.sort(liste);        // fonctionne maintenant`)}
<div class="memo"><b>À retenir</b><ul>
<li>Une méthode abstraite finit par <code>;</code>, sans accolades. Une classe qui en contient une doit être <code>abstract</code>.</li>
<li>« X is not abstract and does not override abstract method… » : tu as oublié d'écrire une méthode promise.</li>
<li>Les méthodes d'une interface s'écrivent avec <code>public</code> dans la classe.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-java-abstract-quiz">Quiz : abstrait ou interface</a><a class="btn" href="#ex-java-forme">Cercles et rectangles</a><a class="btn" href="#ex-java-embarquer">Embarquer</a><a class="btn" href="#ex-java-reparable">Reparable et Taxable</a><a class="btn" href="#ex-java-comparable">Comparable</a></div>`},

{ id: 'j-visibilites', titre: '9. Visibilités, paquetages, final', html: H`
<div class="tbl"><table><tr><th>Mot-clé</th><th>même classe</th><th>même paquetage</th><th>classe fille d'un autre paquetage</th><th>partout</th></tr>
<tr><td><code>public</code></td><td>oui</td><td>oui</td><td>oui</td><td>oui</td></tr>
<tr><td><code>protected</code></td><td>oui</td><td>oui</td><td>oui</td><td>non</td></tr>
<tr><td>(rien)</td><td>oui</td><td>oui</td><td>non</td><td>non</td></tr>
<tr><td><code>private</code></td><td>oui</td><td>non</td><td>non</td><td>non</td></tr></table></div>
<p>L'examen pose cinq questions sur ce tableau. La méthode : dans quelle classe est écrite <b>la ligne</b> ? Dans quelle classe est déclaré <b>l'attribut</b> ? Quel mot-clé ?</p>
<p>Un <b>paquetage</b> est un dossier de classes. Le fichier commence par <code>package model;</code>, et les autres paquetages écrivent <code>import model.Joueur;</code>. Le paquetage <code>java.lang</code> (<code>String</code>, <code>Math</code>, <code>System</code>) est importé d'office.</p>
<h3>final : ce qui ne changera plus</h3>
<ul><li>une <b>variable</b> <code>final</code> ne reçoit qu'une valeur. Pour un objet, c'est l'adresse qui est fixe, pas son contenu ;</li>
<li>une <b>méthode</b> <code>final</code> ne peut pas être redéfinie ;</li>
<li>une <b>classe</b> <code>final</code> ne peut pas avoir de filles (exemple : <code>String</code>).</li></ul>
<div class="memo"><b>À retenir</b><ul>
<li>Ne rien écrire ne veut <b>pas</b> dire public : c'est réservé au paquetage.</li>
<li><code>protected</code> ouvre aux filles <b>et</b> au paquetage.</li>
<li><code>abstract</code> oblige à hériter, <code>final</code> l'interdit : les deux ensemble n'ont pas de sens.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-java-final-quiz">Quiz : visibilités et final</a></div>`},

{ id: 'j-exceptions', titre: '10. Les exceptions (séance 3)', html: H`
<p>Quand une instruction échoue, Java crée un objet <b>exception</b> et le lance. S'il n'est pas attrapé, il remonte de méthode en méthode, puis arrête le programme.</p>
${C('java', H`
try {
    int r = f.calculer();                    // si ça échoue, la suite du try est sautée
    System.out.println(r);
} catch (ArithmeticException e) {            // le plus précis d'abord
    System.out.println("division par zero");
} catch (Exception e) {                      // le plus général en dernier
    System.out.println(e.getMessage());
} finally {
    System.out.println("toujours execute");
}`)}
<h3>Créer et lancer la sienne</h3>
${C('java', H`
public class CapaciteDepasseeException extends Exception {
    public CapaciteDepasseeException(int trop) {
        super(trop + " personnes en trop");          // le message, relu par getMessage()
    }
}

public void embarquer(int n) throws CapaciteDepasseeException {     // throws : prévient
    if (occupees + n > maxi) {
        throw new CapaciteDepasseeException(occupees + n - maxi);   // throw : lance
    }
    occupees += n;
}`)}
<div class="tbl"><table><tr><th>Exception</th><th>Cause habituelle</th><th>Obligation de la traiter</th></tr>
<tr><td><code>NullPointerException</code></td><td>un point après <code>null</code></td><td rowspan="5">non (filles de <code>RuntimeException</code>) : corrige plutôt le code</td></tr>
<tr><td><code>ArithmeticException</code></td><td>division entière par zéro</td></tr>
<tr><td><code>ArrayIndexOutOfBoundsException</code></td><td>case inexistante</td></tr>
<tr><td><code>NumberFormatException</code></td><td><code>Integer.parseInt("abc")</code></td></tr>
<tr><td><code>ClassCastException</code></td><td>transtypage faux</td></tr>
<tr><td><code>IOException</code>, les tiennes</td><td>fichier, réseau, règle métier</td><td>oui : <code>catch</code> ou <code>throws</code></td></tr></table></div>
<div class="memo"><b>À retenir</b><ul>
<li>Attrape seulement si tu sais quoi faire. Sinon, <code>throws</code> et l'appelant décidera.</li>
<li>Jamais de <code>catch</code> vide : l'erreur disparaît, le bug reste.</li>
<li>Dans la trace, la première ligne « at » qui cite <b>ton</b> fichier est l'endroit à regarder.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-java-exception-quiz">Quiz : try, catch, finally</a><a class="btn" href="#ex-java-fraction">Division par zéro</a><a class="btn" href="#ex-java-monexception">Créer son exception</a></div>`},

{ id: 'j-saisies', titre: '11. Clavier et fichiers', html: H`
<p>Le cours fournit une classe <code>ES</code> (<code>ES.lireEntier("Ton choix")</code>). Java propose aussi <code>Scanner</code> :</p>
${C('java', H`
Scanner clavier = new Scanner(System.in);      // import java.util.Scanner;
System.out.print("Ton age : ");
int age = Integer.parseInt(clavier.nextLine().trim());`)}
<h3>Une saisie qui ne plante jamais</h3>
${C('java', H`
public static int lireChoix() {
    while (true) {
        try {
            int n = Integer.parseInt(ES.lireChaine("Ton choix"));
            if (n >= 1 && n <= 10) return n;
            System.out.println("Entre 1 et 10 !");
        } catch (NumberFormatException e) {
            System.out.println("Ce n'est pas un nombre");
        }
    }
}`)}
<p>Le <code>try</code> est <b>dans</b> la boucle : après une erreur, on redemande. Autour de la boucle, la première erreur nous en ferait sortir.</p>
<h3>Lire et écrire un fichier</h3>
${C('java', H`
try (BufferedReader f = new BufferedReader(new FileReader("notes.txt"))) {
    String ligne;
    while ((ligne = f.readLine()) != null) System.out.println(ligne);
}                                              // fermé automatiquement

try (PrintWriter f = new PrintWriter(new FileWriter("notes.txt"))) {
    f.println("Alice;15");                     // remplace tout le fichier
}`)}
<p><b>Sérialiser</b>, c'est enregistrer un objet entier : <code>new ObjectOutputStream(new FileOutputStream("stock.bin")).writeObject(liste)</code>, et <code>readObject()</code> pour le retrouver. La classe doit déclarer <code>implements Serializable</code> : c'est le cas des conteneurs du TP8.</p>
<div class="memo"><b>À retenir</b><ul>
<li>Un texte saisi est toujours une <code>String</code> : convertis avec <code>Integer.parseInt</code> ou <code>Double.parseDouble</code>.</li>
<li><code>readLine()</code> renvoie <code>null</code> à la fin du fichier.</li>
<li><code>readObject()</code> renvoie un <code>Object</code> : il faut transtyper.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-java-saisie">Une saisie robuste</a><a class="btn" href="#ex-java-mystere">Le nombre mystère</a><a class="btn" href="#ex-java-fichier">Lire un fichier</a><a class="btn" href="#ex-java-serialiser">Enregistrer des objets</a></div>`},

{ id: 'j-collections', titre: '12. Tableaux et collections (séance 3)', html: H`
<p>Un <b>tableau</b> a une taille fixe. Une <b>collection</b> grandit toute seule et apporte ses outils.</p>
${C('java', H`
int[] t = new int[10];                     // 10 cases à 0 ; t.length vaut 10
Personne[] p = new Personne[3];            // 3 cases à null : aucune personne n'est créée !

ArrayList<Personne> equipe = new ArrayList<>();
equipe.add(new Pilote("Alonso", 43));
equipe.get(0);   equipe.size();   equipe.contains(p1);   equipe.remove(0);
for (Personne x : equipe) System.out.println(x);`)}
<div class="tbl"><table><tr><th>Besoin</th><th>Collection</th><th>Exemple</th></tr>
<tr><td>une suite numérotée</td><td><code>ArrayList&lt;E&gt;</code></td><td>l'équipe, la flotte</td></tr>
<tr><td>pas de doublon</td><td><code>HashSet&lt;E&gt;</code>, ou <code>TreeSet&lt;E&gt;</code> (trié)</td><td>les noms des joueurs, triés</td></tr>
<tr><td>retrouver par une clé</td><td><code>HashMap&lt;K, V&gt;</code>, ou <code>TreeMap&lt;K, V&gt;</code> (clés triées)</td><td>numéro → joueur</td></tr>
<tr><td>une pile ou une file</td><td><code>ArrayDeque&lt;E&gt;</code> (<code>push</code>, <code>pop</code>)</td><td>les conteneurs empilés</td></tr></table></div>
<div class="fil"><b>Fil rouge : l'écurie embauche</b>${C('java', H`
public class Ecurie {
    private String nom;
    private ArrayList<Personne> equipe = new ArrayList<>();

    public boolean embaucher(Pilote p)     { return embauche(p); }    // seuls les pilotes
    public boolean embaucher(Technicien t) { return embauche(t); }    // et les techniciens

    private boolean embauche(Personne p) {          // le code commun, caché
        if (p.getSonEcurie() != null) return false;
        equipe.add(p);
        p.setSonEcurie(this);
        return true;
    }
}`)}<p>Avec ces deux méthodes, <code>ecurie.embaucher(new Personne("bob", 26))</code> est refusé <b>à la compilation</b>. C'est mieux qu'un test <code>instanceof</code>, qui ne se voit qu'à l'exécution.</p></div>
<h3>Trier autrement : Comparator et lambdas</h3>
${C('java', H`
pilotes.sort((a, b) -> b.getNbGP() - a.getNbGP());                  // décroissant
pilotes.sort(Comparator.comparing(Pilote::getNom));                  // par nom`)}
<p>Une <b>lambda</b> <code>(a, b) -> …</code> est la forme courte d'un objet qui implémente une interface à une seule méthode.</p>
<div class="memo"><b>À retenir</b><ul>
<li>Une collection contient des objets : <code>ArrayList&lt;Integer&gt;</code>, pas <code>&lt;int&gt;</code>.</li>
<li><b>Tree</b> = trié (il faut <code>compareTo</code> ou un <code>Comparator</code>). <b>Hash</b> = rapide, sans ordre (il faut <code>hashCode</code>).</li>
<li>N'enlève jamais un élément pendant un <code>for (x : liste)</code> : <code>ConcurrentModificationException</code>. Parcours à l'envers, utilise un <code>Iterator</code> ou <code>removeIf</code>.</li>
<li><code>tableau.length</code>, <code>chaine.length()</code>, <code>liste.size()</code>.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-java-tableaux">Les tableaux</a><a class="btn" href="#ex-java-arraylist">ArrayList</a><a class="btn" href="#ex-java-collections-quiz">Quiz : laquelle choisir</a><a class="btn" href="#ex-java-embaucher">Embaucher</a><a class="btn" href="#ex-java-affecter">Affecter la flotte</a><a class="btn" href="#ex-java-tri">Trier</a><a class="btn" href="#ex-java-map">Compter</a></div>`},

{ id: 'j-swing', titre: '13. Les fenêtres Swing (séance 4)', html: H`
<p><code>AWT</code> est la première bibliothèque graphique de Java, <code>Swing</code> la suivante, plus riche : ses composants commencent par <b>J</b>. Les deux se mélangent : les mises en page et les événements viennent encore d'AWT.</p>
${C('java', H`
import javax.swing.*;
import java.awt.*;

public class Fenetre extends JFrame {                 // une Fenetre est une JFrame
    public Fenetre() {
        setTitle("Morpion");
        setSize(400, 300);
        setLocationRelativeTo(null);                  // au centre de l'écran
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        add(new JLabel("Aux rouges de jouer"), BorderLayout.NORTH);
        add(new JButton("reset"), BorderLayout.SOUTH);
        setVisible(true);                             // en dernier
    }
}`)}
<div class="tbl"><table><tr><th>Mise en page</th><th>Effet</th><th>Par défaut dans</th></tr>
<tr><td><code>BorderLayout</code></td><td>NORTH, SOUTH, EAST, WEST, CENTER : un composant par zone</td><td><code>JFrame</code></td></tr>
<tr><td><code>FlowLayout</code></td><td>les uns à la suite des autres</td><td><code>JPanel</code></td></tr>
<tr><td><code>GridLayout(l, c)</code></td><td>une grille de cases égales, remplie ligne par ligne</td><td></td></tr></table></div>
<p>Une fenêtre plus complexe se compose de <code>JPanel</code> emboîtés, chacun avec sa mise en page. La grille du morpion est un <code>JPanel</code> en <code>GridLayout(3, 3)</code>, posé au centre.</p>
<h3>Dessiner</h3>
<p>Pour dessiner, on redéfinit <code>paintComponent(Graphics g)</code> d'un <code>JPanel</code>, sans jamais l'appeler : on appelle <code>repaint()</code>, et Swing s'en charge. Le TP Paint range des <code>Forme</code> dans une liste et les redessine toutes à chaque fois.</p>
<div class="memo"><b>À retenir</b><ul>
<li>Deux <code>add</code> sans zone dans une <code>JFrame</code> : seul le dernier est visible.</li>
<li>Rien ne s'affiche ? Il manque <code>setVisible(true)</code>.</li>
<li><code>new JButton[3][3]</code> crée 9 cases vides, pas 9 boutons.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-java-swing-quiz">Quiz : composants</a><a class="btn" href="#ex-java-fenetre">La fenêtre</a><a class="btn" href="#ex-java-grille">La grille</a><a class="btn" href="#ex-java-paint">TP Paint</a></div>`},

{ id: 'j-evenements', titre: '14. Événements et MVC : le morpion', html: H`
<p>Un bouton ne sait pas quoi faire quand on clique dessus : il <b>prévient</b> un écouteur. Trois façons d'en écrire un :</p>
${C('java', H`
// 1. classe externe : réutilisable, peut garder des informations d'un clic à l'autre
public class EcouteurBouton implements ActionListener {
    private char xo = 'X';
    @Override
    public void actionPerformed(ActionEvent e) {
        JButton b = (JButton) e.getSource();       // le bouton cliqué
        if (!b.getText().equals("")) return;       // case déjà jouée
        b.setText("" + xo);
        xo = xo == 'X' ? 'O' : 'X';
    }
}
bouton.addActionListener(new EcouteurBouton());

// 2. la fenêtre elle-même : class Fenetre extends JFrame implements ActionListener
bouton.addActionListener(this);

// 3. classe anonyme, ou sa forme courte, la lambda
bouton.addActionListener(new ActionListener() {
    @Override
    public void actionPerformed(ActionEvent e) { score = 0; }
});
bouton.addActionListener(e -> score = 0);`)}
<p>Pour la fermeture de la fenêtre, <code>WindowListener</code> impose 7 méthodes. La classe <code>WindowAdapter</code> les écrit toutes, vides : on hérite d'elle et on ne redéfinit que <code>windowClosing</code>.</p>
${SVG_MVC}
<h3>Trouver le chemin</h3>
<p>L'écouteur doit afficher le score, mais le score est dans la fenêtre. Pose-toi les questions du sujet : où suis-je ? De quoi ai-je besoin ? Quel chemin d'objets y mène ? S'il n'existe pas, on l'ouvre : la grille est donnée à l'écouteur <b>dans son constructeur</b>, et il la garde dans un attribut.</p>
${C('java', H`
public class Grille extends JPanel {
    private EcouteurBouton ecouteur = new EcouteurBouton(this);     // « voici ta grille »
    …
}`)}
<h3>Détecter la victoire</h3>
<p>Huit alignements : 3 lignes, 3 colonnes, 2 diagonales. Trois cases <b>vides</b> sont égales entre elles : il faut vérifier que la première ne l'est pas.</p>
<div class="memo"><b>À retenir</b><ul>
<li>Source (bouton) → événement (<code>ActionEvent</code>) → écouteur (<code>actionPerformed</code>). Sans <code>addActionListener</code>, rien ne se passe.</li>
<li><b>Un seul</b> écouteur partagé par les 9 boutons : c'est lui qui sait à qui est le tour.</li>
<li>Modèle : les données. Vue : l'écran. Contrôleur : les réactions.</li>
<li><code>JOptionPane.showMessageDialog(null, "Gagne")</code> ouvre une boîte et attend le clic sur OK.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-java-ecouteur">L'écouteur</a><a class="btn" href="#ex-java-victoire">La victoire</a><a class="btn" href="#ex-java-score">Score et reset</a><a class="btn" href="#ex-java-morpion">Le morpion complet</a></div>`},

{ id: 'j-threads', titre: '15. Les threads, en bref', html: H`
<p>Un <b>thread</b> est un fil d'exécution : plusieurs tâches avancent en même temps. Le morpion s'en sert pour jouer un son sans bloquer la fenêtre, et le quiz de fin de semestre pour faire tourner une horloge.</p>
${C('java', H`
public class Horloge implements Runnable {
    @Override
    public void run() {
        while (true) {
            System.out.println(new Date());
            try {
                Thread.sleep(1000);                // une pause d'une seconde
            } catch (InterruptedException e) {
                return;
            }
        }
    }
}
new Thread(new Horloge()).start();                 // lance un nouveau fil
System.out.println("affiche tout de suite");`)}
<div class="memo"><b>À retenir</b><ul>
<li><code>start()</code> crée un thread. <code>run()</code> appelé directement est une méthode ordinaire : ce qui suit attend sa fin.</li>
<li><code>Thread.sleep</code> lève une exception vérifiée : <code>try</code> obligatoire.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-java-horloge-quiz">Quiz : l'horloge</a></div>`},

{ id: 'j-tp', titre: '16. Les TP, et où les refaire', html: H`
<div class="tbl"><table><tr><th>Séance</th><th>Ce qu'on y apprend</th><th>Exercices du site</th></tr>
<tr><td>1. Personne</td><td>constructeurs, références, private, static, toString, equals, pari</td><td><a href="#ex-java-personne">constructeurs</a>, <a href="#ex-java-copie">copie</a>, <a href="#ex-java-donner">donner</a>, <a href="#ex-java-encapsuler">private</a>, <a href="#ex-java-static-id">static</a>, <a href="#ex-java-equals">equals</a>, <a href="#ex-java-parier">parier</a></td></tr>
<tr><td>2. Voitures et pilotes</td><td>associations, héritage, polymorphisme, abstract, interfaces</td><td><a href="#ex-java-moteur">Moteur</a>, <a href="#ex-java-voiture">Voiture</a>, <a href="#ex-java-acheter">acheter</a>, <a href="#ex-java-vendre">vendre</a>, <a href="#ex-java-pilote">Pilote</a>, <a href="#ex-java-acheter-pilote">achats croisés</a>, <a href="#ex-java-vendre-pilote">étape 15</a>, <a href="#ex-java-embarquer">embarquer</a>, <a href="#ex-java-reparable">Reparable</a></td></tr>
<tr><td>3. Exceptions, écurie</td><td>try/catch, saisies, ArrayList</td><td><a href="#ex-java-fraction">Fraction</a>, <a href="#ex-java-saisie">saisie</a>, <a href="#ex-java-embaucher">embaucher</a>, <a href="#ex-java-affecter">affecter</a></td></tr>
<tr><td>4. Morpion</td><td>Swing, écouteurs, MVC</td><td><a href="#ex-java-fenetre">fenêtre</a>, <a href="#ex-java-grille">grille</a>, <a href="#ex-java-ecouteur">écouteur</a>, <a href="#ex-java-victoire">victoire</a>, <a href="#ex-java-score">score</a>, <a href="#ex-java-morpion">morpion</a></td></tr>
<tr><td>TP Paint</td><td>dessin, collection de formes</td><td><a href="#ex-java-paint">dessiner des formes</a></td></tr>
<tr><td>TP8. Porte-conteneurs</td><td>piles, barycentre, sérialisation, tri</td><td><a href="#ex-java-conteneurs">empiler</a>, <a href="#ex-java-barycentre">équilibrer</a>, <a href="#ex-java-serialiser">enregistrer</a></td></tr></table></div>
<h3>Le TP8 en deux idées</h3>
<p>Le navire est une grille de <b>piles</b> : <code>ArrayDeque&lt;Conteneur&gt;[][]</code>. Il est stable si son <b>barycentre</b> (la moyenne des positions, pondérée par les poids) reste proche de son centre. L'algorithme est <b>glouton</b> : pour chaque conteneur, on essaie toutes les cases et on garde la meilleure. En chargeant d'abord les plus lourds, les derniers, légers, servent à corriger l'équilibre.</p>`},

{ id: 'j-examen', titre: '17. L\'examen : la méthode', html: H`
<p>L'examen du 17 décembre 2025 donne huit classes (un jeu de Quidditch) et 21 questions, sans ordinateur. Elles se ramènent à cinq gestes :</p>
<div class="tbl"><table><tr><th>Question</th><th>Méthode</th></tr>
<tr><td>Qu'affiche cette ligne ?</td><td>Trouve la classe <b>réelle</b>, remonte jusqu'à la méthode, recopie le texte caractère par caractère (espaces, <code>\n</code>).</td></tr>
<tr><td>Peut-on remplacer X par Y ?</td><td>Type déclaré : la méthode existe-t-elle pour le compilateur ?</td></tr>
<tr><td>A-t-on accès à cet attribut ?</td><td>Où est la ligne, où est l'attribut, quel mot-clé ?</td></tr>
<tr><td>Quelle est la classe mère ?</td><td>Après <code>extends</code> ; sinon, <code>Object</code>.</td></tr>
<tr><td>Comment finit la partie ?</td><td>Cherche la condition qui arrête la boucle, puis déroule un cas.</td></tr></table></div>
<div class="memo"><b>Les pièges de ce sujet</b><ul>
<li><code>equal</code> n'est pas <code>equals</code> : la méthode de <code>Personnage</code> n'est jamais appelée.</li>
<li>Un <code>switch</code> dont les cas s'enchaînent sans <code>break</code> : 1, 2, 3 et 4 donnent la même réponse.</li>
<li>Un <code>Attrapeur</code> est aussi un <code>Lanceur</code> : <code>instanceof</code> répond vrai pour les deux.</li>
<li>Une variable locale du même nom qu'un attribut le <b>cache</b>.</li>
<li>Un <code>TreeSet</code> trie et supprime les doublons.</li></ul></div>
<div class="goto"><a class="btn pri" href="#ex-java-quidditch-quiz">Examen : les personnages</a><a class="btn" href="#ex-java-quidditch-quiz2">Examen : la partie</a><a class="btn" href="#ex-java-transport-quiz">Quiz : Taxi</a><a class="btn" href="#ex-java-joueur">Réécrire Joueur</a><a class="btn" href="#ex-java-equipe">Corriger Equipe</a></div>`},

{ id: 'j-messages', titre: 'Les messages d\'erreur et leur traduction', html: H`
<div class="tbl"><table><tr><th>Message</th><th>Ce que ça veut dire</th></tr>
<tr><td><code>cannot find symbol</code></td><td>nom inconnu : faute de frappe, majuscule, import oublié, variable d'un autre bloc</td></tr>
<tr><td><code>incompatible types: possible lossy conversion from double to int</code></td><td>tu ranges un réel dans un entier : change le type, ou <code>(int)</code></td></tr>
<tr><td><code>missing return statement</code></td><td>un chemin de la méthode ne renvoie rien</td></tr>
<tr><td><code>variable x might not have been initialized</code></td><td>variable locale sans valeur de départ</td></tr>
<tr><td><code>non-static … cannot be referenced from a static context</code></td><td>il manque un objet : <code>new</code>, puis <code>objet.methode()</code></td></tr>
<tr><td><code>x has private access in Y</code></td><td>passe par un getter ou un setter</td></tr>
<tr><td><code>constructor X in class X cannot be applied to given types</code></td><td>mauvais paramètres, ou <code>super(…)</code> oublié</td></tr>
<tr><td><code>X is not abstract and does not override abstract method…</code></td><td>une méthode promise n'est pas écrite (ou pas avec la même signature)</td></tr>
<tr><td><code>X is abstract; cannot be instantiated</code></td><td><code>new</code> sur une classe abstraite ou une interface</td></tr>
<tr><td><code>method does not override or implement a method from a supertype</code></td><td><code>@Override</code> sur une méthode qui n'existe pas dans la mère : vérifie le nom et les paramètres</td></tr>
<tr><td><code>attempting to assign weaker access privileges</code></td><td>il manque <code>public</code> devant la méthode redéfinie</td></tr>
<tr><td><code>unreported exception …; must be caught or declared to be thrown</code></td><td>exception vérifiée : <code>try/catch</code> ou <code>throws</code></td></tr>
<tr><td><code>class X is public, should be declared in a file named X.java</code></td><td>le fichier et la classe n'ont pas le même nom</td></tr>
<tr><td><code>';' expected</code></td><td>point-virgule oublié, souvent à la fin de la ligne <b>précédente</b></td></tr>
<tr><td><code>reached end of file while parsing</code></td><td>il manque une accolade fermante</td></tr>
<tr><td><code>StackOverflowError</code></td><td>une méthode s'appelle sans fin (<code>toString</code> croisés, récursion)</td></tr></table></div>`},

{ id: 'j-recap', titre: 'Récapitulatif : tout ce qu\'il faut retenir', html: H`
<div class="memo"><b>Langage (chapitre 1)</b><ul>
<li><code>public static void main(String[] args)</code> ; <code>System.out.println</code>.</li>
<li>Primitifs : la valeur. Classes : l'adresse. <code>7 / 2</code> vaut 3.</li>
<li><code>equals</code> pour les chaînes, <code>==</code> pour les nombres et les caractères.</li></ul></div>
<div class="memo"><b>Classes (chapitres 2 à 4)</b><ul>
<li>Constructeur : nom de la classe, pas de type de retour ; <code>this(…)</code> appelle un autre constructeur.</li>
<li><code>private</code> + getters + setters contrôlés ; <code>static</code> : un seul exemplaire.</li>
<li><code>toString</code>, <code>equals(Object)</code>, <code>hashCode</code>, avec <code>@Override</code>.</li></ul></div>
<div class="memo"><b>Relations entre classes (chapitres 5 à 9)</b><ul>
<li>« A un » : attribut. « Est un » : <code>extends</code>. « Sait faire » : <code>implements</code>.</li>
<li><code>super(…)</code> en première ligne ; <code>super.methode()</code> pour compléter.</li>
<li>Le type déclaré autorise, le type réel choisit. <code>instanceof</code> avant de transtyper.</li>
<li>Abstrait : pas de <code>new</code>. <code>final</code> : pas de changement, de redéfinition ou de fille.</li>
<li>private &lt; (rien) &lt; protected &lt; public.</li></ul></div>
<div class="memo"><b>Exceptions et collections (chapitres 10 à 12)</b><ul>
<li><code>try</code>, <code>catch</code> du plus précis au plus général, <code>finally</code> toujours ; <code>throw</code> lance, <code>throws</code> prévient.</li>
<li><code>ArrayList</code> suite, <code>Set</code> sans doublon, <code>Map</code> clé → valeur, <code>ArrayDeque</code> pile ; <b>Tree</b> trié, <b>Hash</b> rapide.</li>
<li>Trier : <code>Comparable</code> (un ordre, dans la classe) ou <code>Comparator</code> (autant qu'on veut).</li></ul></div>
<div class="memo"><b>Fenêtres (chapitres 13 à 15)</b><ul>
<li><code>JFrame</code> + <code>JPanel</code> + mise en page + composants, puis <code>setVisible(true)</code>.</li>
<li><code>addActionListener</code>, <code>actionPerformed</code>, <code>e.getSource()</code> ; externe, interne ou anonyme.</li>
<li>MVC : données, écran, réactions. <code>start()</code> lance un thread, <code>run()</code> non.</li></ul></div>`},

{ id: 'j-erreurs', titre: 'Les erreurs à connaître dans les documents du cours', html: H`
<p>En compilant les sources et en rejouant l'examen, plusieurs points ne correspondent pas à ce que dit Java. Les exercices du site en tiennent compte :</p>
<ul>
<li><b>« Surcharger » ou « redéfinir »</b> : les sujets 2, 3 et 4 et les diapositives emploient souvent « surcharger » pour une méthode réécrite dans une classe fille (<code>acheter</code> de <code>Pilote</code>, <code>actionPerformed</code>, <code>equals</code>). Le bon mot est <b>redéfinir</b>. La surcharge, c'est le même nom avec d'autres paramètres. (<a href="#ex-java-acheter-pilote">Exercice</a>)</li>
<li><b>Sujet 1, étape 11</b> : « Impossible de taper p1.nb ». En réalité, à cette étape, Java l'accepte (IntelliJ le souligne seulement), puisque <code>nb</code> n'est pas encore private. Mais c'est trompeur : écris toujours <code>Personne.nb</code>.</li>
<li><b><code>Voiture.embarquer</code></b> (corrigé de la séance 2) : le commentaire annonce le nombre de personnes non embarquées, mais le code renvoie le nombre de places qui restaient. (<a href="#ex-java-embarquer">Exercice</a>)</li>
<li><b><code>hashCode</code> qui renvoie 0</b> : correct, mais tous les objets tombent dans la même case, et <code>HashMap</code> devient aussi lent qu'une liste. Préfère <code>Objects.hash(…)</code>.</li>
<li><b>Classe <code>ES</code></b> : à la première faute de frappe, elle quitte le programme avec <code>System.exit(1)</code>. (<a href="#ex-java-saisie">Une version qui redemande</a>)</li>
<li><b><code>detecterVictoire</code></b> (séance 4) : la condition « première case non vide » est dans le <code>for</code>. La recherche s'arrête donc à la première ligne ou colonne qui commence par une case vide, et des victoires ne sont pas vues. (<a href="#ex-java-victoire">Exercice</a>)</li>
<li><b>TP8, <code>Plateforme</code></b> : les conteneurs sont rangés avec <code>add</code>, à la fin. Pour une vraie pile, où le dernier posé sort en premier : <code>push</code> et <code>pop</code>. (<a href="#ex-java-conteneurs">Exercice</a>)</li>
<li><b>Imports inutiles</b> : <code>import org.w3c.dom.ls.LSOutput;</code> apparaît en tête de deux fichiers. IntelliJ l'a ajouté par erreur, en complétant « sout ». Tu peux le supprimer.</li>
<li><b>Diapositives</b> : les exemples de collections datent d'avant Java 5 (<code>Vector</code>, <code>new Hashtable()</code> sans <code>&lt;Type&gt;</code>). Ils compilent avec des avertissements. Aujourd'hui : <code>ArrayList&lt;Personne&gt;</code> et <code>HashMap&lt;String, Personne&gt;</code>.</li>
<li><b>Examen, <code>Personnage.equal</code></b> : sans « s », cette méthode ne redéfinit rien et n'est jamais appelée.</li>
<li><b>Examen, question 3</b> : l'énoncé donne les tirages qui remplissent <code>e1</code>, mais la ligne 31 affiche <code>e2</code>, et la liste a été mélangée à la ligne 22 : la réponse exacte est imprévisible. L'intention est l'affichage de <code>e1</code> avec la liste dans l'ordre. Et <code>nbJoueursActuel</code> s'affiche toujours à 0, car une variable locale du même nom cache l'attribut. (<a href="#ex-java-quidditch-quiz2">Quiz</a>)</li>
<li><b>Examen, question 4</b> : la réponse attendue est « les deux attrapeurs ». Or un <code>Attrapeur</code> est aussi un <code>Lanceur</code> : le code peut en mettre deux dans la même équipe, et la seconde équipe ne se remplit alors jamais (boucle sans fin). (<a href="#ex-java-equipe">La version corrigée</a>)</li>
<li><b>Examen, question 21</b> : avec 10 joueurs et seulement 2 attrapeurs, la première équipe prend les deux. La seconde tourne sans fin pour la même raison.</li></ul>`},
]};
})(typeof window !== 'undefined' ? window : globalThis);
