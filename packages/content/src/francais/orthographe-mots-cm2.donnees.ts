/**
 * Données du chapitre « Orthographe des mots » (CM2) : faits cités et banques de phrases écrites pour l'exercice.
 * Chaque fait porte l'identifiant de sa source (registre `sources.ts`) et sa citation exacte.
 * Dans les phrases, « … » marque la place d'un mot à écrire. Aucun prénom dans les phrases.
 */
import type { Sens } from '../types.ts';
import type { Emploi } from './orthographe-mots.donnees.ts';
import type { Fait } from './phrases.donnees.ts';

const PROGRAMME = 'francais-cycle3-2025';

const f = (id: string, source: string, citation: string): Fait => ({ id, source, citation });
const prog = (id: string, citation: string) => f(id, PROGRAMME, citation);

/** Mot de la famille dont l'Académie dit qu'il vient du mot court (ou en est tiré). */
const derive = (id: string, citation: string) => f(`om2-${id}`, `academie-om2-${id}`, citation);

export const FAITS_ORTHOGRAPHE_CM2: readonly Fait[] = [
  prog(
    'om2-mots-frequents',
    'Écrire correctement les mots fréquents en s’appuyant sur les régularités et la formation.',
  ),
  prog('om2-homonyme', 'Radical, préfixe, suffixe, synonyme, antonyme, homonyme, polysémie'),
  prog('om2-substitution', 'substitution (ou remplacement)'),
  prog('om2-relations', 'Approfondir les relations morphologiques et sémantiques entre les mots'),
  f('om2-ou', 'academie-om2-ou', "Ou sert à unir dans une même phrase les deux termes d'une alternative"),
  f('om2-ou-lieu', 'academie-om2-ou-accent', 'En quel lieu, en quel endroit ?'),
  f('om2-ou-moment', 'academie-om2-ou-accent', 'un nom désignant un moment ou une durée'),
  f(
    'om2-la-article',
    'academie-om2-le-determinant',
    "L'article défini introduit un nom commun qui désigne une personne ou une chose bien déterminée",
  ),
  f('om2-la-elision', 'academie-om2-le-determinant', "le e ou le a s'élide devant une voyelle ou un h muet"),
  f('om2-la-pronom', 'academie-om2-le-pronom', 'à représenter une personne ou une chose dont il a été question'),
  f('om2-la-lieu', 'academie-om2-la-accent', "Désigne un lieu, un endroit autre que celui où l'on est"),
  f(
    'om2-a',
    'academie-a',
    'La préposition À introduit un complément rattaché à un verbe, à un nom, à un adjectif ou à un adverbe',
  ),
  f('om2-avoir', 'academie-avoir', "j'ai, tu as, il a, nous avons, vous avez, ils ont ; j'avais, nous avions"),
  f('om2-ce', 'academie-om2-ce', 'Sert à désigner la personne, la chose, la notion dont il est question'),
  f(
    'om2-ce-pronom',
    'academie-om2-ce-pronom',
    'Ce désigne ou reprend la chose ou la notion à laquelle on pense ou dont on parle',
  ),
  f(
    'om2-se',
    'academie-om2-se',
    'Forme atone du pronom personnel réfléchi de la troisième personne du singulier et du pluriel',
  ),
  f('om2-leur-pronom', 'cnrtl-om2-leur-pronom', 'leur signifie « à eux, à elles »'),
  f('om2-leur-place', 'cnrtl-om2-leur-pronom', 'est placé avant le verbe'),
  f(
    'om2-leur-singulier',
    'academie-om2-leur',
    'Leur reste au singulier si plusieurs personnes possèdent communément un même objet',
  ),
  f('om2-leur-pluriel', 'academie-om2-leur', 'il se met au pluriel lorsque chaque personne possède plusieurs objets'),
  f('om2-quel', 'academie-om2-quel', 'Quel est cet homme ?'),
  f('om2-quelle', 'academie-om2-quel', 'Quelles sont ses intentions ?'),
  f('om2-que-elision', 'academie-om2-que', "e s'élide devant une voyelle ou un h muet"),
  f(
    'om2-elle',
    'academie-om2-il',
    "Pronom personnel masculin (pluriel Ils ; féminin Elle, voir ce mot). Ne s'emploie qu'en fonction de sujet",
  ),
  f(
    'om2-muet',
    'academie-om2-muet',
    "Se dit d'une voyelle ou d'une consonne qui, bien qu'elle figure dans un mot, ne se prononce pas",
  ),
  f(
    'om2-derivation',
    'academie-om2-derivation',
    "mode de formation d'un mot à partir d'un autre au moyen d'un préfixe ou d'un suffixe",
  ),
  derive('dentiste', 'Dérivé de dent.'),
  derive('grandir', 'Dérivé de grand.'),
  derive('petitesse', 'Dérivé de petit.'),
  derive('bavarder', 'Dérivé de bavard.'),
  derive('laitage', 'Dérivé de lait.'),
  derive('border', 'Dérivé de bord.'),
  derive('literie', 'Dérivé de lit.'),
  derive('grosseur', 'Dérivé de gros.'),
  derive('grisaille', 'Dérivé de gris.'),
  derive('chaton', 'Dérivé de chat.'),
  derive('hauteur', 'Dérivé de haut.'),
  derive('longueur', 'Dérivé de long.'),
  derive('camper', 'Dérivé de camp.'),
  derive('draperie', 'Dérivé de drap.'),
  derive('plombier', 'Dérivé de plomb.'),
  derive('dossier', 'Dérivé de dos.'),
  derive('boiser', 'Dérivé de bois.'),
  derive('larder', 'Dérivé de lard.'),
  derive('gourmandise', 'Dérivé de gourmand.'),
  derive('renardeau', 'Dérivé de renard.'),
  derive('debut', 'Déverbal de débuter.'),
  derive('regard', 'Déverbal de regarder.'),
  derive('retard', 'Déverbal de retarder.'),
  derive('accord', "Déverbal d'accorder."),
  derive('repos', 'Déverbal de reposer'),
];

