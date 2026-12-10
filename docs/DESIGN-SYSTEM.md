# Épicadémie — système graphique

Direction artistique : planches « Épicadémie » (novembre 2026). Jeu cartoon pour tablette, violet, orange et crème
dominants, contours épais, relief franc. Les illustrations sont générées avec ChatGPT Images (voir
[ASSETS-CHATGPT.md](ASSETS-CHATGPT.md)) puis importées par script.

## Arborescence

```
apps/web/
├── assets-src/originals/     PNG livrés par ChatGPT (jamais modifiés, hors image Docker)
│   └── sheets/               planches en grille, découpées à l'import
├── assets-src/chatgpt/       planches livrées hors catalogue (ordre ou contenu différents), gardées telles quelles
├── public/assets/            images servies : WebP finaux + SVG provisoires
│   ├── branding/  characters/{alex,zoe,leo,mia,questy}/  bosses/{maths,physics,biology,french,history,general,minions}/
│   ├── weapons/  projectiles/  icons/{navigation,resources,status,subjects,tools,modes,items}/
│   ├── hud/{frames,buttons,tiles}/  rewards/{medals,chests,collectibles}/
│   └── environments/{backgrounds,tiles,props}/  effects/{impacts,particles,transitions}/
├── scripts/assets/
│   ├── build.ts      SVG provisoires (générés en code, palette imposée) → `pnpm --filter @epicademie/web assets:svg`
│   ├── plan.ts       arborescence + guide ChatGPT + liste des images livrées → `assets:plan`
│   ├── import.ts     import des PNG → WebP détourés → `assets:import [--force] [filtre]`
│   ├── cut.ts        planche hors catalogue → originaux individuels → `assets:cut <png> 3x3 <chemin|-> …`
│   └── image.ts      détourage magenta, découpe en grille, contrôles (testé)
└── src/design/
    ├── palette.ts            couleurs (source unique)
    ├── tokens.css            variables CSS : palette, sémantique (thème violet lumineux unique), contours, rayons, ombres, icônes, durées
    ├── assets.ts             catalogue : 327 images prévues (type, taille, prompt, priorité, remplaçant) + manifeste
    ├── assets.generated.ts   SVG provisoires (généré)
    ├── assets.available.ts   images finales présentes (généré)
    ├── motion.ts             ressorts, apparitions, mouvements par état de personnage
    ├── skin.ts               habillage 9 parts (border-image) des cadres et boutons livrés
    └── heroes.ts             couleur de carte de chaque héros
```

## Cycle d'un asset

1. Le catalogue (`src/design/assets.ts`) décrit l'asset : chemin final, type (taille de génération et finale, cadrage),
   prompt, priorité, remplaçant SVG éventuel.
