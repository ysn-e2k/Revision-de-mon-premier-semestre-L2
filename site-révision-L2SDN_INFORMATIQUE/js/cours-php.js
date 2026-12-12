/* Cours résumé : PHP et bases de données */
(function (G) {
const H = String.raw;
G.COURS = G.COURS || {};
const ec = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const C = (lang, src) => `<pre><code class="${lang}">${ec(src.replace(/^\n/, '').replace(/\s+$/, ''))}</code></pre>`;

const SVG_WEB = H`<figure class="diag"><svg viewBox="0 0 640 250" role="img" aria-label="Le navigateur demande liste.php au serveur, le serveur exécute le PHP, qui interroge MySQL, puis renvoie du HTML au navigateur" font-family="Inter, sans-serif" font-size="13">
<defs><marker id="pw-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>
<g stroke="currentColor" stroke-width="1.6" fill="none">
<rect x="16" y="60" width="140" height="110" rx="10"/>
<rect x="250" y="60" width="150" height="110" rx="10"/>
<rect x="490" y="60" width="134" height="110" rx="10"/>
<line x1="156" y1="92" x2="248" y2="92" marker-end="url(#pw-a)"/>
<line x1="250" y1="140" x2="158" y2="140" marker-end="url(#pw-a)"/>
<line x1="400" y1="92" x2="488" y2="92" marker-end="url(#pw-a)"/>
<line x1="490" y1="140" x2="402" y2="140" marker-end="url(#pw-a)"/>
</g>
<g fill="currentColor" text-anchor="middle">
<text x="86" y="108" font-weight="700">Navigateur</text><text x="86" y="128" font-size="12">HTML, CSS, JS</text>
<text x="325" y="100" font-weight="700">Serveur Apache</text><text x="325" y="120" font-size="12">exécute liste.php</text><text x="325" y="138" font-size="12">et fabrique le HTML</text>
<text x="557" y="108" font-weight="700">MySQL</text><text x="557" y="128" font-size="12">les tables</text>
<text x="202" y="82" font-size="11">1. liste.php ?</text><text x="202" y="158" font-size="11">4. du HTML</text>
<text x="444" y="82" font-size="11">2. SELECT…</text><text x="444" y="158" font-size="11">3. des lignes</text>
<text x="320" y="214" font-size="12">le code PHP ne quitte jamais le serveur</text>
</g></svg><figcaption>Le navigateur envoie une demande et reçoit une page toute faite. Tout ce qui se passe au milieu lui est invisible.</figcaption></figure>`;

const SVG_TABLES = H`<figure class="diag"><svg viewBox="0 0 640 220" role="img" aria-label="La table type_jeu relie les tables jeux et type : chaque ligne contient l'id d'un jeu et l'id d'un type" font-family="Inter, sans-serif" font-size="13">
<defs><marker id="pt-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>
<g stroke="currentColor" stroke-width="1.6" fill="none">
<rect x="16" y="30" width="160" height="130" rx="10"/><line x1="16" y1="62" x2="176" y2="62"/>
<rect x="240" y="30" width="160" height="130" rx="10"/><line x1="240" y1="62" x2="400" y2="62"/>
<rect x="464" y="30" width="160" height="130" rx="10"/><line x1="464" y1="62" x2="624" y2="62"/>
<line x1="240" y1="92" x2="178" y2="92" marker-end="url(#pt-a)"/>
<line x1="400" y1="122" x2="462" y2="92" marker-end="url(#pt-a)"/>
</g>
<g fill="currentColor">
<text x="96" y="51" text-anchor="middle" font-weight="700">jeux</text><text x="320" y="51" text-anchor="middle" font-weight="700">type_jeu</text><text x="544" y="51" text-anchor="middle" font-weight="700">type</text>
<g font-family="JetBrains Mono, monospace" font-size="12"><text x="30" y="96" text-decoration="underline">id_jeu</text><text x="30" y="120">nom</text><text x="30" y="144">age_min</text>
<text x="254" y="96">id_jeu</text><text x="254" y="126">id_type</text>
<text x="478" y="96" text-decoration="underline">id</text><text x="478" y="120">nom</text></g>
<text x="96" y="188" text-anchor="middle" font-size="12">1 Dominion</text><text x="320" y="188" text-anchor="middle" font-size="12">(1, 1) et (1, 4)</text><text x="544" y="188" text-anchor="middle" font-size="12">1 Deck Building, 4 Cartes</text>
</g></svg><figcaption>Relation « plusieurs à plusieurs » : un jeu a plusieurs types, un type concerne plusieurs jeux. Une table de liaison range un couple par ligne.</figcaption></figure>`;

G.COURS.php = {
titre: 'PHP et bases de données : le cours en une histoire',
intro: H`<p>Le fil rouge : <b>Inès</b>, présidente du club de jeux de société, monte le site <b>BoardGames</b>. Elle part d'une page qui dit bonjour et finit avec le site du contrôle TP : des comptes, des jeux, des types, une ludothèque par membre.</p>`,
sections: [
{ id: 'p-fil', titre: 'Le fil rouge : Inès et BoardGames', html: H`
<p>Le club possède une trentaine de jeux. Aujourd'hui, la liste est dans un fichier texte que tout le monde modifie, et personne ne sait qui a emprunté quoi. Inès veut un site. Voici son parcours, chapitre par chapitre :</p>
<ol>
<li>elle installe Laragon et comprend le trajet <b>navigateur → serveur → PHP</b> ;</li>
<li>elle affiche le nom d'un jeu avec des <b>variables</b> ;</li>
<li>elle range ses jeux dans des <b>tableaux</b> et les parcourt avec des <b>boucles</b> ;</li>
<li>elle découpe son code en <b>fonctions</b> et en fichiers ;</li>
<li>elle reçoit des données avec des <b>formulaires</b> ;</li>
<li>elle reconnaît ses membres grâce aux <b>sessions</b> ;</li>
<li>elle range tout dans une <b>base de données</b>, qu'elle interroge en <b>SQL</b> ;</li>
<li>elle relie le site et la base avec <b>PDO</b>, sans se faire pirater ;</li>
<li>et elle met le site en ligne, en respectant le <b>RGPD</b>.</li></ol>
<div class="memo"><b>À retenir</b><p>Un programme PHP <b>fabrique du texte</b> (presque toujours du HTML) et l'envoie. Il démarre quand on demande la page, travaille une fraction de seconde, puis <b>oublie tout</b>. Pour se souvenir d'une page à l'autre, il faut une session, un cookie, un fichier ou une base de données.</p></div>`},

{ id: 'p-web', titre: '1. Statique, dynamique : qui fait quoi ?', html: H`
<p>Un site <b>statique</b> est un dossier de fichiers HTML : tout le monde reçoit la même chose. Pour ajouter un jeu, il faut ouvrir le code. Un site <b>dynamique</b> construit la page à la demande : une seule page <code>fiche.php</code> peut présenter mille jeux différents.</p>
${SVG_WEB}
<h3>Installer et ouvrir</h3>
<p>Le PHP a besoin d'un <b>serveur</b>. <b>Laragon</b> ou <b>Wamp</b> (Windows), <b>Mamp</b> (Mac), <b>Xampp</b> (Linux) installent d'un coup Apache (le serveur web), PHP et MySQL. Range ton site dans le dossier du serveur (<code>C:/laragon/www/boardgames</code>), démarre Laragon, puis ouvre <code>http://localhost/boardgames/index.php</code>.</p>
<div class="memo"><b>À retenir</b><ul>
<li>Le fichier finit par <code>.php</code>, l'adresse commence par <code>http://localhost</code>. En double-cliquant sur le fichier (<code>file:///…</code>), tu vois ton code au lieu du résultat.</li>
<li>« Afficher le code source » dans le navigateur montre le HTML <b>produit</b> : c'est le meilleur moyen de vérifier ta page.</li>
<li><code>localhost</code> veut dire « mon propre ordinateur ».</li></ul></div>
<div class="goto"><a class="btn" href="#ex-php-intro-quiz">Quiz : statique, dynamique</a></div>`},

{ id: 'p-bases', titre: '2. Variables et affichage', html: H`
${C('php', H`
<?php
// un commentaire sur une ligne
/* un commentaire
   sur plusieurs lignes */
$nom = 'Dominion';      // une chaîne
$age = 8;               // un entier
$prix = 39.9;           // un nombre à virgule (avec un point)
$dispo = true;          // un booléen
echo "Le jeu $nom coûte $prix euros.";`)}
<p>Une variable commence par <code>$</code>, sans accent ni chiffre en première place. PHP n'est <b>pas typé</b> : la même variable peut contenir un nombre puis un texte. Chaque instruction finit par <code>;</code>.</p>
<h3>Guillemets doubles ou simples ?</h3>
<div class="tbl"><table><tr><th>Écriture</th><th>Résultat</th></tr>
<tr><td><code>"Jeu : $nom"</code></td><td>Jeu : Dominion (la variable est remplacée)</td></tr>
<tr><td><code>'Jeu : $nom'</code></td><td>Jeu : $nom (recopié tel quel)</td></tr>
<tr><td><code>'Jeu : ' . $nom</code></td><td>Jeu : Dominion (le point colle)</td></tr>
<tr><td><code>"Jeu : {$jeu['nom']}"</code></td><td>accolades obligatoires pour un élément de tableau</td></tr></table></div>
<h3>Mélanger avec le HTML</h3>
<p>Tout ce qui est hors des balises <code>&lt;?php … ?&gt;</code> part directement au navigateur. <code>&lt;?= … ?&gt;</code> est un <code>echo</code> raccourci.</p>
<div class="fil"><b>Fil rouge : la première page d'Inès</b>${C('php', H`
<?php
$nom = 'Dominion';
$age = 8;
?>
<h1><?= $nom ?></h1>
<p>À partir de <?= $age ?> ans</p>`)}<p>Le navigateur reçoit <code>&lt;h1&gt;Dominion&lt;/h1&gt;&lt;p&gt;À partir de 8 ans&lt;/p&gt;</code>. Aucune trace du PHP.</p></div>
<div class="memo"><b>À retenir</b><ul>
<li><code>.</code> colle des textes, <code>+</code> additionne des nombres : <code>"5" . "3"</code> vaut 53, <code>"5" + "3"</code> vaut 8.</li>
<li><code>var_dump($x)</code> montre le type et la valeur, <code>print_r($t)</code> un tableau entier : tes deux outils de débogage.</li>
<li>Erreur de syntaxe ? Regarde la ligne indiquée <b>et celle d'au-dessus</b> (point-virgule oublié).</li></ul></div>
<div class="goto"><a class="btn" href="#ex-php-bonjour">Hello World</a><a class="btn" href="#ex-php-guillemets-quiz">Quiz guillemets</a><a class="btn" href="#ex-php-html">HTML et PHP</a></div>`},

{ id: 'p-conditions', titre: '3. Conditions et boucles', html: H`
<h3>Choisir : if et switch</h3>
${C('php', H`
if ($age < 7) {
    echo 'bébé';
} elseif ($age <= 15) {      // ici, on sait déjà que $age >= 7
    echo 'adulte';
} else {
    echo 'senior';
}

switch ($type) {
    case 1:
        echo 'Deck Building';
        break;               // sans break, PHP continue dans le cas suivant
    case 2:
        echo 'Draft';
        break;
    default:
        echo 'Inconnu';
}`)}
<div class="tbl"><table><tr><th>Opérateur</th><th>Sens</th></tr>
<tr><td><code>==</code> et <code>!=</code></td><td>mêmes valeurs après conversion : <code>"5" == 5</code> est vrai</td></tr>
<tr><td><code>===</code> et <code>!==</code></td><td>même valeur <b>et</b> même type : <code>"5" === 5</code> est faux</td></tr>
<tr><td><code>&amp;&amp;</code> <code>||</code> <code>!</code></td><td>et, ou, non</td></tr>
<tr><td><code>$a ?? $b</code></td><td>$a s'il existe, sinon $b</td></tr>
<tr><td><code>$test ? $a : $b</code></td><td>$a si le test est vrai, sinon $b</td></tr></table></div>
<p>PHP considère comme <b>faux</b> : <code>false</code>, <code>0</code>, <code>""</code>, <code>"0"</code>, <code>[]</code> et <code>null</code>. Tout le reste est vrai.</p>
<h3>Répéter : while, for, foreach</h3>
${C('php', H`
for ($i = 1; $i <= 10; $i++) {       // départ ; condition pour continuer ; après chaque tour
    echo "$i ";
}
while ($essais < 3) {                // quand on ne connaît pas le nombre de tours
    $essais++;
}
foreach ($jeux as $jeu) {            // pour parcourir un tableau : la boucle la plus utile
    echo $jeu;
}`)}
<p>Au milieu du HTML, la forme à deux-points est plus lisible :</p>
${C('php', H`
<ul>
<?php foreach ($jeux as $jeu) : ?>
    <li><?= $jeu ?></li>
<?php endforeach; ?>
</ul>`)}
<div class="memo"><b>À retenir</b><ul>
<li><code>if ($role = 'admin')</code> avec <b>un seul</b> égal est toujours vrai : tout le monde devient administrateur.</li>
<li>Teste toujours les bornes : 0, 7, 15.</li>
<li>Le HTML placé dans une boucle est envoyé à chaque tour. C'est le geste de toutes les pages de liste.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-php-si">Bébé, adulte, senior</a><a class="btn" href="#ex-php-egal-quiz">Quiz == et ===</a><a class="btn" href="#ex-php-liste-html">Boucle et HTML</a></div>`},

{ id: 'p-tableaux', titre: '4. Les tableaux', html: H`
<p>Un tableau <b>indexé</b> numérote ses cases à partir de 0. Un tableau <b>associatif</b> leur donne un nom. Le second est partout en PHP, car chaque ligne lue en base de données arrive sous cette forme.</p>
${C('php', H`
$fruits = ['Pomme', 'Poire', 'Banane'];
echo $fruits[1];                 // Poire
$fruits[] = 'Abricot';           // ajoute à la fin (comme array_push)

$jeu = ['nom' => 'Dominion', 'age' => 8];
echo $jeu['nom'];                // Dominion
foreach ($jeu as $cle => $valeur) {
    echo "$cle : $valeur\n";
}`)}
<h3>Des tableaux dans des tableaux</h3>
<p>Une liste de jeux est un tableau indexé qui contient des tableaux associatifs. On ouvre les boîtes une par une, de l'extérieur vers l'intérieur.</p>
<div class="fil"><b>Fil rouge : la liste des jeux du club</b>${C('php', H`
$jeux = [
    ['nom' => 'Dominion', 'age' => 8],
    ['nom' => 'Parks', 'age' => 10],
];
echo $jeux[1]['nom'];            // Parks
foreach ($jeux as $jeu) {
    echo $jeu['nom'] . ' dès ' . $jeu['age'] . " ans\n";
}`)}</div>
<h3>Les fonctions à connaître</h3>
<div class="tbl"><table><tr><th>Fonction</th><th>Effet</th></tr>
<tr><td><code>count($t)</code></td><td>nombre d'éléments</td></tr>
<tr><td><code>in_array($x, $t)</code></td><td>vrai si $x est dans le tableau</td></tr>
<tr><td><code>sort($t)</code>, <code>asort</code>, <code>ksort</code>, <code>arsort</code></td><td>trie <b>sur place</b> : par valeur, par valeur en gardant les clés, par clé, par valeur décroissante</td></tr>
<tr><td><code>array_merge($a, $b)</code> / <code>array_diff($a, $b)</code></td><td>met bout à bout / enlève de $a ce qui est dans $b</td></tr>
<tr><td><code>implode(', ', $t)</code> / <code>explode(';', $texte)</code></td><td>tableau vers texte / texte vers tableau</td></tr>
<tr><td><code>max($t)</code>, <code>array_sum($t)</code></td><td>plus grande valeur, somme</td></tr></table></div>
<h3>Trois motifs qui reviennent toujours</h3>
<p><b>L'accumulateur</b> (une somme, une moyenne) : départ à 0 avant la boucle, on ajoute dedans. <b>Le champion</b> (le meilleur, le pire) : on garde l'élément entier et on le remplace quand on trouve mieux. <b>La recherche</b> : <code>return</code> dès qu'on trouve, et « pas trouvé » <b>après</b> la boucle.</p>
<div class="memo"><b>À retenir</b><ul>
<li><code>$t = sort($t);</code> détruit ton tableau : <code>sort</code> renvoie <code>true</code>. Écris <code>sort($t);</code> seul.</li>
<li>« Undefined array key "nom" » : la case n'existe pas. Faute de frappe, ou formulaire pas encore envoyé.</li>
<li>Un tableau te résiste ? <code>echo '&lt;pre&gt;'; print_r($t); echo '&lt;/pre&gt;';</code></li></ul></div>
<div class="goto"><a class="btn" href="#ex-php-tab-asso">Tableau associatif</a><a class="btn" href="#ex-php-bac-moyenne">Le bac blanc</a><a class="btn" href="#ex-php-bac-pire">La pire note</a></div>`},

{ id: 'p-fonctions', titre: '5. Fonctions, dates et découpage du site', html: H`
${C('php', H`
function prixTTC(float $ht, float $taux = 20): float {   // types et valeur par défaut facultatifs
    return $ht * (1 + $taux / 100);
}
echo prixTTC(100);        // 120
echo prixTTC(100, 5.5);   // 105.5`)}
<p>Une fonction est une <b>boîte fermée</b> : elle ne voit pas les variables du dehors. Ce dont elle a besoin entre par les paramètres, son résultat sort par <code>return</code>. Les tableaux et les nombres sont <b>copiés</b> à l'entrée : pour changer l'original, on renvoie la nouvelle version.</p>
<div class="memo"><b>À retenir</b><ul>
<li><code>return</code> donne une valeur à celui qui appelle ; <code>echo</code> l'envoie à l'écran. Une fonction de calcul ne fait pas d'<code>echo</code>.</li>
<li>Sans <code>return</code>, la fonction renvoie <code>null</code>.</li>
<li>Exception : <code>$_GET</code>, <code>$_POST</code>, <code>$_SESSION</code>, <code>$_COOKIE</code>, <code>$_FILES</code>, <code>$_SERVER</code> sont <b>superglobales</b>, visibles partout.</li></ul></div>
<h3>Les chaînes</h3>
<p><code>strlen</code> (longueur), <code>strtolower</code> / <code>strtoupper</code>, <code>trim</code> (enlève les espaces du bord), <code>str_replace(cherché, remplacement, texte)</code>, <code>substr($t, 0, 3)</code>, <code>str_contains</code>, <code>number_format($n, 2, ',', ' ')</code>. Elles <b>renvoient</b> une nouvelle chaîne : <code>trim($nom);</code> tout seul ne change rien, il faut <code>$nom = trim($nom);</code>.</p>
<h3>La date en français</h3>
<p><code>date('d/m/Y H:i')</code> donne 15/01/2026 11:30. Pour les noms de jours et de mois, on traduit avec un tableau :</p>
${C('php', H`
date_default_timezone_set('Europe/Paris');   // sinon Laragon donne l'heure de Londres (UTC)
$jours = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
echo $jours[date('w')];                       // date('w') : 0 pour dimanche`)}
<h3>Découper le site en fichiers</h3>
<div class="fil"><b>Fil rouge : l'architecture de BoardGames</b>
<pre class="scheme">boardgames/
├── global/
│   ├── bdd.php          la connexion à la base
│   ├── functions.php    les fonctions communes
│   ├── header.php       session, connexion, haut de page
│   └── footer.php       bas de page
├── img/upload/          les images envoyées
├── css/
├── index.php
├── connexion.php
├── jds_liste.php
└── jds_ajout.php</pre>
<p>Chaque page commence par <code>require_once 'global/header.php';</code> et finit par <code>require_once 'global/footer.php';</code>. Changer le menu se fait dans un seul fichier.</p></div>
<p><code>require</code> arrête la page si le fichier manque ; <code>include</code> affiche seulement un avertissement. <code>_once</code> évite de charger deux fois le même fichier.</p>
<div class="goto"><a class="btn" href="#ex-php-esrevner">Esrevner</a><a class="btn" href="#ex-php-date">La date du jour</a><a class="btn" href="#ex-php-portee-quiz">Quiz portée</a><a class="btn" href="#ex-php-require">require</a></div>`},

{ id: 'p-formulaires', titre: '6. Les formulaires', html: H`
${C('html', H`
<form method="post" action="">
    <input type="text" name="nom">
    <input type="submit" value="Envoyer">
</form>`)}
<p>L'attribut <code>name</code> devient la clé du tableau : ici <code>$_POST['nom']</code>. Sans <code>name</code>, le champ n'est pas envoyé. <code>action=""</code> : la page s'envoie les données à elle-même.</p>
<div class="tbl"><table><tr><th></th><th>GET</th><th>POST</th></tr>
<tr><td>Où voyagent les données ?</td><td>dans l'adresse : <code>?nom=Toto</code></td><td>dans le corps de la requête</td></tr>
<tr><td>Tableau PHP</td><td><code>$_GET</code></td><td><code>$_POST</code></td></tr>
<tr><td>Pour</td><td>afficher, chercher, un lien vers une fiche</td><td>ajouter, modifier, supprimer, se connecter</td></tr>
<tr><td>Fichiers</td><td>non</td><td>oui, avec <code>enctype="multipart/form-data"</code></td></tr></table></div>
<h3>Le squelette de toute page avec formulaire</h3>
${C('php', H`
<?php
$message = '';
if (isset($_POST['nom'])) {                  // le formulaire vient d'être envoyé
    if (trim($_POST['nom']) === '') {
        $message = 'Le nom est obligatoire';
    } else {
        // enregistrer, puis rediriger
        header('Location: jds_liste.php');
        exit;
    }
}
?>
<p><?= $message ?></p>
<form method="post">
    <input type="text" name="nom" value="<?= htmlspecialchars($_POST['nom'] ?? '') ?>">
    <button>Envoyer</button>
</form>`)}
<div class="memo"><b>À retenir</b><ul>
<li>Au premier affichage, <code>$_POST</code> est vide : <code>isset</code> (ou <code>!empty</code>) est obligatoire.</li>
<li>Traitement <b>en haut</b>, affichage <b>en bas</b>.</li>
<li>Après un POST réussi, <b>redirige</b> : recharger la page ne renverra pas le formulaire.</li>
<li>Tout ce qui vient du visiteur et s'affiche passe par <code>htmlspecialchars</code>.</li>
<li><code>required</code> en HTML aide l'utilisateur, il ne protège pas le serveur.</li></ul></div>
<h3>Cases à cocher et listes</h3>
<p><code>name="types[]"</code> (avec les crochets) : <code>$_POST['types']</code> est un tableau des valeurs cochées. Si rien n'est coché, il n'existe pas : <code>foreach ($_POST['types'] ?? [] as $id)</code>. Pour présélectionner : <code>checked</code> sur une case, <code>selected</code> sur une option.</p>
<h3>Recevoir un fichier</h3>
<p>PHP dépose le fichier dans un dossier temporaire et le décrit dans <code>$_FILES['photo']</code> : <code>name</code>, <code>type</code>, <code>size</code>, <code>tmp_name</code>, <code>error</code>. À toi de vérifier, puis de le déplacer :</p>
${C('php', H`
$ext = strtolower(pathinfo($_FILES['photo']['name'], PATHINFO_EXTENSION));
if ($_FILES['photo']['error'] === 0 && in_array($ext, ['jpg', 'jpeg', 'png', 'gif'])) {
    move_uploaded_file($_FILES['photo']['tmp_name'], 'img/upload/' . basename($_FILES['photo']['name']));
}`)}
<p>Sans contrôle d'extension, quelqu'un enverra <code>pirate.php</code> et l'exécutera sur ton serveur. Pour lister un dossier : <code>scandir('img/upload')</code>, en ignorant <code>.</code> et <code>..</code>.</p>
<div class="goto"><a class="btn" href="#ex-php-form-quiz">Quiz formulaires</a><a class="btn" href="#ex-php-form-post">Vérifier un formulaire</a><a class="btn" href="#ex-php-upload">Envoyer une image</a></div>`},

{ id: 'p-sessions', titre: '7. Sessions et cookies', html: H`
<p>Pour le serveur, chaque page est demandée par un inconnu. La <b>session</b> règle le problème : au premier passage, PHP donne au navigateur un numéro secret (le cookie <code>PHPSESSID</code>) et ouvre de son côté un casier à ce numéro. <code>$_SESSION</code>, c'est le contenu du casier.</p>
<div class="tbl"><table><tr><th></th><th>Session</th><th>Cookie</th></tr>
<tr><td>Rangé</td><td>sur le serveur</td><td>dans le navigateur</td></tr>
<tr><td>Le visiteur peut le modifier ?</td><td>non</td><td><b>oui</b></td></tr>
<tr><td>Durée</td><td>jusqu'à la fermeture du navigateur ou <code>session_destroy()</code></td><td>la date que tu choisis</td></tr>
<tr><td>Écrire</td><td><code>$_SESSION['pseudo'] = 'ines';</code></td><td><code>setcookie('couleur', 'bleu', time() + 365*24*3600);</code></td></tr>
<tr><td>Lire</td><td><code>$_SESSION['pseudo']</code></td><td><code>$_COOKIE['couleur']</code></td></tr>
<tr><td>Effacer</td><td><code>session_destroy();</code></td><td><code>setcookie('couleur', '', time() - 3600);</code></td></tr>
<tr><td>Pour</td><td>qui est connecté, son rôle, son panier</td><td>de petites préférences sans danger</td></tr></table></div>
<h3>Les trois pages d'un espace membre</h3>
${C('php', H`
<?php // connexion.php, quand les identifiants sont bons
session_start();
$_SESSION['pseudo'] = $user['pseudo'];
$_SESSION['admin'] = $user['admin'];
header('Location: index.php');
exit;`)}
${C('php', H`
<?php // en haut de chaque page protégée
session_start();
if (!isset($_SESSION['pseudo'])) {
    header('Location: connexion.php');
    exit;                    // sans exit, la page secrète est envoyée quand même
}`)}
${C('php', H`
<?php // deconnexion.php
session_start();
session_destroy();
header('Location: connexion.php');
exit;`)}
<h3>Pourquoi « avant tout HTML » ?</h3>
<p>Une réponse HTTP a deux parties : les <b>en-têtes</b> (redirection, cookies), puis le <b>contenu</b>. Dès que le premier caractère de contenu part, les en-têtes sont fermés. D'où l'erreur célèbre : <code>Cannot modify header information - headers already sent</code>. <code>session_start()</code>, <code>setcookie()</code> et <code>header()</code> envoient des en-têtes : ils passent avant le moindre HTML, même un espace ou une ligne vide avant <code>&lt;?php</code>.</p>
<div class="memo"><b>À retenir</b><ul>
<li><code>session_start();</code> en première ligne de <b>chaque</b> page qui utilise la session.</li>
<li>Toujours <code>exit;</code> (ou <code>die;</code>) après <code>header('Location: …')</code>.</li>
<li>Le rôle administrateur va dans la session, <b>jamais</b> dans un cookie.</li>
<li>Un cookie créé maintenant n'est lisible qu'à la page suivante.</li>
<li>Cacher un lien ne protège pas une page : le contrôle se fait dans la page elle-même.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-php-session-quiz">Quiz session ou cookie</a><a class="btn" href="#ex-php-connexion">La connexion</a><a class="btn" href="#ex-php-couleur">La couleur préférée</a></div>`},

{ id: 'p-sql', titre: '8. SQL : interroger une base', html: H`
<p>Une <b>base de données</b> est un ensemble de <b>tables</b>. Une table a des <b>colonnes</b> (nom, âge…) et des <b>lignes</b> (une par animal, par jeu, par membre). Presque toujours, une première colonne <code>id</code> numérote les lignes toute seule (<code>AUTO_INCREMENT</code>) : c'est la <b>clé primaire</b>, qui désigne une ligne sans ambiguïté.</p>
<p>On parle à la base en <b>SQL</b>. <b>phpMyAdmin</b> (<code>http://localhost/phpmyadmin</code>) permet de voir les tables et d'essayer ses requêtes.</p>
${C('sql', H`
SELECT nom, age              -- quelles colonnes (* pour toutes)
FROM animaux                 -- quelle table
WHERE type = 'chien'         -- quelles lignes
ORDER BY age DESC            -- dans quel ordre (ASC par défaut)
LIMIT 5;                     -- combien`)}
<h3>Les conditions</h3>
<div class="tbl"><table><tr><th>Condition</th><th>Sens</th></tr>
<tr><td><code>age = 5</code>, <code>age &lt;&gt; 5</code>, <code>age &lt; 7</code></td><td>égal, différent, inférieur (un seul <code>=</code> en SQL)</td></tr>
<tr><td><code>nom LIKE 'S%'</code></td><td>commence par S (<code>%</code> = n'importe quoi)</td></tr>
<tr><td><code>nom LIKE '%a%'</code></td><td>contient a</td></tr>
<tr><td><code>age BETWEEN 7 AND 15</code></td><td>de 7 à 15, bornes comprises</td></tr>
<tr><td><code>type IN ('chien', 'chat')</code></td><td>l'une des valeurs</td></tr>
<tr><td><code>ville IS NULL</code></td><td>valeur absente (<code>= NULL</code> ne marche jamais)</td></tr>
<tr><td><code>… AND …</code>, <code>… OR …</code></td><td>et, ou</td></tr></table></div>
<h3>Résumer : COUNT, MAX, AVG et GROUP BY</h3>
${C('sql', H`
SELECT COUNT(*) AS nombre, MAX(age) AS plus_vieux, AVG(age) AS moyenne
FROM animaux;                          -- une seule ligne de résultat

SELECT type, COUNT(*) AS nombre        -- un paquet par type
FROM animaux
GROUP BY type
HAVING COUNT(*) >= 2                   -- filtre sur les paquets
ORDER BY nombre DESC;`)}
<p><code>WHERE</code> choisit les lignes <b>avant</b> de faire les paquets, <code>HAVING</code> choisit les paquets <b>après</b>. <code>AS</code> donne un nom à une colonne calculée, et ce nom devient la clé en PHP.</p>
<div class="fil"><b>Fil rouge : les questions du directeur du zoo (TP3)</b>
<div class="tbl"><table><tr><th>Question</th><th>Requête</th></tr>
<tr><td>L'âge du plus vieux</td><td><code>SELECT MAX(age) FROM animaux;</code></td></tr>
<tr><td>Les 5 plus jeunes</td><td><code>SELECT * FROM animaux ORDER BY age LIMIT 5;</code></td></tr>
<tr><td>Nom et âge du plus jeune</td><td><code>SELECT nom, age FROM animaux WHERE age = (SELECT MIN(age) FROM animaux);</code></td></tr>
<tr><td>Tous les types</td><td><code>SELECT DISTINCT type FROM animaux;</code></td></tr>
<tr><td>Les moins de 7 ans</td><td><code>SELECT nom FROM animaux WHERE age &lt; 7;</code></td></tr></table></div></div>
<div class="memo"><b>À retenir</b><ul>
<li>Ordre imposé : SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.</li>
<li>Texte entre apostrophes, nombre sans rien.</li>
<li>Sans <code>ORDER BY</code>, l'ordre n'est pas garanti.</li>
<li><code>LIMIT 5, 5</code> : à partir de la ligne 5, en prendre 5 (deuxième page).</li></ul></div>
<div class="goto"><a class="btn" href="#ex-sql-select">Première requête</a><a class="btn" href="#ex-sql-agregat">Résumer</a><a class="btn" href="#ex-sql-groupby">GROUP BY</a><a class="btn" href="#ex-sql-lire-quiz">Quiz</a></div>`},

{ id: 'p-sql2', titre: '9. SQL : modifier, et relier les tables', html: H`
${C('sql', H`
INSERT INTO jeux (nom, age_min) VALUES ('Parks', 10);
UPDATE jeux SET age_min = 12 WHERE id_jeu = 3;
DELETE FROM jeux WHERE id_jeu = 3;`)}
<div class="memo"><b>À retenir</b><p><b>UPDATE et DELETE sans WHERE touchent toute la table</b>, sans demander confirmation. Le réflexe : lance d'abord <code>SELECT * FROM … WHERE …</code> avec la même condition, regarde les lignes, puis remplace le début.</p></div>
<h3>Pourquoi plusieurs tables ?</h3>
<p>Si on écrivait « Cartes » dans chaque jeu, corriger une faute demanderait de modifier cent lignes. On range donc les types dans leur table, et on note seulement leur <b>numéro</b>. Une colonne qui contient l'id d'une autre table s'appelle une <b>clé étrangère</b>.</p>
<ul><li><b>Un seul par ligne</b> (un héros naît dans une ville) : une colonne <code>ville_naissance</code> dans <code>hero</code>.</li>
<li><b>Plusieurs des deux côtés</b> (un jeu a plusieurs types, un type a plusieurs jeux) : une <b>table de liaison</b>.</li></ul>
${SVG_TABLES}
<h3>Les jointures</h3>
${C('sql', H`
SELECT hero.surnom, ville.nom AS ville
FROM hero
LEFT JOIN ville ON ville.id = hero.ville_naissance
ORDER BY hero.surnom;`)}
<p><code>ON</code> dit comment les lignes se correspondent. <code>INNER JOIN</code> garde seulement celles qui ont un partenaire. <code>LEFT JOIN</code> garde <b>toutes</b> celles de la première table, avec NULL quand il n'y a rien en face : Groot, sans ville, reste dans la liste.</p>
<div class="fil"><b>Fil rouge : qui combat Ultron ?</b><p>Deux jointures pour traverser la table de liaison :</p>${C('sql', H`
SELECT hero.surnom
FROM hero
INNER JOIN ennemi  ON ennemi.hero_id = hero.id
INNER JOIN mechant ON mechant.id = ennemi.mechant_id
WHERE mechant.nom = 'Ultron';`)}</div>
<h3>Les clés étrangères protègent</h3>
<p>MySQL refuse de supprimer un héros cité dans <code>ennemi</code> : « Cannot delete or update a parent row: a foreign key constraint fails ». Supprime d'abord les lignes de liaison, ensuite le héros. Même chose à l'ajout : la ville doit exister avant le héros.</p>
<h3>Créer une table</h3>
${C('sql', H`
CREATE TABLE type_jeu (
    id_jeu  INT NOT NULL,
    id_type INT NOT NULL,
    PRIMARY KEY (id_jeu, id_type),                     -- pas deux fois le même couple
    FOREIGN KEY (id_jeu)  REFERENCES jeux (id_jeu),
    FOREIGN KEY (id_type) REFERENCES type (id)
);`)}
<p>Types courants : <code>INT</code>, <code>VARCHAR(255)</code> (texte court), <code>TEXT</code> (texte long), <code>DATE</code> (<code>'1954-07-21'</code>), <code>DATETIME</code>, <code>TINYINT(1)</code> (vrai ou faux).</p>
<div class="goto"><a class="btn" href="#ex-sql-update">Superman</a><a class="btn" href="#ex-sql-jointure-quiz">Quiz jointures</a><a class="btn" href="#ex-sql-join">Ultron</a><a class="btn" href="#ex-sql-delete">Thanos</a><a class="btn" href="#ex-sql-create">Créer les tables</a></div>`},

{ id: 'p-pdo', titre: '10. PDO : relier PHP et MySQL', html: H`
<h3>Se connecter</h3>
${C('php', H`
try {
    $bdd = new PDO('mysql:host=localhost;dbname=ctp_2025;charset=utf8', 'root', '',
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
} catch (Exception $e) {
    die('Erreur : ' . $e->getMessage());
}`)}
<p>Quatre informations : l'adresse du serveur, le nom de la <b>base</b>, l'utilisateur, le mot de passe (vide avec Laragon et Wamp, <code>root</code> avec Mamp). L'option <code>ERRMODE_EXCEPTION</code> transforme chaque erreur SQL en message clair.</p>
<h3>Lire</h3>
<div class="tbl"><table><tr><th>Méthode</th><th>Donne</th><th>Quand ?</th></tr>
<tr><td><code>fetch()</code></td><td>une ligne (tableau associatif), puis <code>false</code></td><td>une fiche</td></tr>
<tr><td><code>fetchAll()</code></td><td>toutes les lignes (tableau de tableaux)</td><td>une liste</td></tr>
<tr><td><code>fetchColumn()</code></td><td>la première case</td><td>un COUNT</td></tr>
<tr><td><code>fetchAll(PDO::FETCH_COLUMN)</code></td><td>la première colonne : <code>[1, 4]</code></td><td>une liste d'id pour <code>in_array</code></td></tr></table></div>
${C('php', H`
$jeux = $bdd->query('SELECT * FROM jeux ORDER BY nom')->fetchAll();
foreach ($jeux as $jeu) {
    echo '<li>' . htmlspecialchars($jeu['nom']) . '</li>';
}`)}
<h3>Dès qu'une donnée vient du visiteur : prepare + execute</h3>
${C('php', H`
// avec des points d'interrogation : l'ordre compte
$req = $bdd->prepare('SELECT * FROM jeux WHERE id_jeu = ?');
$req->execute([$_GET['id']]);
$jeu = $req->fetch();
if (!$jeu) { die('Jeu introuvable'); }

// avec des noms : plus lisible quand il y en a beaucoup
$req = $bdd->prepare('INSERT INTO jeux (nom, age_min) VALUES (:nom, :age)');
$req->execute(['nom' => $_POST['nom'], 'age' => $_POST['age']]);
$id = $bdd->lastInsertId();      // le numéro que MySQL vient de donner`)}
<div class="memo"><b>À retenir</b><ul>
<li>Requête sans donnée extérieure : <code>query()</code>. Avec une donnée extérieure : <code>prepare()</code> puis <code>execute([…])</code>. Toujours.</li>
<li><code>exec()</code> renvoie le nombre de lignes touchées, mais n'est pas protégé : réservé aux requêtes écrites en entier par toi.</li>
<li><code>LIKE ?</code> avec <code>execute(['%' . $q . '%'])</code> : les <code>%</code> vont dans la donnée.</li>
<li>Une requête préparée peut être exécutée plusieurs fois, dans une boucle.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-pdo-connexion">Se connecter</a><a class="btn" href="#ex-pdo-liste">La liste</a><a class="btn" href="#ex-pdo-fiche">La fiche</a><a class="btn" href="#ex-pdo-ajout">L'ajout</a></div>`},

{ id: 'p-securite', titre: '11. Sécurité : quatre failles à ne jamais laisser', html: H`
<p>Règle unique : <b>ne jamais faire confiance à ce qui vient du navigateur</b>. Adresse, formulaire, champ caché, cookie, nom de fichier : tout se modifie en deux clics.</p>
<h3>1. L'injection SQL</h3>
${C('php', H`
// DANGER : si le visiteur tape  ' OR '1'='1
$bdd->query("SELECT * FROM utilisateur WHERE pseudo = '" . $_POST['pseudo'] . "'");
// devient : … WHERE pseudo = '' OR '1'='1'   → tous les comptes`)}
<p>Remède : requête préparée. La requête et les données voyagent séparément, une donnée ne devient jamais du SQL.</p>
<h3>2. La faille XSS</h3>
<p>Un visiteur enregistre <code>&lt;script&gt;…&lt;/script&gt;</code> comme nom de jeu : son code s'exécute chez tous ceux qui ouvrent la liste, et peut voler leur session. Remède : <code>htmlspecialchars($texte)</code> au moment d'<b>afficher</b>.</p>
<h3>3. Les mots de passe en clair</h3>
${C('php', H`
$empreinte = password_hash($_POST['password'], PASSWORD_DEFAULT);   // à l'inscription
if ($user && password_verify($_POST['password'], $user['mot_de_passe'])) {   // à la connexion
    // connecté
}`)}
<p>On ne cherche jamais le mot de passe dans le <code>WHERE</code> : on lit l'utilisateur par son pseudo, puis on vérifie. La même phrase donne une empreinte différente à chaque fois (le « sel »).</p>
<h3>4. L'envoi de fichiers</h3>
<p>Vérifie l'extension avec une liste de ce qui est <b>permis</b>, la taille, et utilise <code>basename</code>.</p>
<div class="memo"><b>À retenir</b><p><code>prepare</code> protège la <b>base</b>, <code>htmlspecialchars</code> protège l'<b>affichage</b>, <code>password_hash</code> protège les <b>mots de passe</b>, la liste d'extensions protège le <b>serveur</b>. Et chaque page réservée vérifie elle-même qui est connecté.</p></div>
<div class="goto"><a class="btn" href="#ex-pdo-injection-quiz">Quiz injection SQL</a><a class="btn" href="#ex-ludo-connexion">Mot de passe haché</a></div>`},

{ id: 'p-crud', titre: '12. Liste, fiche, ajout, modification, suppression', html: H`
<p>Presque tous les sites reposent sur ces cinq pages. Le TP4 (les Avengers) et le contrôle (les jeux) sont le même exercice avec d'autres tables. Apprends le plan une fois :</p>
<div class="tbl"><table><tr><th>Page</th><th>Reçoit</th><th>Requête</th><th>Finit par</th></tr>
<tr><td><code>liste.php</code></td><td>rien</td><td><code>SELECT … ORDER BY</code></td><td>un tableau HTML, un lien par ligne vers <code>fiche.php?id=…</code></td></tr>
<tr><td><code>fiche.php</code></td><td><code>$_GET['id']</code></td><td><code>SELECT … WHERE id = ?</code></td><td>l'affichage, ou « introuvable »</td></tr>
<tr><td><code>ajout.php</code></td><td><code>$_POST</code></td><td><code>INSERT</code></td><td>redirection vers la liste</td></tr>
<tr><td><code>modif.php</code></td><td><code>$_GET['id']</code> et <code>$_POST</code></td><td><code>UPDATE</code> à l'envoi, <code>SELECT</code> à l'affichage</td><td>redirection vers la fiche</td></tr>
<tr><td><code>suppression.php</code></td><td><code>$_POST['id']</code></td><td><code>DELETE</code> des liaisons, puis de la ligne</td><td>redirection vers la liste</td></tr></table></div>
<h3>Le formulaire prérempli</h3>
<p><code>value="&lt;?= htmlspecialchars($jeu['nom']) ?&gt;"</code> pour un champ, <code>&lt;?= $ville['id'] == $hero['ville_naissance'] ? 'selected' : '' ?&gt;</code> pour une option, <code>&lt;?= in_array($type['id'], $mesTypes) ? 'checked' : '' ?&gt;</code> pour une case.</p>
<h3>Le bouton Supprimer dans une liste</h3>
${C('php', H`
<form method="post">
    <input type="hidden" name="id" value="<?= $jeu['id_jeu'] ?>">
    <button>Supprimer</button>
</form>`)}
<p>Un formulaire POST et pas un simple lien : un robot qui suit tous les liens d'une page viderait ta base.</p>
<div class="memo"><b>À retenir</b><p>Une page = <b>1.</b> en-tête et contrôle d'accès, <b>2.</b> traitement du POST (requête, redirection, exit), <b>3.</b> lecture des données, <b>4.</b> affichage. Dans cet ordre, toujours.</p></div>
<div class="goto"><a class="btn" href="#ex-pdo-modif">Modifier</a><a class="btn" href="#ex-pdo-suppression">Supprimer</a><a class="btn" href="#ex-pdo-ennemi">Ajouter un ennemi</a></div>`},

{ id: 'p-metier', titre: '13. Mise en ligne, Git, Ajax, MVC et RGPD', html: H`
<h3>Mettre en ligne</h3>
<ol><li>Choisir un <b>hébergeur</b> (OVH, InfinityFree…).</li><li>Envoyer les fichiers par <b>FTP</b> (File Transfer Protocol) avec FileZilla.</li><li>Exporter la base depuis phpMyAdmin, l'importer chez l'hébergeur.</li><li>Changer les identifiants dans <code>global/bdd.php</code>, et ne plus afficher les erreurs PHP aux visiteurs.</li></ol>
<h3>Git</h3>
<p>Il garde l'historique du code et permet de travailler à plusieurs. Le cycle : <code>git add .</code>, <code>git commit -m "message"</code>, <code>git push</code>, et <code>git pull</code> pour récupérer le travail des autres. Ne publie jamais <code>bdd.php</code> avec un vrai mot de passe.</p>
<h3>Ajax</h3>
<p>Le JavaScript demande des données sans recharger la page. Le PHP répond en <b>JSON</b> :</p>
${C('php', H`
header('Content-Type: application/json');
echo json_encode($bdd->query('SELECT id_jeu, nom FROM jeux')->fetchAll(PDO::FETCH_ASSOC));
// [{"id_jeu":1,"nom":"Dominion"},{"id_jeu":2,"nom":"7 Wonders"}]`)}
<h3>MVC et frameworks</h3>
<p><b>Modèle</b> : les données et les requêtes. <b>Vue</b> : le HTML. <b>Contrôleur</b> : reçoit la demande, appelle le modèle, choisit la vue. Symfony, Laravel, CakePHP ou Slim imposent cette organisation.</p>
<h3>Le RGPD</h3>
<p>Le Règlement Général sur la Protection des Données s'applique à toute organisation qui traite des données de personnes se trouvant dans l'Union européenne.</p>
<div class="tbl"><table><tr><th>Droit ou principe</th><th>Pour BoardGames</th></tr>
<tr><td>Transparence</td><td>une page qui explique quelles données et pourquoi</td></tr>
<tr><td>Consentement</td><td>une case à cocher, décochée au départ</td></tr>
<tr><td>Accès et rectification</td><td>une page « Mon compte »</td></tr>
<tr><td>Effacement (droit à l'oubli)</td><td>un bouton « Supprimer mon compte »</td></tr>
<tr><td>Minimisation</td><td>ne pas demander l'adresse postale si elle ne sert pas</td></tr>
<tr><td>Sécurité, pseudonymisation</td><td>mots de passe hachés, un numéro à la place du nom dans les statistiques</td></tr></table></div>
<p>Le <b>responsable du traitement</b> décide, le <b>sous-traitant</b> traite pour lui (l'hébergeur), le <b>DPO</b> veille au respect des règles. Sanction : jusqu'à <b>20 millions d'euros ou 4 % du chiffre d'affaires mondial</b>.</p>
<div class="goto"><a class="btn" href="#ex-ludo-cours-quiz">Quiz RGPD, Git, MVC</a><a class="btn" href="#ex-pdo-json">Répondre en JSON</a></div>`},

{ id: 'p-tp', titre: '14. Les TP, et où les refaire', html: H`
<div class="tbl"><table><tr><th>TP</th><th>Idée clé</th><th>Sur ce site</th></tr>
<tr><td>TP1, bases</td><td>boucles, tableaux, fonctions</td><td><a href="#ex-php-bonjour">Hello World</a>, <a href="#ex-php-date">date</a>, <a href="#ex-php-esrevner">Esrevner</a>, <a href="#ex-php-tab-present">présent ou pas</a>, <a href="#ex-php-de">De</a>, <a href="#ex-php-bac-moyenne">bac blanc</a> (<a href="#ex-php-bac-pire">suite</a>), <a href="#ex-php-loto">loto</a></td></tr>
<tr><td>TP2, transfert de données</td><td>GET, POST, fichiers, session, cookie</td><td><a href="#ex-php-form-get">Salut toi</a>, <a href="#ex-php-galerie">galerie</a>, <a href="#ex-php-upload">envoi d'image</a>, <a href="#ex-php-connexion">connexion</a>, <a href="#ex-php-couleur">couleur</a>, <a href="#ex-php-admin">administrateur</a></td></tr>
<tr><td>TP3, SQL</td><td>le zoo, puis les Avengers</td><td><a href="#ex-sql-select">le zoo</a> (9 requêtes), <a href="#ex-sql-update">Superman</a>, <a href="#ex-sql-join">Ultron</a>, <a href="#ex-sql-delete">Thanos</a>, <a href="#ex-sql-marvel">Captain Marvel</a></td></tr>
<tr><td>TP4, SQL et PHP</td><td>les cinq pages du chapitre 12</td><td><a href="#ex-pdo-liste">liste</a>, <a href="#ex-pdo-fiche">fiche</a>, <a href="#ex-pdo-ajout">ajout</a>, <a href="#ex-pdo-modif">modification</a>, <a href="#ex-pdo-suppression">suppression</a>, <a href="#ex-pdo-ennemi">ennemi</a></td></tr></table></div>`},

{ id: 'p-ctp', titre: '15. Le contrôle TP : la ludothèque', html: H`
<p>On te donne un site qui marche presque : connexion, liste, ajout et modification des jeux. Tu dois l'étendre en trois parties. Commence par <b>importer la base</b> et ouvrir <code>global/bdd.php</code> pour mettre tes réglages (le port surtout).</p>
<h3>Partie 1 : les types</h3>
<p>Une table <code>type(id, nom)</code> et les pages <code>type_ajout</code>, <code>type_liste</code>, <code>type_modif</code>, réservées aux administrateurs : c'est le plan du chapitre 12, avec <code>verifConnect(1);</code> en haut.</p>
<h3>Partie 2 : plusieurs types par jeu</h3>
<p>« Un jeu peut être associé à plusieurs types » : cette phrase annonce une <b>table de liaison</b> <code>type_jeu(id_jeu, id_type)</code>. Le formulaire passe à des cases <code>types[]</code>, l'ajout utilise <code>lastInsertId()</code>, la modification efface les anciens types puis remet les cochés.</p>
<h3>Partie 3 : ma ludothèque</h3>
<p>Encore une table de liaison : <code>ludotheque(id_utilisateur, id_jeu)</code>. Un bouton par jeu, dont le texte dépend de <code>in_array</code>. L'utilisateur vient de la <b>session</b>.</p>
<div class="memo"><b>À retenir</b><ul>
<li>Le code fourni ne range pas l'id de l'utilisateur dans la session : ajoute <code>$_SESSION['id'] = $user['id_utilisateur'];</code> dans <code>connexion.php</code> avant de commencer la partie 3.</li>
<li>Fais d'abord marcher, commente chaque bloc (« tout code non commenté pourra être sanctionné »), et embellis à la fin.</li>
<li>Une page blanche ? Lis le message d'erreur, puis <code>var_dump($_POST)</code> pour voir ce que tu reçois vraiment.</li>
<li>À rendre : le site, l'<b>export de la base</b> et le compte-rendu. Oublier la base coûte cher.</li></ul></div>
<div class="goto"><a class="btn" href="#ex-ludo-verif">verifConnect</a><a class="btn" href="#ex-ludo-type-liste">Partie 1</a><a class="btn" href="#ex-ludo-jds-ajout">Partie 2</a><a class="btn pri" href="#ex-ludo-ludotheque">Partie 3</a></div>`},

{ id: 'p-messages', titre: 'Les messages d\'erreur et ce qu\'ils veulent dire', html: H`
<div class="tbl"><table><tr><th>Message</th><th>Cause la plus fréquente</th></tr>
<tr><td><code>syntax error, unexpected …</code></td><td>point-virgule, parenthèse ou guillemet oublié, souvent à la ligne d'avant</td></tr>
<tr><td><code>Undefined variable $x</code></td><td>faute de frappe, ou variable créée hors de la fonction</td></tr>
<tr><td><code>Undefined array key "nom"</code></td><td>formulaire pas encore envoyé, <code>name</code> différent, colonne absente du SELECT</td></tr>
<tr><td><code>headers already sent</code></td><td>du HTML (ou un espace) avant <code>session_start</code>, <code>setcookie</code> ou <code>header</code></td></tr>
<tr><td><code>Call to a member function fetch() on …</code></td><td>la requête a échoué, ou <code>$bdd</code> n'existe pas ici</td></tr>
<tr><td><code>Unknown database</code> / <code>Access denied</code></td><td>nom de base ou mot de passe dans <code>bdd.php</code></td></tr>
<tr><td><code>Base table or view not found</code></td><td>nom de table mal écrit, ou base pas importée</td></tr>
<tr><td><code>Unknown column … in 'where clause'</code></td><td>colonne mal écrite, ou texte sans apostrophes</td></tr>
<tr><td><code>Column 'nom' in field list is ambiguous</code></td><td>deux tables ont cette colonne : écris <code>jeux.nom</code></td></tr>
<tr><td><code>Invalid parameter number</code></td><td>les marqueurs de <code>prepare</code> et le tableau d'<code>execute</code> ne correspondent pas</td></tr>
<tr><td><code>a foreign key constraint fails</code></td><td>tu supprimes une ligne encore utilisée, ou tu cites un id qui n'existe pas</td></tr>
<tr><td><code>Duplicate entry … for key 'PRIMARY'</code></td><td>cette ligne existe déjà (double clic, association déjà faite)</td></tr></table></div>`},

{ id: 'p-recap', titre: 'Récapitulatif : tout ce qu\'il faut retenir', html: H`
<p>Relis cette liste avant l'examen. Si une ligne ne te parle plus, retourne au chapitre et refais ses exercices.</p>
<div class="memo"><b>Le PHP (chapitres 1 à 5)</b><ul>
<li>Le PHP s'exécute sur le serveur et fabrique du HTML. Adresse : <code>http://localhost</code>.</li>
<li><code>"…$x…"</code> remplace, <code>'…'</code> non ; <code>.</code> colle ; <code>=</code> affecte, <code>==</code> compare, <code>===</code> compare aussi le type.</li>
<li><code>foreach ($t as $cle =&gt; $valeur)</code> ; <code>count</code>, <code>in_array</code>, <code>implode</code>, <code>explode</code> ; <code>sort</code> trie sur place.</li>
<li>Une fonction ne voit que ses paramètres (et les superglobales) ; <code>return</code> n'est pas <code>echo</code>.</li>
<li><code>require_once</code> pour l'en-tête, le pied de page, la connexion.</li></ul></div>
<div class="memo"><b>Formulaires et mémoire (chapitres 6 et 7)</b><ul>
<li><code>name</code> donne la clé ; GET dans l'adresse, POST caché ; fichiers : POST + <code>enctype</code> + <code>$_FILES</code>.</li>
<li><code>isset</code> avant de lire ; traitement en haut, affichage en bas ; redirection après un POST.</li>
<li><code>session_start()</code> avant tout ; <code>header('Location: …'); exit;</code></li>
<li>Session sur le serveur (sûre), cookie chez le visiteur (modifiable).</li></ul></div>
<div class="memo"><b>SQL (chapitres 8 et 9)</b><ul>
<li>SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.</li>
<li><code>LIKE '%a%'</code>, <code>BETWEEN</code>, <code>IN</code>, <code>IS NULL</code> ; <code>COUNT MAX MIN AVG SUM</code>.</li>
<li>INSERT INTO … VALUES ; UPDATE … SET … <b>WHERE</b> ; DELETE FROM … <b>WHERE</b>.</li>
<li>INNER JOIN : ceux qui correspondent ; LEFT JOIN : tous ceux de gauche.</li>
<li>Plusieurs à plusieurs = table de liaison.</li></ul></div>
<div class="memo"><b>PDO et sécurité (chapitres 10 à 12)</b><ul>
<li><code>new PDO('mysql:host=localhost;dbname=…;charset=utf8', 'root', '')</code> dans un try/catch.</li>
<li><code>query</code> sans donnée extérieure ; <code>prepare</code> + <code>execute</code> sinon.</li>
<li><code>fetch</code> une ligne, <code>fetchAll</code> toutes ; <code>lastInsertId()</code>.</li>
<li><code>htmlspecialchars</code> à l'affichage, <code>password_verify</code> à la connexion.</li></ul></div>
<div class="memo"><b>Culture (chapitre 13)</b><ul>
<li>FTP pour envoyer, Git pour l'historique, JSON pour Ajax, MVC pour organiser.</li>
<li>RGPD : transparence, consentement, accès, oubli, minimisation ; 20 M€ ou 4 %.</li></ul></div>`},

{ id: 'p-erreurs', titre: 'Les erreurs à connaître dans les documents du cours', html: H`
<p>En testant le code des diapositives, des TP et du contrôle, plusieurs points ne marchent pas tels quels. Les exercices du site en tiennent compte :</p>
<ul>
<li><b>Diapositive « Compter des éléments »</b> : la requête filtre avec <code>WHERE type='lion'</code>, mais la colonne du tableau s'appelle <code>espece</code>. Il faut le même nom des deux côtés. Et comme on ne garde que les lions, le <code>GROUP BY</code> ne sert à rien. (Exercice <a href="#ex-sql-lire-quiz">lire une requête</a>)</li>
<li><b>Diapositive « Erreur lors de la connexion »</b> : <code>dbname=my_table</code> devrait être le nom d'une <b>base</b>, pas d'une table.</li>
<li><b>Diapositives sur les tableaux et Ajax</b> : certains guillemets sont typographiques (<code>'Pomme’</code>). Copiés dans ton éditeur, ils provoquent une erreur de syntaxe : retape-les.</li>
<li><b>« exec() remplace query() pour INSERT, UPDATE, DELETE »</b> : vrai seulement si la requête ne contient aucune donnée du visiteur. Sinon, <code>prepare</code> et <code>execute</code>, comme pour un SELECT. (Exercice <a href="#ex-pdo-injection-quiz">injection SQL</a>)</li>
<li><b>RGPD</b> : le texte parle du règlement « de » protection des données et des « citoyens » de l'UE. Le nom exact est Règlement général <b>sur la</b> protection des données, et il protège toute personne qui se trouve dans l'Union, quelle que soit sa nationalité.</li>
<li><b>TP1</b> : le bac blanc porte le numéro 4, déjà pris par « Présent ou pas ? ». Dans l'énoncé PDF, les quatre élèves ont les mêmes notes : pour que les questions aient un intérêt, le site utilise des notes différentes.</li>
<li><b>Contrôle TP, redirections</b> : <code>header.php</code> envoie du HTML, puis <code>verifConnect</code> et les traitements appellent <code>header('Location: …')</code>. Ça passe grâce à la mémoire tampon de Laragon (4096 octets). Sur un serveur sans tampon : « headers already sent ». Remède : <code>ob_start();</code> en haut de <code>header.php</code>, ou séparer la partie PHP de la partie HTML.</li>
<li><b>Contrôle TP, <code>connexion.php</code></b> : le lien « Vous n'avez pas de compte ? Inscrivez-vous » mène à <code>connexion.php</code> au lieu de <code>inscription.php</code>. Et le mot de passe refusé est réécrit dans le champ, visible dans le code source de la page.</li>
<li><b>Contrôle TP, colonne <code>jeux.type</code></b> : elle est obligatoire et sans valeur par défaut. Dès que tu passes aux cases à cocher, l'ajout échoue (« Field 'type' doesn't have a default value »). Supprime la colonne quand <code>type_jeu</code> est prête. (Exercice <a href="#ex-ludo-jds-ajout">un jeu, plusieurs types</a>)</li>
<li><b>Contrôle TP, <code>header.php</code> et <code>footer.php</code></b> : les chemins <code>../css/</code> et <code>../js/</code> supposent que la page est dans un sous-dossier. Elle est à la racine du site : écris <code>css/base.css</code>.</li>
<li><b>Contrôle TP, <code>jds_ajout.php</code></b> : l'image est enregistrée sans vérifier son extension. (Exercice <a href="#ex-php-upload">envoyer une image</a>)</li>
<li><b><code>hero_modif.php</code></b> : un <code>var_dump</code> de débogage est resté avant la redirection : il peut l'empêcher de fonctionner. Enlève tes <code>var_dump</code> avant de rendre.</li></ul>`},
]};
})(typeof window !== 'undefined' ? window : globalThis);