export const faitOrthographeCm2 = (id: string): Fait => {
  const x = FAITS_ORTHOGRAPHE_CM2.find((y) => y.id === id);
  if (!x) throw new Error(`fait inconnu : ${id}`);
  return x;
};

/** Sources (programme + articles de dictionnaire) des faits cités par une notion. */
export const sourcesOrthographeCm2 = (...ids: readonly string[]): string[] => [
  ...new Set([PROGRAMME, ...ids.map((id) => faitOrthographeCm2(id).source)]),
];

// ───────────────────────── Mots qui se prononcent pareil ─────────────────────────

/**
 * Un emploi précis d'un mot : un même mot écrit peut avoir deux emplois (« leur » pronom ou déterminant).
 * Comme au CM1 ; dans `conclusion` et `trou`, « {} » est remplacé par l'aide propre au trou (`PhraseCm2.aides`).
 */
export type EmploiCm2 = Emploi;

/** Une phrase à un ou plusieurs trous, avec l'emploi attendu dans chaque trou (clé de `emplois`). */
export interface PhraseCm2 {
  readonly texte: string;
  readonly cles: readonly string[];
  /** Aide propre à chaque trou : le verbe redit avec « je » (se), le nom à regarder (quel, quelle). */
  readonly aides?: readonly string[];
}

export interface Serie {
  readonly emplois: Readonly<Record<string, EmploiCm2>>;
  /** Proposition nettement différente (niveau 1, quand il n'y a que deux mots). */
  readonly intrus?: { readonly mot: string; readonly why: string };
  /** Indice commun (ne donne pas la réponse). */
  readonly indice: string;
  /** La méthode pour choisir (niveaux 2 et 5). */
  readonly methode: string;
  /** Un seul trou : niveaux 1 à 3. */
  readonly simples: readonly PhraseCm2[];
  /** Plusieurs trous, cas piégeux : niveaux 4 et 5. */
  readonly doubles: readonly PhraseCm2[];
}

const p = (texte: string, ...cles: string[]): PhraseCm2 => ({ texte, cles });
/** Une phrase avec l'aide de chacun de ses trous (vide quand l'emploi n'en demande pas). */
const pa = (texte: string, cles: readonly string[], aides: readonly string[]): PhraseCm2 => ({ texte, cles, aides });

