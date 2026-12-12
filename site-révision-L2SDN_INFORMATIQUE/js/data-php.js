/* Exercices de PHP : niveaux 1 à 5 */
(function (G) {
const R = (s, ...v) => String.raw(s, ...v).replace(/\$\\\{/g, '${').replace(/\\`/g, '`');
const E = (G.EXOS = G.EXOS || {});
E.php = {
  titre: 'PHP et bases de données', court: 'PHP',
  resume: 'De « Bonjour » jusqu\'au site complet de la ludothèque : tableaux, fonctions, formulaires, sessions, cookies, requêtes SQL, PDO.',
  niveaux: [
    { titre: 'Premiers pas', desc: 'Serveur et navigateur, balises PHP, echo, variables, chaînes, HTML mélangé au PHP.' },
    { titre: 'Conditions et boucles', desc: 'if, switch, == ou ===, for, while, foreach.' },
    { titre: 'Tableaux', desc: 'Tableaux indexés et associatifs, fonctions de tableau, le bac blanc du TP1.' },
    { titre: 'Fonctions et chaînes', desc: 'Paramètres, return, portée, dates, découper son site avec require.' },
    { titre: 'Formulaires', desc: '$_GET, $_POST, $_FILES, vérifier et afficher sans danger (TP2).' },
    { titre: 'Sessions et cookies', desc: 'Se souvenir du visiteur, se connecter, protéger une page (TP2).' },
    { titre: 'SQL : interroger', desc: 'SELECT, WHERE, LIKE, ORDER BY, LIMIT, COUNT, GROUP BY, sur le zoo du TP3.' },
    { titre: 'SQL : modifier et relier', desc: 'INSERT, UPDATE, DELETE, jointures, clés étrangères, les Avengers du TP3.' },
    { titre: 'PHP et base de données', desc: 'PDO, requêtes préparées, injection SQL, l\'administration du TP4.' },
    { titre: 'Examen : la ludothèque', desc: 'Le contrôle TP « BoardGames » découpé étape par étape.' },
  ],
  exos: [],
};
const X = E.php.exos;

/* ======================= Niveau 1 : premiers pas ======================= */
X.push({
  id: 'php-intro-quiz', niveau: 0, diff: 1, type: 'quiz', lang: 'php', titre: 'Site statique, site dynamique',
  consigne: R`<p>Un site <b>statique</b> envoie toujours le même fichier HTML à tout le monde. Un site <b>dynamique</b> fabrique la page au moment où on la demande.</p>
<ol><li>Le <b>navigateur</b> demande <code>index.php</code> au <b>serveur</b> web (Apache, installé par Laragon, Wamp ou Mamp).</li><li>Le serveur <b>exécute le PHP</b>, qui peut interroger une base MySQL.</li><li>Le PHP produit du <b>HTML</b>.</li><li>Le navigateur reçoit ce HTML, jamais le code PHP.</li></ol>`,
  questions: [
    { q: 'Où le code PHP est-il exécuté ?', choix: ['Sur le serveur', 'Dans le navigateur', 'Dans la base de données'], bonne: 0, pourquoi: 'Le PHP est un langage « back-end » : il tourne sur le serveur. Le navigateur ne reçoit que le résultat (du HTML).' },
    { q: 'Tu fais « Afficher le code source » dans le navigateur sur une page PHP. Que vois-tu ?', choix: ['Le code PHP complet', 'Le HTML produit par le PHP', 'Rien, la page est protégée'], bonne: 1, pourquoi: 'Le PHP a déjà été exécuté et remplacé par ce qu\'il affiche. C\'est pour cela qu\'on peut y écrire un mot de passe de base de données.' },
    { q: 'Tu ouvres <code>C:/laragon/www/index.php</code> en double-cliquant dessus. Pourquoi ça ne marche pas ?', choix: ['Aucun serveur n\'exécute le PHP : il faut passer par http://localhost/index.php', 'Il faut renommer le fichier en .html', 'Il faut d\'abord créer une base de données'], bonne: 0, pourquoi: 'Avec <code>file:///</code>, le navigateur lit le fichier lui-même et ne sait pas exécuter du PHP. L\'adresse doit commencer par <code>http://localhost</code>, Laragon étant démarré.' },
    { q: 'Quelle balise ouvre du code PHP ?', reponses: ['<?php', '<?php ?>'], pourquoi: '<code>&lt;?php</code> ouvre, <code>?&gt;</code> ferme. La fermeture est facultative à la fin d\'un fichier qui ne contient que du PHP.' },
    { q: 'Quels noms de variables sont corrects ?', choix: ['<code>$prenom</code>', '<code>prenom</code>', '<code>$nb_joueurs</code>', '<code>$2joueurs</code>'], bonne: [0, 2], pourquoi: 'Une variable commence toujours par <code>$</code>, puis une lettre ou <code>_</code>, jamais un chiffre. Évite aussi les accents.' },
    { q: 'Que se passe-t-il si tu oublies le <code>;</code> à la fin d\'une instruction ?', choix: ['PHP l\'ajoute tout seul', 'Seule cette ligne est ignorée', 'Une erreur de syntaxe : rien ne s\'exécute, et PHP désigne souvent la ligne suivante'], bonne: 2, pourquoi: 'PHP ne s\'en aperçoit qu\'en lisant la suite : regarde toujours aussi la ligne <b>au-dessus</b> de celle indiquée.' },
  ],
  indices: ['Suis le trajet : navigateur → serveur → PHP → HTML → navigateur.', 'Le navigateur ne comprend que HTML, CSS et JavaScript. Donc le PHP doit avoir disparu avant.', 'Règle des noms : <code>$</code> + lettre ou <code>_</code> + lettres, chiffres, <code>_</code>.'],
  explication: '<p>Le réflexe à garder : <b>le PHP fabrique du texte</b>. Ton travail, c\'est de produire le bon HTML avec <code>echo</code>.</p>',
});
X.push({
  id: 'php-bonjour', niveau: 0, diff: 1, type: 'php', titre: 'TP1 : Hello World',
  consigne: R`<p>La variable <code>$prenom</code> contient déjà le prénom du visiteur. Affiche <code>Bonjour</code> suivi d'un espace et du prénom, puis un retour à la ligne <code>\n</code>.</p>
<p>Trois écritures donnent le même résultat :</p>
<pre><code class="php">echo "Bonjour $prenom\n";         // guillemets doubles : la variable est remplacée
echo 'Bonjour ' . $prenom . "\n"; // le point colle deux chaînes
echo 'Bonjour ', $prenom, "\n";   // echo accepte plusieurs morceaux</code></pre>`,
  prelude: '<?php\n$prenom = \'Toto\'; // le deuxième test met un autre prénom\n',
  exemple: { avant: 'Avec <code>$prenom = \'Toto\'</code> :', sortie: 'Bonjour Toto' },
  depart: '<?php\n// $prenom existe déjà : affiche « Bonjour » et le prénom\n',
  solution: '<?php\necho "Bonjour $prenom\\n";\n',
  indices: ['<code>echo</code> affiche du texte. N\'oublie pas le <code>;</code> à la fin.', 'Avec des guillemets <b>doubles</b>, PHP remplace <code>$prenom</code> par sa valeur. Avec des guillemets simples, il affiche les caractères <code>$prenom</code>.', '<code>echo "Bonjour $prenom\\n";</code>'],
  explication: '<p>Entre guillemets doubles, PHP cherche les <code>$variables</code> et les caractères spéciaux comme <code>\\n</code>. Entre guillemets simples, il recopie tout tel quel.</p><p>Dans une page web, <code>\\n</code> ne va pas à la ligne à l\'écran (il faut <code>&lt;br&gt;</code>), il aère seulement le code source.</p>',
  tests: [{ nom: 'Avec Toto' }, { nom: 'Avec Nathalia', prelude: '<?php\n$prenom = \'Nathalia\';\n' }],
});
X.push({
  id: 'php-calcul', niveau: 0, diff: 1, type: 'php', titre: 'Le prix TTC',
  consigne: R`<p>Écris une fonction <code>prixTTC($ht)</code> qui <b>renvoie</b> (<code>return</code>) le prix avec 20 % de TVA, puis une fonction <code>afficherPrix($ht)</code> qui <b>affiche</b> (<code>echo</code>) une ligne comme dans l'exemple.</p>
<p><code>number_format($n, 2, ',', ' ')</code> transforme un nombre en texte avec 2 décimales, une virgule, et un espace entre les milliers.</p>`,
  exemple: { code: 'afficherPrix(100);\nafficherPrix(1250.5);', sortie: '100,00 € HT soit 120,00 € TTC\n1 250,50 € HT soit 1 500,60 € TTC' },
  depart: '<?php\nfunction prixTTC($ht) {\n    \n}\n\nfunction afficherPrix($ht) {\n    \n}\n',
  solution: '<?php\nfunction prixTTC($ht) {\n    return $ht * 1.2;\n}\n\nfunction afficherPrix($ht) {\n    $ttc = prixTTC($ht);\n    echo number_format($ht, 2, \',\', \' \') . \' € HT soit \' . number_format($ttc, 2, \',\', \' \') . " € TTC\\n";\n}\n',
  indices: ['Ajouter 20 %, c\'est multiplier par 1,2. En PHP, le séparateur décimal est le <b>point</b> : <code>1.2</code>.', '<code>return</code> donne le résultat à celui qui appelle, sans rien afficher. Dans <code>afficherPrix</code>, réutilise <code>prixTTC($ht)</code>.', '<code>echo number_format($ht, 2, \',\', \' \') . \' € HT soit \' . number_format(prixTTC($ht), 2, \',\', \' \') . " € TTC\\n";</code>'],
  explication: '<p>Sépare toujours le <b>calcul</b> (une fonction qui renvoie) de l\'<b>affichage</b>. Le calcul pourra resservir ailleurs : total d\'un panier, enregistrement en base…</p><p><code>number_format</code> renvoie du <b>texte</b> : ne fais plus de calcul avec ensuite, <code>"1 250,50"</code> n\'est plus un nombre.</p>',
  tests: [
    { nom: 'prixTTC renvoie un nombre', test: 'echo prixTTC(100) + prixTTC(50), "\\n";' },
    { nom: 'Affichage simple', test: 'afficherPrix(100);\nafficherPrix(0.99);' },
    { nom: 'Milliers et décimales', test: 'afficherPrix(1250.5);\nafficherPrix(1234567);' },
  ],
});
X.push({
  id: 'php-guillemets-quiz', niveau: 0, diff: 2, type: 'quiz', lang: 'php', titre: 'Guillemets, points et types',
  consigne: R`<p>PHP devine le type d'une variable d'après sa valeur, et convertit tout seul quand il le faut : pratique, mais source de surprises.</p>
<ul><li><code>.</code> colle deux chaînes, <code>+</code> additionne.</li><li><code>"…"</code> remplace les variables, <code>'…'</code> non.</li><li><code>var_dump($x)</code> montre le type <b>et</b> la valeur : ton meilleur outil pour comprendre un bug.</li></ul>`,
  questions: [
    { q: 'Qu\'affiche ce code ?', code: '<?php\n$n = 3;\necho \'Il y a $n jeux\';', choix: ['Il y a 3 jeux', 'Il y a $n jeux', 'Une erreur'], bonne: 1, pourquoi: 'Guillemets simples : rien n\'est remplacé.' },
    { q: 'Qu\'affiche ce code ?', code: '<?php\necho "5" + "3";', reponses: ['8'], pourquoi: '<code>+</code> est une addition : les deux chaînes sont converties en nombres.' },
    { q: 'Qu\'affiche ce code ?', code: '<?php\necho "5" . "3";', reponses: ['53'], pourquoi: 'Le point colle les textes.' },
    { q: 'Quelle écriture est correcte pour afficher le nom rangé dans un tableau associatif ?', choix: ['<code>echo "Nom : $jeu[\'nom\']";</code>', '<code>echo \'Nom : {$jeu["nom"]}\';</code>', '<code>echo "Nom : {$jeu[\'nom\']}";</code>'], bonne: 2, pourquoi: 'Dans une chaîne à guillemets doubles, entoure les expressions compliquées d\'accolades. Sans accolades et avec des apostrophes, c\'est une erreur de syntaxe.' },
    { q: 'Que valent <code>intdiv(17, 5)</code> et <code>17 % 5</code> ? Réponds par deux nombres séparés par un espace.', reponses: ['3 2'], pourquoi: '17 = 3 × 5 + 2. <code>%</code> donne le reste : indispensable pour tester si un nombre est pair (<code>$n % 2 == 0</code>).' },
    { q: 'Que fait <code>$total .= \'abc\';</code> ?', choix: ['Ajoute abc à la fin de $total', 'Remplace $total par abc', 'Additionne'], bonne: 0, pourquoi: '<code>.=</code> est le raccourci de <code>$total = $total . \'abc\'</code>, comme <code>+=</code> pour l\'addition.' },
  ],
  indices: ['Regarde d\'abord le type de guillemets.', '<code>+</code> calcule, <code>.</code> colle.', 'Dans <code>"…"</code>, un élément de tableau s\'écrit <code>{$tab[\'cle\']}</code>.'],
  explication: '<p>En cas de doute, teste avec <code>var_dump</code> : <code>var_dump("5" + "3")</code> affiche <code>int(8)</code>.</p>',
});
X.push({
  id: 'php-html', niveau: 0, diff: 2, type: 'php', mode: 'page', fichier: 'profil.php', titre: 'Mélanger HTML et PHP',
  consigne: R`<p>Complète cette page pour que le titre, le métier et l'âge viennent des variables. Dans du HTML, <code>&lt;?= $x ?&gt;</code> est le raccourci de <code>&lt;?php echo $x; ?&gt;</code>.</p>
<p>L'âge se calcule avec l'année de naissance et l'année <code>$annee</code>.</p>`,
  exemple: { page: '<h1>Tony Stark</h1><p>Métier : ingénieur</p><p>Âge : 56 ans</p>' },
  depart: '<?php\n$annee = 2026;\n$nom = \'Tony Stark\';\n$metier = \'ingénieur\';\n$naissance = 1970;\n?>\n<h1>Nom ici</h1>\n<p>Métier : …</p>\n<p>Âge : … ans</p>\n',
  solution: '<?php\n$annee = 2026;\n$nom = \'Tony Stark\';\n$metier = \'ingénieur\';\n$naissance = 1970;\n?>\n<h1><?= $nom ?></h1>\n<p>Métier : <?= $metier ?></p>\n<p>Âge : <?= $annee - $naissance ?> ans</p>\n',
  indices: ['Remplace chaque morceau de texte par une petite balise PHP, sans toucher au HTML autour.', '<code>&lt;h1&gt;&lt;?= $nom ?&gt;&lt;/h1&gt;</code>', 'Un calcul est permis dans la balise : <code>&lt;?= $annee - $naissance ?&gt;</code>'],
  explication: '<p>On écrit un maximum de HTML normal et un minimum de PHP : la page reste lisible. Le gros du calcul se fait <b>en haut du fichier</b>, l\'affichage en bas.</p>',
  tests: [{ nom: 'La page obtenue', requetes: [{}] }, { nom: 'Les variables sont utilisées', requis: /(\$nom\b[\s\S]*){2}/, message: 'Affiche la variable $nom au lieu de recopier le texte.' }],
});

/* ======================= Niveau 2 : conditions et boucles ======================= */
X.push({
  id: 'php-si', niveau: 1, diff: 1, type: 'php', titre: 'Bébé, adulte ou senior ?',
  consigne: R`<p>Le directeur du zoo (TP3) classe ses animaux par âge. Écris <code>categorie($age)</code> qui renvoie :</p>
<ul><li><code>"bébé"</code> si l'âge est <b>strictement inférieur à 7</b> ;</li><li><code>"adulte"</code> de <b>7 à 15 ans inclus</b> ;</li><li><code>"senior"</code> au-delà ;</li><li><code>"âge invalide"</code> si l'âge est négatif.</li></ul>`,
  exemple: { code: 'echo categorie(5), "\\n";\necho categorie(15), "\\n";', sortie: 'bébé\nadulte' },
  depart: '<?php\nfunction categorie($age) {\n    \n}\n',
  solution: '<?php\nfunction categorie($age) {\n    if ($age < 0) {\n        return \'âge invalide\';\n    } elseif ($age < 7) {\n        return \'bébé\';\n    } elseif ($age <= 15) {\n        return \'adulte\';\n    } else {\n        return \'senior\';\n    }\n}\n',
  indices: ['Une suite de <code>if</code> / <code>elseif</code> / <code>else</code>. Seule la première condition vraie est exécutée.', 'Commence par le cas négatif. Ensuite, pour « de 7 à 15 », la condition <code>$age &lt;= 15</code> suffit : les moins de 7 ans sont déjà partis.', '<code>if ($age &lt; 0) { return \'âge invalide\'; } elseif ($age &lt; 7) { return \'bébé\'; } elseif ($age &lt;= 15) { … }</code>'],
  explication: '<p>L\'ordre des tests compte : chaque <code>elseif</code> sait que les conditions précédentes sont fausses, ce qui évite d\'écrire <code>$age &gt;= 7 && $age &lt;= 15</code>.</p><p>Le piège classique est aux <b>bornes</b> : teste toujours 0, 7 et 15.</p>',
  tests: [
    { nom: 'Cas simples', test: 'echo categorie(3), "\\n", categorie(10), "\\n", categorie(25), "\\n";' },
    { nom: 'Les bornes', test: 'foreach ([0, 6, 7, 15, 16] as $a) echo $a, \' : \', categorie($a), "\\n";' },
    { nom: 'Âge négatif', test: 'echo categorie(-1), "\\n";' },
  ],
});
X.push({
  id: 'php-egal-quiz', niveau: 1, diff: 2, type: 'quiz', lang: 'php', titre: '== ou === ? isset ou empty ?',
  consigne: R`<p><code>==</code> compare les <b>valeurs</b> après conversion. <code>===</code> compare la valeur <b>et le type</b>.</p>
<p><code>isset($x)</code> : la variable existe et n'est pas <code>null</code>. <code>empty($x)</code> : elle n'existe pas, ou vaut <code>""</code>, <code>0</code>, <code>"0"</code>, <code>[]</code>, <code>false</code> ou <code>null</code>.</p>`,
  questions: [
    { q: '<code>"5" == 5</code> vaut :', choix: ['true', 'false'], bonne: 0, pourquoi: 'La chaîne est convertie en nombre avant la comparaison.' },
    { q: '<code>"5" === 5</code> vaut :', choix: ['true', 'false'], bonne: 1, pourquoi: 'Une chaîne et un entier : types différents, donc faux.' },
    { q: 'Que fait ce code quand <code>$role</code> vaut « membre » ?', code: '<?php\nif ($role = \'admin\') {\n    echo \'Bienvenue chef\';\n}', choix: ['Il n\'affiche rien', 'Il affiche « Bienvenue chef » : un seul = affecte au lieu de comparer', 'Une erreur de syntaxe'], bonne: 1, pourquoi: 'Le bug le plus dangereux du débutant : <code>=</code> range \'admin\' dans <code>$role</code>, et une chaîne non vide est vraie. Tout le monde devient administrateur.' },
    { q: 'Pourquoi écrire <code>isset($_POST[\'pseudo\'])</code> avant de lire <code>$_POST[\'pseudo\']</code> ?', choix: ['Au premier affichage, le formulaire n\'a pas encore été envoyé : la case n\'existe pas et PHP affiche un avertissement', 'Pour chiffrer le pseudo', 'C\'est obligatoire pour toutes les variables'], bonne: 0, pourquoi: 'Sinon : <code>Warning: Undefined array key "pseudo"</code>.' },
    { q: 'L\'utilisateur tape <code>0</code> dans un champ. Que vaut <code>empty($_POST[\'age\'])</code> ?', choix: ['true', 'false'], bonne: 0, pourquoi: '<code>empty("0")</code> est vrai ! Pour un nombre qui peut valoir 0, teste plutôt <code>$_POST[\'age\'] === \'\'</code>.' },
    { q: '<code>strpos(\'Sandy\', \'S\')</code> renvoie la position 0. Que vaut la condition <code>if (strpos(\'Sandy\', \'S\'))</code> ?', choix: ['Vraie', 'Une erreur', 'Fausse, car 0 est considéré comme faux : il faut écrire !== false'], bonne: 2, pourquoi: 'Trouvé en position 0 n\'est pas « pas trouvé ». Écris <code>strpos(…) !== false</code>, ou <code>str_contains</code> / <code>str_starts_with</code> depuis PHP 8.' },
  ],
  indices: ['Compte les signes égal : un seul affecte, deux comparent, trois comparent aussi le type.', 'Sont « faux » : <code>false</code>, <code>0</code>, <code>""</code>, <code>"0"</code>, <code>[]</code>, <code>null</code>.', 'Au premier chargement d\'une page, <code>$_POST</code> est un tableau vide.'],
  explication: '<p>Bonne habitude : utilise <code>===</code> par défaut, et <code>==</code> seulement quand tu veux la conversion (les valeurs de <code>$_GET</code> et <code>$_POST</code> sont toujours des chaînes).</p>',
});
X.push({
  id: 'php-de', niveau: 1, diff: 2, type: 'php', titre: 'TP1 : la fonction « De »',
  consigne: R`<p>Écris <code>de($mot)</code> qui renvoie <code>"De "</code> + le mot s'il commence par une consonne, et <code>"D'"</code> + le mot s'il commence par une voyelle (a, e, i, o, u, y), majuscule ou minuscule.</p>
<p>On accède à la première lettre avec <code>$mot[0]</code> ou <code>substr($mot, 0, 1)</code>.</p>`,
  exemple: { code: 'echo de(\'Lille\'), "\\n";\necho de(\'Arras\'), "\\n";', sortie: 'De Lille\nD\'Arras' },
  depart: '<?php\nfunction de($mot) {\n    \n}\n',
  solution: '<?php\nfunction de($mot) {\n    $voyelles = [\'a\', \'e\', \'i\', \'o\', \'u\', \'y\'];\n    if (in_array(strtolower($mot[0]), $voyelles)) {\n        return "D\'" . $mot;\n    }\n    return \'De \' . $mot;\n}\n',
  indices: ['Mets d\'abord la première lettre en minuscule avec <code>strtolower</code> : tu n\'auras que 6 voyelles à tester.', '<code>in_array($lettre, [\'a\', \'e\', …])</code> répond vrai si la lettre est dans le tableau.', '<code>if (in_array(strtolower($mot[0]), $voyelles)) { return "D\'" . $mot; }</code>'],
  explication: '<p><code>in_array</code> évite six <code>||</code>. Pour écrire une apostrophe, le plus simple est de l\'entourer de guillemets doubles : <code>"D\'"</code>.</p><p>Limite à connaître : <code>$mot[0]</code> lit un <b>octet</b>, donc « École » ne marche pas (É en occupe deux). Il faudrait <code>mb_substr($mot, 0, 1)</code> et ajouter é, è, ê aux voyelles.</p>',
  tests: [
    { nom: 'Consonne et voyelle', test: 'echo de(\'Lille\'), "\\n", de(\'Arras\'), "\\n";' },
    { nom: 'Minuscules', test: 'echo de(\'orange\'), "\\n", de(\'pomme\'), "\\n";' },
    { nom: 'Toutes les voyelles', test: 'foreach ([\'Amiens\', \'Evreux\', \'Issy\', \'Orléans\', \'Uzès\', \'Yerres\', \'Zurich\'] as $v) echo de($v), "\\n";' },
  ],
});
X.push({
  id: 'php-switch', niveau: 1, diff: 2, type: 'php', titre: 'switch : le type du jeu',
  consigne: R`<p>Dans la page <code>jds_liste.php</code> du contrôle TP, le type d'un jeu est un numéro. Écris <code>nomType($id)</code> avec un <code>switch</code> :</p>
<p>1 Deck Building · 2 Draft · 3 Ressources · 4 Cartes · tout le reste : Inconnu.</p>`,
  exemple: { code: 'echo nomType(2), "\\n";\necho nomType(12), "\\n";', sortie: 'Draft\nInconnu' },
  depart: '<?php\nfunction nomType($id) {\n    switch ($id) {\n        case 1:\n            $nom = \'Deck Building\';\n        // à compléter (attention, il manque déjà quelque chose ici)\n    }\n    return $nom;\n}\n',
  solution: '<?php\nfunction nomType($id) {\n    switch ($id) {\n        case 1:\n            $nom = \'Deck Building\';\n            break;\n        case 2:\n            $nom = \'Draft\';\n            break;\n        case 3:\n            $nom = \'Ressources\';\n            break;\n        case 4:\n            $nom = \'Cartes\';\n            break;\n        default:\n            $nom = \'Inconnu\';\n    }\n    return $nom;\n}\n',
  indices: ['Chaque <code>case</code> doit finir par <code>break;</code>, sinon PHP continue dans le <code>case</code> suivant.', '<code>default:</code> attrape toutes les valeurs non prévues.', 'Avec <code>return \'Draft\';</code> directement dans le <code>case</code>, le <code>break</code> devient inutile : <code>return</code> sort de la fonction.'],
  explication: '<p>Sans <code>break</code>, l\'exécution « tombe » dans le cas suivant : tous les jeux deviendraient « Inconnu ».</p><p>Autre écriture depuis PHP 8 : <code>return match ((int) $id) { 1 =&gt; \'Deck Building\', 2 =&gt; \'Draft\', default =&gt; \'Inconnu\' };</code>. Et dans l\'examen, la bonne réponse est de <b>mettre ces noms dans une table</b> : c\'est le niveau 10.</p>',
  tests: [
    { nom: 'Les 4 types', test: 'for ($i = 1; $i <= 4; $i++) echo $i, \' \', nomType($i), "\\n";' },
    { nom: 'Type inconnu', test: 'echo nomType(12), "\\n", nomType(0), "\\n";' },
    { nom: 'Numéro reçu sous forme de texte', test: 'echo nomType("3"), "\\n";' },
    { nom: 'switch ou match', requis: /\b(switch|match)\s*\([\s\S]*(default|Draft)/, message: 'L\'exercice demande un switch (ou un match) complet.' },
  ],
});
X.push({
  id: 'php-table', niveau: 1, diff: 2, type: 'php', titre: 'La table de multiplication',
  consigne: R`<p>Écris <code>table($n, $max)</code> qui affiche la table de <code>$n</code> de 1 à <code>$max</code>, puis <code>somme($max)</code> qui renvoie 1 + 2 + … + <code>$max</code>.</p>`,
  exemple: { code: 'table(7, 3);\necho somme(10), "\\n";', sortie: '7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n55' },
  depart: '<?php\nfunction table($n, $max) {\n    \n}\n\nfunction somme($max) {\n    \n}\n',
  solution: '<?php\nfunction table($n, $max) {\n    for ($i = 1; $i <= $max; $i++) {\n        echo "$n x $i = " . $n * $i . "\\n";\n    }\n}\n\nfunction somme($max) {\n    $total = 0;\n    for ($i = 1; $i <= $max; $i++) {\n        $total += $i;\n    }\n    return $total;\n}\n',
  indices: ['<code>for (départ; condition pour continuer; après chaque tour)</code>', '<code>for ($i = 1; $i &lt;= $max; $i++)</code> : avec <code>&lt;</code> il manquerait la dernière ligne.', 'Pour la somme, une variable <code>$total = 0</code> <b>avant</b> la boucle, <code>$total += $i</code> dedans, et le <code>return</code> <b>après</b> la boucle.'],
  explication: '<p>Le motif de l\'<b>accumulateur</b> (départ à 0, on ajoute à chaque tour, on renvoie à la fin) resservira pour les moyennes et les totaux.</p><p>Un <code>return</code> placé dans la boucle arrêterait tout au premier tour.</p>',
  tests: [
    { nom: 'Table de 7', test: 'table(7, 3);' }, { nom: 'Table de 12 jusqu\'à 10', test: 'table(12, 10);' },
    { nom: 'Somme', test: 'echo somme(10), "\\n", somme(1), "\\n", somme(100), "\\n";' },
    { nom: 'Rien à afficher', test: 'table(5, 0);\necho somme(0), "\\n";' },
  ],
});
X.push({
  id: 'php-liste-html', niveau: 1, diff: 2, type: 'php', mode: 'page', fichier: 'jeux.php', titre: 'Une boucle qui produit du HTML',
  consigne: R`<p>Affiche les jeux dans une liste <code>&lt;ul&gt;</code>, un <code>&lt;li&gt;</code> par jeu. Puis, sous la liste, un paragraphe avec le nombre de jeux.</p>
<p>Pour alterner HTML et PHP proprement, on utilise la forme avec deux-points : <code>foreach (…) :</code> … <code>endforeach;</code> (pareil pour <code>if</code> / <code>endif</code>).</p>`,
  exemple: { page: '<h1>Jeux</h1><ul><li>Dominion</li><li>Parks</li><li>7 Wonders</li></ul><p>3 jeux</p>' },
  depart: '<?php\n$jeux = [\'Dominion\', \'Parks\', \'7 Wonders\'];\n?>\n<h1>Jeux</h1>\n<ul>\n    <!-- un <li> par jeu -->\n</ul>\n<p>… jeux</p>\n',
  solution: '<?php\n$jeux = [\'Dominion\', \'Parks\', \'7 Wonders\'];\n?>\n<h1>Jeux</h1>\n<ul>\n<?php foreach ($jeux as $jeu) : ?>\n    <li><?= $jeu ?></li>\n<?php endforeach; ?>\n</ul>\n<p><?= count($jeux) ?> jeux</p>\n',
  indices: ['La boucle entoure la ligne <code>&lt;li&gt;</code> : ce qui est entre <code>foreach</code> et <code>endforeach</code> est répété, même si c\'est du HTML.', '<code>&lt;?php foreach ($jeux as $jeu) : ?&gt;</code> … <code>&lt;?php endforeach; ?&gt;</code>', '<code>count($jeux)</code> donne le nombre d\'éléments.'],
  explication: '<p>Le HTML placé à l\'intérieur d\'une boucle PHP est envoyé à chaque tour. C\'est le geste que tu feras dans <b>toutes</b> les pages de liste du TP4 et de l\'examen.</p>',
  tests: [{ nom: 'La page obtenue', requetes: [{}] }, { nom: 'Une boucle est utilisée', requis: /\b(foreach|for|while|implode)\b/, message: 'Utilise une boucle : la liste doit s\'adapter si on ajoute un jeu au tableau.' }],
});

/* ======================= Niveau 3 : tableaux ======================= */
X.push({
  id: 'php-tab-present', niveau: 2, diff: 1, type: 'php', titre: 'TP1 : présent ou pas ?',
  consigne: R`<p>Écris <code>present($element, $tableau)</code> qui renvoie <code>true</code> si l'élément est dans le tableau, <code>false</code> sinon. Fais-le <b>avec une boucle</b>, sans <code>in_array</code>.</p>`,
  exemple: { code: '$fruits = [\'Abricot\', \'Pomme\', \'Prune\', \'Poire\'];\nvar_dump(present(\'Prune\', $fruits));\nvar_dump(present(\'Kiwi\', $fruits));', sortie: 'bool(true)\nbool(false)' },
  depart: '<?php\nfunction present($element, $tableau) {\n    \n}\n',
  solution: '<?php\nfunction present($element, $tableau) {\n    foreach ($tableau as $valeur) {\n        if ($valeur === $element) {\n            return true;\n        }\n    }\n    return false;\n}\n',
  indices: ['<code>foreach ($tableau as $valeur)</code> parcourt toutes les cases sans compter les indices.', 'Dès que tu trouves, <code>return true;</code> : la fonction s\'arrête là.', 'Le <code>return false;</code> se place <b>après</b> la boucle : on ne peut dire « absent » qu\'après avoir tout regardé.'],
  explication: '<p>L\'erreur classique est de mettre <code>else { return false; }</code> dans la boucle : on s\'arrêterait dès le premier élément différent.</p><p>PHP fournit la même chose : <code>in_array($element, $tableau)</code>. Ajoute <code>true</code> en troisième paramètre pour comparer avec <code>===</code>.</p>',
  tests: [
    { nom: 'Présent et absent', test: '$fruits = [\'Abricot\', \'Pomme\', \'Prune\', \'Poire\'];\nvar_dump(present(\'Prune\', $fruits), present(\'Kiwi\', $fruits));' },
    { nom: 'Premier et dernier', test: 'var_dump(present(\'a\', [\'a\', \'b\', \'c\']), present(\'c\', [\'a\', \'b\', \'c\']));' },
    { nom: 'Tableau vide', test: 'var_dump(present(\'a\', []));' },
    { nom: 'Sans in_array', interdit: /\b(in_array|array_search)\b/, message: 'L\'exercice demande d\'écrire la boucle toi-même, sans in_array ni array_search.' },
  ],
});
X.push({
  id: 'php-tab-asso', niveau: 2, diff: 2, type: 'php', titre: 'Tableau associatif : la fiche d\'un animal',
  consigne: R`<p>Un tableau <b>associatif</b> utilise des noms à la place des numéros : <code>['nom' =&gt; 'Simba', 'age' =&gt; 5]</code>. C'est exactement la forme d'une ligne lue en base de données.</p>
<ul><li><code>fiche($animal)</code> affiche chaque clé et sa valeur : <code>nom : Simba</code> ;</li><li><code>vieillir($animal)</code> renvoie l'animal avec un an de plus.</li></ul>`,
  exemple: { code: '$s = [\'nom\' => \'Simba\', \'age\' => 5, \'type\' => \'lion\'];\nfiche(vieillir($s));', sortie: 'nom : Simba\nage : 6\ntype : lion' },
  depart: '<?php\nfunction fiche($animal) {\n    \n}\n\nfunction vieillir($animal) {\n    \n}\n',
  solution: '<?php\nfunction fiche($animal) {\n    foreach ($animal as $cle => $valeur) {\n        echo "$cle : $valeur\\n";\n    }\n}\n\nfunction vieillir($animal) {\n    $animal[\'age\']++;\n    return $animal;\n}\n',
  indices: ['<code>foreach ($animal as $cle =&gt; $valeur)</code> donne les deux à la fois.', 'On lit et on modifie une case avec <code>$animal[\'age\']</code> (apostrophes obligatoires).', 'Le tableau reçu est une <b>copie</b> : modifie-le puis renvoie-le avec <code>return $animal;</code>.'],
  explication: '<p>En PHP, un tableau passé à une fonction est <b>copié</b> (contrairement au C, où l\'on passe une adresse). D\'où le <code>return</code>. Pour modifier l\'original, il faudrait <code>function vieillir(&amp;$animal)</code>.</p>',
  tests: [
    { nom: 'La fiche', test: 'fiche([\'nom\' => \'Simba\', \'age\' => 5, \'type\' => \'lion\']);' },
    { nom: 'Un an de plus', test: '$z = [\'nom\' => \'Zoé\', \'age\' => 574];\n$z = vieillir(vieillir($z));\necho $z[\'nom\'], \' \', $z[\'age\'], "\\n";' },
    { nom: 'N\'importe quelles clés', test: 'fiche([\'surnom\' => \'Hulk\', \'ville\' => \'Dayton\']);' },
  ],
});
X.push({
  id: 'php-tab-quiz', niveau: 2, diff: 2, type: 'quiz', lang: 'php', titre: 'Les fonctions de tableau du cours',
  consigne: R`<div class="scroll"><table class="procs"><tr><th>Fonction</th><th>Effet</th></tr><tr><td><code>count($t)</code></td><td>nombre d'éléments</td></tr><tr><td><code>array_push($t, $x)</code> ou <code>$t[] = $x;</code></td><td>ajoute à la fin</td></tr><tr><td><code>in_array($x, $t)</code></td><td>présent ?</td></tr><tr><td><code>array_merge($a, $b)</code></td><td>met bout à bout</td></tr><tr><td><code>array_diff($a, $b)</code></td><td>ce qui est dans a mais pas dans b</td></tr><tr><td><code>sort($t)</code></td><td>trie <b>le tableau lui-même</b></td></tr><tr><td><code>print_r($t)</code></td><td>affiche tout, pour vérifier</td></tr></table></div>`,
  questions: [
    { q: 'Qu\'affiche ce code ?', code: '<?php\n$t = [\'a\', \'b\'];\n$t[] = \'c\';\necho count($t), \' \', $t[2];', reponses: ['3 c'], pourquoi: '<code>$t[]</code> ajoute à la fin, à l\'indice 2 (on compte à partir de 0).' },
    { q: 'Que contient <code>$r</code> après <code>$r = sort($t);</code> ?', choix: ['Le tableau trié', 'Rien', 'true : sort trie $t sur place et renvoie seulement vrai'], bonne: 2, pourquoi: 'Écris <code>sort($t);</code> seul sur sa ligne, puis utilise <code>$t</code>.' },
    { q: 'Quelle fonction trie un tableau associatif <b>par valeur en gardant les clés</b> ?', choix: ['asort', 'sort', 'ksort'], bonne: 0, pourquoi: '<code>sort</code> perd les clés, <code>ksort</code> trie par clé, <code>asort</code> garde l\'association (a comme associatif). Avec un r, c\'est l\'ordre inverse : <code>arsort</code>.' },
    { q: 'Qu\'affiche ce code ?', code: '<?php\n$tous = [\'Simba\', \'Kiri\', \'Lola\'];\n$vus = [\'Kiri\'];\necho implode(\', \', array_diff($tous, $vus));', reponses: ['Simba, Lola'], pourquoi: '<code>array_diff</code> enlève du premier tableau ce qui est dans le second ; <code>implode</code> colle les éléments avec un séparateur.' },
    { q: 'Comment lire la note de SVT de l\'élève 1 du bac blanc ?', choix: ['<code>$myClass[1][\'svt\']</code>', '<code>$myClass[\'eleves\'][1][\'notes\'][\'svt\']</code>', '<code>$myClass[\'eleves\'][\'notes\'][1][\'svt\']</code>'], bonne: 1, pourquoi: 'On ouvre les boîtes une par une : eleves, puis le numéro, puis notes, puis la matière.' },
    { q: 'Que fait <code>explode(\';\', \'Martin;Lucas;G1\')</code> ?', choix: ['Renvoie le tableau [\'Martin\', \'Lucas\', \'G1\']', 'Efface les points-virgules', 'Renvoie 3'], bonne: 0, pourquoi: '<code>explode</code> coupe une chaîne en tableau, <code>implode</code> fait l\'inverse.' },
  ],
  indices: ['Le premier indice est 0.', 'Les fonctions de tri modifient le tableau directement.', 'Pour un tableau à plusieurs étages, lis la structure de l\'extérieur vers l\'intérieur.'],
  explication: '<p>Le réflexe quand un tableau te résiste : <code>echo \'&lt;pre&gt;\'; print_r($t); echo \'&lt;/pre&gt;\';</code>. Tu vois ses étages, et tu écris le chemin.</p>',
});
const CLASSE = `<?php
$myClass = [
    'eleves' => [
        0 => ['nom' => 'Durand', 'prenom' => 'Marc',
              'notes' => ['anglais' => 15, 'maths' => 18, 'français' => 12, 'svt' => 7, 'sport' => 20]],
        1 => ['nom' => 'Martin', 'prenom' => 'Jean',
              'notes' => ['anglais' => 15, 'maths' => 18, 'français' => 12, 'svt' => 17, 'sport' => 20]],
        2 => ['nom' => 'Dupond', 'prenom' => 'Paul',
              'notes' => ['anglais' => 13, 'maths' => 18, 'français' => 12, 'svt' => 7, 'sport' => 2]],
        3 => ['nom' => 'Dupont', 'prenom' => 'Jacques',
              'notes' => ['anglais' => 6, 'maths' => 18, 'français' => 12, 'svt' => 7, 'sport' => 20]],
    ],
];
`;
const AUTRE = '$c2 = [\'eleves\' => [\n    [\'nom\' => \'Rogers\', \'prenom\' => \'Steve\', \'notes\' => [\'anglais\' => 19, \'maths\' => 8, \'sport\' => 18]],\n    [\'nom\' => \'Banner\', \'prenom\' => \'Bruce\', \'notes\' => [\'anglais\' => 14, \'maths\' => 20, \'sport\' => 17]],\n]];\n';
X.push({
  id: 'php-bac-moyenne', niveau: 2, diff: 3, type: 'php', titre: 'TP1 : le bac blanc, moyenne et meilleure note',
  consigne: R`<p>Le tableau <code>$myClass</code> du TP1 est fourni. Écris deux fonctions :</p>
<ul><li><code>moyenne($classe, $matiere)</code> renvoie la moyenne de tous les élèves dans cette matière ;</li><li><code>meilleure($classe, $matiere)</code> renvoie la meilleure note.</li></ul>`,
  prelude: CLASSE, ouvrirFourni: true,
  exemple: { code: 'echo moyenne($myClass, \'anglais\'), "\\n";\necho meilleure($myClass, \'svt\'), "\\n";', sortie: '12.25\n17' },
  depart: '<?php\nfunction moyenne($classe, $matiere) {\n    \n}\n\nfunction meilleure($classe, $matiere) {\n    \n}\n',
  solution: '<?php\nfunction moyenne($classe, $matiere) {\n    $total = 0;\n    foreach ($classe[\'eleves\'] as $eleve) {\n        $total += $eleve[\'notes\'][$matiere];\n    }\n    return $total / count($classe[\'eleves\']);\n}\n\nfunction meilleure($classe, $matiere) {\n    $max = $classe[\'eleves\'][0][\'notes\'][$matiere];\n    foreach ($classe[\'eleves\'] as $eleve) {\n        if ($eleve[\'notes\'][$matiere] > $max) {\n            $max = $eleve[\'notes\'][$matiere];\n        }\n    }\n    return $max;\n}\n',
  indices: ['Boucle sur <code>$classe[\'eleves\']</code>. À chaque tour, <code>$eleve</code> est une petite fiche avec nom, prenom et notes.', 'La note est dans <code>$eleve[\'notes\'][$matiere]</code> (sans apostrophes autour de <code>$matiere</code> : c\'est une variable).', 'Moyenne : accumulateur puis <code>/ count($classe[\'eleves\'])</code>. Maximum : pars de la première note et remplace-la quand tu trouves mieux.'],
  explication: '<p>Passer la matière en paramètre donne une fonction qui marche pour toutes les matières, au lieu d\'une boucle recopiée cinq fois.</p><p>Version courte : <code>$notes = array_column(array_column($classe[\'eleves\'], \'notes\'), $matiere);</code> puis <code>array_sum($notes) / count($notes)</code> et <code>max($notes)</code>.</p>',
  tests: [
    { nom: 'Moyenne d\'anglais', test: 'echo moyenne($myClass, \'anglais\'), "\\n";' }, { nom: 'Meilleure note en SVT', test: 'echo meilleure($myClass, \'svt\'), "\\n";' },
    { nom: 'Une autre classe', test: AUTRE + 'echo moyenne($c2, \'maths\'), \' \', meilleure($c2, \'maths\'), "\\n";\necho moyenne($c2, \'sport\'), \' \', meilleure($c2, \'sport\'), "\\n";' },
  ],
});
X.push({
  id: 'php-bac-pire', niveau: 2, diff: 3, type: 'php', titre: 'TP1 : le bac blanc, qui a la pire note ?',
  consigne: R`<p>Toujours avec <code>$myClass</code> :</p>
<ul><li><code>pire($classe, $matiere)</code> <b>affiche</b> la pire note et qui l'a obtenue ;</li><li><code>noteDe($classe, $nom, $prenom, $matiere)</code> <b>renvoie</b> la note d'un élève, ou <code>null</code> s'il n'existe pas.</li></ul>`,
  prelude: CLASSE,
  exemple: { code: 'pire($myClass, \'sport\');\necho noteDe($myClass, \'Martin\', \'Jean\', \'français\'), "\\n";', sortie: 'Pire note en sport : 2 (Paul Dupond)\n12' },
  depart: '<?php\nfunction pire($classe, $matiere) {\n    \n}\n\nfunction noteDe($classe, $nom, $prenom, $matiere) {\n    \n}\n',
  solution: '<?php\nfunction pire($classe, $matiere) {\n    $dernier = $classe[\'eleves\'][0];\n    foreach ($classe[\'eleves\'] as $eleve) {\n        if ($eleve[\'notes\'][$matiere] < $dernier[\'notes\'][$matiere]) {\n            $dernier = $eleve;\n        }\n    }\n    echo "Pire note en $matiere : {$dernier[\'notes\'][$matiere]} ({$dernier[\'prenom\']} {$dernier[\'nom\']})\\n";\n}\n\nfunction noteDe($classe, $nom, $prenom, $matiere) {\n    foreach ($classe[\'eleves\'] as $eleve) {\n        if ($eleve[\'nom\'] === $nom && $eleve[\'prenom\'] === $prenom) {\n            return $eleve[\'notes\'][$matiere];\n        }\n    }\n    return null;\n}\n',
  indices: ['Ne retiens pas seulement la note : retiens <b>l\'élève entier</b>. Tu auras son nom gratuitement.', '<code>$dernier = $classe[\'eleves\'][0];</code> puis, dans la boucle, remplace <code>$dernier</code> si la note de <code>$eleve</code> est plus petite.', 'Pour <code>noteDe</code> : compare le nom <b>et</b> le prénom avec <code>&&</code>, et renvoie <code>null</code> après la boucle.'],
  explication: '<p>Garder l\'élément entier plutôt que sa seule valeur évite une seconde recherche. C\'est l\'équivalent PHP du <code>ORDER BY … LIMIT 1</code> que tu verras en SQL.</p>',
  tests: [
    { nom: 'Pire note en sport', test: 'pire($myClass, \'sport\');' }, { nom: 'Pire note en anglais', test: 'pire($myClass, \'anglais\');' },
    { nom: 'Les notes de Jean Martin', test: 'var_dump(noteDe($myClass, \'Martin\', \'Jean\', \'français\'), noteDe($myClass, \'Martin\', \'Jean\', \'svt\'));' },
    { nom: 'Élève inconnu', test: 'var_dump(noteDe($myClass, \'Martin\', \'Marc\', \'maths\'));' },
    { nom: 'Une autre classe', test: AUTRE + 'pire($c2, \'sport\');\npire($c2, \'maths\');' },
  ],
});
X.push({
  id: 'php-tab-tri', niveau: 2, diff: 3, type: 'php', titre: 'Compter et classer',
  consigne: R`<p>On donne la liste des types d'animaux du zoo, avec des répétitions. Écris <code>compter($types)</code> qui renvoie un tableau <code>type =&gt; nombre</code>, puis <code>palmares($types)</code> qui affiche les types du plus fréquent au moins fréquent.</p>
<p>À égalité, garde l'ordre de première apparition (c'est ce que fait le tri de PHP 8).</p>`,
  exemple: { code: 'palmares([\'chien\', \'lion\', \'chien\', \'tortue\']);', sortie: 'chien : 2\nlion : 1\ntortue : 1' },
  depart: '<?php\nfunction compter($types) {\n    \n}\n\nfunction palmares($types) {\n    \n}\n',
  solution: '<?php\nfunction compter($types) {\n    $nb = [];\n    foreach ($types as $type) {\n        if (!isset($nb[$type])) {\n            $nb[$type] = 0;\n        }\n        $nb[$type]++;\n    }\n    return $nb;\n}\n\nfunction palmares($types) {\n    $nb = compter($types);\n    arsort($nb);\n    foreach ($nb as $type => $n) {\n        echo "$type : $n\\n";\n    }\n}\n',
  indices: ['Le tableau résultat a pour clé le type : <code>$nb[$type]</code>.', 'La première fois qu\'on voit un type, la case n\'existe pas : mets-la à 0 (<code>isset</code>) avant d\'ajouter 1.', 'Pour trier par valeur en gardant les clés, du plus grand au plus petit : <code>arsort($nb);</code> (sans l\'affecter).'],
  explication: '<p>Sans le <code>isset</code>, PHP affiche <code>Warning: Undefined array key</code>. PHP propose aussi <code>array_count_values($types)</code>, et SQL fera la même chose avec <code>GROUP BY</code>.</p>',
  tests: [
    { nom: 'Compter', test: 'print_r(compter([\'chien\', \'lion\', \'chien\']));' }, { nom: 'Le zoo complet', test: 'palmares([\'lion\', \'vache\', \'girafe\', \'chien\', \'dindon\', \'dindon\', \'tortue\',\n    \'girafe\', \'chien\', \'tortue\', \'chat\', \'chien\']);' },
    { nom: 'Tableau vide', test: 'var_dump(compter([]));\npalmares([]);' },
  ],
});

/* ======================= Niveau 4 : fonctions et chaînes ======================= */
X.push({
  id: 'php-esrevner', niveau: 3, diff: 2, type: 'php', titre: 'TP1 : Esrevner',
  consigne: R`<p>Écris <code>esrevner($texte)</code> qui renvoie le texte à l'envers, <b>sans</b> <code>strrev</code>. Puis <code>palindrome($mot)</code> qui renvoie <code>true</code> si le mot se lit pareil dans les deux sens, sans tenir compte des majuscules.</p>
<p>Une chaîne se parcourt comme un tableau : <code>$texte[$i]</code>, avec <code>strlen($texte)</code> caractères.</p>`,
  exemple: { code: 'echo esrevner(\'Bonjour Toto !\'), "\\n";\nvar_dump(palindrome(\'Kayak\'));', sortie: '! otoT ruojnoB\nbool(true)' },
  depart: '<?php\nfunction esrevner($texte) {\n    \n}\n\nfunction palindrome($mot) {\n    \n}\n',
  solution: '<?php\nfunction esrevner($texte) {\n    $envers = \'\';\n    for ($i = strlen($texte) - 1; $i >= 0; $i--) {\n        $envers .= $texte[$i];\n    }\n    return $envers;\n}\n\nfunction palindrome($mot) {\n    $mot = strtolower($mot);\n    return $mot === esrevner($mot);\n}\n',
  indices: ['Pars du dernier caractère et recule jusqu\'au premier, en collant chaque lettre à une chaîne vide.', 'Le dernier indice est <code>strlen($texte) - 1</code>, pas <code>strlen($texte)</code>.', 'Un palindrome est égal à son inverse : mets tout en minuscules puis compare avec <code>esrevner</code>.'],
  explication: '<p><code>return $mot === esrevner($mot);</code> : une comparaison est déjà un booléen, inutile d\'écrire <code>if (…) return true; else return false;</code>.</p><p>Comme <code>$texte[$i]</code> lit des octets, un texte accentué serait cassé : PHP propose <code>mb_str_split</code> pour le découper en vraies lettres.</p>',
  tests: [
    { nom: 'Bonjour Toto !', test: 'echo esrevner(\'Bonjour Toto !\'), "\\n";' }, { nom: 'Chaîne vide et une lettre', test: 'var_dump(esrevner(\'\'), esrevner(\'a\'));' },
    { nom: 'Palindromes', test: 'var_dump(palindrome(\'Kayak\'), palindrome(\'radar\'), palindrome(\'php\'), palindrome(\'Lille\'));' },
    { nom: 'Sans strrev', interdit: /\bstrrev\b/, message: 'Écris la boucle toi-même, sans strrev.' },
  ],
});
X.push({
  id: 'php-date', niveau: 3, diff: 3, type: 'php', titre: 'TP1 : quel jour sommes-nous ?',
  consigne: R`<p>Affiche la date du jour <b>en français</b> et l'heure, comme dans l'exemple. <code>date()</code> ne connaît que l'anglais, il faut donc traduire avec des tableaux.</p>
<div class="scroll"><table class="procs"><tr><th>Appel</th><th>Sens</th></tr><tr><td><code>date('w')</code></td><td>jour de la semaine, 0 = dimanche</td></tr><tr><td><code>date('j')</code></td><td>jour du mois sans zéro</td></tr><tr><td><code>date('n')</code></td><td>mois de 1 à 12</td></tr><tr><td><code>date('Y')</code></td><td>année</td></tr><tr><td><code>date('H:i')</code></td><td>heures et minutes</td></tr></table></div>
<p>Laragon est réglé sur l'heure UTC : commence par <code>date_default_timezone_set('Europe/Paris');</code>.</p>`,
  exemple: { avant: 'Le 15 janvier 2026 à 11 h 30 (heure de Paris) :', sortie: 'Nous sommes le jeudi 15 janvier 2026, il est 11:30.' },
  depart: '<?php\ndate_default_timezone_set(\'Europe/Paris\');\n$jours = [\'dimanche\', \'lundi\' /* à compléter */];\n$mois = [1 => \'janvier\', \'février\' /* à compléter */];\n\n',
  solution: '<?php\ndate_default_timezone_set(\'Europe/Paris\');\n$jours = [\'dimanche\', \'lundi\', \'mardi\', \'mercredi\', \'jeudi\', \'vendredi\', \'samedi\'];\n$mois = [1 => \'janvier\', \'février\', \'mars\', \'avril\', \'mai\', \'juin\', \'juillet\',\n         \'août\', \'septembre\', \'octobre\', \'novembre\', \'décembre\'];\n\necho \'Nous sommes le \' . $jours[date(\'w\')] . \' \' . date(\'j\') . \' \' . $mois[date(\'n\')] . \' \' . date(\'Y\')\n    . \', il est \' . date(\'H:i\') . ".\\n";\n',
  indices: ['<code>date(\'w\')</code> donne un numéro : sers-t\'en comme indice dans <code>$jours</code>, qui commence à dimanche.', 'Le tableau <code>$mois</code> commence à 1 grâce à <code>1 =&gt; \'janvier\'</code> : les suivants sont numérotés 2, 3…', '<code>$jours[date(\'w\')] . \' \' . date(\'j\') . \' \' . $mois[date(\'n\')] . \' \' . date(\'Y\')</code>'],
  explication: '<p>Le numéro renvoyé par <code>date</code> sert directement d\'indice : pas besoin de 12 <code>if</code>.</p><p>Sans le fuseau horaire, l\'heure affichée serait en retard d\'une heure l\'hiver et de deux l\'été : c\'est le « bug » que l\'on rencontre presque toujours avec Laragon.</p>',
  tests: [{ nom: '15 janvier 2026', now: 1768473000 }, { nom: 'Un dimanche de décembre', now: 1798367400 }, { nom: 'En août, à l\'heure d\'été', now: 1785925800 }],
});
X.push({
  id: 'php-portee-quiz', niveau: 3, diff: 2, type: 'quiz', lang: 'php', titre: 'Portée des variables et paramètres',
  consigne: R`<p>Une fonction PHP est une boîte fermée : elle ne voit <b>pas</b> les variables du dehors. Ce dont elle a besoin se passe en <b>paramètre</b>, ce qu'elle produit sort par <code>return</code>.</p>`,
  questions: [
    { q: 'Que produit ce code ?', code: '<?php\n$nom = \'Tony\';\nfunction saluer() {\n    echo "Salut $nom";\n}\nsaluer();', choix: ['Salut Tony', 'Un avertissement « Undefined variable $nom », puis « Salut »', 'Rien du tout'], bonne: 1, pourquoi: 'Dans la fonction, <code>$nom</code> n\'existe pas. Il faut <code>function saluer($nom)</code> et <code>saluer($nom)</code>.' },
    { q: 'Qu\'affiche ce code ?', code: '<?php\nfunction doubler($n) {\n    $n = $n * 2;\n}\n$x = 5;\ndoubler($x);\necho $x;', reponses: ['5'], pourquoi: 'La fonction travaille sur une copie et ne renvoie rien. Il faudrait <code>return $n * 2;</code> et <code>$x = doubler($x);</code>.' },
    { q: 'Qu\'affiche ce code ?', code: '<?php\nfunction ttc($ht, $taux = 20) {\n    return $ht * (1 + $taux / 100);\n}\necho ttc(100), \' \', ttc(100, 10);', reponses: ['120 110'], pourquoi: '<code>$taux = 20</code> est une valeur par défaut : utilisée seulement si l\'appel ne donne pas le deuxième paramètre.' },
    { q: 'Que se passe-t-il ici ?', code: '<?php\nfunction carre(int $n): int {\n    return $n * $n;\n}\necho carre("abc");', choix: ['Affiche 0', 'Affiche abc', 'Une erreur TypeError : « abc » ne peut pas devenir un entier'], bonne: 2, pourquoi: 'Les types annoncés sont vérifiés. <code>carre("4")</code>, lui, marcherait : la chaîne « 4 » se convertit en entier.' },
    { q: 'Que vaut <code>$r</code> si la fonction n\'a pas de <code>return</code> et qu\'on écrit <code>$r = maFonction();</code> ?', reponses: ['null'], pourquoi: 'Une fonction sans <code>return</code> renvoie <code>null</code>. Si tu vois « rien » s\'afficher, cherche le return oublié.' },
  ],
  indices: ['Demande-toi quelles variables ont été données entre les parenthèses.', 'Sans <code>&amp;</code>, une fonction reçoit une copie.', 'La valeur par défaut sert quand le paramètre manque.'],
  explication: '<p>On peut forcer l\'accès avec <code>global $nom;</code>, mais c\'est déconseillé : on ne sait plus d\'où viennent les données. Les paramètres rendent la fonction réutilisable et testable.</p>',
});
X.push({
  id: 'php-chaines', niveau: 3, diff: 2, type: 'php', titre: 'Nettoyer un nom de fichier',
  consigne: R`<p>Pour l'image d'un jeu, on veut un nom de fichier propre. Écris <code>nomFichier($titre, $extension = 'jpg')</code> :</p>
<ol><li>enlève les espaces au début et à la fin (<code>trim</code>) ;</li><li>passe en minuscules (<code>strtolower</code>) ;</li><li>remplace les espaces par des tirets (<code>str_replace</code>) ;</li><li>ajoute un point et l'extension.</li></ol>`,
  exemple: { code: 'echo nomFichier(\'  7 Wonders Architects \'), "\\n";\necho nomFichier(\'Parks\', \'png\'), "\\n";', sortie: '7-wonders-architects.jpg\nparks.png' },
  depart: '<?php\nfunction nomFichier($titre, $extension = \'jpg\') {\n    \n}\n',
  solution: '<?php\nfunction nomFichier($titre, $extension = \'jpg\') {\n    $nom = str_replace(\' \', \'-\', strtolower(trim($titre)));\n    return $nom . \'.\' . $extension;\n}\n',
  indices: ['Ces fonctions <b>renvoient</b> une nouvelle chaîne, elles ne modifient pas l\'ancienne : récupère le résultat.', '<code>str_replace(cherché, remplacement, texte)</code>', 'Fais le <code>trim</code> en premier, sinon les espaces du bord deviennent des tirets.'],
  explication: '<p><code>str_replace(\' \', \'-\', strtolower(trim($titre)))</code> se lit de l\'intérieur vers l\'extérieur. Oublier de récupérer le résultat (<code>trim($titre);</code> tout seul) ne fait rien du tout.</p>',
  tests: [
    { nom: 'Nom composé', test: 'echo nomFichier(\'  7 Wonders Architects \'), "\\n";' }, { nom: 'Autre extension', test: 'echo nomFichier(\'Parks\', \'png\'), "\\n";' },
    { nom: 'Déjà propre', test: 'echo nomFichier(\'dominion\'), "\\n";' }, { nom: 'La fonction renvoie', test: '$x = nomFichier(\'Welcome To The Moon\');\necho strlen($x), "\\n";' },
  ],
});
X.push({
  id: 'php-loto', niveau: 3, diff: 3, type: 'php', titre: 'TP1 bonus : le loto',
  consigne: R`<p>Écris <code>tirage($nb, $max)</code> qui renvoie <code>$nb</code> numéros <b>tous différents</b> entre 1 et <code>$max</code>, tirés avec <code>rand(1, $max)</code>. Puis <code>bonsNumeros($grille, $tirage)</code> qui renvoie combien de numéros de la grille sont sortis.</p>
<p>Dans les tests, les valeurs de <code>rand</code> sont imposées pour que le résultat soit prévisible.</p>`,
  exemple: { avant: 'Si <code>rand</code> donne 5, 12, 5, 33 :', code: 'echo implode(\' \', tirage(3, 99)), "\\n";\necho bonsNumeros([5, 33, 40], [5, 12, 33]), "\\n";', sortie: '5 12 33\n2' },
  depart: '<?php\nfunction tirage($nb, $max) {\n    \n}\n\nfunction bonsNumeros($grille, $tirage) {\n    \n}\n',
  solution: '<?php\nfunction tirage($nb, $max) {\n    $numeros = [];\n    while (count($numeros) < $nb) {\n        $n = rand(1, $max);\n        if (!in_array($n, $numeros)) {\n            $numeros[] = $n;\n        }\n    }\n    return $numeros;\n}\n\nfunction bonsNumeros($grille, $tirage) {\n    $bons = 0;\n    foreach ($grille as $n) {\n        if (in_array($n, $tirage)) {\n            $bons++;\n        }\n    }\n    return $bons;\n}\n',
  indices: ['On ne sait pas combien de tirages il faudra (à cause des doublons) : c\'est un <code>while</code>, pas un <code>for</code>.', 'Continue tant que <code>count($numeros) &lt; $nb</code>. N\'ajoute le numéro que s\'il n\'est pas déjà dedans.', 'Pour les bons numéros : un compteur, une boucle sur la grille, <code>in_array($n, $tirage)</code>.'],
  explication: '<p>Avec un <code>for</code>, un doublon ferait perdre un tour et le tirage serait trop court. <code>bonsNumeros</code> s\'écrit aussi <code>count(array_intersect($grille, $tirage))</code>.</p>',
  tests: [
    { nom: 'Avec un doublon', rand: [5, 12, 5, 33], test: 'echo implode(\' \', tirage(3, 99)), "\\n";' }, { nom: 'Plusieurs doublons', rand: [7, 7, 7, 2, 7, 2, 9, 1, 4], test: 'echo implode(\' \', tirage(5, 9)), "\\n";' },
    { nom: 'Bons numéros', test: 'echo bonsNumeros([5, 33, 40, 8, 1], [5, 12, 33, 1, 99]), "\\n", bonsNumeros([1, 2], [3, 4]), "\\n";' },
  ],
});
X.push({
  id: 'php-require', niveau: 3, diff: 2, type: 'php', mode: 'page', fichier: 'index.php', titre: 'Découper son site : require',
  consigne: R`<p>L'en-tête et le pied de page sont identiques partout : on les range dans des fichiers séparés, et chaque page les appelle.</p>
<p>Écris <code>index.php</code> : définis <code>$titre = 'Accueil'</code>, inclus <code>global/header.php</code>, affiche <code>&lt;h1&gt;Bienvenue&lt;/h1&gt;</code>, puis inclus <code>global/footer.php</code>.</p>`,
  files: { 'global/header.php': '<html>\n<head><title><?= $titre ?></title></head>\n<body>\n<nav>BoardGames - <?= $titre ?></nav>\n', 'global/footer.php': '<footer>L2 SDN</footer>\n</body>\n</html>\n' }, ouvrirFourni: true,
  exemple: { page: '<nav>BoardGames - Accueil</nav><h1>Bienvenue</h1><footer>L2 SDN</footer>' },
  depart: '<?php\n\n?>\n<h1>Bienvenue</h1>\n',
  solution: '<?php\n$titre = \'Accueil\';\nrequire_once \'global/header.php\';\n?>\n<h1>Bienvenue</h1>\n<?php\nrequire_once \'global/footer.php\';\n',
  indices: ['<code>require_once \'chemin/fichier.php\';</code> insère le fichier à cet endroit, comme si tu l\'avais copié-collé.', 'Le fichier inclus voit tes variables : <code>$titre</code> doit donc exister <b>avant</b> l\'inclusion de l\'en-tête.', 'Trois morceaux : titre + header en haut, ton HTML, footer en bas.'],
  explication: '<p><code>require</code> arrête tout si le fichier manque, <code>include</code> se contente d\'un avertissement. <code>_once</code> évite d\'inclure deux fois le même fichier (et l\'erreur « Cannot redeclare function »).</p><p>C\'est l\'architecture du contrôle TP : <code>global/header.php</code> y ouvre la session et la base de données pour toutes les pages.</p>',
  tests: [{ nom: 'La page obtenue', requetes: [{}] }, { nom: 'Les deux fichiers sont inclus', requis: /(require|include)(_once)?\b[\s\S]*header\.php[\s\S]*(require|include)(_once)?\b[\s\S]*footer\.php/, message: 'Inclus global/header.php puis global/footer.php, sans recopier leur contenu.' }],
});

/* ======================= Niveau 5 : formulaires ======================= */
X.push({
  id: 'php-form-quiz', niveau: 4, diff: 2, type: 'quiz', lang: 'php', titre: 'GET, POST et l\'attribut name',
  consigne: R`<pre><code class="html">&lt;form method="post" action="bonjour.php"&gt;
    &lt;input type="text" name="nom"&gt;
    &lt;input type="submit" value="Envoyer"&gt;
&lt;/form&gt;</code></pre>
<p><code>action</code> : la page qui reçoit les données (vide = la même page). <code>method</code> : comment elles voyagent. <code>name</code> : le nom de la case dans <code>$_GET</code> ou <code>$_POST</code>.</p>`,
  questions: [
    { q: 'Comment lire ce que l\'utilisateur a tapé dans le formulaire ci-dessus ?', reponses: ['$_POST[\'nom\']', '$_POST["nom"]'], pourquoi: 'La méthode est post, le champ a <code>name="nom"</code>.' },
    { q: 'Avec la méthode GET, où voit-on les données ?', choix: ['Nulle part', 'Dans l\'adresse : page.php?nom=Toto', 'Dans un cookie'], bonne: 1, pourquoi: 'Pratique pour un lien ou une recherche, interdit pour un mot de passe : l\'adresse reste dans l\'historique.' },
    { q: 'Un champ <code>&lt;input type="text" id="age"&gt;</code> n\'arrive jamais dans <code>$_POST</code>. Pourquoi ?', choix: ['Il n\'a pas d\'attribut name', 'Il est vide', 'Il faut type="number"'], bonne: 0, pourquoi: '<code>id</code> sert au CSS et au JavaScript. Seul <code>name</code> est envoyé au serveur.' },
    { q: 'Que faut-il ajouter au <code>&lt;form&gt;</code> pour envoyer un fichier ?', choix: ['<code>type="file"</code> sur le form', '<code>enctype="multipart/form-data"</code>, avec method="post"', 'Rien'], bonne: 1, pourquoi: 'Sans lui, <code>$_FILES</code> est vide et tu ne reçois que le nom du fichier. C\'est l\'oubli numéro un.' },
    { q: 'Trois cases à cocher portent <code>name="types[]"</code>. Qu\'y a-t-il dans <code>$_POST[\'types\']</code> ?', choix: ['Un tableau avec les valeurs des cases cochées (la clé n\'existe pas si aucune n\'est cochée)', 'Toujours trois valeurs', 'La dernière case cochée'], bonne: 0, pourquoi: 'Les crochets créent un tableau. Si rien n\'est coché, la clé <b>n\'existe pas</b> : <code>isset</code> obligatoire. C\'est la partie 2 du contrôle TP.' },
    { q: 'Un visiteur tape <code>&lt;script&gt;alert(1)&lt;/script&gt;</code> comme prénom. Que fais-tu au moment de l\'afficher ?', choix: ['Rien, PHP s\'en occupe', '<code>trim($prenom)</code>', '<code>htmlspecialchars($prenom)</code>'], bonne: 2, pourquoi: 'C\'est la faille <b>XSS</b> : sans protection, son script s\'exécute chez les autres visiteurs. <code>htmlspecialchars</code> transforme <code>&lt;</code> en <code>&amp;lt;</code>.' },
  ],
  indices: ['La méthode du formulaire donne le nom du tableau.', 'Ce qui compte pour PHP, c\'est <code>name</code>.', 'Règle d\'or : ne jamais faire confiance à ce que le visiteur envoie.'],
  explication: '<p>GET : on <b>demande</b> quelque chose (afficher, chercher). POST : on <b>change</b> quelque chose (ajouter, modifier, supprimer, se connecter).</p>',
});
X.push({
  id: 'php-form-get', niveau: 4, diff: 2, type: 'php', mode: 'page', fichier: 'salut.php', titre: 'TP2 : Salut toi (GET)',
  consigne: R`<p>Crée une page qui affiche <b>toujours</b> le formulaire, et au-dessus, <b>si le nom a été envoyé et n'est pas vide</b>, le paragraphe <code>&lt;p&gt;Bonjour Toto&lt;/p&gt;</code>.</p>
<p>Protège le nom avec <code>htmlspecialchars</code>.</p>`,
  exemple: { avant: 'Après avoir envoyé « Toto » (adresse <code>salut.php?nom=Toto</code>) :', page: '<p>Bonjour Toto</p><form method="get"><input type="text" name="nom"> <input type="submit" value="Valider"></form>' },
  depart: '<!-- le bonjour ici, seulement si le formulaire a été envoyé -->\n\n<form method="get">\n    <input type="text" name="nom">\n    <input type="submit" value="Valider">\n</form>\n',
  solution: '<?php if (!empty($_GET[\'nom\'])) { ?>\n    <p>Bonjour <?= htmlspecialchars($_GET[\'nom\']) ?></p>\n<?php } ?>\n\n<form method="get">\n    <input type="text" name="nom">\n    <input type="submit" value="Valider">\n</form>\n',
  indices: ['Au premier affichage, <code>$_GET</code> est vide : il faut un <code>if</code> autour du Bonjour.', '<code>!empty($_GET[\'nom\'])</code> vérifie d\'un coup que la case existe et qu\'elle n\'est pas vide.', '<code>&lt;?php if (!empty($_GET[\'nom\'])) { ?&gt; &lt;p&gt;Bonjour &lt;?= htmlspecialchars($_GET[\'nom\']) ?&gt;&lt;/p&gt; &lt;?php } ?&gt;</code>'],
  explication: '<p>Une seule page joue deux rôles : afficher le formulaire et traiter la réponse. Le <code>if</code> au début distingue les deux cas. Tu retrouveras ce schéma partout.</p>',
  tests: [
    { nom: 'Premier affichage', requetes: [{}] }, { nom: 'Avec Toto', requetes: [{ get: { nom: 'Toto' } }] }, { nom: 'Champ vide', requetes: [{ get: { nom: '' } }] },
    { nom: 'Tentative de balise', requetes: [{ get: { nom: '<b>Léa</b>' } }] },
  ],
});
X.push({
  id: 'php-form-post', niveau: 4, diff: 3, type: 'php', mode: 'page', fichier: 'inscription.php', titre: 'Vérifier un formulaire (POST)',
  consigne: R`<p>Traite ce formulaire d'inscription. À l'envoi, contrôle dans cet ordre et affiche <b>chaque</b> problème dans un <code>&lt;li&gt;</code> d'une liste <code>&lt;ul&gt;</code> :</p>
<ul><li>pseudo vide (après <code>trim</code>) : <code>Le pseudo est obligatoire</code> ;</li><li>mot de passe de moins de 6 caractères : <code>Le mot de passe doit faire au moins 6 caractères</code> ;</li><li>les deux mots de passe diffèrent : <code>Les mots de passe sont différents</code>.</li></ul>
<p>Sans erreur, affiche <code>&lt;p&gt;Bienvenue pseudo !&lt;/p&gt;</code>. Le pseudo tapé doit rester dans le champ.</p>`,
  exemple: { avant: 'Pseudo « tony », mots de passe « abc » et « abd » :', page: '<ul><li>Le mot de passe doit faire au moins 6 caractères</li><li>Les mots de passe sont différents</li></ul><form><input name="pseudo" value="tony"> <input type="password" name="mdp"> <input type="password" name="mdp2"> <input type="submit" value="S\'inscrire"></form>' },
  depart: '<?php\n$erreurs = [];\n$pseudo = \'\';\nif (isset($_POST[\'pseudo\'])) {\n    $pseudo = trim($_POST[\'pseudo\']);\n    // ajoute les messages dans $erreurs\n}\n?>\n<!-- les erreurs, ou le message de bienvenue -->\n\n<form method="post">\n    <input type="text" name="pseudo" value="">\n    <input type="password" name="mdp">\n    <input type="password" name="mdp2">\n    <input type="submit" value="S\'inscrire">\n</form>\n',
  solution: '<?php\n$erreurs = [];\n$pseudo = \'\';\nif (isset($_POST[\'pseudo\'])) {\n    $pseudo = trim($_POST[\'pseudo\']);\n    if ($pseudo === \'\') {\n        $erreurs[] = \'Le pseudo est obligatoire\';\n    }\n    if (strlen($_POST[\'mdp\']) < 6) {\n        $erreurs[] = \'Le mot de passe doit faire au moins 6 caractères\';\n    }\n    if ($_POST[\'mdp\'] !== $_POST[\'mdp2\']) {\n        $erreurs[] = \'Les mots de passe sont différents\';\n    }\n}\n?>\n<?php if (count($erreurs) > 0) : ?>\n<ul>\n    <?php foreach ($erreurs as $erreur) : ?>\n    <li><?= $erreur ?></li>\n    <?php endforeach; ?>\n</ul>\n<?php elseif (isset($_POST[\'pseudo\'])) : ?>\n<p>Bienvenue <?= htmlspecialchars($pseudo) ?> !</p>\n<?php endif; ?>\n\n<form method="post">\n    <input type="text" name="pseudo" value="<?= htmlspecialchars($pseudo) ?>">\n    <input type="password" name="mdp">\n    <input type="password" name="mdp2">\n    <input type="submit" value="S\'inscrire">\n</form>\n',
  indices: ['Remplis un tableau <code>$erreurs</code> avec trois <code>if</code> séparés (pas de <code>elseif</code> : on veut tous les messages).', 'En bas : s\'il y a des erreurs, une boucle de <code>&lt;li&gt;</code> ; sinon, si le formulaire a été envoyé, le message de bienvenue.', 'Pour garder le pseudo : <code>value="&lt;?= htmlspecialchars($pseudo) ?&gt;"</code>.'],
  explication: '<p>Le schéma : <b>traitement en haut</b> (on remplit des variables), <b>affichage en bas</b> (on lit ces variables). Ne compte jamais sur <code>required</code> en HTML : n\'importe qui peut envoyer une requête sans passer par ton formulaire.</p><p><code>htmlspecialchars</code> protège aussi les attributs : un pseudo contenant <code>"</code> fermerait la valeur.</p>',
  tests: [
    { nom: 'Premier affichage', requetes: [{}] }, { nom: 'Inscription correcte', requetes: [{ post: { pseudo: ' tony ', mdp: 'jarvis3000', mdp2: 'jarvis3000' } }] },
    { nom: 'Deux erreurs', requetes: [{ post: { pseudo: 'tony', mdp: 'abc', mdp2: 'abd' } }] }, { nom: 'Pseudo vide', requetes: [{ post: { pseudo: '   ', mdp: 'secret1', mdp2: 'secret1' } }] },
    { nom: 'Pseudo avec guillemet', requetes: [{ post: { pseudo: 'a"b<i>', mdp: 'secret1', mdp2: 'secret2' } }] },
  ],
});
X.push({
  id: 'php-form-select', niveau: 4, diff: 3, type: 'php', mode: 'page', fichier: 'recherche.php', titre: 'Liste déroulante et filtre',
  consigne: R`<p>La page affiche un menu des types d'animaux et la liste des animaux. Quand on choisit un type (<code>recherche.php?type=chien</code>) :</p>
<ul><li>seuls les animaux de ce type sont affichés ;</li><li>l'option choisie reçoit l'attribut <code>selected</code>, écrit après <code>value</code>.</li></ul>
<p>Sans choix (ou avec <code>type=</code> vide), tout s'affiche.</p>`,
  exemple: { avant: 'Avec <code>?type=chien</code> :', page: '<form><select><option>Tous</option><option>lion</option><option selected>chien</option></select> <button>Filtrer</button></form><ul><li>Lola</li><li>Polux</li></ul>' },
  depart: '<?php\n$animaux = [\n    [\'nom\' => \'Simba\', \'type\' => \'lion\'],\n    [\'nom\' => \'Lola\', \'type\' => \'chien\'],\n    [\'nom\' => \'Roger\', \'type\' => \'girafe\'],\n    [\'nom\' => \'Polux\', \'type\' => \'chien\'],\n];\n$types = [\'lion\', \'chien\', \'girafe\'];\n$choix = $_GET[\'type\'] ?? \'\'; // \'\' si le paramètre manque\n?>\n<form method="get">\n    <select name="type">\n        <option value="">Tous</option>\n        <!-- une <option value="lion">lion</option> par type, avec selected sur la bonne -->\n    </select>\n    <button>Filtrer</button>\n</form>\n<ul>\n    <!-- les animaux du type choisi -->\n</ul>\n',
  solution: '<?php\n$animaux = [\n    [\'nom\' => \'Simba\', \'type\' => \'lion\'],\n    [\'nom\' => \'Lola\', \'type\' => \'chien\'],\n    [\'nom\' => \'Roger\', \'type\' => \'girafe\'],\n    [\'nom\' => \'Polux\', \'type\' => \'chien\'],\n];\n$types = [\'lion\', \'chien\', \'girafe\'];\n$choix = $_GET[\'type\'] ?? \'\'; // \'\' si le paramètre manque\n?>\n<form method="get">\n    <select name="type">\n        <option value="">Tous</option>\n        <?php foreach ($types as $type) : ?>\n        <option value="<?= $type ?>" <?= $type === $choix ? \'selected\' : \'\' ?>><?= $type ?></option>\n        <?php endforeach; ?>\n    </select>\n    <button>Filtrer</button>\n</form>\n<ul>\n    <?php foreach ($animaux as $animal) : ?>\n        <?php if ($choix === \'\' || $animal[\'type\'] === $choix) : ?>\n    <li><?= $animal[\'nom\'] ?></li>\n        <?php endif; ?>\n    <?php endforeach; ?>\n</ul>\n',
  indices: ['Première boucle sur <code>$types</code> pour les options, seconde sur <code>$animaux</code> pour la liste.', 'Le mot <code>selected</code> ne s\'écrit que si <code>$type === $choix</code> : l\'opérateur ternaire <code>condition ? \'selected\' : \'\'</code> est fait pour ça.', 'Condition d\'affichage : <code>$choix === \'\' || $animal[\'type\'] === $choix</code>.'],
  explication: '<p><code>$_GET[\'type\'] ?? \'\'</code> : la valeur si elle existe, sinon la chaîne vide, sans avertissement. La pré-sélection (<code>selected</code>, ou <code>checked</code> pour une case à cocher) est exactement ce que demande la page <code>jds_modif.php</code> du contrôle.</p>',
  tests: [{ nom: 'Sans filtre', requetes: [{}] }, { nom: 'Les chiens', requetes: [{ get: { type: 'chien' } }] }, { nom: 'Les girafes', requetes: [{ get: { type: 'girafe' } }] }, { nom: 'Tous (valeur vide)', requetes: [{ get: { type: '' } }] }],
});
X.push({
  id: 'php-galerie', niveau: 4, diff: 3, type: 'php', mode: 'page', fichier: 'galerie.php', titre: 'TP2 : afficher la galerie d\'images',
  consigne: R`<p>Affiche toutes les images du dossier <code>images</code>. <code>scandir('images')</code> renvoie un tableau de noms, qui contient aussi <code>.</code> (le dossier lui-même) et <code>..</code> (son parent) : ignore-les.</p>
<p>N'affiche que les fichiers <code>jpg</code>, <code>jpeg</code>, <code>png</code> et <code>gif</code>, en minuscules ou majuscules. L'extension s'obtient avec <code>pathinfo($nom, PATHINFO_EXTENSION)</code>.</p>`,
  files: { 'images/parks.jpg': 'JPG', 'images/dominion.PNG': 'PNG', 'images/notes.txt': 'à faire', 'images/wonders.jpeg': 'JPG' }, montrer: [],
  exemple: { avant: 'Le dossier contient <code>dominion.PNG</code>, <code>notes.txt</code>, <code>parks.jpg</code>, <code>wonders.jpeg</code>. HTML attendu :', code: '<h1>Galerie</h1>\n<img src="images/dominion.PNG" alt="dominion.PNG">\n<img src="images/parks.jpg" alt="parks.jpg">\n<img src="images/wonders.jpeg" alt="wonders.jpeg">', lang: 'html', lbl: 'HTML' },
  depart: '<h1>Galerie</h1>\n<?php\n$fichiers = scandir(\'images\');\n\n?>\n',
  solution: '<h1>Galerie</h1>\n<?php\n$fichiers = scandir(\'images\');\n$permis = [\'jpg\', \'jpeg\', \'png\', \'gif\'];\nforeach ($fichiers as $nom) {\n    $ext = strtolower(pathinfo($nom, PATHINFO_EXTENSION));\n    if (in_array($ext, $permis)) {\n        echo "<img src=\\"images/$nom\\" alt=\\"$nom\\">\\n";\n    }\n}\n?>\n',
  indices: ['Boucle sur <code>$fichiers</code>. <code>.</code> et <code>..</code> n\'ont pas d\'extension d\'image : tester l\'extension suffit à les écarter.', '<code>in_array(strtolower(pathinfo($nom, PATHINFO_EXTENSION)), [\'jpg\', \'jpeg\', \'png\', \'gif\'])</code>', 'Le chemin de l\'image comprend le dossier : <code>src="images/&lt;?= $nom ?&gt;"</code>.'],
  explication: '<p>Tester une <b>liste de ce qui est permis</b> est plus sûr que de lister ce qui est interdit. Dans la chaîne à guillemets doubles, les guillemets du HTML s\'écrivent <code>\\"</code> ; tu peux aussi sortir du PHP et écrire le HTML directement.</p>',
  tests: [{ nom: 'Les images du dossier', requetes: [{}] }, { nom: 'Avec d\'autres fichiers', requetes: [{}], files: { 'images/a.gif': 'x', 'images/script.php': '<?php', 'images/z.JPG': 'x' } }],
});
X.push({
  id: 'php-upload', niveau: 4, diff: 4, type: 'php', mode: 'page', fichier: 'envoi.php', titre: 'TP2 : envoyer une image',
  consigne: R`<p>Le formulaire (déjà écrit) envoie un fichier nommé <code>photo</code>. PHP le range dans un dossier temporaire et décrit tout dans <code>$_FILES['photo']</code> :</p>
<div class="scroll"><table class="procs"><tr><td><code>name</code></td><td>nom d'origine</td></tr><tr><td><code>tmp_name</code></td><td>où il se trouve maintenant</td></tr><tr><td><code>size</code></td><td>taille en octets</td></tr><tr><td><code>error</code></td><td>0 si tout va bien</td></tr></table></div>
<p>Traite l'envoi :</p><ol><li>erreur d'envoi (<code>error</code> différent de 0) : <code>$message = 'Aucun fichier reçu'</code> ;</li><li>extension autre que jpg, jpeg, png, gif : <code>'Format refusé'</code> ;</li><li>plus de 2 000 000 octets : <code>'Image trop lourde'</code> ;</li><li>sinon déplace-le dans <code>images/</code> avec <code>move_uploaded_file</code> et mets <code>'Image ajoutée'</code>.</li></ol>`,
  files: { 'images/parks.jpg': 'JPG' }, montrer: [],
  exemple: { avant: 'Envoi de <code>dominion.jpg</code> :', page: '<p>Image ajoutée</p><form><input type="file"> <button>Envoyer</button></form>' },
  depart: '<?php\n$message = \'\';\nif (isset($_FILES[\'photo\'])) {\n    $photo = $_FILES[\'photo\'];\n    \n}\n?>\n<p><?= $message ?></p>\n<form method="post" enctype="multipart/form-data">\n    <input type="file" name="photo">\n    <button>Envoyer</button>\n</form>\n',
  solution: '<?php\n$message = \'\';\nif (isset($_FILES[\'photo\'])) {\n    $photo = $_FILES[\'photo\'];\n    $ext = strtolower(pathinfo($photo[\'name\'], PATHINFO_EXTENSION));\n    if ($photo[\'error\'] !== 0) {\n        $message = \'Aucun fichier reçu\';\n    } elseif (!in_array($ext, [\'jpg\', \'jpeg\', \'png\', \'gif\'])) {\n        $message = \'Format refusé\';\n    } elseif ($photo[\'size\'] > 2000000) {\n        $message = \'Image trop lourde\';\n    } else {\n        move_uploaded_file($photo[\'tmp_name\'], \'images/\' . basename($photo[\'name\']));\n        $message = \'Image ajoutée\';\n    }\n}\n?>\n<p><?= $message ?></p>\n<form method="post" enctype="multipart/form-data">\n    <input type="file" name="photo">\n    <button>Envoyer</button>\n</form>\n',
  indices: ['Une chaîne de <code>if / elseif / else</code> : d\'abord les refus, le déplacement seulement dans le <code>else</code>.', '<code>move_uploaded_file(depuis, vers)</code> : depuis <code>$photo[\'tmp_name\']</code>, vers <code>\'images/\' . $photo[\'name\']</code>.', 'Compare avec la liste permise : <code>!in_array($ext, [\'jpg\', \'jpeg\', \'png\', \'gif\'])</code>.'],
  explication: '<p>Sans contrôle d\'extension, n\'importe qui peut envoyer un <code>pirate.php</code> dans ton dossier, puis l\'ouvrir dans son navigateur : il exécute alors ce qu\'il veut sur ton serveur. C\'est l\'oubli de la page <code>jds_ajout.php</code> fournie au contrôle.</p><p><code>basename</code> empêche les noms du genre <code>../index.php</code>. Si deux personnes envoient <code>photo.jpg</code>, la seconde écrase la première : on ajoute souvent <code>uniqid()</code> au nom.</p>',
  tests: [
    { nom: 'Premier affichage', requetes: [{}] },
    { nom: 'Image valide', requetes: [{ post: {}, upload: { photo: { name: 'dominion.jpg', type: 'image/jpeg', tmp_name: '/tmp/phpA1', error: 0, size: 48000 } }, tmp: { '/tmp/phpA1': 'DOMINION' } }], verifFichiers: ['images/dominion.jpg', 'images/parks.jpg'] },
    { nom: 'Script PHP refusé', requetes: [{ post: {}, upload: { photo: { name: 'pirate.php', type: 'image/jpeg', tmp_name: '/tmp/phpA2', error: 0, size: 90 } }, tmp: { '/tmp/phpA2': '<?php' } }], verifFichiers: ['images/pirate.php'] },
    { nom: 'Trop lourde, extension en majuscules', requetes: [{ post: {}, upload: { photo: { name: 'Parks.PNG', type: 'image/png', tmp_name: '/tmp/phpA3', error: 0, size: 5000000 } }, tmp: { '/tmp/phpA3': 'X' } }], verifFichiers: ['images/Parks.PNG'] },
    { nom: 'Aucun fichier choisi', requetes: [{ post: {}, upload: { photo: { name: '', type: '', tmp_name: '', error: 4, size: 0 } } }] },
  ],
});
})(typeof window !== 'undefined' ? window : globalThis);