2. `assets:plan` régénère `docs/ASSETS-CHATGPT.md` et crée les dossiers.
3. L'image générée est déposée dans `assets-src/originals/<chemin>.png` (ou `sheets/<planche>.png`).
4. `assets:import` :
   - retire le fond magenta par remplissage depuis les bords, ce qui épargne le violet et le rose du sujet ;
   - adoucit et dé-magentise les bords ;
   - découpe les planches : chaque forme est rattachée à la case de la grille qui contient son centre
     (un élément qui déborde n'est ni coupé ni mêlé au voisin) ;
   - un original individuel est prioritaire sur la case de planche correspondante ;
   - recadre les icônes ;
   - convertit en WebP aux dimensions finales ;
   - vérifie les coins transparents, l'absence de reste magenta et la présence de transparence ;
   - met à jour `assets.available.ts`.
5. `assetSrc(id)` sert l'image finale. Avant son arrivée, il sert le SVG provisoire ; à défaut, il renvoie `null` et le composant s'adapte.

Statuts du manifeste : **disponible** (WebP présent), **provisoire** (SVG de remplacement), **manquant** (rien).
La page `/dev/assets` (développement uniquement, absente du build) affiche tous les composants et le catalogue par
catégorie et par statut.

Planche livrée dans un autre ordre ou avec d'autres objets : la ranger dans `assets-src/chatgpt/`, puis
`assets:cut` attribue chaque case utile à un chemin du catalogue (`-` pour ignorer), avant `assets:import`.

Flamme de la série de feu (planche du client de 8 images, 4 × 2, hors catalogue : rien à générer) : original
`assets-src/originals/effects/flame/flamme-sprites-4x2.png`, découpé en bande par
`pnpm --filter @epicademie/web assets:flame` vers `public/assets/effects/flame/strip.webp` (images recalées sur leur
base). Les originaux des flammes précédentes sont conservés, plus utilisés.

Coupes des paliers : plus affichées comme récompense (décision client, ticket pilotage #178) — un chapitre montre
sa médaille (`MedalBadge`) et une matière sa relique (`SubjectIcon`, `useRelicProgress`, colorée par les éclats des
boss du Mode Histoire), y compris au bout du chemin des chapitres comme titre de la matière et dans l'écran de fête
du titre. Seule utilisation restante : le trophée de chaque matière, pastille posée sur sa tuile du parcours
(`SubjectTrophyBadge`, coupe du palier gagné, grisée « pas encore » sinon), découpée depuis l'original de la planche
(`assets-src/originals/rewards/cups/planche-coupes.png`) vers `public/assets/rewards/cups/<palier>.webp` par
`pnpm --filter @epicademie/web assets:cups`.

Contours d'avatar (titre de classe, planche du client hors catalogue, déjà transparente) : original
`assets-src/originals/rewards/frames/planche-contours.png` (seule la colonne de droite sert : base, bronze, argent,
or, diamant), découpé vers `public/assets/rewards/frames/` par `pnpm --filter @epicademie/web assets:frames`. Les cinq
contours partagent un cadre (`FRAME_BOX`, `design/frames.ts`) dont l'emplacement rond, au centre, reçoit l'avatar
(option `frame` de `CharacterAvatar`).

## Règles de dessin

- Contour encre `#1D1238`, épais et régulier ; ombre franche en bas à droite ; reflet blanc en haut à gauche.
- Uniquement les couleurs de `palette.ts` dans les SVG (testé) ; aucun hexadécimal dans les composants (tokens).
- Aucun texte dans les images, sauf le logo et le badge XP : les libellés sont écrits par l'application.
- Cadres et boutons livrés « vides » et étirables (coins identiques, bords droits) : `skinStyle()`.
- Les cadres illustrés sont crème : leur contenu passe en `on-light` (texte encre, surfaces crème).

## Composants (`src/components/game/`)

| Composant                   | Rôle                                                                                                                                                                          |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GameButton`                | Bouton de jeu. Variantes : primary, accent, info, success, danger, surface. Tailles sm à xl. Icône, mode `iconOnly`. États : survol, appuyé, désactivé, `selected`, `locked`. |
| `GameIcon`                  | Icône du catalogue (WebP sinon SVG provisoire), tailles des tokens, décorative par défaut.                                                                                    |
| `GamePanel`                 | Panneau crème à bordure violette et coins orange, avec onglet de titre optionnel (`h2`).                                                                                      |
| `ResourceCounter`           | Capsule avec icône débordante, valeur qui rebondit, bouton « + » optionnel.                                                                                                   |
| `ProgressBar`               | Barre segmentée animée en `scaleX`. Sert de base à `HealthBar`, `EnergyBar`, `XPBar` (badge de niveau) et `BossHealthBar` (portrait et nom).                                  |
| `CharacterAvatar`           | Avatar du compte (DiceBear) dans l'anneau de jeu, badge de niveau optionnel.                                                                                                  |
| `CharacterCard`, `HeroCard` | Carte de collection : fond coloré, illustration, bandeau de nom ; rôle radio pour le choix du héros.                                                                          |
| `BossCard`                  | Illustration du boss et bandeau de matière ; état vaincu.                                                                                                                     |
| `MedalBadge`, `RewardBadge` | Médaille d'une notion ; tuile de récompense gagnée.                                                                                                                           |
| `SubjectIcon`               | Icône de matière.                                                                                                                                                             |
| `CharacterSprite`           | Héros animé par images clés : une pose par état, mouvement `motion` ; rien n'est affiché sans les poses.                                                                      |
| `GameBackdrop`              | Décor de fond des menus quand il est livré.                                                                                                                                   |
| `Questy`, `QuestyPose`      | Questy : une tête illustrée par humeur, avec la version LED en remplacement ; poses en pied.                                                                                  |

Séparation : l'apparence vient des tokens et des assets, les données arrivent par les props, les états
interactifs sont gérés par les attributs ARIA et les variantes, et les animations sont centralisées dans `design/motion.ts`.

### HUD et écrans de jeu

- `GameHud` : HUD commun à tous les modes, toujours en haut de l'écran. Contenu propre au mode, puis
  une dernière ligne : équipements en bas à gauche, signalement et « Pause » en bas à droite
  (`HudButton` : pastille discrète de 32 px, cible de 44 px). Aucun bouton « Quitter » à l'écran.
- `PauseMenu` : reprendre, recommencer (si le mode le permet) ou quitter, toujours avec confirmation.
  « Reprendre » a le focus à l'ouverture ; la confirmation ignore les touchers des premiers instants.
  La pause fige le temps des défis (question masquée) ; un duel, lui, continue (le menu et la
  fenêtre de signalement le disent).
- Animations de combat (tir, riposte, bouclier, rage) : la scène prend la place de l'énoncé et de la zone de
  réponse, sous le HUD, le temps de l'animation seulement ; aucune saisie pendant ce temps. Les répliques
  (`QuipRow`) ne s'affichent que dans la scène : elles ne recouvrent jamais un énoncé.
- Barres (`HudBar`) : jamais de texte ; seule la jauge de temps en alerte ajoute `AlertSymbol`
  à la couleur. Dernière vie : aucun symbole sur la barre de vie (elle reste rouge), c'est le
  portrait du joueur qui pulse en rouge (`HudPortrait danger` / `DangerHalo` ; rouge fixe si
  animations réduites), annoncé une fois au lecteur d'écran (`LastLifeAnnouncer`).
- Menu principal : sur téléphone tenu droit, le joueur en haut sur un bandeau bas (il défile avec la page) et les
  onglets en icônes, fixés en bas ; ailleurs, une barre fixe en haut.

### Lisibilité

- Aucun libellé sous 14 px (`--text-xs` vaut 14 px) ; cibles tactiles d'au moins 44 px.
- Grand écran (1600 × 850 et plus, ordinateur ou télévision) : la taille de base passe à 21 px, tout ce qui est en
  `rem` grandit d'environ 1,3. Les largeurs de mise en page s'écrivent donc en `rem`.
- Texte foncé sur les couleurs claires (blocs de programmation) ; cartes aux terres claires sur mer foncée.

## Animations

- **États prévus** : idle, run, shoot, hurt, victory, defeat pour les héros ; 16 poses et 12 humeurs pour Questy.
- **Point d'ancrage commun** : le milieu des pieds. Il est garanti par le cadrage imposé à la génération : pieds à 92 % de la hauteur, même échelle.
- **Pas de planches de sprites** : les générateurs d'images ne produisent pas d'images successives cohérentes. On anime donc des poses clés avec `transform` et `opacity` (exception : la flamme, planche fournie).
- **Flamme en sprites** (`features/daily/Flame.tsx`, planche fournie) : la bande de 8 images défile en boucle
  à 8 images/s en `steps(8)` sur `transform` seul (composé par la carte graphique). Elle sert de grande flamme à
  l'ouverture du jour (`OpeningFlame.tsx`). Animations réduites : première image figée.
- **Feu de la série** (`features/daily/FireTrail.tsx`) : feu continu sur canvas, découpé dans le gris de la
  partie parcourue de la barre (bordure 20, gris 12, pastilles 30/22, repère de 360 px = 1 unité par px) :
  aucune flamme hors du gris, bordure noire visible, seules quelques cendres s'échappent par le haut dans la
  marge haute réduite (le titre « Série quotidienne » est collé à la barre). Dessin et boucle communs dans
  `shared/ui/game/fire/` : 30 images/s au plus, densité d'écran plafonnée à 2, arrêté hors de l'écran, figé si
  les animations réduites.
- **Énergie des barres du HUD** (`shared/ui/game/energy/BarEnergy.tsx`, seuils dans `level.ts`) : arcs électriques
  (cyan, blanc, violet) qui crépitent dans la partie remplie, découpés à sa capsule, plus des arcs le long de la
  bordure. Aucun arc ne traverse la bordure (client, 01/12) : seules les étincelles en sortent un peu, comme des
  cendres. Niveaux selon les bonnes réponses d'affilée : quelques arcs à une réponse du seuil, arcs denses avec
  étincelles au seuil, surcharge (scintillement rapide) 3 réponses plus loin ; extinction
  en 0,5 s à l'erreur, sans message ni son. Entraînement : progression de la série (seuil 5). Défis : barre de vie
  ou de temps (3). Mode Histoire : vie du boss (3). Duel : barre du joueur de l'appareil (3). Canvas de la taille de
  la barre (+ 8 px de marge) × densité d'écran (2 au plus), 60 images/s au plus (arcs re-tirés toutes les 2 à 3 images, flashes aux niveaux élevés), sans flou ni ombre par image, arrêté
  hors écran et onglet caché, figé si les animations sont réduites.
- **Feu des barres du HUD** (`shared/ui/game/fire/BarFire.tsx`, seuils dans `fire/level.ts`) : version basse du feu
  continu (`fire/`, partagé avec la série quotidienne et l'ouverture du jour) qui brûle DANS la partie remplie de la
  barre, bordure visible, seules quelques cendres sortent par le haut (hauteur bornée : jamais par-dessus la question
  ni les chiffres). Braises (feu très bas) à une réponse du seuil, feu doux à partir du seuil ; extinction douce en
  0,5 s à l'erreur, sans message ni son. Entraînement : progression de la série (seuil 5). Défis : derrière le
  score/combo (3), jamais sur la barre de temps du Contre-la-montre. Mode Histoire : vie du boss (3). Duel : barre du
  joueur de l'appareil (3). Canvas de la partie remplie (+ 0,75 rem de cendres) × densité d'écran (2 au plus), 30
  images/s au plus, arrêté hors écran, figé si les animations sont réduites.
- **Réduction des animations** : la préférence système est respectée, via `useReducedMotion` et la règle globale de `index.css`.

## Profil et héros

Chaque profil a un avatar (identité du joueur) et un héros (personnage de jeu, tous modes : Alex ou Lina,
colonne `hero`). Le héros se choisit sur l'écran façon arcade (`features/profiles/HeroSelect`) : à la création
du profil, avant de jouer, puis dans « Modifier mon profil » (bouton « Modifier » du choix du joueur), sans
verrou parent. Un profil ajouté depuis l'Espace parent garde le héros par défaut. L'accueil ne l'affiche pas ;
l'ancienne adresse `/heros` redirige vers la modification du profil.

## Parcours

Composant commun `shared/ui/Path.tsx` (liste ordonnée, un trait entre les étapes, but en bas) : chemins de
l'Entraînement et du Mode Histoire. En Mode Histoire, le chemin des matières mène à l'Empereur du Savoir
(verrouillé, nombre de reliques reconstituées) et celui des chapitres d'une matière à sa relique.

## Accueil

Deux encadrés empilés, « Série de feu » puis les missions du jour, tiennent la colonne de gauche, à la
même hauteur ensemble que les deux grands modes. Sur téléphone tenu droit (`phone:`), ils passent en haut et tous les boutons de mode deviennent
des bandes sur toute la largeur : icône à gauche, nom à droite, une par ligne.

Série de feu : barre épaisse (bordure 20, gris 12, pastilles 30/22 en unités de 1/16 rem) à sept pastilles,
remplie selon le rang atteint dans le cycle de 7 jours ; le feu continu brûle dans le gris parcouru, cendres
seules au-dessus (titre collé à la barre). Les coffres (petit au 4e jour, d’or au 7e ; assombris puis ouverts)
sont posés sur leur pastille et la cachent entièrement. « n jours d’affilée » en petit dessous (masqué sur
téléphone). Aucun texte d’explication.

Missions du jour (second encadré) : en-tête « Missions du jour · n/3 » et coffre du jour en petite icône
(« Coffre ouvert » coché ensuite) ; une ligne d'au moins 44 px par mission (case à cocher, libellé court,
avancement à droite) qui lance le jeu ; le bouton « Ouvrir le coffre du jour » n'apparaît que sous la liste,
quand le coffre est gagné.

## Écran de jeu : écran coupé

- **Disposition** : énoncé et figure d'un côté ; zone de réponse et d'outils (`PlayDock`) de l'autre.
  - En portrait, la zone est en bas, à portée de pouce.
  - En paysage (dès 640 px de large, téléphone couché compris), elle est sur le côté.
  - Aucune fenêtre ne recouvre l'énoncé (seule exception : l'animation d'un combat, le temps qu'elle dure).
  - `StatementPanel` (tous les modes) : la figure et les aides défilent à part de l'énoncé ; elles sont la
    variable d'ajustement. En paysage, l'ensemble est centré dans la colonne.
- **Onglets de la zone** :
  - Répondre (pavé, champ de texte, choix ou point) ;
  - Calculatrice, si la notion la permet ;
  - Opération posée, pour une réponse en nombre (hors calcul mental) ;
  - Brouillon ;
  - Conversion, si la notion la permet.
  - Le contenu de chaque onglet est conservé.
- **Calculatrice** :
  - touche π, multiplication implicite (`25π`) ;
  - 6 décimales au plus, comme la saisie des réponses ;
  - « Envoyer ➜ réponse » remplit le pavé et y revient : l'élève arrondit puis valide.
- **Réponses écrites** (`answer.kind = 'text'`, trous à écrire ; ADR 0045) :
  - en chiffres (nombre, année, heure) : le pavé de l'application, avec la touche utile (`,`, `.`, `:` ou `h`) ;
    la forme de la première réponse acceptée décide (`padSeparator`) ;
  - sinon : un champ (`TextField`) et le clavier de l'appareil, sans correction, suggestion, majuscule ni saisie
    automatiques ; ordinateur (souris) : le champ est prêt à la frappe ;
  - clavier de l'appareil ouvert (`data-typing`, `useDeviceKeyboard`) : l'écran de partie prend la hauteur visible,
    la figure et la scène se réduisent ; HUD, énoncé et champ restent à l'écran.
- **Conseils** : Questy affiche « Tu peux t'aider de la calculatrice » ou « Je te conseille de faire un brouillon ».
  - L'onglet conseillé brille tant qu'il n'a pas été ouvert.
  - Le conseil vient de `skill.advice`, ou à défaut de la calculatrice quand elle est permise.
- **Écrans bas** (hauteur 500 px ou moins) : touches et marges réduites. Les figures sont limitées par `--figure-max`.
- **Hauteur fixe de la zone** (hors téléphone tenu droit), la même pour tous les onglets ; chaque mode remplit cet espace.
  - En portrait : entre 280 et 390 px, soit 40 % de l'écran.
  - Sur le côté : 560 px au plus.
  - L'énoncé garde tout le reste.
- **Téléphone tenu droit** (variante CSS `phone`) :
  - la figure vient juste sous l'énoncé, avant les aides ; toucher un dessin ou une carte (sauf figure à toucher
    pour répondre) l'agrandit à partir de sa place, sans cacher l'énoncé (`FigureZoom`) ;
  - **barre d'outils fine en bas** (icônes : Réponse pour une saisie au pavé, Calculatrice, Brouillon, Conversion si
    prévue). Au repos aucun outil n'est ouvert ; un seul à la fois ; retoucher son icône le referme ; envoyer un
    résultat dans la réponse ouvre la saisie avec la valeur, OK prêt ;
  - le pavé est replié au repos derrière un champ de réponse (le toucher, ou l'icône Réponse, l'ouvre) ;
    champ de texte, QCM et réponses à toucher (ordre, paires, zone, point) restent toujours affichés, resserrés quand
    un outil est ouvert ;
  - l'énoncé prend la place libre et n'est jamais masqué (`statementSize`, `dockSize`) ; la hauteur des figures suit
    l'état de la zone (`data-dock`, `index.css`) ; touches de 44 px au moins ;
  - si la place manque, un dessin se réduit jusqu'à 110 px (`SHRINKABLE_FIGURES`) ; tableaux, textes, cartes et blocs
    gardent leur taille ;
  - au repos, la bulle de l'Indice prend sa place au-dessus du champ de réponse ; un outil ouvert, elle le couvre.
- **Objet Indice** (tous les appareils) : dans les équipements du HUD (en bas à gauche), jamais dans la barre
  d'outils ; bulle de Questy sur la zone de réponse (`HintAid`), jamais dans le bloc de l'énoncé ; aucun coût écrit,
  aucune confirmation. Le « ? » du bouton OK ne sert qu'au « je ne sais pas » de l'évaluation.
- **Équipements du HUD** (`HUD_ITEM`, `ItemBar`) : objets et cases vides de même gabarit (cible de 44 px, contour
  fin, sans ombre portée), sur une seule ligne sans retour à la ligne (`flex-nowrap`, cases `shrink-0` : jamais
  réduites même si la ligne est serrée, téléphone couché compris) et régulièrement espacés (`gap-1.5`).
- **Jamais de mot coupé ni de défilement horizontal** : un QCM passe sur une colonne quand un mot ne tient pas
  dans la moitié de la largeur. Contrôle :
  `e2e/lisibilite.spec.ts`.
- **Tableau de conversion** :
  - proposé sur toute question numérique qui parle de longueurs, d'aires, de volumes ou de contenances (`measureKind`) ;
  - « Envoyer ➜ réponse » lit le nombre comme sur le cahier (`readConversion`) ;
  - la virgule se place juste après le dernier chiffre écrit.
- **Opération posée** (addition jusqu'à 4 lignes, soustraction, multiplication ; pas de division) :
  - une case par chiffre, alignées par rang (unités à droite), retenues au-dessus, trait, produits partiels (multiplication),
    résultat ; la virgule se pose à droite de la case choisie et reste alignée (addition, soustraction) ;
  - saisie : les nombres posés se tapent comme on les écrit (3, 4, 7 donnent 347, calé sur les unités tout seul ; avec
    une virgule, de gauche à droite à partir de la case touchée) ; retenues, produits partiels et résultat se saisissent case
    par case dans le sens du calcul (passage à la case de gauche) ; flèches, effacer, tout effacer ;
    chaque case a un nom (« dizaines, ligne 2 ») ;
  - l'outil ne calcule ni ne corrige : « Envoyer dans la réponse » recopie le résultat écrit (avec sa virgule) ;
  - état gardé pendant la question, remis à zéro à la suivante ; pleine page sur téléphone (par-dessus le HUD), panneau ailleurs.
- **Brouillon pleine page** : l'énoncé et la figure restent en haut, la feuille prend le reste, et le dessin est conservé.
- **Avatar** : Visage, Émoji ou Robot. L'avatar remplit exactement le trou de l'anneau illustré, et l'anneau déborde un peu du cadre.