export const OU_OU: Serie = {
  emplois: {
    ou: {
      mot: 'ou',
      role: '« ou » sert à choisir entre deux choses.',
      essai: 'Ici, « ou bien » marche.',
      substitut: 'ou bien',
      conclusion: 'Retiens : « ou bien » marche, donc écris « ou ».',
      trou: 'essaie « ou bien ». Il marche : garde « ou ».',
    },
    où: {
      mot: 'où',
      role: '« où » parle d’un lieu ou d’un moment.',
      essai: 'Ici, « ou bien » ne marche pas.',
      geste: 'Essaie « ou bien » dans le trou. Remarque que la phrase sonne faux.',
      conclusion: 'Retiens : pour un lieu ou un moment, écris « où ».',
      trou: 'essaie « ou bien ». Il sonne faux : garde « où ».',
    },
  },
  intrus: { mot: 'ont', why: '« ont » vient du verbe avoir : ils ont.' },
  indice: 'Essaie de dire « ou bien » à la place du mot qui manque.',
  methode: 'Pour « ou » et « où », essaie « ou bien ». S’il marche, écris « ou », sinon « où ».',
  simples: [
    p('Tu préfères la mer … la montagne ?', 'ou'),
    p('Prends une pomme … une poire.', 'ou'),
    p('On part lundi … mardi ?', 'ou'),
    p('Veux-tu jouer dehors … lire au calme ?', 'ou'),
    p('Le sac est rouge … noir ?', 'ou'),
    p('Voici la maison … je suis né.', 'où'),
    p('Par … passe-t-on pour aller au gymnase ?', 'où'),
    p('Dis-moi … tu vas.', 'où'),
    p('Le jour … il a neigé, nous sommes restés au chaud.', 'où'),
    p('Je connais un parc … les canards nagent.', 'où'),
  ],
  doubles: [
    p('Vers … cours-tu : vers la piscine … vers le stade ?', 'où', 'ou'),
    p('Dis-moi … est le chat : dehors … dans la cave ?', 'où', 'ou'),
    p('Le village … je dors est-il près d’une rivière … d’un étang ?', 'où', 'ou'),
    p('Pomme … banane ? Choisis, puis dis-moi … tu la manges.', 'ou', 'où'),
    p('Tu pars à vélo … à pied jusqu’au lieu … on se retrouve ?', 'ou', 'où'),
    p('Le soir … la lune brille, on voit des chouettes … des hiboux.', 'où', 'ou'),
    p('Je ne sais pas … poser ce vase : sur la table … sur l’étagère.', 'où', 'ou'),
  ],
};

