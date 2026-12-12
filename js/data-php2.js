/* Exercices de PHP : niveaux 6 à 10 (sessions, SQL, PDO, examen) */
(function (G) {
const R = (s, ...v) => String.raw(s, ...v).replace(/\$\\\{/g, '${').replace(/\\`/g, '`');
const X = G.EXOS.php.exos;

/* ---------- données des TP ---------- */
const USERS = `<?php
$myUsers = [
    ['nom' => 'Durand', 'prenom' => 'Marc',    'pseudo' => 'mdurand', 'password' => 'mdp',  'role' => 'admin'],
    ['nom' => 'Martin', 'prenom' => 'Jean',    'pseudo' => 'jmartin', 'password' => 'mdp2', 'role' => 'membre'],
    ['nom' => 'Dupond', 'prenom' => 'Paul',    'pseudo' => 'pdupond', 'password' => 'mdp3', 'role' => 'membre'],
    ['nom' => 'Dupont', 'prenom' => 'Jacques', 'pseudo' => 'jdupont', 'password' => 'mdp4', 'role' => 'membre'],
];
`;
const creeZoo = v => `CREATE TABLE animaux (id INT NOT NULL AUTO_INCREMENT, nom VARCHAR(255) NOT NULL, age INT NOT NULL, sexe VARCHAR(1) NOT NULL, type VARCHAR(255) NOT NULL, PRIMARY KEY (id));
INSERT INTO animaux (nom, age, sexe, type) VALUES ${v};`;
const ZOO = creeZoo(`('Simba', 5, 'M', 'lion'), ('Kiri', 2, 'M', 'vache'), ('Sandy', 10, 'F', 'girafe'), ('Lola', 8, 'F', 'chien'), ('Thibault', 20, 'M', 'hippopotame'), ('Marie', 3, 'F', 'dindon'),
('Paul', 4, 'M', 'dindon'), ('Frank', 25, 'M', 'tortue'), ('Roger', 8, 'M', 'girafe'), ('Polux', 12, 'M', 'chien'), ('Zoé', 574, 'F', 'tortue'), ('Garfield', 5, 'M', 'chat')`);
/* deuxième jeu de données : la requête doit marcher sur n'importe quel contenu */
const ZOO2 = creeZoo(`('Nemo', 1, 'M', 'poisson'), ('Simba', 15, 'M', 'lion'), ('Sacha', 7, 'F', 'chat'), ('Dory', 1, 'F', 'poisson'), ('Balto', 6, 'M', 'chien'), ('Rex', 16, 'M', 'chien'), ('Oscar', 9, 'M', 'chien'), ('Nala', 14, 'F', 'lion')`);
const AVENGERS = `CREATE TABLE ville (id INT NOT NULL AUTO_INCREMENT, nom VARCHAR(255) NOT NULL, PRIMARY KEY (id));
CREATE TABLE mechant (id INT NOT NULL AUTO_INCREMENT, nom VARCHAR(255) NOT NULL, PRIMARY KEY (id));
CREATE TABLE hero (id INT NOT NULL AUTO_INCREMENT, surnom VARCHAR(255) NOT NULL, vrai_nom VARCHAR(255) DEFAULT NULL, vrai_prenom VARCHAR(255) DEFAULT NULL, date_naissance DATE DEFAULT NULL, ville_naissance INT DEFAULT NULL, PRIMARY KEY (id), CONSTRAINT VILLE_ID_001 FOREIGN KEY (ville_naissance) REFERENCES ville (id));
CREATE TABLE ennemi (hero_id INT NOT NULL, mechant_id INT NOT NULL, CONSTRAINT HERO_ID_001 FOREIGN KEY (hero_id) REFERENCES hero (id), CONSTRAINT MECHANT_ID_001 FOREIGN KEY (mechant_id) REFERENCES mechant (id));
INSERT INTO ville (nom) VALUES ('Long Island'), ('Manhattan'), ('Dayton'), ('Caverne en Norvège'), ('Saint Petersbourg'), ('Waverly'), ('New-York'), ('Mont Wundagore'), ('Wakanda'), ('Queens'), ('Philadelphie'), ('Demi-Monde'), ('Coral Gables'), ('Colorado');
INSERT INTO mechant (nom) VALUES ('Thanos'), ('Octopus'), ('Le Mandarin'), ('Red Skull'), ('Ultron'), ('Ego');
INSERT INTO hero (surnom, vrai_nom, vrai_prenom, date_naissance, ville_naissance) VALUES ('Captain America', 'Rogers', 'Steve', '1921-09-17', 2), ('Iron Man', 'Stark', 'Tony', '1956-11-14', 1), ('Hulk', 'Banner', 'Bruce', '1942-09-12', 3), ('Thor', 'Odinson', 'Thor', NULL, 4), ('Black Widow', 'Romanova', 'Nathalia', '1975-05-10', 5), ('Hawkeye', 'Barton', 'Clinton', '1975-02-05', 6), ('Vision', NULL, NULL, '2015-10-14', 7), ('La Sorcière Rouge', 'Maximoff', 'Wanda', '1985-05-10', 8), ('Black Panther', NULL, 'T''Challa', '1975-03-25', 9), ('Superman', 'Parker', 'Peter', '1991-11-15', 10), ('Iron Patriot', 'Rhodes', 'James', '1969-06-10', 11), ('Rocket Raccoon', 'Raccoon', 'Rocket', '1992-09-13', 12), ('Groot', NULL, NULL, NULL, NULL), ('Docteur Strange', 'Strange', 'Stephen', '1974-12-06', 11), ('Ant-Man', 'Lang', 'Scott', '1978-04-17', 13), ('Starlord', 'Quill', 'Peter', '1980-06-21', 14);
INSERT INTO ennemi (hero_id, mechant_id) VALUES (15, 1), (14, 1), (1, 1), (2, 1), (3, 1), (4, 1), (5, 1), (6, 1), (7, 1), (8, 1), (9, 1), (10, 1), (11, 1), (12, 1), (13, 1), (10, 2), (2, 3), (1, 4), (5, 5), (1, 5), (6, 5), (3, 5), (2, 5), (11, 5), (8, 5), (4, 5), (7, 5), (13, 6), (12, 6);`;
const AVENGERS_OK = AVENGERS.replace('\'Superman\'', '\'Spiderman\'');
/* petite équipe, pour que les pages PHP restent courtes */
const EQUIPE = AVENGERS.replace(/INSERT INTO hero[\s\S]*$/, '') + `INSERT INTO hero (surnom, vrai_nom, vrai_prenom, date_naissance, ville_naissance) VALUES ('Captain America', 'Rogers', 'Steve', '1921-09-17', 2), ('Iron Man', 'Stark', 'Tony', '1956-11-14', 1), ('Hulk', 'Banner', 'Bruce', '1942-09-12', 3), ('Groot', NULL, NULL, NULL, NULL);
INSERT INTO ennemi (hero_id, mechant_id) VALUES (1, 1), (1, 4), (1, 5), (2, 1), (2, 3), (3, 5);`;
const BDD = `<?php
try {
    $bdd = new PDO('mysql:host=localhost;dbname=avengers;charset=utf8', 'root', '',
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
} catch (Exception $e) {
    die('Erreur : ' . $e->getMessage());
}
`;
const ICI = '-- Écris ta requête ici\n';

/* ======================= Niveau 6 : sessions et cookies ======================= */
X.push({
  id: 'php-session-quiz', niveau: 5, diff: 2, type: 'quiz', lang: 'php', titre: 'Session ou cookie ?',
  consigne: R`<p>HTTP n'a <b>aucune mémoire</b> : pour le serveur, chaque page demandée vient d'un inconnu. Deux moyens de se souvenir :</p>
<div class="scroll"><table class="procs"><tr><th></th><th>Session</th><th>Cookie</th></tr><tr><td>Où ?</td><td>sur le <b>serveur</b></td><td>dans le <b>navigateur</b></td></tr><tr><td>Durée</td><td>jusqu'à la fermeture du navigateur</td><td>la date choisie</td></tr><tr><td>Lire</td><td><code>$_SESSION['pseudo']</code></td><td><code>$_COOKIE['couleur']</code></td></tr><tr><td>Écrire</td><td><code>$_SESSION['pseudo'] = …</code></td><td><code>setcookie('couleur', 'bleu', time() + 3600)</code></td></tr><tr><td>Modifiable par le visiteur ?</td><td>non</td><td><b>oui</b></td></tr></table></div>`,
  questions: [
    { q: 'Quelle fonction faut-il appeler tout en haut de chaque page qui utilise <code>$_SESSION</code> ?', reponses: ['session_start()', 'session_start', 'session_start();'], pourquoi: 'Elle retrouve la session du visiteur (grâce au cookie PHPSESSID) ou en crée une.' },
    { q: 'Pourquoi <code>session_start()</code> doit-il être placé avant tout HTML ?', choix: ['C\'est une question de style', 'Il envoie un cookie dans l\'en-tête HTTP, qui part avant la page', 'Sinon la session est vide'], bonne: 1, pourquoi: 'En-têtes d\'abord, contenu ensuite. Même règle pour <code>setcookie()</code> et <code>header()</code>. Une simple ligne vide avant <code>&lt;?php</code> compte comme du contenu.' },
    { q: 'Où ranger l\'information « cet utilisateur est administrateur » ?', choix: ['Dans la session', 'Dans un cookie', 'Dans un champ caché du formulaire'], bonne: 0, pourquoi: 'Le visiteur peut modifier ses cookies et ses formulaires en deux clics. La session reste sur le serveur.' },
    { q: 'Le client veut retrouver sa couleur préférée même après déconnexion. Que choisir ?', choix: ['La session', 'Une variable PHP', 'Un cookie (ou la base de données)'], bonne: 2, pourquoi: '<code>session_destroy()</code> efface la session. Le cookie, lui, vit jusqu\'à sa date d\'expiration.' },
    { q: 'Juste après <code>setcookie(\'couleur\', \'bleu\', time() + 3600);</code>, que vaut <code>$_COOKIE[\'couleur\']</code> sur la même page ?', choix: ['Rien encore : le cookie ne reviendra qu\'à la prochaine requête', 'bleu', 'Une erreur fatale'], bonne: 0, pourquoi: '<code>$_COOKIE</code> contient ce que le navigateur a <b>envoyé</b>. Le nouveau cookie part avec la réponse et revient à la page suivante : d\'où la redirection juste après.' },
    { q: 'Comment supprimer un cookie ?', choix: ['<code>unset($_COOKIE[\'couleur\'])</code>', '<code>setcookie(\'couleur\', \'\', time() - 3600)</code>', '<code>session_destroy()</code>'], bonne: 1, pourquoi: 'Une date d\'expiration déjà passée : le navigateur le jette. <code>unset</code> ne change que le tableau PHP.' },
  ],
  indices: ['Demande-toi qui stocke l\'information : le serveur ou le navigateur.', 'Tout ce qui est chez le visiteur est modifiable par le visiteur.', 'En-tête d\'abord, page ensuite.'],
  explication: '<p>Session : pour savoir <b>qui</b> est connecté. Cookie : pour de petites préférences sans danger, et avec l\'accord du visiteur s\'il sert à le suivre (RGPD).</p>',
});
X.push({
  id: 'php-compteur', niveau: 5, diff: 2, type: 'php', mode: 'page', fichier: 'compteur.php', titre: 'Compter les visites',
  consigne: R`<p>Affiche <code>&lt;p&gt;Visite numéro 1&lt;/p&gt;</code>, puis 2, puis 3… à chaque fois que le même visiteur recharge la page. Le nombre est rangé dans <code>$_SESSION['visites']</code>.</p>`,
  exemple: { avant: 'Au troisième chargement :', page: '<p>Visite numéro 3</p>' },
  depart: '<?php\n// démarre la session, puis compte\n\n?>\n<p>Visite numéro …</p>\n',
  solution: '<?php\nsession_start();\nif (!isset($_SESSION[\'visites\'])) {\n    $_SESSION[\'visites\'] = 0;\n}\n$_SESSION[\'visites\']++;\n?>\n<p>Visite numéro <?= $_SESSION[\'visites\'] ?></p>\n',
  indices: ['<code>session_start();</code> en toute première ligne, sinon rien n\'est retenu.', 'La première fois, la case n\'existe pas : mets-la à 0 avec <code>isset</code>, puis ajoute 1 dans tous les cas.', '<code>if (!isset($_SESSION[\'visites\'])) { $_SESSION[\'visites\'] = 0; } $_SESSION[\'visites\']++;</code>'],
  explication: '<p>Version courte : <code>$_SESSION[\'visites\'] = ($_SESSION[\'visites\'] ?? 0) + 1;</code>.</p><p>Une variable normale repartirait de zéro à chaque page : tout ce que PHP a en mémoire disparaît à la fin de la requête.</p>',
  tests: [{ nom: 'Première visite', requetes: [{}] }, { nom: 'Trois visites', requetes: [{}, {}, {}], verifSession: ['visites'] }, { nom: 'Déjà 41 visites', session: { visites: 41 }, requetes: [{}] }],
});
X.push({
  id: 'php-connexion', niveau: 5, diff: 3, type: 'php', mode: 'page', fichier: 'connexion.php', titre: 'TP2 : la page de connexion',
  consigne: R`<p>Le fichier <code>users.php</code> contient <code>$myUsers</code>. Quand le formulaire est envoyé :</p>
<ul><li>cherche l'utilisateur dont le pseudo <b>et</b> le mot de passe correspondent ;</li><li>s'il existe : range <code>pseudo</code>, <code>nom</code>, <code>prenom</code> et <code>role</code> dans la session, puis redirige vers <code>membres.php</code> avec <code>header('Location: membres.php'); exit;</code> ;</li><li>sinon : affiche <code>&lt;p&gt;Identifiants incorrects&lt;/p&gt;</code> au-dessus du formulaire.</li></ul>`,
  files: { 'users.php': USERS }, ouvrirFourni: true,
  exemple: { avant: 'Avec un mauvais mot de passe :', page: '<p>Identifiants incorrects</p><form><input name="pseudo" placeholder="Pseudo"> <input type="password" name="password" placeholder="Mot de passe"> <button>Connexion</button></form>' },
  depart: '<?php\nsession_start();\nrequire_once \'users.php\';\n$erreur = \'\';\n\n?>\n<!-- le message d\'erreur -->\n<form method="post">\n    <input type="text" name="pseudo" placeholder="Pseudo">\n    <input type="password" name="password" placeholder="Mot de passe">\n    <button>Connexion</button>\n</form>\n',
  solution: '<?php\nsession_start();\nrequire_once \'users.php\';\n$erreur = \'\';\nif (isset($_POST[\'pseudo\'])) {\n    foreach ($myUsers as $user) {\n        if ($user[\'pseudo\'] === $_POST[\'pseudo\'] && $user[\'password\'] === $_POST[\'password\']) {\n            $_SESSION[\'pseudo\'] = $user[\'pseudo\'];\n            $_SESSION[\'nom\'] = $user[\'nom\'];\n            $_SESSION[\'prenom\'] = $user[\'prenom\'];\n            $_SESSION[\'role\'] = $user[\'role\'];\n            header(\'Location: membres.php\');\n            exit;\n        }\n    }\n    $erreur = \'Identifiants incorrects\';\n}\n?>\n<?php if ($erreur !== \'\') : ?>\n<p><?= $erreur ?></p>\n<?php endif; ?>\n<form method="post">\n    <input type="text" name="pseudo" placeholder="Pseudo">\n    <input type="password" name="password" placeholder="Mot de passe">\n    <button>Connexion</button>\n</form>\n',
  indices: ['Tout dans un <code>if (isset($_POST[\'pseudo\']))</code>, puis une boucle <code>foreach ($myUsers as $user)</code>.', 'Dans la boucle, si les deux valeurs correspondent : remplis <code>$_SESSION</code>, <code>header(...)</code>, <code>exit;</code>.', 'Si la boucle se termine sans avoir trouvé, on arrive à la ligne d\'après : c\'est là que tu mets <code>$erreur = \'Identifiants incorrects\';</code>.'],
  explication: '<p>Comme <code>exit</code> arrête tout en cas de succès, la ligne placée après la boucle n\'est atteinte qu\'en cas d\'échec : pas besoin de variable « trouvé ».</p><p>Ne dis jamais « ce pseudo n\'existe pas » : tu aiderais un pirate à trouver les comptes. Et dans un vrai site les mots de passe ne sont jamais écrits en clair : voir <code>password_verify</code> au niveau 10.</p>',
  tests: [
    { nom: 'Premier affichage', requetes: [{}] }, { nom: 'Connexion de mdurand', requetes: [{ post: { pseudo: 'mdurand', password: 'mdp' } }], verifSession: ['pseudo', 'nom', 'prenom', 'role'] },
    { nom: 'Mauvais mot de passe', requetes: [{ post: { pseudo: 'mdurand', password: 'mdp2' } }], verifSession: ['pseudo'] }, { nom: 'Pseudo inconnu', requetes: [{ post: { pseudo: 'thanos', password: 'mdp' } }], verifSession: ['pseudo'] },
    { nom: 'Dernier de la liste', requetes: [{ post: { pseudo: 'jdupont', password: 'mdp4' } }], verifSession: ['pseudo', 'nom', 'prenom', 'role'] },
  ],
});
const SANS_SUITE = me => me.etapes.some(e => e.redirect && e.out.trim()) ? 'La page continue de s\'afficher après la redirection : ajoute exit; (ou die;) juste après header(...). Sinon le contenu protégé part quand même.' : null;
X.push({
  id: 'php-protege', niveau: 5, diff: 2, type: 'php', mode: 'page', fichier: 'membres.php', titre: 'TP2 : protéger une page',
  consigne: R`<p>La page <code>membres.php</code> ne doit être visible que par un visiteur connecté (c'est-à-dire si <code>$_SESSION['pseudo']</code> existe). Sinon, il est renvoyé vers <code>connexion.php</code>.</p>
<p>Connecté, il voit <code>&lt;h1&gt;Bonjour Marc Durand&lt;/h1&gt;</code> et un lien <code>Déconnexion</code> vers <code>deconnexion.php</code>.</p>`,
  exemple: { avant: 'Marc Durand est connecté :', page: '<h1>Bonjour Marc Durand</h1><a href="deconnexion.php">Déconnexion</a>' },
  depart: '<?php\nsession_start();\n\n?>\n<h1>Bonjour …</h1>\n<a href="deconnexion.php">Déconnexion</a>\n',
  solution: '<?php\nsession_start();\nif (!isset($_SESSION[\'pseudo\'])) {\n    header(\'Location: connexion.php\');\n    exit;\n}\n?>\n<h1>Bonjour <?= htmlspecialchars($_SESSION[\'prenom\'] . \' \' . $_SESSION[\'nom\']) ?></h1>\n<a href="deconnexion.php">Déconnexion</a>\n',
  indices: ['Le contrôle se fait tout en haut, avant le moindre HTML.', 'Pas connecté = <code>!isset($_SESSION[\'pseudo\'])</code>.', '<code>header(\'Location: connexion.php\'); exit;</code> : sans <code>exit</code>, la suite de la page est quand même envoyée.'],
  explication: '<p><code>header</code> ne fait que <b>demander</b> au navigateur d\'aller ailleurs. PHP continue son travail : sans <code>exit</code>, un programme qui ignore la redirection lit toute la page secrète.</p>',
  tests: [
    { nom: 'Visiteur non connecté', requetes: [{}], verif: SANS_SUITE }, { nom: 'Marc est connecté', session: { pseudo: 'mdurand', nom: 'Durand', prenom: 'Marc', role: 'admin' }, requetes: [{}] },
    { nom: 'Jean est connecté', session: { pseudo: 'jmartin', nom: 'Martin', prenom: 'Jean', role: 'membre' }, requetes: [{}] },
  ],
});
X.push({
  id: 'php-deconnexion', niveau: 5, diff: 1, type: 'php', mode: 'page', fichier: 'deconnexion.php', titre: 'TP2 : se déconnecter',
  consigne: R`<p>Écris <code>deconnexion.php</code> : détruis la session, puis redirige vers <code>connexion.php</code>. Le test va ensuite sur <code>membres.php</code> pour vérifier que l'accès est bien refusé.</p>`,
  files: { 'membres.php': '<?php\nsession_start();\nif (!isset($_SESSION[\'pseudo\'])) {\n    header(\'Location: connexion.php\');\n    exit;\n}\necho \'Bonjour \' . $_SESSION[\'pseudo\'];\n' },
  exemple: R`<p><code>membres.php</code> affiche « Bonjour mdurand » → clic sur Déconnexion → <code>membres.php</code> renvoie vers <code>connexion.php</code>.</p>`,
  depart: '<?php\n\n',
  solution: '<?php\nsession_start();\nsession_destroy();\nheader(\'Location: connexion.php\');\nexit;\n',
  indices: ['Pour détruire une session, il faut d\'abord l\'ouvrir.', '<code>session_start();</code> puis <code>session_destroy();</code>', 'Termine par <code>header(\'Location: connexion.php\'); exit;</code>'],
  explication: '<p><code>session_destroy()</code> sans <code>session_start()</code> ne détruit rien et affiche un avertissement. La page n\'a aucun HTML : elle agit puis redirige.</p>',
  tests: [
    { nom: 'Redirection', session: { pseudo: 'mdurand' }, requetes: [{}], verifSession: ['pseudo'] },
    { nom: 'Connecté, déconnexion, puis retour', session: { pseudo: 'mdurand' }, requetes: [{ page: 'membres.php' }, {}, { page: 'membres.php' }] },
  ],
});
X.push({
  id: 'php-couleur', niveau: 5, diff: 3, type: 'php', mode: 'page', fichier: 'couleur.php', titre: 'TP2 : la couleur préférée',
  consigne: R`<p>Chaque membre choisit sa couleur, et la retrouve <b>même après s'être déconnecté</b>. Plusieurs membres peuvent utiliser le même ordinateur : le cookie s'appelle donc <code>couleur_</code> suivi du pseudo (par exemple <code>couleur_mdurand</code>).</p>
<ul><li>À l'envoi du formulaire : crée le cookie pour un an (<code>time() + 365 * 24 * 3600</code>), puis redirige vers <code>couleur.php</code>.</li><li>À l'affichage : si le cookie existe, <code>&lt;p&gt;Ta couleur préférée : bleu&lt;/p&gt;</code>, sinon <code>&lt;p&gt;Pas encore de couleur&lt;/p&gt;</code>.</li></ul>`,
  exemple: { avant: 'Après avoir choisi « bleu » :', page: '<p>Ta couleur préférée : bleu</p><form><input name="couleur"> <button>Enregistrer</button></form>' },
  depart: '<?php\nsession_start();\n$nomCookie = \'couleur_\' . $_SESSION[\'pseudo\'];\n\n?>\n<p>…</p>\n<form method="post">\n    <input type="text" name="couleur">\n    <button>Enregistrer</button>\n</form>\n',
  solution: '<?php\nsession_start();\n$nomCookie = \'couleur_\' . $_SESSION[\'pseudo\'];\nif (isset($_POST[\'couleur\'])) {\n    setcookie($nomCookie, $_POST[\'couleur\'], time() + 365 * 24 * 3600);\n    header(\'Location: couleur.php\');\n    exit;\n}\n?>\n<?php if (isset($_COOKIE[$nomCookie])) : ?>\n<p>Ta couleur préférée : <?= htmlspecialchars($_COOKIE[$nomCookie]) ?></p>\n<?php else : ?>\n<p>Pas encore de couleur</p>\n<?php endif; ?>\n<form method="post">\n    <input type="text" name="couleur">\n    <button>Enregistrer</button>\n</form>\n',
  indices: ['Deux parties : en haut, si <code>$_POST[\'couleur\']</code> existe, on enregistre ; en bas, on affiche.', '<code>setcookie($nomCookie, $_POST[\'couleur\'], time() + 365 * 24 * 3600);</code> avant tout HTML.', 'Pour lire : <code>$_COOKIE[$nomCookie]</code>, la clé est une variable, donc sans apostrophes. Et <code>htmlspecialchars</code>, car un cookie vient du visiteur.'],
  explication: '<p>La redirection après un envoi (motif <b>POST puis GET</b>) règle deux problèmes : le cookie est disponible dès la page suivante, et recharger la page ne renvoie pas le formulaire.</p>',
  tests: [
    { nom: 'Aucune couleur', session: { pseudo: 'mdurand' }, requetes: [{}] }, { nom: 'Choisir bleu', session: { pseudo: 'mdurand' }, requetes: [{ post: { couleur: 'bleu' } }, {}], verifCookies: ['couleur_mdurand'] },
    { nom: 'Chacun sa couleur', session: { pseudo: 'jmartin' }, cookies: { couleur_mdurand: 'bleu' }, requetes: [{}, { post: { couleur: 'vert' } }, {}], verifCookies: ['couleur_mdurand', 'couleur_jmartin'] },
  ],
});
X.push({
  id: 'php-admin', niveau: 5, diff: 3, type: 'php', mode: 'page', compare: 'texte', fichier: 'admin.php', titre: 'TP2 : la page de l\'administrateur',
  consigne: R`<p>Cette page liste tous les utilisateurs, mais <b>seul un administrateur</b> peut la voir :</p>
<ul><li>pas connecté : redirection vers <code>connexion.php</code> ;</li><li>connecté mais <code>$_SESSION['role']</code> n'est pas <code>admin</code> : redirection vers <code>membres.php</code> ;</li><li>administrateur : un tableau HTML avec les colonnes Nom, Prénom, Pseudo, Rôle (titres compris).</li></ul>`,
  files: { 'users.php': USERS },
  exemple: { avant: 'Marc (admin) voit :', page: '<h1>Utilisateurs</h1><table><tr><th>Nom</th><th>Prénom</th><th>Pseudo</th><th>Rôle</th></tr><tr><td>Durand</td><td>Marc</td><td>mdurand</td><td>admin</td></tr><tr><td>Martin</td><td>Jean</td><td>jmartin</td><td>membre</td></tr><tr><td colspan="4">…</td></tr></table>' },
  depart: '<?php\nsession_start();\nrequire_once \'users.php\';\n\n?>\n<h1>Utilisateurs</h1>\n<table>\n    <tr><th>Nom</th><th>Prénom</th><th>Pseudo</th><th>Rôle</th></tr>\n    \n</table>\n',
  solution: '<?php\nsession_start();\nrequire_once \'users.php\';\nif (!isset($_SESSION[\'pseudo\'])) {\n    header(\'Location: connexion.php\');\n    exit;\n}\nif ($_SESSION[\'role\'] !== \'admin\') {\n    header(\'Location: membres.php\');\n    exit;\n}\n?>\n<h1>Utilisateurs</h1>\n<table>\n    <tr><th>Nom</th><th>Prénom</th><th>Pseudo</th><th>Rôle</th></tr>\n    <?php foreach ($myUsers as $user) : ?>\n    <tr>\n        <td><?= $user[\'nom\'] ?></td>\n        <td><?= $user[\'prenom\'] ?></td>\n        <td><?= $user[\'pseudo\'] ?></td>\n        <td><?= $user[\'role\'] ?></td>\n    </tr>\n    <?php endforeach; ?>\n</table>\n',
  indices: ['Deux contrôles l\'un après l\'autre, dans cet ordre : connecté ? puis administrateur ?', 'Si tu testes le rôle d\'abord, un visiteur non connecté provoque « Undefined array key "role" ».', 'La ligne <code>&lt;tr&gt;</code> est dans la boucle, la ligne de titres est <b>avant</b>.'],
  explication: '<p>Cacher le lien dans le menu ne protège rien : il suffit de taper l\'adresse. Le contrôle doit être <b>dans la page elle-même</b>. Au contrôle TP, ces deux tests sont rangés dans <code>verifConnect($admin)</code>.</p>',
  tests: [
    { nom: 'Non connecté', requetes: [{}], verif: SANS_SUITE }, { nom: 'Simple membre', session: { pseudo: 'jmartin', nom: 'Martin', prenom: 'Jean', role: 'membre' }, requetes: [{}], verif: SANS_SUITE },
    { nom: 'Administrateur', session: { pseudo: 'mdurand', nom: 'Durand', prenom: 'Marc', role: 'admin' }, requetes: [{}] },
    { nom: 'Un vrai tableau', requis: /foreach[\s\S]*<tr>[\s\S]*<td>/i, message: 'Utilise une boucle foreach qui produit une ligne <tr> avec des cellules <td> par utilisateur.' },
  ],
});

/* ======================= Niveau 7 : SQL, interroger ======================= */
const Z = (o) => X.push(Object.assign({ niveau: 6, type: 'sql', sql: ZOO, base: 'zoo', depart: ICI, tests: [{ nom: 'La base du TP3' }, { nom: 'Un autre zoo', sql: ZOO2 }] }, o));
Z({
  id: 'sql-select', diff: 1, titre: 'TP3 : noms et types',
  consigne: R`<p>Une base de données range l'information dans des <b>tables</b> : chaque ligne est un animal, chaque colonne une information.</p>
<p>Affiche le <b>nom</b> et le <b>type</b> de tous les animaux, <b>classés par nom croissant</b>.</p>
<pre><code class="sql">SELECT colonne1, colonne2
FROM table
ORDER BY colonne;        -- ASC (croissant) par défaut, DESC pour décroissant</code></pre>`,
  exemple: { avant: 'Les premières lignes attendues :', sortie: 'Frank     tortue\nGarfield  chat\nKiri      vache\n…' },
  solution: 'SELECT nom, type\nFROM animaux\nORDER BY nom;\n',
  indices: ['Trois morceaux, toujours dans cet ordre : <code>SELECT</code> quoi, <code>FROM</code> où, <code>ORDER BY</code> comment trier.', 'Sépare les colonnes par une virgule, sans virgule après la dernière.', '<code>SELECT nom, type FROM animaux ORDER BY …;</code>'],
  explication: '<p><code>SELECT *</code> donnerait toutes les colonnes : pratique pour regarder, mais dans un site on demande seulement ce dont on a besoin.</p><p>Sans <code>ORDER BY</code>, l\'ordre n\'est <b>jamais garanti</b>.</p>',
});
Z({
  id: 'sql-where', diff: 1, titre: 'TP3 : l\'âge de Simba',
  consigne: R`<p><code>WHERE</code> garde seulement les lignes qui vérifient une condition. Les textes s'écrivent entre apostrophes, les nombres sans rien.</p><p>Affiche <b>l'âge</b> de Simba (une seule colonne).</p>`,
  exemple: { sortie: '5' },
  solution: 'SELECT age\nFROM animaux\nWHERE nom = \'Simba\';\n',
  indices: ['Quelle colonne veux-tu voir ? Quelle colonne sert à filtrer ? Ce ne sont pas les mêmes.', 'En SQL, l\'égalité s\'écrit avec un seul <code>=</code>.', '<code>SELECT age FROM animaux WHERE nom = …;</code>'],
  explication: '<p>On peut filtrer sur une colonne qu\'on n\'affiche pas. Sans apostrophes, MySQL croirait que <code>Simba</code> est un nom de colonne : « Unknown column \'Simba\' in \'where clause\' ».</p>',
});
Z({
  id: 'sql-like', diff: 2, titre: 'TP3 : les noms qui contiennent « a »',
  consigne: R`<p><code>LIKE</code> compare avec un modèle, où <code>%</code> remplace n'importe quelle suite de caractères (même vide).</p>
<div class="scroll"><table class="procs"><tr><td><code>LIKE 'S%'</code></td><td>commence par S</td></tr><tr><td><code>LIKE '%a'</code></td><td>finit par a</td></tr><tr><td><code>LIKE '%a%'</code></td><td>contient a</td></tr></table></div>
<p>Affiche le <b>nom</b> des animaux <b>mâles</b> (<code>sexe</code> vaut M) dont le nom contient la lettre « a », par ordre alphabétique.</p>`,
  exemple: { sortie: 'Frank\nGarfield\nPaul\nSimba\nThibault' },
  solution: 'SELECT nom\nFROM animaux\nWHERE nom LIKE \'%a%\' AND sexe = \'M\'\nORDER BY nom;\n',
  indices: ['Deux conditions à réunir avec <code>AND</code>.', 'Le modèle « contient a » a un <code>%</code> de chaque côté.', '<code>WHERE nom LIKE \'%a%\' AND sexe = \'M\'</code>'],
  explication: '<p>Avec les réglages habituels de MySQL, <code>LIKE</code> et <code>=</code> ne distinguent ni majuscules ni accents : <code>\'a\'</code> trouve aussi « Aslan ».</p><p>L\'ordre des mots est obligatoire : SELECT, FROM, WHERE, puis ORDER BY.</p>',
});
Z({
  id: 'sql-between', diff: 2, titre: 'TP3 : les adultes',
  consigne: R`<p>Affiche le <b>nom</b> et l'<b>âge</b> des adultes (de 7 à 15 ans inclus), <b>du plus vieux au plus jeune</b>. À âge égal, par nom croissant.</p>
<p><code>BETWEEN 7 AND 15</code> comprend les deux bornes.</p>`,
  exemple: { sortie: 'Polux  12\nSandy  10\nLola    8\nRoger   8' },
  solution: 'SELECT nom, age\nFROM animaux\nWHERE age BETWEEN 7 AND 15\nORDER BY age DESC, nom;\n',
  indices: ['<code>WHERE age BETWEEN … AND …</code>, ou <code>age &gt;= 7 AND age &lt;= 15</code>.', 'On peut trier sur deux critères séparés par une virgule : le second départage les égalités.', '<code>ORDER BY age DESC, nom</code> : <code>DESC</code> ne concerne que la colonne juste avant lui.'],
  explication: '<p><code>BETWEEN</code> est inclusif des deux côtés. Pour « moins de 7 ans », écris <code>age &lt; 7</code>, pas <code>BETWEEN 0 AND 7</code>.</p>',
});
Z({
  id: 'sql-agregat', diff: 2, titre: 'TP3 : le plus vieux et la moyenne', noms: true,
  consigne: R`<p>Les <b>fonctions d'agrégation</b> résument plusieurs lignes en une seule : <code>COUNT(*)</code>, <code>MAX(age)</code>, <code>MIN(age)</code>, <code>AVG(age)</code> (moyenne), <code>SUM(age)</code>. <code>AS</code> donne un nom à la colonne obtenue.</p>
<p>En <b>une seule requête</b>, affiche dans cet ordre : le nombre d'animaux (<code>nombre</code>), l'âge du plus vieux (<code>plus_vieux</code>) et l'âge moyen arrondi à une décimale (<code>moyenne</code>).</p>`,
  exemple: { sortie: 'nombre  plus_vieux  moyenne\n    12         574     56.3' },
  solution: 'SELECT COUNT(*) AS nombre, MAX(age) AS plus_vieux, ROUND(AVG(age), 1) AS moyenne\nFROM animaux;\n',
  indices: ['Les trois calculs se mettent côte à côte dans le même <code>SELECT</code>.', '<code>ROUND(valeur, 1)</code> arrondit à une décimale.', '<code>SELECT COUNT(*) AS nombre, MAX(age) AS plus_vieux, … FROM animaux;</code>'],
  explication: '<p>Le nom donné par <code>AS</code> devient la clé en PHP : <code>$ligne[\'moyenne\']</code>. Sans <code>AS</code>, il faudrait écrire <code>$ligne[\'ROUND(AVG(age), 1)\']</code>.</p><p>La moyenne est fausse dans la vraie vie : Zoé la tortue a 574 ans, sans doute une faute de frappe. Toujours vérifier ses données !</p>',
});
Z({
  id: 'sql-limit', diff: 2, titre: 'TP3 : les 5 plus jeunes',
  consigne: R`<p>Affiche le <b>nom</b> et l'<b>âge</b> des 5 animaux les plus jeunes, du plus jeune au plus vieux (à âge égal, par nom).</p>
<p><code>LIMIT 5</code> garde les 5 premières lignes. <code>LIMIT 0, 5</code> veut dire « à partir de la ligne 0, en prendre 5 » ; pour la deuxième page de résultats : <code>LIMIT 5, 5</code>.</p>`,
  exemple: { sortie: 'Kiri      2\nMarie     3\nPaul      4\nGarfield  5\nSimba     5' },
  solution: 'SELECT nom, age\nFROM animaux\nORDER BY age, nom\nLIMIT 5;\n',
  indices: ['Trie d\'abord, coupe ensuite.', '<code>LIMIT</code> est toujours le dernier mot de la requête.', '<code>ORDER BY age, nom LIMIT 5;</code>'],
  explication: '<p><code>LIMIT</code> sans <code>ORDER BY</code> donne 5 lignes au hasard. Le duo des deux est la base de la pagination d\'un site.</p>',
});
Z({
  id: 'sql-plus-jeune', diff: 3, titre: 'TP3 : le plus jeune, même à égalité',
  consigne: R`<p>Affiche le <b>nom</b> et l'<b>âge</b> de l'animal le plus jeune. S'il y en a plusieurs du même âge, affiche-les <b>tous</b>, par nom. <code>LIMIT 1</code> ne suffit donc pas.</p>
<p>Une requête entre parenthèses peut servir de valeur dans une autre : c'est une <b>sous-requête</b>.</p>`,
  exemple: { sortie: 'Kiri  2', note: 'Dans le deuxième zoo, Dory et Nemo ont tous les deux 1 an : il faut les deux.' },
  solution: 'SELECT nom, age\nFROM animaux\nWHERE age = (SELECT MIN(age) FROM animaux)\nORDER BY nom;\n',
  indices: ['Commence par la petite question : quel est l\'âge minimum ? <code>SELECT MIN(age) FROM animaux</code>', 'Ensuite : qui a cet âge ? <code>WHERE age = …</code>', 'Place la première requête entre parenthèses à la place des points : <code>WHERE age = (SELECT MIN(age) FROM animaux)</code>'],
  explication: '<p>L\'erreur fréquente : <code>SELECT nom, MIN(age) FROM animaux</code>. MySQL la refuse (« not in GROUP BY »), car <code>MIN</code> résume 12 lignes en une et ne sait pas quel nom afficher.</p>',
});
Z({
  id: 'sql-groupby', diff: 3, titre: 'Combien d\'animaux par type ?',
  consigne: R`<p><code>GROUP BY type</code> fait un paquet par type, et la fonction d'agrégation s'applique à chaque paquet.</p>
<p>Affiche chaque <b>type</b> et le <b>nombre</b> d'animaux de ce type, du plus nombreux au moins nombreux ; à égalité, par type.</p>`,
  exemple: { sortie: 'chien        2\ndindon       2\ngirafe       2\ntortue       2\nchat         1\n…' },
  solution: 'SELECT type, COUNT(*) AS nombre\nFROM animaux\nGROUP BY type\nORDER BY nombre DESC, type;\n',
  indices: ['Dans le <code>SELECT</code> : la colonne de regroupement et un <code>COUNT(*)</code>.', '<code>GROUP BY</code> se place après <code>FROM</code> (et après <code>WHERE</code>), avant <code>ORDER BY</code>.', 'On peut trier sur le nom donné par AS : <code>ORDER BY nombre DESC, type</code>.'],
  explication: '<p>Règle : avec <code>GROUP BY</code>, toute colonne du <code>SELECT</code> doit être soit la colonne de regroupement, soit dans une fonction d\'agrégation.</p><p>Pour la simple liste des types sans doublon (autre question du TP3) : <code>SELECT DISTINCT type FROM animaux</code>.</p>',
});
Z({
  id: 'sql-having', diff: 3, titre: 'Les types en couple',
  consigne: R`<p>Affiche les types qui ont <b>au moins 2 animaux</b>, avec leur nombre et leur âge moyen, triés par type.</p>
<p><code>WHERE</code> filtre les <b>lignes</b> avant le regroupement ; <code>HAVING</code> filtre les <b>paquets</b> après.</p>`,
  exemple: { sortie: 'chien   2   10.0000\ndindon  2    3.5000\ngirafe  2    9.0000\ntortue  2  299.5000' },
  solution: 'SELECT type, COUNT(*) AS nombre, AVG(age) AS age_moyen\nFROM animaux\nGROUP BY type\nHAVING COUNT(*) >= 2\nORDER BY type;\n',
  indices: ['Pars de la requête précédente et ajoute <code>AVG(age)</code>.', 'La condition porte sur <code>COUNT(*)</code> : elle ne peut pas aller dans <code>WHERE</code>.', '<code>GROUP BY type HAVING COUNT(*) &gt;= 2 ORDER BY type</code>'],
  explication: '<p>Ordre complet à retenir : <code>SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT …</code>.</p><p>Écrire <code>WHERE COUNT(*) &gt;= 2</code> donne « Invalid use of group function » : à ce moment-là, les paquets n\'existent pas encore.</p>',
});
X.push({
  id: 'sql-lire-quiz', niveau: 6, diff: 2, type: 'quiz', lang: 'sql', titre: 'Lire une requête et ses erreurs',
  consigne: R`<p>Savoir lire une requête et comprendre le message de MySQL fait gagner un temps fou en TP. La table est toujours <code>animaux (id, nom, age, sexe, type)</code>.</p>`,
  questions: [
    { q: 'Que cherche cette requête ?', code: 'SELECT nom FROM animaux WHERE nom LIKE \'S%\';', choix: ['Les noms qui contiennent un S', 'Les noms qui commencent par S', 'Les noms qui finissent par S'], bonne: 1, pourquoi: 'Le <code>%</code> est après le S : le S est au début, la suite est libre. Ici : Simba et Sandy.' },
    { q: 'Le cours donne cet exemple pour compter les lions. Avec la table du TP3, que faut-il corriger ?', code: 'SELECT COUNT(*) FROM animaux WHERE espece = \'lion\';', choix: ['Rien', 'La colonne s\'appelle type dans cette table, pas espece', 'COUNT(*) doit être en minuscules'], bonne: 1, pourquoi: 'MySQL répond « Unknown column \'espece\' in \'where clause\' ». Toujours vérifier les noms de colonnes dans phpMyAdmin.' },
    { q: 'Pourquoi cette requête échoue-t-elle ?', code: 'SELECT nom, age\nFROM animaux\nORDER BY age\nWHERE age > 10;', choix: ['WHERE doit être avant ORDER BY', 'Il manque une virgule', 'age doit être entre apostrophes'], bonne: 0, pourquoi: 'L\'ordre des clauses est imposé : SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.' },
    { q: 'Tu affiches 10 jeux par page. Quelle fin de requête donne la <b>troisième</b> page ?', choix: ['<code>LIMIT 3, 10</code>', '<code>LIMIT 20, 10</code>', '<code>LIMIT 30, 10</code>'], bonne: 1, pourquoi: 'Les pages 1 et 2 occupent les lignes 0 à 19. Formule : <code>($page - 1) * 10</code>.' },
    { q: 'Comment trouver les héros dont la ville est inconnue ?', choix: ['<code>WHERE ville_naissance IS NULL</code>', '<code>WHERE ville_naissance = NULL</code>', '<code>WHERE ville_naissance = \'\'</code>'], bonne: 0, pourquoi: 'NULL veut dire « inconnu » : une comparaison avec <code>=</code> n\'est jamais vraie, même NULL = NULL.' },
  ],
  indices: ['Lis dans l\'ordre : d\'où viennent les lignes (FROM), lesquelles on garde (WHERE), ce qu\'on affiche (SELECT).', 'Le message de MySQL cite l\'endroit où il a décroché : « near \'WHERE age…\' » : l\'erreur est là ou juste avant.', 'NULL se teste avec <code>IS NULL</code>.'],
  explication: '<p>Essaie tes requêtes dans l\'onglet SQL de phpMyAdmin <b>avant</b> de les mettre dans ton PHP : tu sauras de quel côté vient l\'erreur.</p>',
});

/* ======================= Niveau 8 : SQL, modifier et relier ======================= */
const A = (o) => X.push(Object.assign({ niveau: 7, type: 'sql', sql: AVENGERS, base: 'avengers', depart: ICI, tests: [{ nom: 'Résultat de ta requête' }] }, o));
A({
  id: 'sql-insert', diff: 1, titre: 'TP3 : ajouter une ville et un méchant', tables: ['ville', 'mechant'],
  consigne: R`<pre><code class="sql">INSERT INTO table (colonne1, colonne2) VALUES ('texte', 12);</code></pre>
<p>Captain Marvel arrive : il nous faut la ville <b>Boston</b> dans <code>ville</code>, et le méchant <b>Talos</b> dans <code>mechant</code>. Écris les deux requêtes, chacune terminée par <code>;</code>.</p>
<p>La colonne <code>id</code> est en <code>AUTO_INCREMENT</code> : ne la donne pas, MySQL la remplit tout seul.</p>`,
  exemple: { avant: 'Après tes requêtes :', sortie: 'ville    : 15  Boston\nmechant  :  7  Talos' },
  solution: 'INSERT INTO ville (nom) VALUES (\'Boston\');\nINSERT INTO mechant (nom) VALUES (\'Talos\');\n',
  indices: ['Une requête par table, donc deux <code>INSERT</code>.', 'Autant de valeurs que de colonnes citées : ici, une seule (<code>nom</code>).', '<code>INSERT INTO ville (nom) VALUES (\'Boston\');</code> et la même chose pour <code>mechant</code>.'],
  explication: '<p>Toujours citer les colonnes : si quelqu\'un en ajoute une plus tard, ta requête marchera encore.</p>',
});
A({
  id: 'sql-update', diff: 2, titre: 'TP3 : Superman n\'est pas un Avenger', tables: ['hero'],
  consigne: R`<p>Tony Stark a écrit Superman au lieu de <b>Spiderman</b>. Corrige son <code>surnom</code>.</p>
<pre><code class="sql">UPDATE table SET colonne = nouvelle_valeur WHERE condition;</code></pre>
<p>Attention : <b>sans <code>WHERE</code>, toutes les lignes sont modifiées.</b></p>`,
  exemple: { avant: 'La ligne 10 devient :', sortie: '10  Spiderman  Parker  Peter  1991-11-15  10' },
  solution: 'UPDATE hero\nSET surnom = \'Spiderman\'\nWHERE surnom = \'Superman\';\n',
  indices: ['<code>SET</code> dit ce qui change, <code>WHERE</code> dit chez qui.', 'Tu peux viser la ligne par son surnom actuel ou par son id (10).', '<code>UPDATE hero SET surnom = \'Spiderman\' WHERE …;</code>'],
  explication: '<p>Avant un <code>UPDATE</code> ou un <code>DELETE</code>, lance d\'abord un <code>SELECT</code> avec le même <code>WHERE</code> : tu vois exactement quelles lignes vont être touchées. Viser l\'<code>id</code> est le plus sûr, car deux héros pourraient avoir le même surnom.</p>',
});
X.push({
  id: 'sql-jointure-quiz', niveau: 7, diff: 2, type: 'quiz', lang: 'sql', titre: 'Clés et jointures',
  consigne: R`<p>La table <code>hero</code> ne contient pas le nom de la ville, mais son <b>numéro</b> (<code>ville_naissance</code>) : c'est une <b>clé étrangère</b>. Pour retrouver le nom, on <b>joint</b> les deux tables.</p>
<pre><code class="sql">SELECT hero.surnom, ville.nom
FROM hero
INNER JOIN ville ON hero.ville_naissance = ville.id;</code></pre>
<p><code>INNER JOIN</code> : seulement les lignes qui ont une correspondance. <code>LEFT JOIN</code> : toutes les lignes de gauche, avec NULL s'il n'y a rien en face.</p>`,
  questions: [
    { q: 'Pourquoi ranger le numéro de la ville plutôt que son nom dans <code>hero</code> ?', choix: ['Pour ne pas répéter le nom (et ses fautes de frappe) : on le corrige à un seul endroit', 'Parce que MySQL n\'accepte pas les textes', 'Pour que la page s\'affiche plus vite'], bonne: 0, pourquoi: 'Une information = un seul endroit. Si « New-York » change d\'orthographe, une seule ligne à modifier.' },
    { q: 'Un héros a plusieurs ennemis, et un méchant affronte plusieurs héros. Comment le représenter ?', choix: ['Une colonne ennemis avec « 1,4,5 » dans hero', 'Trois colonnes ennemi1, ennemi2, ennemi3', 'Une table de liaison ennemi (hero_id, mechant_id)'], bonne: 2, pourquoi: 'Relation « plusieurs à plusieurs » = une table de liaison, une ligne par couple. C\'est aussi la réponse de la partie 2 du contrôle (type_jeu).' },
    { q: 'Groot n\'a pas de ville (NULL). Avec le <code>INNER JOIN</code> ci-dessus, apparaît-il ?', choix: ['Oui, avec NULL', 'Non, il disparaît du résultat', 'La requête échoue'], bonne: 1, pourquoi: 'Aucune ville ne correspond à NULL. Pour le garder : <code>LEFT JOIN</code>.' },
    { q: 'Que se passe-t-il si tu oublies la condition <code>ON</code> (par exemple <code>FROM hero, ville</code>) ?', choix: ['Chaque héros est associé à chaque ville : 16 × 14 = 224 lignes', 'MySQL devine la bonne colonne', 'Aucune ligne'], bonne: 0, pourquoi: 'C\'est le produit cartésien. Si ta page affiche beaucoup trop de lignes, cherche le ON oublié.' },
    { q: 'Que répond MySQL à <code>DELETE FROM hero WHERE id = 1;</code> alors que Captain America a des ennemis enregistrés ?', choix: ['Il supprime aussi ses ennemis', 'Il supprime le héros et laisse des lignes orphelines', 'Il refuse : la clé étrangère protège les lignes de la table ennemi'], bonne: 2, pourquoi: '« Cannot delete or update a parent row: a foreign key constraint fails ». Supprime d\'abord les lignes liées dans <code>ennemi</code>, ou crée la clé avec <code>ON DELETE CASCADE</code>.' },
  ],
  indices: ['Une clé étrangère contient l\'<code>id</code> d\'une ligne d\'une autre table.', 'INNER = il faut une correspondance des deux côtés. LEFT = on garde tout ce qui est à gauche.', 'Compte les lignes attendues : s\'il y en a trop, il manque un ON.'],
  explication: '<p>Quand deux tables ont une colonne du même nom (<code>id</code>, <code>nom</code>), précise la table : <code>ville.nom</code>. Un alias raccourcit l\'écriture : <code>FROM hero h JOIN ville v ON h.ville_naissance = v.id</code>.</p>',
});
A({
  id: 'sql-join', diff: 3, titre: 'TP3 : qui combat Ultron ?', ordre: true,
  consigne: R`<p>Affiche le <b>surnom</b> des héros qui ont Ultron pour ennemi, par ordre alphabétique. Il faut traverser trois tables :</p>
<pre class="out">hero.id ── ennemi.hero_id
           ennemi.mechant_id ── mechant.id</pre>`,
  exemple: { avant: 'Les premières lignes attendues :', sortie: 'Black Widow\nCaptain America\nHawkeye\n…' },
  solution: 'SELECT hero.surnom\nFROM hero\nINNER JOIN ennemi ON ennemi.hero_id = hero.id\nINNER JOIN mechant ON mechant.id = ennemi.mechant_id\nWHERE mechant.nom = \'Ultron\'\nORDER BY hero.surnom;\n',
  indices: ['Suis le schéma : chaque trait est un <code>INNER JOIN … ON …</code>. Deux traits, deux jointures.', 'Première jointure : <code>INNER JOIN ennemi ON ennemi.hero_id = hero.id</code>. La deuxième relie <code>ennemi</code> à <code>mechant</code>.', 'Le filtre porte sur <code>mechant.nom</code>, dans le <code>WHERE</code> final.'],
  explication: '<p>La table <code>ennemi</code> n\'apparaît pas dans le résultat, mais elle sert de pont. Avec seulement <code>WHERE mechant_id = 5</code>, la requête marcherait aujourd\'hui, mais personne ne saurait que 5 veut dire Ultron.</p>',
  tests: [{ nom: 'La base du TP3' }, { nom: 'Ultron a un autre numéro', sql: AVENGERS.replace('(\'Ultron\'), (\'Ego\')', '(\'Ego\'), (\'Ultron\')') }],
});
A({
  id: 'sql-left-join', diff: 3, titre: 'La ville de chaque héros', noms: true, tables: ['hero', 'ville'],
  consigne: R`<p>Affiche <b>tous</b> les héros avec leur ville : colonnes <code>surnom</code> et <code>ville</code> (renommée avec <code>AS</code>), triés par surnom. Groot, qui n'a pas de ville, doit apparaître avec NULL.</p>`,
  exemple: { avant: 'Extrait :', sortie: 'Groot     NULL\nHawkeye   Waverly\nHulk      Dayton' },
  solution: 'SELECT hero.surnom, ville.nom AS ville\nFROM hero\nLEFT JOIN ville ON ville.id = hero.ville_naissance\nORDER BY hero.surnom;\n',
  indices: ['« Tous les héros, même sans ville » : c\'est la phrase qui doit te faire penser à <code>LEFT JOIN</code>.', 'La table dont on veut toutes les lignes est à gauche, juste après <code>FROM</code>.', '<code>SELECT hero.surnom, ville.nom AS ville FROM hero LEFT JOIN ville ON …</code>'],
  explication: '<p>En PHP, NULL s\'affichera comme une chaîne vide : prévois <code>&lt;?= $h[\'ville\'] ?? \'inconnue\' ?&gt;</code>.</p>',
});
A({
  id: 'sql-compter-ennemis', diff: 4, titre: 'Combien d\'ennemis par héros ?', tables: ['hero', 'ennemi'],
  consigne: R`<p>Affiche le <b>surnom</b> et le <b>nombre d'ennemis</b> de chaque héros, du plus détesté au moins détesté, puis par surnom. Starlord n'a aucun ennemi enregistré : il doit apparaître avec <b>0</b>.</p>`,
  exemple: { avant: 'Le début et la fin :', sortie: 'Captain America    3\nIron Man           3\nBlack Widow        2\n…\nStarlord           0' },
  solution: 'SELECT hero.surnom, COUNT(ennemi.mechant_id) AS nombre\nFROM hero\nLEFT JOIN ennemi ON ennemi.hero_id = hero.id\nGROUP BY hero.id, hero.surnom\nORDER BY nombre DESC, hero.surnom;\n',
  indices: ['Il faut combiner un <code>LEFT JOIN</code> (pour garder Starlord) et un <code>GROUP BY</code> (pour compter par héros).', '<code>COUNT(*)</code> donnerait 1 à Starlord, car sa ligne existe. <code>COUNT(ennemi.mechant_id)</code> ne compte pas les NULL.', '<code>FROM hero LEFT JOIN ennemi ON … GROUP BY hero.id, hero.surnom ORDER BY nombre DESC, hero.surnom</code>'],
  explication: '<p>La différence entre <code>COUNT(*)</code> (compte les lignes) et <code>COUNT(colonne)</code> (ignore les NULL) est un classique d\'examen. On groupe par <code>hero.id</code> au cas où deux héros auraient le même surnom.</p>',
});
A({
  id: 'sql-delete', diff: 3, titre: 'TP3 : le claquement de doigts de Thanos', sql: AVENGERS_OK, tables: ['hero', 'ennemi'],
  consigne: R`<p>Thanos fait disparaître 7 héros : <b>Vision, Black Panther, Groot, La Sorcière Rouge, Starlord, Docteur Strange, Spiderman</b>. Supprime-les de <code>hero</code>.</p>
<p>La table <code>ennemi</code> fait référence à eux : supprime <b>d'abord</b> leurs lignes dans <code>ennemi</code>. <code>IN (…)</code> évite de répéter 7 conditions.</p>`,
  exemple: { avant: 'Après tes requêtes, il reste 9 héros et 18 lignes dans <code>ennemi</code>.', sortie: '1 Captain America   2 Iron Man   3 Hulk   4 Thor   5 Black Widow\n6 Hawkeye   11 Iron Patriot   12 Rocket Raccoon   15 Ant-Man' },
  solution: 'DELETE FROM ennemi\nWHERE hero_id IN (7, 8, 9, 10, 13, 14, 16);\n\nDELETE FROM hero\nWHERE id IN (7, 8, 9, 10, 13, 14, 16);\n',
  indices: ['Commence par <code>DELETE FROM hero WHERE …</code> tout seul : lis le message d\'erreur, il explique le problème.', 'Repère les 7 <code>id</code> dans la table affichée à gauche, et utilise <code>IN (7, 8, …)</code>.', 'Deux requêtes : <code>DELETE FROM ennemi WHERE hero_id IN (…);</code> puis <code>DELETE FROM hero WHERE id IN (…);</code>'],
  explication: '<p>Sans connaître les numéros : <code>DELETE FROM ennemi WHERE hero_id IN (SELECT id FROM hero WHERE surnom IN (\'Vision\', \'Groot\', …))</code>.</p><p><code>DELETE FROM hero;</code> sans <code>WHERE</code> viderait toute la table, sans demander confirmation.</p>',
});
A({
  id: 'sql-marvel', diff: 4, titre: 'TP3 : l\'arrivée de Captain Marvel', sql: AVENGERS_OK,
  consigne: R`<p>Ajoute <b>Captain Marvel</b> : nom Danvers, prénom Carol, née le 21 juillet 1954 à Boston, ennemie de Thanos et de Talos. Boston et Talos n'existent pas encore : crée-les d'abord.</p>
<p>Pour récupérer un numéro sans le deviner, utilise une sous-requête : <code>(SELECT id FROM ville WHERE nom = 'Boston')</code>, ou <code>LAST_INSERT_ID()</code> qui donne le dernier numéro créé.</p>`,
  exemple: { avant: 'À la fin :', sortie: 'hero    : 17  Captain Marvel  Danvers  Carol  1954-07-21  15\nennemi  : 17 → 1 (Thanos) et 17 → 7 (Talos)' },
  depart: '-- 1. la ville  2. le méchant  3. l\'héroïne  4. ses deux ennemis\n',
  solution: 'INSERT INTO ville (nom) VALUES (\'Boston\');\nINSERT INTO mechant (nom) VALUES (\'Talos\');\n\nINSERT INTO hero (surnom, vrai_nom, vrai_prenom, date_naissance, ville_naissance)\nVALUES (\'Captain Marvel\', \'Danvers\', \'Carol\', \'1954-07-21\', (SELECT id FROM ville WHERE nom = \'Boston\'));\n\nINSERT INTO ennemi (hero_id, mechant_id)\nSELECT hero.id, mechant.id\nFROM hero, mechant\nWHERE hero.surnom = \'Captain Marvel\' AND mechant.nom IN (\'Thanos\', \'Talos\');\n',
  indices: ['L\'ordre compte : on ne peut pas citer une ville qui n\'existe pas encore.', 'Une date SQL s\'écrit année-mois-jour entre apostrophes : <code>\'1954-07-21\'</code>.', 'Pour les ennemis, deux lignes : <code>INSERT INTO ennemi (hero_id, mechant_id) VALUES (17, 1), (17, 7);</code> ou des sous-requêtes à la place des nombres.'],
  explication: '<p>La solution utilise <code>INSERT … SELECT</code> : le résultat d\'une requête devient les lignes à ajouter. C\'est le seul cas où un <code>FROM</code> à deux tables sans <code>ON</code> est voulu : une héroïne × deux méchants = deux lignes.</p><p>Avec les numéros en dur (17, 1, 7), ça marche aussi, mais seulement sur cette base.</p>',
});
const TYPES7 = '(\'Deck Building\'), (\'Draft\'), (\'Ressources\'), (\'Cartes\'), (\'Draw & Write\'), (\'Ouvriers\'), (\'Escape Game\')';
X.push({
  id: 'sql-create', niveau: 7, diff: 3, type: 'sql', titre: 'Contrôle TP : créer les tables des types', base: 'ctp_2025', noms: true,
  sql: 'CREATE TABLE jeux (id_jeu INT NOT NULL AUTO_INCREMENT, nom VARCHAR(255) NOT NULL, PRIMARY KEY (id_jeu));\nINSERT INTO jeux (nom) VALUES (\'Dominion\'), (\'7 Wonders\'), (\'Parks\');',
  consigne: R`<p>Crée les deux tables demandées par les parties 1 et 2 du contrôle :</p>
<ol><li><code>type</code> : <code>id</code> (INT, AUTO_INCREMENT, clé primaire) et <code>nom</code> (VARCHAR(255), obligatoire) ;</li><li><code>type_jeu</code>, la table de liaison : <code>id_jeu</code> et <code>id_type</code> (INT, obligatoires).</li></ol>
<p>Puis ajoute les 7 types, dans cet ordre : Deck Building, Draft, Ressources, Cartes, Draw &amp; Write, Ouvriers, Escape Game.</p>
<pre><code class="sql">CREATE TABLE nom_table (
    colonne TYPE NOT NULL,
    PRIMARY KEY (colonne)
);</code></pre>`,
  exemple: { avant: 'Table <code>type</code> à la fin :', sortie: '1  Deck Building\n2  Draft\n3  Ressources\n4  Cartes\n5  Draw & Write\n6  Ouvriers\n7  Escape Game' },
  depart: ICI,
  solution: 'CREATE TABLE type (\n    id INT NOT NULL AUTO_INCREMENT,\n    nom VARCHAR(255) NOT NULL,\n    PRIMARY KEY (id)\n);\n\nCREATE TABLE type_jeu (\n    id_jeu INT NOT NULL,\n    id_type INT NOT NULL,\n    PRIMARY KEY (id_jeu, id_type),\n    FOREIGN KEY (id_jeu) REFERENCES jeux (id_jeu),\n    FOREIGN KEY (id_type) REFERENCES type (id)\n);\n\nINSERT INTO type (nom) VALUES\n' + TYPES7.split(', ').map(t => '(' + t.slice(1, -1) + ')').join(',\n') + ';\n',
  indices: ['Sépare les colonnes par des virgules, sans virgule avant la parenthèse finale.', '<code>id INT NOT NULL AUTO_INCREMENT</code> puis, à la fin, <code>PRIMARY KEY (id)</code>.', 'Un seul <code>INSERT</code> peut ajouter plusieurs lignes : <code>VALUES (\'Deck Building\'), (\'Draft\'), …</code>'],
  explication: '<p>La clé primaire à deux colonnes <code>PRIMARY KEY (id_jeu, id_type)</code> interdit d\'associer deux fois le même type au même jeu. Les clés étrangères empêchent d\'associer un jeu ou un type qui n\'existe pas. Elles ne sont pas obligatoires pour valider, mais elles rapportent des points.</p>',
  tests: [{ nom: 'Les tables et les types', apres: 'INSERT INTO type (nom) VALUES (\'Dés\'); INSERT INTO type_jeu (id_jeu, id_type) VALUES (3, 8); SELECT jeux.nom AS jeu, type.id, type.nom FROM type_jeu JOIN jeux ON jeux.id_jeu = type_jeu.id_jeu JOIN type ON type.id = type_jeu.id_type;' }],
});

/* ======================= Niveau 9 : PHP et base de données ======================= */
const P = (o) => X.push(Object.assign({ niveau: 8, type: 'php', mode: 'page', compare: 'page', sql: EQUIPE, base: 'avengers', files: { 'bdd.php': BDD } }, o));
P({
  id: 'pdo-connexion', diff: 2, fichier: 'bdd.php', titre: 'Se connecter avec PDO', files: { 'index.php': '<?php\nrequire_once \'bdd.php\';\n$nb = $bdd->query(\'SELECT COUNT(*) FROM hero\')->fetchColumn();\necho "<p>$nb héros dans la base</p>";\n' },
  consigne: R`<p><b>PDO</b> est l'objet PHP qui parle à MySQL. Écris le fichier <code>bdd.php</code>, inclus par toutes les pages : il crée la variable <code>$bdd</code>.</p>
<ul><li>serveur <code>localhost</code>, base <code>avengers</code>, encodage <code>utf8</code> ;</li><li>utilisateur <code>root</code>, mot de passe vide (réglages de Laragon et Wamp ; <code>root</code> sur Mac avec Mamp) ;</li><li>option <code>PDO::ATTR_ERRMODE =&gt; PDO::ERRMODE_EXCEPTION</code> pour voir les erreurs SQL ;</li><li>le tout dans un <code>try</code> / <code>catch</code> qui fait <code>die('Erreur : ' . $e-&gt;getMessage())</code>.</li></ul>`,
  exemple: { avant: 'Ensuite, <code>index.php</code> (fourni) affiche :', page: '<p>4 héros dans la base</p>' },
  depart: '<?php\n\n',
  solution: BDD,
  indices: ['Structure : <code>try { $bdd = new PDO(…); } catch (Exception $e) { die(…); }</code>', '<code>new PDO</code> prend 4 paramètres : l\'adresse (DSN), l\'utilisateur, le mot de passe, un tableau d\'options.', 'Le DSN : <code>\'mysql:host=localhost;dbname=avengers;charset=utf8\'</code>, avec des points-virgules et <b>aucun espace</b>.'],
  explication: '<p>Le <code>try/catch</code> évite d\'afficher ton mot de passe dans le message d\'erreur complet si la connexion échoue. Sans <code>charset=utf8</code>, les accents deviennent des « Ã© ».</p><p>Erreurs fréquentes : « Unknown database » (nom de base), « Access denied » (mot de passe), « could not find driver » (extension pdo_mysql désactivée).</p>',
  tests: [
    { nom: 'index.php fonctionne', requetes: [{ page: 'index.php' }] }, { nom: 'Les exceptions sont activées', requis: /ERRMODE_EXCEPTION/, message: 'Ajoute l\'option PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION.' },
    { nom: 'try et catch', requis: /try\s*\{[\s\S]*new\s+PDO[\s\S]*\}\s*catch\s*\(/, message: 'Place la connexion dans un try { … } catch (Exception $e) { … }.' },
  ],
});
P({
  id: 'pdo-liste', diff: 2, fichier: 'liste.php', titre: 'TP4 : la liste des héros', liens: true, ouvrirFourni: true,
  consigne: R`<p>Affiche un tableau HTML de tous les héros, triés par surnom. Colonne 1 : le surnom. Colonne 2 : un lien <code>Voir</code> vers <code>fiche.php?id=…</code>.</p>
<pre><code class="php">$resultat = $bdd->query('SELECT … FROM …');
$lignes = $resultat->fetchAll();   // un tableau de tableaux associatifs</code></pre>`,
  exemple: { page: '<h1>Les héros</h1><table><tr><td>Captain America</td><td><a href="fiche.php?id=1">Voir</a></td></tr><tr><td>Groot</td><td><a href="fiche.php?id=4">Voir</a></td></tr><tr><td>Hulk</td><td><a href="fiche.php?id=3">Voir</a></td></tr><tr><td>Iron Man</td><td><a href="fiche.php?id=2">Voir</a></td></tr></table>' },
  depart: '<?php\nrequire_once \'bdd.php\';\n\n?>\n<h1>Les héros</h1>\n<table>\n    \n</table>\n',
  solution: '<?php\nrequire_once \'bdd.php\';\n$heros = $bdd->query(\'SELECT id, surnom FROM hero ORDER BY surnom\')->fetchAll();\n?>\n<h1>Les héros</h1>\n<table>\n    <?php foreach ($heros as $hero) : ?>\n    <tr>\n        <td><?= htmlspecialchars($hero[\'surnom\']) ?></td>\n        <td><a href="fiche.php?id=<?= $hero[\'id\'] ?>">Voir</a></td>\n    </tr>\n    <?php endforeach; ?>\n</table>\n',
  indices: ['En haut : la requête et <code>fetchAll()</code>. En bas : une boucle <code>foreach</code> qui produit des <code>&lt;tr&gt;</code>.', 'Chaque ligne est un tableau associatif dont les clés sont les noms des colonnes : <code>$hero[\'surnom\']</code>.', 'Le lien : <code>&lt;a href="fiche.php?id=&lt;?= $hero[\'id\'] ?&gt;"&gt;Voir&lt;/a&gt;</code>. Pense à demander <code>id</code> dans le SELECT.'],
  explication: '<p>Le numéro du héros voyage dans l\'adresse (méthode GET) : c\'est ainsi que la page suivante saura quelle fiche afficher. <code>query()</code> convient ici parce qu\'<b>aucune donnée du visiteur</b> n\'entre dans la requête.</p>',
  tests: [{ nom: 'Les 4 héros', requetes: [{}] }, { nom: 'La base complète du TP3', sql: AVENGERS_OK, requetes: [{}] }],
});
X.push({
  id: 'pdo-injection-quiz', niveau: 8, diff: 3, type: 'quiz', lang: 'php', titre: 'L\'injection SQL',
  consigne: R`<p>Coller une donnée du visiteur dans une requête, c'est le laisser <b>écrire du SQL</b> à ta place.</p>
<pre><code class="php">// DANGER
$sql = "SELECT * FROM utilisateur WHERE pseudo = '" . $_POST['pseudo'] . "'";
$bdd->query($sql);

// BIEN : requête préparée
$req = $bdd->prepare('SELECT * FROM utilisateur WHERE pseudo = ?');
$req->execute([$_POST['pseudo']]);</code></pre>`,
  questions: [
    { q: 'Dans la version dangereuse, le visiteur tape <code>\' OR \'1\'=\'1</code>. Quelle requête est exécutée ?', choix: ['<code>… WHERE pseudo = \'\' OR \'1\'=\'1\'</code> : toujours vrai, tous les comptes sortent', 'Une erreur PHP', '<code>… WHERE pseudo = \'OR 1=1\'</code> : aucun résultat'], bonne: 0, pourquoi: 'Son apostrophe ferme le texte, et la suite devient du SQL. Il est connecté comme le premier utilisateur, souvent l\'administrateur.' },
    { q: 'Pourquoi la requête préparée est-elle sûre ?', choix: ['Elle supprime les apostrophes', 'Elle chiffre les données', 'MySQL reçoit la requête et les données séparément : les données ne sont jamais lues comme du SQL'], bonne: 2, pourquoi: 'Le nom <code>L\'Homme-Fourmi</code> passe sans problème, apostrophe comprise.' },
    { q: 'Qu\'est-ce qui ne va pas ici ?', code: '<?php\n$req = $bdd->prepare("DELETE FROM hero WHERE id = " . $_GET[\'id\']);\n$req->execute();', choix: ['Rien, il y a prepare', 'La donnée est collée dans la requête avant prepare : c\'est aussi dangereux que query', 'Il manque fetchAll'], bonne: 1, pourquoi: '<code>prepare</code> ne protège que ce qui passe par <code>?</code> ou <code>:nom</code>. Avec <code>id=1 OR 1=1</code>, toute la table disparaît.' },
    { q: 'Complète : <code>$req = $bdd-&gt;prepare(\'INSERT INTO ville (nom) VALUES (:nom)\'); $req-&gt;execute(…);</code>', choix: ['<code>[\'nom\' =&gt; $_POST[\'nom\']]</code>', '<code>[$_POST]</code>', '<code>$_POST[\'nom\']</code>'], bonne: 0, pourquoi: 'Avec des marqueurs nommés, un tableau associatif. Avec des <code>?</code>, un tableau simple dans le bon ordre.' },
    { q: 'Que renvoie <code>$req-&gt;fetch()</code> quand il n\'y a aucune ligne ?', choix: ['Un tableau vide', 'null', 'false'], bonne: 2, pourquoi: 'D\'où le test <code>if (!$hero) { … introuvable … }</code>. <code>fetchAll()</code>, lui, renvoie un tableau vide.' },
    { q: 'Le cours dit que <code>exec()</code> remplace <code>query()</code> pour INSERT, UPDATE et DELETE. Quand peut-on vraiment l\'utiliser ?', choix: ['Toujours', 'Seulement si la requête ne contient aucune donnée venant du visiteur', 'Jamais'], bonne: 1, pourquoi: '<code>exec()</code> renvoie le nombre de lignes touchées, mais il n\'est pas protégé. Dès qu\'un formulaire est en jeu : <code>prepare</code> + <code>execute</code>.' },
  ],
  indices: ['Écris la requête obtenue à la main, en remplaçant la variable par ce que tape le pirate.', 'La bonne question : la donnée est-elle <b>dans</b> le texte de la requête ?', 'Règle simple : variable du visiteur = <code>?</code> ou <code>:nom</code>.'],
  explication: '<p>L\'injection SQL figure depuis vingt ans parmi les failles les plus exploitées du web. <code>htmlspecialchars</code> protège l\'<b>affichage</b>, <code>prepare</code> protège la <b>base</b> : il faut les deux, chacun à sa place.</p>',
});
P({
  id: 'pdo-fiche', diff: 3, fichier: 'fiche.php', titre: 'TP4 : la fiche d\'un héros', files: { 'bdd.php': BDD },
  consigne: R`<p><code>fiche.php?id=1</code> affiche un héros :</p>
<ul><li><code>&lt;h1&gt;</code> avec son surnom ;</li><li><code>&lt;p&gt;Nom : Steve Rogers&lt;/p&gt;</code> (prénom puis nom) ;</li><li><code>&lt;p&gt;Ville : Manhattan&lt;/p&gt;</code> ;</li><li>une liste <code>&lt;ul&gt;</code> de ses ennemis, par nom.</li></ul>
<p>Si l'id n'existe pas (ou n'est pas donné) : seulement <code>&lt;p&gt;Héros introuvable&lt;/p&gt;</code>.</p>`,
  exemple: { avant: '<code>fiche.php?id=1</code> :', page: '<h1>Captain America</h1><p>Nom : Steve Rogers</p><p>Ville : Manhattan</p><ul><li>Red Skull</li><li>Thanos</li><li>Ultron</li></ul>' },
  depart: '<?php\nrequire_once \'bdd.php\';\n$req = $bdd->prepare(\'SELECT * FROM hero WHERE id = ?\');\n\n?>\n',
  solution: '<?php\nrequire_once \'bdd.php\';\n$req = $bdd->prepare(\'SELECT hero.*, ville.nom AS ville\n                      FROM hero LEFT JOIN ville ON ville.id = hero.ville_naissance\n                      WHERE hero.id = ?\');\n$req->execute([$_GET[\'id\'] ?? 0]);\n$hero = $req->fetch();\nif (!$hero) {\n    die(\'<p>Héros introuvable</p>\');\n}\n\n$req = $bdd->prepare(\'SELECT mechant.nom\n                      FROM mechant INNER JOIN ennemi ON ennemi.mechant_id = mechant.id\n                      WHERE ennemi.hero_id = ? ORDER BY mechant.nom\');\n$req->execute([$hero[\'id\']]);\n$ennemis = $req->fetchAll();\n?>\n<h1><?= htmlspecialchars($hero[\'surnom\']) ?></h1>\n<p>Nom : <?= htmlspecialchars($hero[\'vrai_prenom\'] . \' \' . $hero[\'vrai_nom\']) ?></p>\n<p>Ville : <?= htmlspecialchars($hero[\'ville\'] ?? \'\') ?></p>\n<ul>\n    <?php foreach ($ennemis as $ennemi) : ?>\n    <li><?= htmlspecialchars($ennemi[\'nom\']) ?></li>\n    <?php endforeach; ?>\n</ul>\n',
  indices: ['Deux requêtes : le héros (une ligne, <code>fetch()</code>), puis ses ennemis (plusieurs lignes, <code>fetchAll()</code>).', 'Pour avoir la ville en même temps : <code>LEFT JOIN ville ON ville.id = hero.ville_naissance</code>, et <code>ville.nom AS ville</code>. LEFT, car Groot n\'a pas de ville.', '<code>$req-&gt;execute([$_GET[\'id\'] ?? 0]); $hero = $req-&gt;fetch(); if (!$hero) { die(\'&lt;p&gt;Héros introuvable&lt;/p&gt;\'); }</code>'],
  explication: '<p>Avec <code>SELECT *</code> et une jointure, deux colonnes portent le nom <code>nom</code> ou <code>id</code> : la dernière écrase les autres dans le tableau. C\'est pour cela que la solution écrit <code>hero.*, ville.nom AS ville</code>.</p><p><code>htmlspecialchars(null)</code> déclenche un « Deprecated » depuis PHP 8.1, d\'où le <code>?? \'\'</code>.</p>',
  tests: [
    { nom: 'Captain America', requetes: [{ get: { id: '1' } }] }, { nom: 'Hulk', requetes: [{ get: { id: '3' } }] }, { nom: 'Groot, sans nom ni ville', requetes: [{ get: { id: '4' } }] },
    { nom: 'Héros inconnu', requetes: [{ get: { id: '99' } }] }, { nom: 'Sans id', requetes: [{}] }, { nom: 'Tentative d\'injection', requetes: [{ get: { id: '99 OR 1=1' } }] },
    { nom: 'Requête préparée', interdit: /(query|prepare)\s*\([^;]*\$_(GET|POST)/, message: 'La donnée du visiteur est collée dans la requête : utilise prepare avec un ? puis execute([...]).' },
  ],
});
P({
  id: 'pdo-ajout', diff: 3, fichier: 'ajout.php', titre: 'TP4 : ajouter un héros',
  consigne: R`<p>Formulaire en POST avec les champs <code>surnom</code>, <code>nom</code>, <code>prenom</code>, et une liste déroulante <code>ville</code> remplie depuis la table <code>ville</code> (triée par nom, <code>value</code> = l'id).</p>
<p>À l'envoi : ajoute le héros, puis redirige vers <code>liste.php</code>. Si le surnom est vide, n'ajoute rien et affiche <code>&lt;p&gt;Le surnom est obligatoire&lt;/p&gt;</code> au-dessus du formulaire.</p>`,
  exemple: { page: '<form><input name="surnom" placeholder="surnom"> <input name="nom" placeholder="nom"> <input name="prenom" placeholder="prenom"> <select><option>Caverne en Norvège</option><option>Colorado</option></select> <button>Ajouter</button></form>' },
  depart: '<?php\nrequire_once \'bdd.php\';\n$erreur = \'\';\n\n?>\n<form method="post">\n    <input type="text" name="surnom">\n    <input type="text" name="nom">\n    <input type="text" name="prenom">\n    <select name="ville">\n        \n    </select>\n    <button>Ajouter</button>\n</form>\n',
  solution: '<?php\nrequire_once \'bdd.php\';\n$erreur = \'\';\nif (isset($_POST[\'surnom\'])) {\n    if (trim($_POST[\'surnom\']) === \'\') {\n        $erreur = \'Le surnom est obligatoire\';\n    } else {\n        $req = $bdd->prepare(\'INSERT INTO hero (surnom, vrai_nom, vrai_prenom, ville_naissance)\n                              VALUES (:surnom, :nom, :prenom, :ville)\');\n        $req->execute([\n            \'surnom\' => trim($_POST[\'surnom\']),\n            \'nom\' => $_POST[\'nom\'],\n            \'prenom\' => $_POST[\'prenom\'],\n            \'ville\' => $_POST[\'ville\'],\n        ]);\n        header(\'Location: liste.php\');\n        exit;\n    }\n}\n$villes = $bdd->query(\'SELECT * FROM ville ORDER BY nom\')->fetchAll();\n?>\n<?php if ($erreur !== \'\') : ?>\n<p><?= $erreur ?></p>\n<?php endif; ?>\n<form method="post">\n    <input type="text" name="surnom">\n    <input type="text" name="nom">\n    <input type="text" name="prenom">\n    <select name="ville">\n        <?php foreach ($villes as $ville) : ?>\n        <option value="<?= $ville[\'id\'] ?>"><?= htmlspecialchars($ville[\'nom\']) ?></option>\n        <?php endforeach; ?>\n    </select>\n    <button>Ajouter</button>\n</form>\n',
  indices: ['Même schéma que toujours : <code>if (isset($_POST[\'surnom\'])) { … }</code> en haut, le formulaire en bas.', 'Les marqueurs : <code>VALUES (:surnom, :nom, :prenom, :ville)</code> et <code>execute([\'surnom\' =&gt; …, …])</code>, avec exactement les mêmes noms.', 'Pour le menu : une requête sur <code>ville</code>, puis une boucle d\'<code>&lt;option value="id"&gt;nom&lt;/option&gt;</code>.'],
  explication: '<p>Sans la redirection, recharger la page renverrait le formulaire et ajouterait le héros une deuxième fois. La liste déroulante garantit que la ville existe : la clé étrangère ne peut pas échouer par accident.</p><p>Erreur fréquente : « Invalid parameter number » = un marqueur oublié ou mal orthographié dans <code>execute</code>.</p>',
  tests: [
    { nom: 'Le formulaire', requetes: [{}] }, { nom: 'Ajouter Captain Marvel', requetes: [{ post: { surnom: 'Captain Marvel', nom: 'Danvers', prenom: 'Carol', ville: '7' } }] },
    { nom: 'Un nom avec apostrophe', requetes: [{ post: { surnom: 'Black Panther', nom: 'T\'Challa', prenom: '', ville: '9' } }] }, { nom: 'Surnom vide', requetes: [{ post: { surnom: '  ', nom: 'X', prenom: 'Y', ville: '1' } }] },
  ],
});
P({
  id: 'pdo-modif', diff: 4, fichier: 'modif.php', titre: 'TP4 : modifier un héros',
  consigne: R`<p><code>modif.php?id=2</code> affiche un formulaire <b>prérempli</b> avec les champs <code>surnom</code>, <code>nom</code>, <code>prenom</code> du héros. Le formulaire est envoyé en POST à la même adresse (l'id reste dans l'URL).</p>
<p>À l'envoi : met à jour la base, puis redirige vers <code>fiche.php?id=2</code>.</p>`,
  exemple: { avant: '<code>modif.php?id=2</code> :', page: '<form><input name="surnom" value="Iron Man"> <input name="nom" value="Stark"> <input name="prenom" value="Tony"> <button>Modifier</button></form>' },
  depart: '<?php\nrequire_once \'bdd.php\';\n\n?>\n<form method="post">\n    <input type="text" name="surnom" value="">\n    <input type="text" name="nom" value="">\n    <input type="text" name="prenom" value="">\n    <button>Modifier</button>\n</form>\n',
  solution: '<?php\nrequire_once \'bdd.php\';\nif (isset($_POST[\'surnom\'])) {\n    $req = $bdd->prepare(\'UPDATE hero SET surnom = :surnom, vrai_nom = :nom, vrai_prenom = :prenom WHERE id = :id\');\n    $req->execute([\n        \'surnom\' => $_POST[\'surnom\'],\n        \'nom\' => $_POST[\'nom\'],\n        \'prenom\' => $_POST[\'prenom\'],\n        \'id\' => $_GET[\'id\'],\n    ]);\n    header(\'Location: fiche.php?id=\' . $_GET[\'id\']);\n    exit;\n}\n$req = $bdd->prepare(\'SELECT * FROM hero WHERE id = ?\');\n$req->execute([$_GET[\'id\']]);\n$hero = $req->fetch();\n?>\n<form method="post">\n    <input type="text" name="surnom" value="<?= htmlspecialchars($hero[\'surnom\']) ?>">\n    <input type="text" name="nom" value="<?= htmlspecialchars($hero[\'vrai_nom\'] ?? \'\') ?>">\n    <input type="text" name="prenom" value="<?= htmlspecialchars($hero[\'vrai_prenom\'] ?? \'\') ?>">\n    <button>Modifier</button>\n</form>\n',
  indices: ['Deux moments : à l\'envoi (<code>$_POST</code>), un <code>UPDATE</code> ; à l\'affichage, un <code>SELECT</code> pour remplir les <code>value</code>.', 'Le <code>WHERE id = :id</code> est vital : sans lui, tous les héros s\'appelleraient pareil.', 'Remplir un champ : <code>value="&lt;?= htmlspecialchars($hero[\'surnom\']) ?&gt;"</code>. La redirection : <code>header(\'Location: fiche.php?id=\' . $_GET[\'id\']);</code>'],
  explication: '<p>Le traitement est placé <b>avant</b> la lecture : sinon, on lirait les anciennes valeurs. Les noms de champs du formulaire (<code>nom</code>) et les colonnes (<code>vrai_nom</code>) peuvent différer, c\'est <code>execute</code> qui fait le lien.</p>',
  tests: [
    { nom: 'Formulaire d\'Iron Man', requetes: [{ get: { id: '2' } }] }, { nom: 'Formulaire de Groot (valeurs NULL)', requetes: [{ get: { id: '4' } }] },
    { nom: 'Enregistrer', requetes: [{ get: { id: '2' }, post: { surnom: 'War "Machine"', nom: 'O\'Rhodes', prenom: 'James' } }, { get: { id: '2' } }] },
  ],
});
P({
  id: 'pdo-suppression', diff: 3, fichier: 'suppression.php', titre: 'TP4 : supprimer un héros',
  consigne: R`<p>La fiche contient un petit formulaire : un champ caché <code>id</code> et un bouton Supprimer, envoyés en POST à <code>suppression.php</code>. Écris cette page : elle supprime le héros <b>et ses ennemis</b>, puis redirige vers <code>liste.php</code>.</p>
<p>Si on l'ouvre directement (sans POST), elle redirige sans rien supprimer.</p>`,
  exemple: R`<p>POST <code>id=1</code> : les 3 lignes de <code>ennemi</code> de Captain America disparaissent, puis Captain America, puis redirection vers <code>liste.php</code>.</p>`,
  depart: '<?php\nrequire_once \'bdd.php\';\n\n',
  solution: '<?php\nrequire_once \'bdd.php\';\nif (isset($_POST[\'id\'])) {\n    $req = $bdd->prepare(\'DELETE FROM ennemi WHERE hero_id = ?\');\n    $req->execute([$_POST[\'id\']]);\n    $req = $bdd->prepare(\'DELETE FROM hero WHERE id = ?\');\n    $req->execute([$_POST[\'id\']]);\n}\nheader(\'Location: liste.php\');\nexit;\n',
  indices: ['Comme au niveau 8 : d\'abord la table <code>ennemi</code>, ensuite <code>hero</code>.', 'Deux <code>prepare</code> / <code>execute</code> à la suite, dans un <code>if (isset($_POST[\'id\']))</code>.', 'La redirection est <b>après</b> le <code>if</code> : elle a lieu dans tous les cas.'],
  explication: '<p>Pourquoi POST et pas un simple lien <code>suppression.php?id=1</code> ? Un robot d\'indexation qui suit tous les liens de ta page viderait ta base, et un visiteur pourrait supprimer un héros rien qu\'en chargeant une image piégée.</p>',
  tests: [{ nom: 'Supprimer Captain America', requetes: [{ post: { id: '1' } }] }, { nom: 'Supprimer Groot (sans ennemi)', requetes: [{ post: { id: '4' } }] }, { nom: 'Ouverture directe', requetes: [{}] }, { nom: 'Héros inconnu : rien ne change', requetes: [{ post: { id: '99' } }] },
    { nom: 'Requêtes préparées', interdit: /(query|prepare|exec)\s*\([^;]*\$_(GET|POST)/, message: 'La donnée du visiteur est collée dans la requête : utilise prepare avec un ? puis execute([...]).' }],
});
P({
  id: 'pdo-ennemi', diff: 4, fichier: 'ennemi.php', titre: 'TP4 : ajouter un ennemi',
  consigne: R`<p><code>ennemi.php?id=3</code> affiche une liste déroulante <code>mechant</code> avec <b>seulement les méchants qui ne sont pas déjà</b> ses ennemis, triés par nom (<code>value</code> = l'id).</p>
<p>À l'envoi : ajoute la ligne dans <code>ennemi</code> et redirige vers <code>fiche.php?id=3</code>.</p>`,
  exemple: { avant: 'Hulk combat déjà Ultron, il n\'est donc pas proposé :', page: '<form><select><option>Ego</option><option>Le Mandarin</option><option>Octopus</option><option>Red Skull</option><option>Thanos</option></select> <button>Ajouter</button></form>' },
  depart: '<?php\nrequire_once \'bdd.php\';\n\n?>\n<form method="post">\n    <select name="mechant">\n        \n    </select>\n    <button>Ajouter</button>\n</form>\n',
  solution: '<?php\nrequire_once \'bdd.php\';\nif (isset($_POST[\'mechant\'])) {\n    $req = $bdd->prepare(\'INSERT INTO ennemi (hero_id, mechant_id) VALUES (?, ?)\');\n    $req->execute([$_GET[\'id\'], $_POST[\'mechant\']]);\n    header(\'Location: fiche.php?id=\' . $_GET[\'id\']);\n    exit;\n}\n$req = $bdd->prepare(\'SELECT * FROM mechant\n                      WHERE id NOT IN (SELECT mechant_id FROM ennemi WHERE hero_id = ?)\n                      ORDER BY nom\');\n$req->execute([$_GET[\'id\']]);\n$mechants = $req->fetchAll();\n?>\n<form method="post">\n    <select name="mechant">\n        <?php foreach ($mechants as $mechant) : ?>\n        <option value="<?= $mechant[\'id\'] ?>"><?= htmlspecialchars($mechant[\'nom\']) ?></option>\n        <?php endforeach; ?>\n    </select>\n    <button>Ajouter</button>\n</form>\n',
  indices: ['La sous-requête « numéros de ses ennemis » : <code>SELECT mechant_id FROM ennemi WHERE hero_id = ?</code>', 'On veut les méchants dont l\'id n\'est <b>pas</b> dans ce résultat : <code>WHERE id NOT IN (…)</code>.', 'Avec deux <code>?</code>, l\'ordre du tableau d\'<code>execute</code> suit l\'ordre des points d\'interrogation : <code>[$_GET[\'id\'], $_POST[\'mechant\']]</code>.'],
  explication: '<p>Autre solution : récupérer les deux listes et filtrer en PHP avec <code>in_array</code>. Laisser la base trier est plus court et plus rapide. C\'est le même <code>NOT IN</code> qui permettra « les jeux que je n\'ai pas encore » dans la ludothèque.</p>',
  tests: [{ nom: 'Le menu de Hulk', requetes: [{ get: { id: '3' } }] }, { nom: 'Le menu de Groot', requetes: [{ get: { id: '4' } }] }, { nom: 'Ajouter Thanos à Hulk', requetes: [{ get: { id: '3' }, post: { mechant: '1' } }, { get: { id: '3' } }] }],
});
P({
  id: 'pdo-json', diff: 3, fichier: 'api.php', titre: 'Ajax : répondre en JSON', compare: 'exact',
  consigne: R`<p>Avec <b>Ajax</b>, le JavaScript d'une page demande des données au serveur <b>sans recharger la page</b>. Le PHP répond alors en <b>JSON</b>, pas en HTML.</p>
<p>Écris <code>api.php?q=man</code> : il renvoie en JSON les héros (<code>id</code> et <code>surnom</code>) dont le surnom contient le texte cherché, triés par surnom.</p>
<ol><li><code>header('Content-Type: application/json');</code></li><li>une requête préparée avec <code>LIKE ?</code> ;</li><li><code>fetchAll(PDO::FETCH_ASSOC)</code> (sans les colonnes numérotées) ;</li><li><code>echo json_encode($lignes);</code></li></ol>`,
  exemple: { avant: '<code>api.php?q=man</code> :', sortie: '[{"id":2,"surnom":"Iron Man"}]' },
  depart: '<?php\nrequire_once \'bdd.php\';\n$q = $_GET[\'q\'] ?? \'\';\n\n',
  solution: '<?php\nrequire_once \'bdd.php\';\n$q = $_GET[\'q\'] ?? \'\';\nheader(\'Content-Type: application/json\');\n$req = $bdd->prepare(\'SELECT id, surnom FROM hero WHERE surnom LIKE ? ORDER BY surnom\');\n$req->execute([\'%\' . $q . \'%\']);\necho json_encode($req->fetchAll(PDO::FETCH_ASSOC));\n',
  indices: ['Les <code>%</code> font partie de la <b>donnée</b>, pas de la requête : écris <code>LIKE ?</code>, jamais <code>LIKE \'%?%\'</code>.', '<code>$req-&gt;execute([\'%\' . $q . \'%\']);</code>', 'Par défaut PDO donne chaque valeur deux fois (<code>\'id\'</code> et <code>0</code>). <code>PDO::FETCH_ASSOC</code> ne garde que les noms.'],
  explication: '<p>Côté navigateur : <code>fetch(\'api.php?q=man\').then(r =&gt; r.json()).then(heros =&gt; …)</code>. Aucun autre texte ne doit être affiché par la page : un seul <code>echo</code> de trop et le JSON devient illisible pour le JavaScript.</p>',
  tests: [
    { nom: 'Recherche « man »', requetes: [{ get: { q: 'man' } }] }, { nom: 'Sans recherche : tout le monde', requetes: [{}] }, { nom: 'Aucun résultat', requetes: [{ get: { q: 'zzz' } }] },
    { nom: 'En-tête JSON', requis: /header\s*\(\s*['"]Content-Type\s*:\s*application\/json/i, message: 'Annonce le format avec header(\'Content-Type: application/json\').' },
  ],
});

/* ======================= Niveau 10 : examen, la ludothèque ======================= */
const LUDO = `CREATE TABLE utilisateur (id_utilisateur INT NOT NULL AUTO_INCREMENT, nom VARCHAR(255) NOT NULL, prenom VARCHAR(255) NOT NULL, pseudo VARCHAR(255) NOT NULL, mot_de_passe VARCHAR(500) NOT NULL, admin TINYINT(1) NOT NULL DEFAULT 0, PRIMARY KEY (id_utilisateur));
INSERT INTO utilisateur (nom, prenom, pseudo, mot_de_passe, admin) VALUES ('Test', 'Test', 'test', '$2y$10$LiIxtIh56DKKtnnjE40I2ulmmtUhepWCvtdN9ng/0wuu/dwkzuayi', 0), ('Admin', 'Admin', 'admin', '$2y$10$b7kYFRP8tAEsazs6USHoVuMreBgR7UyyjXMgwENPi6F3/GC7KXyeW', 1);
CREATE TABLE jeux (id_jeu INT NOT NULL AUTO_INCREMENT, nom VARCHAR(255) NOT NULL, age_min INT NOT NULL, PRIMARY KEY (id_jeu));
INSERT INTO jeux (nom, age_min) VALUES ('Dominion', 8), ('7 Wonders', 10), ('Parks', 10), ('Marvel Champions', 12);
CREATE TABLE type (id INT NOT NULL AUTO_INCREMENT, nom VARCHAR(255) NOT NULL, PRIMARY KEY (id));
INSERT INTO type (nom) VALUES ${TYPES7};
CREATE TABLE type_jeu (id_jeu INT NOT NULL, id_type INT NOT NULL, PRIMARY KEY (id_jeu, id_type), FOREIGN KEY (id_jeu) REFERENCES jeux (id_jeu), FOREIGN KEY (id_type) REFERENCES type (id));
INSERT INTO type_jeu (id_jeu, id_type) VALUES (1, 1), (1, 4), (2, 2), (2, 4), (3, 6);
CREATE TABLE ludotheque (id_utilisateur INT NOT NULL, id_jeu INT NOT NULL, PRIMARY KEY (id_utilisateur, id_jeu), FOREIGN KEY (id_utilisateur) REFERENCES utilisateur (id_utilisateur), FOREIGN KEY (id_jeu) REFERENCES jeux (id_jeu));
INSERT INTO ludotheque (id_utilisateur, id_jeu) VALUES (1, 1), (2, 1), (2, 3);`;
const FONCTIONS = `<?php
// $admin = 1 : la page est réservée aux administrateurs
function verifConnect($admin = 0) {
    if (!isset($_SESSION['pseudo'])) {
        header('Location: connexion.php');
        die;
    }
    if ($admin == 1 && $_SESSION['admin'] == 0) {
        header('Location: index.php');
        die;
    }
}
`;
const HEADER = `<?php
session_start();
ob_start(); // garde la page en mémoire : header() reste possible plus bas
require_once 'global/functions.php';
try {
    $bdd = new PDO('mysql:host=localhost;dbname=ctp_2025;charset=utf8', 'root', '',
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
} catch (Exception $e) {
    die('Erreur : ' . $e->getMessage());
}
?>
<html>
<body>
<nav><a href="jds_liste.php">Jeux</a> <a href="type_liste.php">Types</a></nav>
`;
const FOOTER = '</body>\n</html>\n';
const SITE = { 'global/header.php': HEADER, 'global/functions.php': FONCTIONS, 'global/footer.php': FOOTER };
const ADM = { id: 2, pseudo: 'admin', nom: 'Admin', prenom: 'Admin', admin: 1 }, TST = { id: 1, pseudo: 'test', nom: 'Test', prenom: 'Test', admin: 0 };
const L = (o) => X.push(Object.assign({ niveau: 9, type: 'php', mode: 'page', compare: 'page', sql: LUDO, base: 'ctp_2025', files: SITE }, o));
X.push({
  id: 'ludo-cours-quiz', niveau: 9, diff: 2, type: 'quiz', lang: 'php', titre: 'Questions de cours : RGPD, Git, FTP, MVC',
  consigne: R`<p>La fin du cours parle moins de code et plus de métier. Ces questions tombent facilement à l'examen.</p>`,
  questions: [
    { q: 'Que veut dire RGPD ?', choix: ['Registre Global des Pages Dynamiques', 'Règlement Général sur la Protection des Données', 'Règles de Gestion des Programmes Distribués'], bonne: 1, pourquoi: 'Règlement européen appliqué depuis le 25 mai 2018, qui concerne toute organisation traitant des données de personnes dans l\'Union européenne.' },
    { q: 'Lesquelles sont des données personnelles ?', choix: ['Une adresse e-mail', 'Une adresse IP', 'Le nombre de joueurs de Dominion', 'Un numéro de téléphone'], bonne: [0, 1, 3], pourquoi: 'Tout ce qui permet d\'identifier quelqu\'un, directement ou par recoupement.' },
    { q: 'Ton site demande la date de naissance pour s\'abonner à une newsletter. Quel principe ne respectes-tu pas ?', choix: ['La minimisation : ne collecter que le nécessaire', 'Le droit à l\'oubli', 'La pseudonymisation'], bonne: 0, pourquoi: 'Une adresse e-mail suffit pour une newsletter.' },
    { q: 'Quelle est l\'amende maximale prévue ?', choix: ['1 500 €', '20 000 € ou 1 % du chiffre d\'affaires', '20 millions d\'euros ou 4 % du chiffre d\'affaires mondial'], bonne: 2, pourquoi: 'Le plus élevé des deux montants.' },
    { q: 'À quoi sert le FTP ?', choix: ['À envoyer les fichiers du site sur le serveur', 'À chiffrer les mots de passe', 'À interroger la base'], bonne: 0, pourquoi: 'Avec un logiciel comme FileZilla. La base se transfère à part : export depuis phpMyAdmin, import chez l\'hébergeur, et on change les identifiants dans <code>bdd.php</code>.' },
    { q: 'Dans une architecture MVC, qui écrit les requêtes SQL ?', choix: ['La Vue', 'Le Contrôleur', 'Le Modèle'], bonne: 2, pourquoi: 'Modèle = données, Vue = HTML, Contrôleur = reçoit la demande et fait le lien. Symfony et Laravel sont organisés ainsi.' },
    { q: 'Quel est l\'intérêt principal de Git ?', choix: ['Accélérer le site', 'Garder l\'historique du code et travailler à plusieurs sans s\'écraser', 'Héberger la base de données'], bonne: 1, pourquoi: 'Chaque commit est une version à laquelle on peut revenir.' },
  ],
  indices: ['RGPD : pense aux droits de la personne (savoir, accepter, corriger, effacer).', 'Minimisation : demande-toi « en ai-je vraiment besoin ? ».', 'MVC : M comme données, V comme ce qu\'on voit, C comme celui qui commande.'],
  explication: '<p>Les droits à citer : transparence, consentement, accès et rectification, effacement (droit à l\'oubli). Les acteurs : le <b>responsable de traitement</b> décide, le <b>sous-traitant</b> exécute, le <b>DPO</b> veille au respect des règles.</p>',
});
L({
  id: 'ludo-verif', diff: 2, fichier: 'global/functions.php', titre: 'La fonction verifConnect', compare: 'texte',
  files: { 'page_membre.php': '<?php\nsession_start();\nrequire_once \'global/functions.php\';\nverifConnect();\necho \'Contenu réservé aux membres\';\n', 'page_admin.php': '<?php\nsession_start();\nrequire_once \'global/functions.php\';\nverifConnect(1);\necho \'Contenu réservé aux administrateurs\';\n' }, ouvrirFourni: true,
  consigne: R`<p>Écris dans <code>global/functions.php</code> la fonction <code>verifConnect($admin = 0)</code> appelée en haut de chaque page :</p>
<ul><li>personne n'est connecté (<code>$_SESSION['pseudo']</code> absent) : redirection vers <code>connexion.php</code> ;</li><li><code>$admin</code> vaut 1 et <code>$_SESSION['admin']</code> vaut 0 : redirection vers <code>index.php</code> ;</li><li>sinon, la fonction ne fait rien et la page continue.</li></ul>`,
  exemple: { code: 'verifConnect();   // il faut être connecté\nverifConnect(1);  // il faut être administrateur', lang: 'php', lbl: 'Utilisation' },
  depart: '<?php\nfunction verifConnect($admin = 0) {\n    \n}\n',
  solution: FONCTIONS,
  indices: ['Deux <code>if</code> à la suite, chacun avec <code>header(...)</code> puis <code>die;</code>.', 'Le premier : <code>if (!isset($_SESSION[\'pseudo\']))</code>.', 'Le second : <code>if ($admin == 1 && $_SESSION[\'admin\'] == 0)</code>.'],
  explication: '<p>Le paramètre par défaut permet d\'écrire simplement <code>verifConnect();</code> sur les pages ordinaires. <code>$_SESSION</code> est <b>superglobale</b> : elle est visible dans toutes les fonctions, contrairement à <code>$bdd</code>.</p>',
  tests: [
    { nom: 'Inconnu sur une page membre', requetes: [{ page: 'page_membre.php' }], verif: SANS_SUITE }, { nom: 'Inconnu sur une page admin', requetes: [{ page: 'page_admin.php' }], verif: SANS_SUITE },
    { nom: 'Membre', session: TST, requetes: [{ page: 'page_membre.php' }, { page: 'page_admin.php' }], verif: SANS_SUITE }, { nom: 'Administrateur', session: ADM, requetes: [{ page: 'page_membre.php' }, { page: 'page_admin.php' }] },
  ],
});
L({
  id: 'ludo-connexion', diff: 3, fichier: 'connexion.php', titre: 'Connexion avec mot de passe haché', tables: ['utilisateur'],
  consigne: R`<p>En base, le mot de passe n'est jamais en clair : on range son <b>empreinte</b> créée par <code>password_hash</code>. On ne peut pas la déchiffrer, seulement vérifier : <code>password_verify($tape, $empreinte)</code>.</p>
<p>À l'envoi du formulaire (<code>pseudo</code>, <code>password</code>) : cherche l'utilisateur par son pseudo. Si le mot de passe est bon, range dans la session <code>id</code> (l'id_utilisateur), <code>pseudo</code> et <code>admin</code>, puis redirige vers <code>index.php</code>. Sinon affiche <code>&lt;p&gt;Erreur lors de la connexion&lt;/p&gt;</code>.</p>
<p>Comptes de test : admin / admin et test / test.</p>`,
  exemple: { avant: 'Mauvais mot de passe :', page: '<p>Erreur lors de la connexion</p><form><input name="pseudo"> <input type="password" name="password"> <button>Connexion</button></form>' },
  depart: '<?php\nrequire_once \'global/header.php\';\n$message = \'\';\n\n?>\n<form method="post">\n    <input type="text" name="pseudo">\n    <input type="password" name="password">\n    <button>Connexion</button>\n</form>\n<?php\nrequire_once \'global/footer.php\';\n',
  solution: '<?php\nrequire_once \'global/header.php\';\n$message = \'\';\nif (isset($_POST[\'pseudo\'])) {\n    $req = $bdd->prepare(\'SELECT * FROM utilisateur WHERE pseudo = :pseudo\');\n    $req->execute([\'pseudo\' => $_POST[\'pseudo\']]);\n    $user = $req->fetch();\n    if ($user && password_verify($_POST[\'password\'], $user[\'mot_de_passe\'])) {\n        $_SESSION[\'id\'] = $user[\'id_utilisateur\'];\n        $_SESSION[\'pseudo\'] = $user[\'pseudo\'];\n        $_SESSION[\'admin\'] = $user[\'admin\'];\n        header(\'Location: index.php\');\n        die;\n    }\n    $message = \'Erreur lors de la connexion\';\n}\n?>\n<?php if ($message !== \'\') : ?>\n<p><?= $message ?></p>\n<?php endif; ?>\n<form method="post">\n    <input type="text" name="pseudo">\n    <input type="password" name="password">\n    <button>Connexion</button>\n</form>\n<?php\nrequire_once \'global/footer.php\';\n',
  indices: ['On ne cherche <b>pas</b> le mot de passe dans le <code>WHERE</code> : seulement le pseudo.', '<code>$user = $req-&gt;fetch();</code> vaut <code>false</code> si le pseudo n\'existe pas : teste-le avant de lire <code>$user[\'mot_de_passe\']</code>.', '<code>if ($user && password_verify($_POST[\'password\'], $user[\'mot_de_passe\'])) { … }</code>'],
  explication: '<p>Deux personnes avec le même mot de passe ont deux empreintes différentes, grâce au « sel » ajouté au hasard : c\'est pour cela qu\'on ne peut pas comparer avec <code>=</code> dans la requête.</p><p>Le code fourni au contrôle ne range pas l\'<code>id</code> dans la session. Ajoute-le : la partie 3 (la ludothèque) en a besoin.</p>',
  tests: [
    { nom: 'Le formulaire', requetes: [{}] }, { nom: 'Connexion de admin', requetes: [{ post: { pseudo: 'admin', password: 'admin' } }], verifSession: ['id', 'pseudo', 'admin'] }, { nom: 'Connexion de test', requetes: [{ post: { pseudo: 'test', password: 'test' } }], verifSession: ['id', 'pseudo', 'admin'] },
    { nom: 'Mauvais mot de passe', requetes: [{ post: { pseudo: 'admin', password: 'test' } }], verifSession: ['pseudo'] }, { nom: 'Pseudo inconnu', requetes: [{ post: { pseudo: 'thanos', password: 'admin' } }], verifSession: ['pseudo'] },
  ],
});
L({
  id: 'ludo-type-ajout', diff: 3, fichier: 'type_ajout.php', titre: 'Partie 1 : type_ajout.php', tables: ['type'],
  consigne: R`<p>Page <b>réservée aux administrateurs</b> : un formulaire POST avec un champ <code>nom</code>. À l'envoi, ajoute le type et redirige vers <code>type_liste.php</code>.</p>
<p>Le squelette de chaque page du site : <code>require_once 'global/header.php';</code>, <code>verifConnect(1);</code>, traitement, HTML, <code>require_once 'global/footer.php';</code>.</p>`,
  exemple: { page: '<h1>Ajouter un type</h1><form><input name="nom"> <button>Ajouter</button></form>' },
  depart: '<?php\nrequire_once \'global/header.php\';\n\n?>\n<h1>Ajouter un type</h1>\n\n<?php\nrequire_once \'global/footer.php\';\n',
  solution: '<?php\nrequire_once \'global/header.php\';\nverifConnect(1);\n\n// Ajout du type en base\nif (isset($_POST[\'nom\'])) {\n    $req = $bdd->prepare(\'INSERT INTO type (nom) VALUES (:nom)\');\n    $req->execute([\'nom\' => $_POST[\'nom\']]);\n    header(\'Location: type_liste.php\');\n    die;\n}\n?>\n<h1>Ajouter un type</h1>\n<form method="post">\n    <input type="text" name="nom" required>\n    <button>Ajouter</button>\n</form>\n<?php\nrequire_once \'global/footer.php\';\n',
  indices: ['<code>verifConnect(1);</code> juste après l\'en-tête.', 'Le traitement : <code>if (isset($_POST[\'nom\'])) { prepare, execute, header, die }</code>.', '<code>INSERT INTO type (nom) VALUES (:nom)</code> et <code>execute([\'nom\' =&gt; $_POST[\'nom\']])</code>.'],
  explication: '<p>Le sujet annonce que « tout code non commenté pourra être sanctionné » : une ligne de commentaire par bloc suffit.</p>',
  tests: [
    { nom: 'Non connecté', requetes: [{}] }, { nom: 'Simple utilisateur', session: TST, requetes: [{}, { post: { nom: 'Pirate' } }] },
    { nom: 'Le formulaire', session: ADM, requetes: [{}] }, { nom: 'Ajouter « Jeu d\'ambiance »', session: ADM, requetes: [{ post: { nom: 'Jeu d\'ambiance' } }] },
  ],
});
L({
  id: 'ludo-type-liste', diff: 4, fichier: 'type_liste.php', titre: 'Partie 1 : type_liste.php', tables: ['type', 'type_jeu'], liens: true,
  consigne: R`<p>Page administrateur qui liste les types par nom. Chaque ligne contient :</p>
<ul><li>le nom du type ;</li><li>un lien <code>Modifier</code> vers <code>type_modif.php?id=…</code> ;</li><li>un formulaire POST avec un champ caché <code>id</code> et un bouton <code>Supprimer</code>, traité par <b>cette même page</b>.</li></ul>
<p>Supprimer un type retire aussi ses associations dans <code>type_jeu</code>.</p>`,
  exemple: { avant: 'Extrait :', page: '<h1>Types</h1><table><tr><td>Cartes</td><td><a href="#">Modifier</a></td><td><button>Supprimer</button></td></tr><tr><td>Deck Building</td><td><a href="#">Modifier</a></td><td><button>Supprimer</button></td></tr></table>' },
  depart: '<?php\nrequire_once \'global/header.php\';\nverifConnect(1);\n\n// Demande de suppression d\'un type\n\n// Lecture des types\n\n?>\n<h1>Types</h1>\n<table>\n    \n</table>\n<?php\nrequire_once \'global/footer.php\';\n',
  solution: '<?php\nrequire_once \'global/header.php\';\nverifConnect(1);\n\n// Demande de suppression d\'un type\nif (isset($_POST[\'id\'])) {\n    $req = $bdd->prepare(\'DELETE FROM type_jeu WHERE id_type = ?\');\n    $req->execute([$_POST[\'id\']]);\n    $req = $bdd->prepare(\'DELETE FROM type WHERE id = ?\');\n    $req->execute([$_POST[\'id\']]);\n}\n\n// Lecture des types\n$types = $bdd->query(\'SELECT * FROM type ORDER BY nom\')->fetchAll();\n?>\n<h1>Types</h1>\n<table>\n    <?php foreach ($types as $type) : ?>\n    <tr>\n        <td><?= htmlspecialchars($type[\'nom\']) ?></td>\n        <td><a href="type_modif.php?id=<?= $type[\'id\'] ?>">Modifier</a></td>\n        <td>\n            <form method="post">\n                <input type="hidden" name="id" value="<?= $type[\'id\'] ?>">\n                <button>Supprimer</button>\n            </form>\n        </td>\n    </tr>\n    <?php endforeach; ?>\n</table>\n<?php\nrequire_once \'global/footer.php\';\n',
  indices: ['La suppression se fait <b>avant</b> la lecture, sinon la page affiche encore le type supprimé.', 'Un petit formulaire par ligne, avec <code>&lt;input type="hidden" name="id" value="…"&gt;</code>.', 'Deux <code>DELETE</code> : <code>type_jeu</code> d\'abord (clé étrangère), <code>type</code> ensuite.'],
  explication: '<p>Le champ caché transporte l\'id sans l\'afficher. C\'est la même structure que la page <code>jds_liste.php</code> fournie : la relire avant de commencer fait gagner dix minutes.</p>',
  tests: [{ nom: 'La liste', session: ADM, requetes: [{}] }, { nom: 'Supprimer Cartes (utilisé par 2 jeux)', session: ADM, requetes: [{ post: { id: '4' } }] }, { nom: 'Un membre ne peut rien supprimer', session: TST, requetes: [{ post: { id: '2' } }] }],
});
L({
  id: 'ludo-jds-ajout', diff: 5, fichier: 'jds_ajout.php', titre: 'Partie 2 : un jeu, plusieurs types', tables: ['jeux', 'type', 'type_jeu'],
  consigne: R`<p>Formulaire d'ajout d'un jeu (administrateur) : champs <code>nom</code> et <code>age</code>, puis <b>une case à cocher par type</b> de la base, nommée <code>types[]</code>, avec l'id du type en <code>value</code> et son nom à côté (triés par nom).</p>
<p>À l'envoi :</p><ol><li>ajoute le jeu dans <code>jeux</code> (<code>nom</code>, <code>age_min</code>) ;</li><li>récupère son numéro avec <code>$bdd-&gt;lastInsertId()</code> ;</li><li>ajoute une ligne dans <code>type_jeu</code> pour <b>chaque</b> case cochée (il peut n'y en avoir aucune) ;</li><li>redirige vers <code>jds_liste.php</code>.</li></ol>`,
  exemple: { page: '<h1>Ajouter un jeu</h1><form><input name="nom" placeholder="nom"> <input name="age" placeholder="age"><br><label><input type="checkbox"> Cartes</label> <label><input type="checkbox"> Deck Building</label> <label><input type="checkbox"> Draft</label><br><button>Ajouter</button></form>' },
  depart: '<?php\nrequire_once \'global/header.php\';\nverifConnect(1);\n\n?>\n<h1>Ajouter un jeu</h1>\n<form method="post">\n    <input type="text" name="nom">\n    <input type="number" name="age">\n    <!-- une case à cocher par type -->\n    <button>Ajouter</button>\n</form>\n<?php\nrequire_once \'global/footer.php\';\n',
  solution: '<?php\nrequire_once \'global/header.php\';\nverifConnect(1);\n\nif (isset($_POST[\'nom\'])) {\n    // Le jeu\n    $req = $bdd->prepare(\'INSERT INTO jeux (nom, age_min) VALUES (:nom, :age)\');\n    $req->execute([\'nom\' => $_POST[\'nom\'], \'age\' => $_POST[\'age\']]);\n    $idJeu = $bdd->lastInsertId();\n\n    // Ses types : une ligne par case cochée\n    $req = $bdd->prepare(\'INSERT INTO type_jeu (id_jeu, id_type) VALUES (?, ?)\');\n    foreach ($_POST[\'types\'] ?? [] as $idType) {\n        $req->execute([$idJeu, $idType]);\n    }\n    header(\'Location: jds_liste.php\');\n    die;\n}\n$types = $bdd->query(\'SELECT * FROM type ORDER BY nom\')->fetchAll();\n?>\n<h1>Ajouter un jeu</h1>\n<form method="post">\n    <input type="text" name="nom">\n    <input type="number" name="age">\n    <?php foreach ($types as $type) : ?>\n    <label>\n        <input type="checkbox" name="types[]" value="<?= $type[\'id\'] ?>">\n        <?= htmlspecialchars($type[\'nom\']) ?>\n    </label>\n    <?php endforeach; ?>\n    <button>Ajouter</button>\n</form>\n<?php\nrequire_once \'global/footer.php\';\n',
  indices: ['Commence par le formulaire : lis les types, puis une boucle de <code>&lt;input type="checkbox" name="types[]" value="…"&gt;</code>.', '<code>$_POST[\'types\']</code> est un tableau d\'id, ou n\'existe pas du tout : <code>foreach ($_POST[\'types\'] ?? [] as $idType)</code>.', '<code>lastInsertId()</code> s\'appelle juste après l\'<code>INSERT</code> du jeu. Prépare la requête <code>type_jeu</code> une fois, exécute-la dans la boucle.'],
  explication: '<p>Voilà l\'intérêt de préparer une requête : une seule préparation, plusieurs exécutions.</p><p>Dans la base du contrôle, la colonne <code>jeux.type</code> est obligatoire et sans valeur par défaut. Si tu ne la remplis plus, l\'insertion échoue (« Field \'type\' doesn\'t have a default value ») : supprime-la avec <code>ALTER TABLE jeux DROP COLUMN type;</code> une fois <code>type_jeu</code> remplie.</p>',
  tests: [
    { nom: 'Le formulaire', session: ADM, requetes: [{}] }, { nom: 'Un jeu avec 2 types', session: ADM, requetes: [{ post: { nom: 'Les Ruines Perdues de Narak', age: '12', types: ['1', '6'] } }] },
    { nom: 'Un jeu sans type', session: ADM, requetes: [{ post: { nom: 'Puissance 4', age: '6' } }] }, { nom: 'Simple utilisateur', session: TST, requetes: [{ post: { nom: 'Pirate', age: '1', types: ['1'] } }] },
  ],
});
L({
  id: 'ludo-jds-liste', diff: 4, fichier: 'jds_liste.php', titre: 'Partie 2 : afficher les types de chaque jeu', tables: ['jeux', 'type', 'type_jeu'],
  consigne: R`<p>Pour tout utilisateur connecté, affiche les jeux par nom. Pour chacun : <code>&lt;h4&gt;</code> avec le nom, puis <code>&lt;p&gt;Types : Cartes, Deck Building&lt;/p&gt;</code>, les types étant triés par nom et séparés par une virgule et un espace. Sans type : <code>&lt;p&gt;Types : aucun&lt;/p&gt;</code>.</p>
<p>Deux méthodes : une deuxième requête préparée <b>dans la boucle</b> des jeux, ou une seule requête avec <code>GROUP_CONCAT(type.nom ORDER BY type.nom SEPARATOR ', ')</code>.</p>`,
  exemple: { page: '<h4>7 Wonders</h4><p>Types : Cartes, Draft</p><h4>Dominion</h4><p>Types : Cartes, Deck Building</p><h4>Marvel Champions</h4><p>Types : aucun</p><h4>Parks</h4><p>Types : Ouvriers</p>' },
  depart: '<?php\nrequire_once \'global/header.php\';\nverifConnect();\n$jeux = $bdd->query(\'SELECT * FROM jeux ORDER BY nom\')->fetchAll();\n\n?>\n\n<?php\nrequire_once \'global/footer.php\';\n',
  solution: '<?php\nrequire_once \'global/header.php\';\nverifConnect();\n$jeux = $bdd->query(\'SELECT * FROM jeux ORDER BY nom\')->fetchAll();\n\n// Les types d\'un jeu : préparée une fois, exécutée pour chaque jeu\n$req = $bdd->prepare(\'SELECT type.nom FROM type\n                      INNER JOIN type_jeu ON type_jeu.id_type = type.id\n                      WHERE type_jeu.id_jeu = ? ORDER BY type.nom\');\nforeach ($jeux as $jeu) {\n    $req->execute([$jeu[\'id_jeu\']]);\n    $noms = $req->fetchAll(PDO::FETCH_COLUMN);\n    ?>\n    <h4><?= htmlspecialchars($jeu[\'nom\']) ?></h4>\n    <p>Types : <?= $noms ? htmlspecialchars(implode(\', \', $noms)) : \'aucun\' ?></p>\n    <?php\n}\nrequire_once \'global/footer.php\';\n',
  indices: ['Pour un jeu, ses types s\'obtiennent en joignant <code>type_jeu</code> et <code>type</code>, avec <code>WHERE type_jeu.id_jeu = ?</code>.', '<code>fetchAll(PDO::FETCH_COLUMN)</code> donne directement un tableau de noms ; <code>implode(\', \', $noms)</code> les colle.', 'Pour « aucun » : un tableau vide est faux, donc <code>$noms ? implode(\', \', $noms) : \'aucun\'</code>.'],
  explication: '<p>Version en une requête : <code>SELECT jeux.*, GROUP_CONCAT(type.nom ORDER BY type.nom SEPARATOR \', \') AS types FROM jeux LEFT JOIN type_jeu ON type_jeu.id_jeu = jeux.id_jeu LEFT JOIN type ON type.id = type_jeu.id_type GROUP BY jeux.id_jeu ORDER BY jeux.nom</code>. Plus rapide quand il y a beaucoup de jeux, et le LEFT JOIN garde ceux sans type.</p>',
  tests: [{ nom: 'La liste', session: TST, requetes: [{}] }, { nom: 'Non connecté', requetes: [{}] }, { nom: 'Marvel Champions reçoit un type', session: TST, sql: LUDO.replace('(3, 6);', '(3, 6), (4, 4);'), requetes: [{}] }],
});
L({
  id: 'ludo-jds-modif', diff: 5, fichier: 'jds_modif.php', titre: 'Partie 2 : modifier avec présélection', tables: ['jeux', 'type', 'type_jeu'],
  consigne: R`<p><code>jds_modif.php?id=1</code> (administrateur) : formulaire prérempli avec <code>nom</code> et les cases <code>types[]</code>, celles du jeu étant <b>déjà cochées</b> (attribut <code>checked</code>).</p>
<p>À l'envoi : met à jour le nom, <b>remplace</b> les types du jeu par les cases cochées, puis redirige vers <code>jds_liste.php</code>.</p>`,
  exemple: { avant: 'Dominion a les types Cartes et Deck Building :', page: '<h1>Modifier un jeu</h1><form><input name="nom" value="Dominion"><br><label><input type="checkbox" checked> Cartes</label> <label><input type="checkbox" checked> Deck Building</label> <label><input type="checkbox"> Draft</label><br><button>Enregistrer</button></form>' },
  depart: '<?php\nrequire_once \'global/header.php\';\nverifConnect(1);\n\n?>\n<h1>Modifier un jeu</h1>\n<form method="post">\n    <input type="text" name="nom" value="">\n    \n    <button>Enregistrer</button>\n</form>\n<?php\nrequire_once \'global/footer.php\';\n',
  solution: '<?php\nrequire_once \'global/header.php\';\nverifConnect(1);\n$id = $_GET[\'id\'];\n\nif (isset($_POST[\'nom\'])) {\n    $req = $bdd->prepare(\'UPDATE jeux SET nom = ? WHERE id_jeu = ?\');\n    $req->execute([$_POST[\'nom\'], $id]);\n    // On efface tous les anciens types, puis on remet ceux qui sont cochés\n    $req = $bdd->prepare(\'DELETE FROM type_jeu WHERE id_jeu = ?\');\n    $req->execute([$id]);\n    $req = $bdd->prepare(\'INSERT INTO type_jeu (id_jeu, id_type) VALUES (?, ?)\');\n    foreach ($_POST[\'types\'] ?? [] as $idType) {\n        $req->execute([$id, $idType]);\n    }\n    header(\'Location: jds_liste.php\');\n    die;\n}\n\n// Le jeu, tous les types, et les id des types du jeu\n$req = $bdd->prepare(\'SELECT * FROM jeux WHERE id_jeu = ?\');\n$req->execute([$id]);\n$jeu = $req->fetch();\n$types = $bdd->query(\'SELECT * FROM type ORDER BY nom\')->fetchAll();\n$req = $bdd->prepare(\'SELECT id_type FROM type_jeu WHERE id_jeu = ?\');\n$req->execute([$id]);\n$mesTypes = $req->fetchAll(PDO::FETCH_COLUMN);\n?>\n<h1>Modifier un jeu</h1>\n<form method="post">\n    <input type="text" name="nom" value="<?= htmlspecialchars($jeu[\'nom\']) ?>">\n    <?php foreach ($types as $type) : ?>\n    <label>\n        <input type="checkbox" name="types[]" value="<?= $type[\'id\'] ?>" <?= in_array($type[\'id\'], $mesTypes) ? \'checked\' : \'\' ?>>\n        <?= htmlspecialchars($type[\'nom\']) ?>\n    </label>\n    <?php endforeach; ?>\n    <button>Enregistrer</button>\n</form>\n<?php\nrequire_once \'global/footer.php\';\n',
  indices: ['Il te faut trois lectures : le jeu, tous les types, et les numéros des types du jeu (<code>SELECT id_type FROM type_jeu WHERE id_jeu = ?</code>).', 'Pour chaque case : <code>in_array($type[\'id\'], $mesTypes) ? \'checked\' : \'\'</code>.', 'Pour enregistrer, le plus simple : supprimer toutes les lignes de <code>type_jeu</code> du jeu, puis réinsérer les cases cochées.'],
  explication: '<p>« Tout effacer puis remettre » évite de calculer les différences. Dans un vrai site, on entourerait ces requêtes d\'une <b>transaction</b> (<code>$bdd-&gt;beginTransaction()</code> … <code>commit()</code>) pour ne jamais rester à moitié modifié si une erreur survient.</p><p><code>PDO::FETCH_COLUMN</code> donne un tableau simple <code>[1, 4]</code>, ce qu\'attend <code>in_array</code>.</p>',
  tests: [
    { nom: 'Formulaire de Dominion', session: ADM, requetes: [{ get: { id: '1' } }] }, { nom: 'Formulaire d\'un jeu sans type', session: ADM, requetes: [{ get: { id: '4' } }] },
    { nom: 'Changer les types', session: ADM, requetes: [{ get: { id: '1' }, post: { nom: 'Dominion 2', types: ['4', '7'] } }, { get: { id: '1' } }] }, { nom: 'Tout décocher', session: ADM, requetes: [{ get: { id: '2' }, post: { nom: '7 Wonders' } }, { get: { id: '2' } }] },
  ],
});
L({
  id: 'ludo-ludotheque', diff: 5, fichier: 'ma_ludo.php', titre: 'Partie 3 : ma ludothèque', tables: ['jeux', 'ludotheque'],
  consigne: R`<p>Pour <b>tout utilisateur connecté</b> (son numéro est dans <code>$_SESSION['id']</code>), affiche chaque jeu par nom, dans un <code>&lt;li&gt;</code>, avec un petit formulaire POST : un champ caché <code>id_jeu</code> et un bouton</p>
<ul><li><code>Retirer de ma ludothèque</code> si le jeu est déjà dans <code>ludotheque</code> pour cet utilisateur ;</li><li><code>Ajouter à ma ludothèque</code> sinon.</li></ul>
<p>Un clic ajoute ou retire le jeu, selon son état actuel, puis la page se réaffiche à jour (sans redirection).</p>`,
  exemple: { avant: 'L\'utilisateur test ne possède que Dominion :', page: '<ul><li>7 Wonders <button>Ajouter à ma ludothèque</button></li><li>Dominion <button>Retirer de ma ludothèque</button></li><li>Marvel Champions <button>Ajouter à ma ludothèque</button></li><li>Parks <button>Ajouter à ma ludothèque</button></li></ul>' },
  depart: '<?php\nrequire_once \'global/header.php\';\nverifConnect();\n$moi = $_SESSION[\'id\'];\n\n?>\n<ul>\n    \n</ul>\n<?php\nrequire_once \'global/footer.php\';\n',
  solution: '<?php\nrequire_once \'global/header.php\';\nverifConnect();\n$moi = $_SESSION[\'id\'];\n\n// Les numéros des jeux que je possède\nfunction mesJeux($bdd, $moi) {\n    $req = $bdd->prepare(\'SELECT id_jeu FROM ludotheque WHERE id_utilisateur = ?\');\n    $req->execute([$moi]);\n    return $req->fetchAll(PDO::FETCH_COLUMN);\n}\n\n// Clic sur un bouton : on inverse l\'état\nif (isset($_POST[\'id_jeu\'])) {\n    if (in_array($_POST[\'id_jeu\'], mesJeux($bdd, $moi))) {\n        $req = $bdd->prepare(\'DELETE FROM ludotheque WHERE id_utilisateur = ? AND id_jeu = ?\');\n    } else {\n        $req = $bdd->prepare(\'INSERT INTO ludotheque (id_utilisateur, id_jeu) VALUES (?, ?)\');\n    }\n    $req->execute([$moi, $_POST[\'id_jeu\']]);\n}\n\n$miens = mesJeux($bdd, $moi);\n$jeux = $bdd->query(\'SELECT * FROM jeux ORDER BY nom\')->fetchAll();\n?>\n<ul>\n    <?php foreach ($jeux as $jeu) : ?>\n    <li><?= htmlspecialchars($jeu[\'nom\']) ?>\n        <form method="post">\n            <input type="hidden" name="id_jeu" value="<?= $jeu[\'id_jeu\'] ?>">\n            <button><?= in_array($jeu[\'id_jeu\'], $miens) ? \'Retirer de ma ludothèque\' : \'Ajouter à ma ludothèque\' ?></button>\n        </form>\n    </li>\n    <?php endforeach; ?>\n</ul>\n<?php\nrequire_once \'global/footer.php\';\n',
  indices: ['D\'abord l\'affichage : la liste des jeux, et la liste de <b>mes</b> id (<code>SELECT id_jeu FROM ludotheque WHERE id_utilisateur = ?</code>). <code>in_array</code> choisit le texte du bouton.', 'Ensuite le clic : si l\'id reçu est dans mes jeux, <code>DELETE</code>, sinon <code>INSERT</code>. Les deux requêtes attendent les mêmes deux valeurs.', 'Le <code>DELETE</code> doit filtrer sur <b>les deux</b> colonnes : sans <code>id_utilisateur</code>, tu retirerais le jeu à tout le monde.'],
  explication: '<p>L\'identité vient de la <b>session</b>, jamais d\'un champ du formulaire : sinon, un utilisateur pourrait modifier la ludothèque d\'un autre en changeant un nombre dans la page.</p><p>Écrire une fonction <code>mesJeux</code> évite de recopier la requête, car il faut relire la liste après la modification.</p>',
  tests: [
    { nom: 'La page de test', session: TST, requetes: [{}] }, { nom: 'Ajouter Parks', session: TST, requetes: [{ post: { id_jeu: '3' } }] }, { nom: 'Retirer Dominion (sans toucher à admin)', session: TST, requetes: [{ post: { id_jeu: '1' } }] },
    { nom: 'Retirer puis remettre', session: ADM, requetes: [{ post: { id_jeu: '3' } }, { post: { id_jeu: '3' } }, {}] }, { nom: 'Non connecté', requetes: [{ post: { id_jeu: '2' } }] },
  ],
});
})(typeof window !== 'undefined' ? window : globalThis);
