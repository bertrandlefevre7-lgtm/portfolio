# Portfolio aérien — Bertrand Lefèvre

Site autonome en une page : on pilote son zeppelin au-dessus des nuages et on monte à bord de trois autres (VIDEO, GRAPHIC DESIGN, CONTACT).

## Lancer

```bash
cd ~/portefolio/portfolio-aerien
python3 -m http.server 8081
# → http://localhost:8081
```

Un serveur est nécessaire (les modules JS ne se chargent pas en `file://`).

## Commandes

| Touche | Action |
|---|---|
| (rien) | le zeppelin avance tout seul, à vitesse de croisière lente (11) ; départ à 200 m d'altitude, au-dessus des tours |
| Maj (⇧, maintenir) | marche arrière — en cas de collision, un badge rouge « Maj ⇧ Marche arrière » clignote en haut au centre (vert quand Maj est maintenue) |
| ↑ / ↓ | monter / descendre |
| Espace (maintenir) | boost : vitesse max ×1,9, flammes du réacteur arrière, champ de vision élargi, grondement |
| ← / → | tourner |
| Tab | revenir à la carte des cieux (ou clic sur l'écran radar au centre du pupitre) |
| (toucher) | toucher un autre zeppelin fait monter à bord automatiquement |
| E | redescendre dans mon zeppelin (on ressort à côté, nez vers l'extérieur ; pas de remontée tant qu'on ne s'est pas éloigné) |
| Entrée | « vue extérieure » depuis la cabine, « vue cabine » depuis l'extérieur |
| R | radio rétro : bruit d'allumage d'un poste AM (clac, lampes qui chauffent, balayage du cadran), puis la playlist Spotify (18M9TnlQflRcPhq1u6TQKw) avec un grésillement de vieux poste par-dessus |
| L | phares avant de mon zeppelin (allumés au démarrage) |
| glisser | regarder autour |

Pas de tutoriel : la cabine reprend le visuel `z-cabin` (verrière en grille, leviers SPEED et ALTITUDE à gauche, barre au centre, console à cadrans vitesse, altimètre et boussole, interrupteur des phares (L) et radio rétro à droite, boutons à facettes rouge et bleu). Chaque commande a son organe, cliquable, avec sa touche gravée sur une plaque : levier SPEED (haut = Espace boost, bas = Maj reculer), levier ALTITUDE (haut = ↑ monter, bas = ↓ descendre), bouton champignon orange (Espace : boost), barre (moitié gauche / droite = ← →), bouton rouge (E : descendre d'un autre zeppelin ; en vol sa plaque rappelle « contact = à bord »), bouton bleu (Entrée : vue extérieure), radio (R). En vue extérieure, un panneau « Commandes » en bas à gauche reprend toutes les commandes.

## Fichiers

```
index.html       la scène (Three.js via CDN), l'interface et le contenu des cabines
js/projects.js   les projets ← le seul fichier à éditer pour le contenu
assets/          images de couverture (champ `cover` d'un projet)
```

Classement : un projet va dans **VIDEO** si son type contient motion / court / animé / vidéo / film, sinon dans **GRAPHIC DESIGN**. Pour forcer : `category: 'video'` ou `category: 'graphic'`.

Email et réseaux : constante `MAIL` et liens dans `CONTENT.contact` (index.html).

## Mise en ligne

Le dossier est statique : GitHub Pages, Netlify ou Cloudflare Pages tel quel.


## Cabine VIDEO — télévisions

Dans la cabine du zeppelin rouge, 6 télévisions rétro en 3D (5 horizontales, 1 verticale) sont fixées dans le cockpit : 2 suspendues au plafond (rail + tiges), 2 sur panneaux muraux à gauche, la verticale sur panneau mural à droite, 1 petite posée sur la console du tableau de bord. Les écrans diffusent les vidéos en boucle, sans le son. Survol : neige, image qui saute, couleurs qui dérivent + grésillement. Clic sur l'écran : la télé s'ouvre en grand, s'allume comme un tube cathodique et la vidéo se lance avec le son (Échap ou clic à côté pour fermer ; la radio se coupe pendant la vidéo puis reprend).

Les vidéos se règlent dans `js/projects.js`, tableau `videos` : `title`, `type`, `year`, `src`, `poster` optionnel, `vertical: true` pour la télé verticale. Mettre les fichiers dans `assets/videos/` (même domaine que le site : ils servent de texture WebGL). Les deux vidéos actuelles (`exemple-*.mp4`, MDN, CC0) sont des exemples à remplacer.

## Cabine GRAPHIC DESIGN — télévisions

Dans la cabine du zeppelin bleu, 9 télévisions rétro en 3D (7 horizontales, 2 verticales) : 2 suspendues au plafond et 2 accrochées juste en dessous, 1 en haut de chaque mur, 1 verticale en bas de chaque mur, 1 petite sur la console. Survol : neige + grésillement. Clic : le visuel s'affiche en plein écran, à la plus grande taille possible, aux proportions de l'image (Échap pour fermer).

Les images se règlent dans `js/projects.js`, tableau `graphics` : `title`, `type`, `year`, `src` (ex. `assets/visuels/affiche.jpg`), `vertical: true` pour les deux télés verticales. Tant que `src` est vide, la télé affiche une mire « Visuel n · image à venir ».

## Ambiance : vent de nuit

Radio éteinte, on entend le vent (souffle grave + sifflement dans les haubans, par rafales lentes, plus fort quand on va vite). Il se tait quand la radio ou une vidéo joue. Les rafales sont visibles : de fins filets blancs très transparents défilent dans le sens du vent, synchronisés avec le son. Réglages : `WIND_DIR`, `WIND_N` et la fonction `gust` dans `index.html`. Le son démarre au premier clic ou à la première touche (règle des navigateurs).

## Accueil : carte des cieux

Au lancement, vue en surplomb des 4 dirigeables façon carte schématisée (grille, rose des vents, routes pointillées) : pastilles colorées autour de chaque modèle avec son nom — VIDEO (rouge), GRAPHIC DESIGN (bleu), CONTACT (mauve), TAKE A RIDE (jaune, son propre zeppelin). Clic sur une pastille : chute libre de 2,4 s jusque dans la cabine choisie (son de chute + petit choc à l'arrivée). Tab, en vol ou dans une cabine, ou clic sur l'écran radar numérique au centre du pupitre (dans chaque zeppelin : carte vue du dessus, balayage, échos des 4 dirigeables, « vous » clignote) : retour à la carte. Réglages : `MAP_DEST`, `MAP_POS`, `FALL_DUR` dans `index.html`.

## Décor : cité steampunk très dense sur pitons rocheux (`js/town.js`)
Dix blocs rocheux aux falaises verticales en colonnes (cellules de Voronoï séparées par des gouffres de largeur inégale),
de hauteurs volontairement très différentes, certains avec une terrasse haute. Bâti très serré en rangées le long des bords
(maisons à colombages étroites et hautes à encorbellements et lucarnes, tours effilées à flèches, ateliers à sheds, usines
à cheminées), deux tours d'horloge exagérées (cadrans sur 4 faces, à l'heure réelle), tuyaux de cuivre qui enjambent les
rues, engrenages, grues qui pendent leur charge au-dessus du vide, monte-charges sur échafaudages le long des parois, trois
cascades (dont une avec roue à aubes). Entre chaque paire de blocs voisins : viaduc de pierre à arches ou pont en treillis,
second pont métallique, passerelles suspendues en bois plus bas sur les parois. Montagnes enneigées basse-poly tout autour.
CONTACT et GRAPHIC DESIGN sont amarrés au-dessus de deux aiguilles rocheuses, VIDEO flotte à l'est.
Collisions calquées sur la géométrie (`town.resolve`) : boîtes = boîtes orientées exactes ; cylindres, cônes et flèches = polyèdres
convexes à n pans (un plan par face) ; sheds, pignons, dômes = polyèdres convexes tirés de leurs triangles ; falaises, murs de
terrasse, aiguilles et montagnes = leur vraie surface triangulée (rayon horizontal contre les triangles voisins). La coque de mon
zeppelin (≈ 280 points, grille 0,8) en est dégagée à chaque image, avec freinage contre l'obstacle.
Après modification de `js/town.js`, incrémenter `?v=` dans son `import` (index.html) pour éviter le cache du navigateur.