export const LA_LA_LA: Serie = {
  emplois: {
    article: {
      mot: 'la',
      role: '« la » est un article défini : il accompagne un nom.',
      essai: 'Ici, « une » marche aussi.',
      substitut: 'une',
      conclusion: 'Retiens : « une » marche devant le nom, donc écris « la ».',
      trou: 'essaie « une ». Il marche : garde « la ».',
    },
    pronom: {
      mot: 'la',
      role: '« la » est un pronom : devant un verbe, il remplace un nom féminin.',
      essai: 'Ici, « l’avait » ne marche pas.',
      geste: 'Essaie « l’avait » dans le trou. Remarque que la phrase sonne faux.',
      conclusion: 'Regarde le verbe qui suit : « la » remplace un nom féminin.',
      trou: 'repère le verbe qui suit. Garde « la », qui remplace un nom.',
    },
    'l’a': {
      mot: 'l’a',
      role: '« l’a » contient le verbe avoir.',
      essai: 'Ici, « l’avait » marche.',
      substitut: 'l’avait',
      conclusion: 'Retiens : « l’avait » marche, donc écris « l’a ».',
      trou: 'essaie « l’avait ». Il marche : garde « l’a ».',
    },
    là: {
      mot: 'là',
      role: '« là » indique un lieu.',
      essai: 'Ici, « ici » marche.',
      substitut: 'ici',
      conclusion: 'Retiens : « ici » marche, donc écris « là » avec son accent.',
      trou: 'essaie « ici ». Il marche : garde « là ».',
    },
  },
  indice: 'Essaie « une », « l’avait » ou « ici ». Aucun ne marche ? Regarde le verbe qui suit.',
  methode: 'Essaie « l’avait » pour « l’a », puis « ici » pour « là ». Sinon, écris « la ».',
  simples: [
    p('Ferme … porte, s’il te plaît.', 'article'),
    p('Le facteur sonne à … grille.', 'article'),
    p('Nous longeons … rivière.', 'article'),
    p('Cette chanson, je … connais par cœur.', 'pronom'),
    p('La balle roule, le chien … suit.', 'pronom'),
    p('Ta lettre, tu … postes demain.', 'pronom'),
    p('Ce film, mon frère … déjà vu.', 'l’a'),
    p('Le ballon est perdu ? Non, le chien … trouvé.', 'l’a'),
    p('Sa montre, il … oubliée dans le car.', 'l’a'),
    p('Pose ton sac …, près du banc.', 'là'),
    p('Ne reste pas …, tu vas avoir froid.', 'là'),
    p('Qui est … ?', 'là'),
  ],
  doubles: [
    p('Ma sœur cherche sa clé : elle … posée …, sur la table.', 'l’a', 'là'),
    p('La soupe est chaude, je … goûte, puis je pose … cuillère.', 'pronom', 'article'),
    p('Ce n’est pas ici : … boîte est …, derrière le lit.', 'article', 'là'),
    p('Il a vu … girafe et il … prise en photo.', 'article', 'l’a'),
    p('La carte, tu … gardes … ?', 'pronom', 'là'),
    p('Le chat voit … souris, mais il ne … touche pas.', 'article', 'pronom'),
    p('Qui … mis …, ce vieux vélo ?', 'l’a', 'là'),
  ],
};

export const CE_SE: Serie = {
  emplois: {
    ce: {
      mot: 'ce',
      role: '« ce » est un déterminant démonstratif : il montre un nom.',
      essai: 'Cherche le nom qui suit.',
      geste: 'Cherche après le trou le nom que l’on montre.',
      conclusion: 'Retiens : pour montrer un nom, écris « ce ».',
      trou: 'repère le nom que l’on montre. Écris « ce ».',
    },
    pronom: {
      mot: 'ce',
      role: '« ce » est un pronom : il désigne une chose, devant « qui » ou « que ».',
      essai: 'Regarde le mot qui suit.',
      geste: 'Regarde le mot juste après le trou : « qui » ou « que ».',
      conclusion: 'Retiens : devant « qui » ou « que », écris « ce ».',
      trou: 'regarde la suite : « qui » ou « que ». Garde « ce ».',
    },
    se: {
      mot: 'se',
      role: '« se » est un pronom : il va avec le verbe et renvoie au sujet.',
      essai: 'Avec « je », on dit « me » : « je me lave ».',
      geste: 'Remplace le sujet par « je » : « {} ».',
      conclusion: 'Retiens : « me » apparaît avec « je », donc écris « se ».',
      trou: 'essaie « je me » avec le verbe. Garde « se ».',
    },
  },
  intrus: { mot: 'ces', why: '« ces » montre plusieurs choses : ces livres.' },
  indice: 'Regarde ce qui suit : un nom, « qui », « que » ou un verbe ?',
  methode: 'Devant un verbe, essaie « je me » : écris « se ». Sinon, écris « ce ».',
  simples: [
    p('J’aime beaucoup … dessin.', 'ce'),
    p('Nous partons … matin.', 'ce'),
    p('Qui a laissé … vélo dehors ?', 'ce'),
    p('Raconte-moi … que tu as vu.', 'pronom'),
    p('Voici … qui me fait rire.', 'pronom'),
    p('Il choisit … qui lui plaît.', 'pronom'),
    pa('Mon frère … lave les mains.', ['se'], ['je me lave les mains']),
    pa('Le chat … cache sous le lit.', ['se'], ['je me cache sous le lit']),
    pa('Les enfants … lèvent tôt.', ['se'], ['je me lève tôt']),
    pa('La nuit, le hérisson … promène.', ['se'], ['je me promène']),
  ],
  doubles: [
    p('Dans … jardin, le merle … cache.', 'ce', 'se'),
    p('Le chien … roule dans … tas de feuilles.', 'se', 'ce'),
    p('… soir, la famille … retrouve autour de la table.', 'ce', 'se'),
    p('Il … demande … que contient la boîte.', 'se', 'pronom'),
    p('Écoute … qui … passe dans la cour.', 'pronom', 'se'),
    p('Les deux amies … souviennent de … voyage.', 'se', 'ce'),
    p('… petit renard … glisse sous la haie.', 'ce', 'se'),
  ],
};

export const LEUR_LEURS: Serie = {
  emplois: {
    pronom: {
      mot: 'leur',
      role: '« leur » est un pronom devant le verbe : jamais de s.',
      essai: 'Il veut dire « à eux » ou « à elles ».',
      substitut: 'lui',
      conclusion: 'Retiens : « lui » marche, donc écris « leur », sans s.',
      trou: 'essaie « lui ». Il marche : garde « leur », sans s.',
    },
    un: {
      mot: 'leur',
      role: '« leur » est un déterminant possessif : ici, le nom est au singulier.',
      essai: 'Pense à « son » ou « sa ».',
      geste: 'Regarde le nom après le trou : il y en a un seul.',
      conclusion: 'Retiens : le nom est au singulier, donc écris « leur ».',
      trou: 'regarde le nom au singulier. Écris « leur ».',
    },
    plusieurs: {
      mot: 'leurs',
      role: '« leurs » est un déterminant possessif : ici, le nom est au pluriel.',
      essai: 'Pense à « ses ».',
      geste: 'Regarde le nom après le trou : il y en a plusieurs.',
      conclusion: 'Retiens : le nom est au pluriel, donc écris « leurs ».',
      trou: 'regarde le nom au pluriel. Écris « leurs ».',
    },
  },
  intrus: { mot: 'l’heure', why: '« l’heure » parle du temps : lire l’heure.' },
  indice: 'Regarde le mot qui suit : un verbe ou un nom ? Un seul ou plusieurs ?',
  methode: 'Écris « leurs » seulement devant un nom au pluriel. Sinon, écris « leur ».',
  simples: [
    p('Le maître … donne un livre.', 'pronom'),
    p('Je … parle de mon voyage.', 'pronom'),
    p('Chaque soir, les parents … racontent une histoire.', 'pronom'),
    p('Tu … montres le chemin.', 'pronom'),
    p('Les voisins promènent … chien.', 'un'),
    p('Les élèves écoutent … maîtresse.', 'un'),
    p('Les oiseaux construisent … nid.', 'un'),
    p('Les enfants rangent … jouets.', 'plusieurs'),
    p('Les joueurs mettent … chaussures.', 'plusieurs'),
    p('Les voisines arrosent … fleurs.', 'plusieurs'),
    p('Les chevaux frappent le sol avec … sabots.', 'plusieurs'),
  ],
  doubles: [
    p('Les élèves rangent … cahiers, puis le maître … dit au revoir.', 'plusieurs', 'pronom'),
    p('Mes cousins ont … vélo ; je … prête une pompe.', 'un', 'pronom'),
    p('Les chats lèchent … pattes et regardent … maître.', 'plusieurs', 'un'),
    p('Je … écris pour avoir de … nouvelles.', 'pronom', 'plusieurs'),
    p('Les enfants montrent … dessins à … mère.', 'plusieurs', 'un'),
    p('Les campeurs plantent … tente ; la nuit … paraît longue.', 'un', 'pronom'),
    p('Les canards suivent … mère et agitent … ailes.', 'un', 'plusieurs'),
  ],
};

export const QUEL_QUELLE: Serie = {
  emplois: {
    quel: {
      mot: 'quel',
      role: '« quel » va avec un nom masculin.',
      essai: 'Ici, « qu’il » ne marche pas.',
      geste: 'Essaie « qu’il » dans le trou. Remarque que la phrase sonne faux.',
      conclusion: 'Cherche le nom : « {} » est masculin. Écris donc « quel ».',
      trou: 'repère le nom masculin « {} ». Écris « quel ».',
    },
    quelle: {
      mot: 'quelle',
      role: '« quelle » va avec un nom féminin.',
      essai: 'Ici, « qu’il » ne marche pas.',
      geste: 'Essaie « qu’il » dans le trou. Remarque que la phrase sonne faux.',
      conclusion: 'Cherche le nom : « {} » est féminin. Écris donc « quelle ».',
      trou: 'repère le nom féminin « {} ». Écris « quelle ».',
    },
    'qu’elle': {
      mot: 'qu’elle',
      role: '« qu’elle » veut dire « que » et « elle ».',
      essai: 'Ici, « qu’il » marche.',
      substitut: 'qu’il',
      conclusion: 'Retiens : « qu’il » marche, donc écris « qu’elle ».',
      trou: 'essaie « qu’il ». Il marche : garde « qu’elle ».',
    },
  },
  indice: 'Essaie de dire « qu’il ». Si ça ne marche pas, cherche le nom.',
  methode: 'Essaie « qu’il » : s’il marche, écris « qu’elle ». Sinon, accorde avec le nom.',
  simples: [
    pa('… beau soleil !', ['quel'], ['soleil']),
    pa('… âge as-tu ?', ['quel'], ['âge']),
    pa('Dis-moi … roman tu lis.', ['quel'], ['roman']),
    pa('… belle journée !', ['quelle'], ['journée']),
    pa('… heure est-il ?', ['quelle'], ['heure']),
    pa('Je me demande … couleur choisir.', ['quelle'], ['couleur']),
    p('Je crois … dort.', 'qu’elle'),
    p('Il faut … vienne ce soir.', 'qu’elle'),
    p('Ma sœur dit … a faim.', 'qu’elle'),
    p('Je vois … court très vite.', 'qu’elle'),
  ],
  doubles: [
    pa('… joie quand on apprend … arrive demain !', ['quelle', 'qu’elle'], ['joie', '']),
    pa('Je ne sais pas … jour il faut … revienne.', ['quel', 'qu’elle'], ['jour', '']),
    pa('Elle demande … heure il est et dit … est pressée.', ['quelle', 'qu’elle'], ['heure', '']),
    pa('… courage ! On voit … n’a pas peur.', ['quel', 'qu’elle'], ['courage', '']),
    pa('Sais-tu … plat je veux … prépare ?', ['quel', 'qu’elle'], ['plat', '']),
    pa('… chance ! Je crois … a gagné.', ['quelle', 'qu’elle'], ['chance', '']),
    pa('Dis-moi … route il faut … prenne, et à … moment.', ['quelle', 'qu’elle', 'quel'], ['route', '', 'moment']),
  ],
};

export const SERIES_CM2: readonly Serie[] = [OU_OU, LA_LA_LA, CE_SE, LEUR_LEURS, QUEL_QUELLE];

// ───────────────────────── Lettres muettes finales ─────────────────────────

export interface MotMuet {
  /** Le mot court, avec sa lettre muette finale. */
  readonly mot: string;
  /** Un mot de la famille où cette lettre s'entend. */
  readonly parent: string;
  readonly fait: string;
  /** Niveaux 1 à 3 (courant) ou 4 et 5 (difficile). */
  readonly niveau: 'courant' | 'difficile';
  /** Phrase à un trou, qui ne laisse qu'un mot possible. */
  readonly phrase: string;
}

const m = (
  niveau: MotMuet['niveau'],
  [mot, parent, fait]: readonly [mot: string, parent: string, fait: string],
  phrase: string,
): MotMuet => ({ niveau, mot, parent, fait: `om2-${fait}`, phrase });

export const MOTS_MUETS: readonly MotMuet[] = [
  m('courant', ['dent', 'dentiste', 'dentiste'], 'Le bébé a sa première … aujourd’hui.'),
  m('courant', ['grand', 'grandir', 'grandir'], 'Ce chêne est très … pour son âge.'),
  m('courant', ['petit', 'petitesse', 'petitesse'], 'Mon frère est encore … pour ce vélo.'),
  m('courant', ['bavard', 'bavarder', 'bavarder'], 'Ce perroquet est vraiment … le matin.'),
  m('courant', ['lait', 'laitage', 'laitage'], 'Je verse du … dans mon bol.'),
  m('courant', ['bord', 'border', 'border'], 'Ne marche pas au … du quai.'),
  m('courant', ['lit', 'literie', 'literie'], 'Le soir, je me couche dans mon … douillet.'),
  m('courant', ['gros', 'grosseur', 'grosseur'], 'Un … nuage cache le soleil.'),
  m('courant', ['gris', 'grisaille', 'grisaille'], 'Le ciel est tout … ce matin.'),
  m('courant', ['chat', 'chaton', 'chaton'], 'Le … ronronne sur le coussin.'),
  m('courant', ['haut', 'hauteur', 'hauteur'], 'Ce mur est trop … pour moi.'),
  m('difficile', ['long', 'longueur', 'longueur'], 'Le voyage en train a été très … pour nous.'),
  m('difficile', ['camp', 'camper', 'camper'], 'Les scouts montent leur … dans la prairie.'),
  m('difficile', ['drap', 'draperie', 'draperie'], 'Je change le … de mon matelas.'),
  m('difficile', ['plomb', 'plombier', 'plombier'], 'Cette valise est lourde comme du … et je la traîne.'),
  m('difficile', ['dos', 'dossier', 'dossier'], 'Je porte mon sac sur le … jusqu’à l’école.'),
  m('difficile', ['bois', 'boiser', 'boiser'], 'Cette chaise est en … clair.'),
  m('difficile', ['lard', 'larder', 'larder'], 'Le cuisinier fait griller du … à la poêle.'),
  m('difficile', ['gourmand', 'gourmandise', 'gourmandise'], 'Ce garçon est un vrai … : il adore les gâteaux.'),
  m('difficile', ['renard', 'renardeau', 'renardeau'], 'Un … roux sort de la forêt.'),
  m('difficile', ['début', 'débuter', 'debut'], 'Nous sommes au … du film.'),
  m('difficile', ['regard', 'regarder', 'regard'], 'Le hibou a un … perçant.'),
  m('difficile', ['retard', 'retarder', 'retard'], 'Le bus arrive avec dix minutes de … ce soir.'),
  m('difficile', ['accord', 'accorder', 'accord'], 'Nous sommes tous d’… pour jouer.'),
  m('difficile', ['repos', 'reposer', 'repos'], 'Après la course, il faut du … pour récupérer.'),
];

// ───────────────────────── Sens des notions ─────────────────────────

const sens = (text: string, citation: string): Sens => ({ type: 'usage', text, source: PROGRAMME, citation });

/** « Pourquoi apprendre ça ? » : une phrase par notion. */
export const SENS_ORTHOGRAPHE_CM2 = {
  ouOu: sens(
    'Tu travailles l’orthographe avec tes copies, tes dictées et tes prises de notes.',
    'construit progressivement leur autonomie dans la maîtrise de la grammaire et de l’orthographe grammaticale. Il s’appuie sur les divers types de productions écrites et orales pratiquées dans toutes les disciplines (copies, dictées, prises de notes, productions personnelles)',
  ),
  laLa: sens(
    'Écrire souvent t’entraîne, en plus des dictées que tu fais.',
    'Cet entraînement régulier et fréquent à l’écriture complète les différentes formes de dictées qui sont également pratiquées régulièrement.',
  ),
  ceSe: sens(
    'Ce que tu apprends sur la langue t’aide aussi à comprendre les textes que tu lis.',
    'Elle est aussi convoquée à l’occasion des lectures, notamment pour favoriser la compréhension des textes.',
  ),
  leur: sens(
    'La grammaire t’aide à écouter, à parler, à lire et à écrire.',
    'la grammaire demeure un enseignement au service des cinq activités langagières (comprendre un énoncé oral, parler en continu, parler en interaction, écrire et lire)',
  ),
  quel: sens(
    'Ce que tu apprends sur la langue te sert aussi quand tu améliores un texte.',
    'L’étude de la langue s’intègre aux activités de productions d’écrits : par exemple lors de gammes d’écriture, mais aussi lors des phases d’amélioration des textes.',
  ),
  muettes: sens(
    'Voir comment un mot est formé t’aide à écrire correctement des mots fréquents.',
    'Écrire correctement les mots fréquents en s’appuyant sur les régularités et la formation.',
  ),
} as const satisfies Record<string, Sens>;
