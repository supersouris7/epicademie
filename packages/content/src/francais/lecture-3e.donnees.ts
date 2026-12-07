/**
 * Données du chapitre « Lire et comprendre (type brevet) » (3e). Tous les textes à lire sont écrits pour l'exercice.
 * Les faits cités (programmes et dictionnaires) sont en bas du fichier.
 */
import type { Choix, Saisie } from './lecture-cm2.donnees.ts';
import type { Fait } from './phrases.donnees.ts';

type Faux = readonly [string, string];

/** QCM : [titre, ...lignes], question, bonne réponse, bulle de preuve, distracteurs expliqués. */
const qc = (
  [titre = '', ...lignes]: readonly string[],
  question: string,
  bon: string,
  preuve: string,
  ...faux: Faux[]
): Choix => ({ titre, lignes, question, bon, faux, preuve });

const sa = (
  [titre = '', ...lignes]: readonly string[],
  question: string,
  accepted: readonly string[],
  preuve: string,
  ...pieges: Faux[]
): Saisie => ({ titre, lignes, question, accepted, pieges, preuve });

/** Trou à liste : libellé, bonne proposition, trois fausses. */
export interface Liste {
  readonly etiquette: string;
  readonly bon: string;
  readonly faux: readonly [string, string, string];
}
/** Trou à écrire : libellé et écritures acceptées. */
export interface Ecrit {
  readonly etiquette: string;
  readonly accepted: readonly string[];
}
/** Niveau 5, type brevet : un texte, deux réponses à choisir et deux à écrire. */
export interface Sujet {
  readonly titre: string;
  readonly lignes: readonly string[];
  readonly listes: readonly [Liste, Liste];
  readonly ecrits: readonly [Ecrit, Ecrit];
  readonly preuve: string;
}

const li = (etiquette: string, bon: string, a: string, b: string, c: string): Liste => ({
  etiquette,
  bon,
  faux: [a, b, c],
});
const ec = (etiquette: string, ...accepted: string[]): Ecrit => ({ etiquette, accepted });
const sujet = (
  titre: string,
  lignes: readonly string[],
  listes: Sujet['listes'],
  ecrits: Sujet['ecrits'],
  preuve: string,
): Sujet => ({ titre, lignes, listes, ecrits, preuve });

/** Une banque par notion : un tableau par niveau. */
export interface Banque3e {
  readonly n1: readonly Choix[];
  readonly n2: readonly Choix[];
  readonly n3: readonly Saisie[];
  readonly n4: readonly Saisie[];
  readonly n5: readonly Sujet[];
}

// ───────────────────────── 1. Questions de compréhension ─────────────────────────

export const COMPREHENSION: Banque3e = {
  n1: [
    qc(
      ['La gare', 'À six heures, Nora attendait seule sur le quai.', 'Le train pour Lyon avait une heure de retard.'],
      'Où se trouve Nora ?',
      'Sur le quai d’une gare.',
      'Relis la première phrase : elle indique le lieu où Nora attend.',
      ['Dans le train pour Lyon.', 'Elle attend le train : elle n’est pas encore montée.'],
      ['Chez elle, à Lyon.', 'Lyon est la destination du train, pas l’endroit où elle est.'],
    ),
    qc(
      ['Le marché', 'Chaque samedi, M. Perrin vend des pommes au marché.', 'Sa fille Lou tient la caisse.'],
      'Que fait Lou ?',
      'Elle s’occupe de la caisse.',
      'Cherche la phrase où Lou est nommée.',
      ['Elle vend des pommes à la place de son père.', 'C’est M. Perrin qui vend les pommes.'],
      ['Elle achète des pommes.', 'Lou travaille avec son père : elle n’achète rien.'],
    ),
    qc(
      ['La tempête', 'Pendant la nuit, le vent arracha le toit de la grange.', 'Les animaux, eux, restèrent à l’abri.'],
      'Qu’est-ce que le vent a abîmé ?',
      'La grange.',
      'Cherche ce que le vent arrache dans la première phrase.',
      ['Les animaux.', 'La seconde phrase dit qu’ils sont restés à l’abri.'],
      ['La maison.', 'Aucune maison n’est citée dans le texte.'],
    ),
    qc(
      ['Le courrier', 'Adèle reçut la lettre un lundi.', 'Elle ne l’ouvrit que le vendredi suivant.'],
      'Quand Adèle ouvre-t-elle la lettre ?',
      'Le vendredi.',
      'Distingue le jour où elle reçoit la lettre et celui où elle l’ouvre.',
      ['Le lundi.', 'Le lundi, elle reçoit la lettre sans l’ouvrir.'],
      ['Le dimanche.', 'Aucun dimanche n’est cité.'],
    ),
    qc(
      ['L’atelier', 'Mon oncle répare des vélos dans un petit atelier.', 'Il a appris ce métier auprès de sa mère.'],
      'Qui a appris le métier à l’oncle ?',
      'Sa mère.',
      'Relis la seconde phrase jusqu’au dernier mot.',
      ['Le narrateur.', 'Le narrateur parle de son oncle, il ne lui enseigne rien.'],
      ['Son père.', 'Le père n’apparaît pas dans le texte.'],
    ),
    qc(
      [
        'La course',
        'Yanis partit en tête, puis perdit du terrain.',
        'Il termina troisième, sous les applaudissements.',
      ],
      'À quelle place Yanis termine-t-il ?',
      'À la troisième place.',
      'Cherche le verbe « termina » et lis la suite.',
      ['À la première place.', 'Il était en tête au départ seulement.'],
      ['Il abandonne la course.', 'Le texte dit qu’il termine la course.'],
    ),
  ],
  n2: [
    qc(
      [
        'Le concert',
        'La salle se vida avant le dernier morceau.',
        'Seule une vieille dame resta assise jusqu’au bout.',
      ],
      'Quelle phrase reprend fidèlement le texte ?',
      'Presque tout le public est parti avant la fin.',
      'Compare « la salle se vida » avec chaque proposition.',
      ['Personne n’a écouté le dernier morceau.', 'Une dame est restée jusqu’au bout.'],
      ['Le concert a été annulé.', 'Un dernier morceau est cité : le concert a bien eu lieu.'],
      ['La vieille dame est partie la première.', 'Elle est restée assise jusqu’au bout.'],
    ),
    qc(
      [
        'Le potager',
        'Faute de pluie, les salades de Karim ont séché.',
        'Ses tomates, arrosées chaque soir, ont bien poussé.',
      ],
      'Quelle phrase reprend fidèlement le texte ?',
      'Les salades ont manqué d’eau.',
      'Cherche ce que veut dire « faute de pluie ».',
      ['Tout le potager a séché.', 'Les tomates ont bien poussé.'],
      ['Les salades ont reçu trop d’eau.', '« Faute de » signale un manque, pas un excès.'],
      ['Karim n’arrose jamais ses plantes.', 'Il arrose les tomates chaque soir.'],
    ),
    qc(
      ['La bibliothèque', 'La bibliothèque ferme désormais le mercredi.', 'En échange, elle ouvre le dimanche matin.'],
      'Quelle phrase reprend fidèlement le texte ?',
      'Un jour d’ouverture a été remplacé par un autre moment.',
      'Observe les mots « désormais » et « en échange ».',
      ['La bibliothèque ferme définitivement.', 'Elle ouvre encore, notamment le dimanche matin.'],
      ['La bibliothèque ouvre tous les jours.', 'Elle est fermée le mercredi.'],
      ['La bibliothèque a toujours fermé le mercredi.', '« Désormais » annonce un changement.'],
    ),
    qc(
      ['Le sommet', 'Malgré ses ampoules, Salim refusa de redescendre.', 'Il atteignit le sommet à midi.'],
      'Quelle phrase reprend fidèlement le texte ?',
      'Salim a continué en dépit de la douleur.',
      'Repère le sens du mot « malgré ».',
      ['Salim est redescendu à cause de ses ampoules.', 'Il refuse de redescendre.'],
      ['Salim n’avait aucune gêne.', 'Il avait des ampoules.'],
      ['Salim a atteint le sommet dans la nuit.', 'Le texte indique midi.'],
    ),
    qc(
      ['Le musée', 'Le gardien n’autorise les photos que sans flash.', 'Les visiteurs règlent donc leurs appareils.'],
      'Quelle phrase reprend fidèlement le texte ?',
      'On peut photographier à condition de couper le flash.',
      'Lis bien « n’autorise… que » : c’est une permission limitée.',
      ['Les photos sont totalement interdites.', '« Ne… que » limite la permission, il ne l’enlève pas.'],
      ['Le flash est obligatoire.', 'Le gardien demande le contraire.'],
      ['Seul le gardien peut photographier.', 'La permission s’adresse aux visiteurs.'],
    ),
    qc(
      ['La lettre', 'Hélène écrivit dix brouillons à son ancienne amie.', 'Elle n’en envoya aucun.'],
      'Quelle phrase reprend fidèlement le texte ?',
      'Son amie n’a reçu aucun de ces textes.',
      'Compare « dix brouillons » et « aucun ».',
      ['Hélène a envoyé le dernier brouillon.', '« Aucun » exclut tous les brouillons.'],
      ['Hélène n’a rien écrit.', 'Elle a écrit dix brouillons.'],
      ['Son amie lui a répondu dix fois.', 'Aucune réponse n’est mentionnée.'],
    ),
  ],
  n3: [
    sa(
      ['Le phare', 'Le vieux phare domine la baie.', 'Depuis la tempête, sa lampe reste éteinte.'],
      'Quel événement a précédé la panne ? Écris un mot du texte.',
      ['tempête', 'la tempête'],
      'Cherche le mot placé après « depuis ».',
      ['baie', 'La baie est le lieu dominé par le phare, pas un événement.'],
      ['lampe', 'La lampe est l’objet en panne, pas l’événement.'],
    ),
    sa(
      ['Le départ', 'Inaya boucla sa valise à l’aube.', 'Elle emportait seulement un carnet et deux pulls.'],
      'Dans quel objet emporté peut-elle écrire ? Écris un mot du texte.',
      ['carnet', 'un carnet', 'le carnet'],
      'Relis la liste de ce qu’elle emporte.',
      ['valise', 'La valise sert à transporter, pas à écrire.'],
      ['pulls', 'Les pulls se portent, on n’y écrit pas.'],
    ),
    sa(
      [
        'La panne',
        'L’ascenseur s’arrêta entre deux étages.',
        'Rémi pressa le bouton d’alarme et attendit le technicien.',
      ],
      'Qui doit venir le dépanner ? Écris un mot du texte.',
      ['technicien', 'le technicien'],
      'Cherche la personne que Rémi attend.',
      ['alarme', 'L’alarme est un signal, pas une personne.'],
      ['Rémi', 'Rémi est la personne bloquée.'],
    ),
    sa(
      ['La récolte', 'Les abeilles de Fanny ont beaucoup butiné.', 'En août, elle a rempli trente pots de miel.'],
      'En quel mois a lieu la mise en pots ? Écris-le.',
      ['août', 'en août', 'mois d’août', 'le mois d’août'],
      'Repère l’indication de temps dans la seconde phrase.',
      ['miel', 'Le miel est le produit, pas un mois.'],
      ['trente', 'C’est un nombre de pots, pas un mois.'],
    ),
    sa(
      [
        'Le héros discret',
        'Un enfant tomba dans le canal.',
        'Le boulanger plongea aussitôt et le ramena sur la berge.',
      ],
      'Quel est le métier du sauveteur ? Écris-le.',
      ['boulanger', 'le boulanger'],
      'Cherche qui plonge dans l’eau.',
      ['enfant', 'L’enfant est la personne sauvée.'],
      ['berge', 'La berge est le bord du canal.'],
    ),
    sa(
      ['La visite', 'Au château, le guide montra d’abord les cuisines.', 'La visite se termina dans la chapelle.'],
      'Quel lieu est visité en dernier ? Écris un mot du texte.',
      ['chapelle', 'la chapelle', 'dans la chapelle'],
      'Cherche le verbe « se termina » et lis la suite.',
      ['cuisines', 'Les cuisines sont visitées en premier.'],
      ['château', 'C’est le bâtiment entier, pas la dernière salle.'],
    ),
  ],
  n4: [
    sa(
      [
        'Le concours',
        'Margot apprenait à faire des tartes avec sa tante pour le concours.',
        'La cuisinière expérimentée surveillait le four ; l’apprentie, elle, pelait les pommes.',
        'La première avait déjà gagné trois fois.',
      ],
      'Qui a déjà gagné trois fois ? Écris un prénom ou un mot du texte.',
      [
        'tante',
        'sa tante',
        'la tante',
        'cuisinière',
        'la cuisinière',
        'cuisinière expérimentée',
        'la cuisinière expérimentée',
      ],
      'Relie « la première » à « la cuisinière expérimentée », puis cherche qui elle est.',
      ['Margot', 'Margot est l’apprentie : elle pèle les pommes.'],
      ['apprentie', 'L’apprentie est citée en second.'],
    ),
    sa(
      [
        'Le tournoi',
        'Aurélien affrontait Bastien en finale.',
        'Le gaucher menait d’un point.',
        'Son adversaire, Bastien, finit pourtant par le dépasser.',
      ],
      'Qui est le gaucher ? Écris son prénom.',
      ['Aurélien'],
      'Compare « le gaucher » et « son adversaire, Bastien » : ce sont deux joueurs différents.',
      ['Bastien', 'Bastien est présenté comme l’adversaire du gaucher.'],
      ['finale', 'La finale est le match, pas un joueur.'],
    ),
    sa(
      [
        'La voisine',
        'Mme Delorme confia son chat à Capucine.',
        'La collégienne le nourrit chaque soir.',
        'À son retour, la vieille dame lui offrit un livre.',
      ],
      'Qui reçoit le livre ? Écris un prénom ou un mot du texte.',
      ['Capucine', 'collégienne', 'la collégienne'],
      'Cherche qui est « la collégienne » et ce que désigne « lui ».',
      ['Mme Delorme', 'C’est elle, « la vieille dame », qui offre le livre.'],
      ['chat', 'Le chat ne reçoit pas de livre.'],
    ),
    sa(
      [
        'Le tableau',
        'Le peintre Armand regardait son élève Basile.',
        'Le jeune homme tenait le pinceau avec peine.',
        'Son maître ne dit rien, mais il sourit.',
      ],
      'Qui a du mal à tenir le pinceau ? Écris un prénom ou un mot du texte.',
      ['Basile', 'élève', 'l’élève', 'son élève', 'jeune homme', 'le jeune homme'],
      'Cherche qui est « le jeune homme » : le maître ou l’élève ?',
      ['Armand', 'Armand est le maître, celui qui sourit.'],
      ['maître', 'Le maître observe, il ne tient pas le pinceau.'],
    ),
    sa(
      [
        'La dispute',
        'Léna reprochait à Maud d’avoir oublié leur rendez-vous.',
        'La fautive baissa la tête.',
        'Elle promit de ne plus recommencer.',
      ],
      'Qui promet de ne plus recommencer ? Écris un prénom ou un mot du texte.',
      ['Maud', 'fautive', 'la fautive'],
      'Cherche qui est « la fautive » : celle qui a oublié.',
      ['Léna', 'Léna fait le reproche : elle n’a rien oublié.'],
      ['rendez-vous', 'Le rendez-vous n’est pas une personne.'],
    ),
    sa(
      [
        'Le sauvetage',
        'Le capitaine Roux lança une bouée à Timéo.',
        'Le naufragé s’y accrocha de toutes ses forces.',
        'Son sauveur le hissa ensuite à bord.',
      ],
      'Qui est hissé à bord ? Écris un prénom ou un mot du texte.',
      ['Timéo', 'naufragé', 'le naufragé'],
      'Cherche qui est « le naufragé », puis ce que désigne « le » dans « le hissa ».',
      ['Roux', 'Roux est « son sauveur » : c’est lui qui hisse.'],
      ['bouée', 'La bouée sert au sauvetage, elle n’est pas hissée ici.'],
    ),
  ],
  n5: [
    sujet(
      'Le jardin partagé',
      [
        'Rue des Lilas, un terrain vague dormait depuis dix ans.',
        'Au printemps, les habitants y ont planté des fèves et des fraisiers.',
        'M. Haddad, l’ancien maraîcher, a montré les gestes aux débutants.',
        'Si votre balcon vous semble trop petit, rejoignez-les le samedi.',
        'Une paire de gants suffit : le retraité prête le reste.',
      ],
      [
        li(
          'Ce texte veut surtout',
          'inviter le lecteur à participer',
          'faire rire le lecteur',
          'expliquer comment pousse une fève',
          'se plaindre d’un terrain abandonné',
        ),
        li(
          'D’après le texte, un débutant doit apporter',
          'des gants',
          'des graines',
          'ses propres outils',
          'un fraisier',
        ),
      ],
      [
        ec('« Le retraité » désigne M.', 'Haddad', 'M. Haddad', 'monsieur Haddad'),
        ec('Écris le jour de la semaine où venir :', 'samedi', 'le samedi'),
      ],
      'Relève « rejoignez-les », puis cherche qui est « le retraité ».',
    ),
    sujet(
      'La traversée',
      [
        'En 1998, ma grand-mère Odile a traversé la baie à la nage.',
        'Elle avait cinquante ans et personne n’y croyait.',
        'Son frère Gaston la suivait en barque, avec du thé chaud.',
        'La nageuse a touché le sable après trois heures.',
        'Moi, je garde la photo où le rameur pleure.',
      ],
      [
        li(
          'Ce texte veut surtout',
          'raconter un souvenir de famille',
          'donner une règle de natation',
          'vendre une barque',
          'prouver que la baie est dangereuse',
        ),
        li(
          'D’après le texte, avant la traversée, les gens',
          'doutaient de sa réussite',
          'étaient sûrs qu’elle réussirait',
          'ignoraient tout du projet',
          'voulaient nager avec elle',
        ),
      ],
      [
        ec('Sur la photo, « le rameur » s’appelle', 'Gaston'),
        ec('Écris le nombre d’heures de nage :', 'trois', '3', 'trois heures', '3 heures'),
      ],
      'Cherche qui rame dans la barque et lis ce que « personne » pensait.',
    ),
    sujet(
      'Les martinets',
      [
        'Le martinet passe presque toute sa vie en vol, raconte notre guide.',
        'Ce grand voyageur revient chaque année en mai sous le toit de la mairie.',
        'Avant de refaire la façade, la commune a donc attendu le mois d’août.',
        'Les ouvriers ont aussi laissé libres les trous des nids.',
      ],
      [
        li(
          'Ce texte veut surtout',
          'informer sur un oiseau et sa protection',
          'effrayer les habitants',
          'faire la publicité d’un peintre',
          'raconter un rêve',
        ),
        li(
          'D’après le texte, les travaux ont été retardés pour',
          'ne pas déranger les oiseaux',
          'attendre une peinture neuve',
          'laisser sécher le toit',
          'fêter le mois de mai',
        ),
      ],
      [
        ec('« Ce grand voyageur » désigne le', 'martinet', 'le martinet'),
        ec('Écris le mois où l’oiseau revient :', 'mai', 'en mai', 'mois de mai', 'le mois de mai'),
      ],
      'Cherche l’oiseau dont on parle, puis la raison annoncée par « donc ».',
    ),
    sujet(
      'La cantine',
      [
        'Chers élèves, chaque midi, des kilos de pain finissent à la poubelle.',
        'Prenez un morceau, puis revenez en chercher si vous avez encore faim.',
        'Mme Vidal, la cheffe, pèsera les restes chaque vendredi.',
        'Ensemble, faisons fondre ce tas avant juin.',
      ],
      [
        li(
          'Ce texte veut surtout',
          'convaincre les élèves de moins gaspiller',
          'donner une recette de pain',
          'raconter la vie de la cheffe',
          'annoncer la fermeture de la cantine',
        ),
        li(
          'D’après le texte, un élève encore affamé peut',
          'retourner prendre du pain',
          'emporter le pain chez lui',
          'prendre tout le pain d’un coup',
          'peser les restes',
        ),
      ],
      [
        ec('« La cheffe » s’appelle Mme', 'Vidal', 'Mme Vidal', 'madame Vidal'),
        ec('Écris le jour de la pesée :', 'vendredi', 'le vendredi'),
      ],
      'Observe les verbes qui s’adressent aux élèves : « prenez », « revenez », « faisons ».',
    ),
  ],
};

// ───────────────────────── 2. Interpréter et justifier ─────────────────────────

export const INTERPRETATION: Banque3e = {
  n1: [
    qc(
      ['La porte', 'Hugo lut son bulletin.', 'Puis il claqua la porte de sa chambre.'],
      'Que laisse comprendre ce geste ?',
      'Il est en colère.',
      'Observe le verbe « claqua » : le geste est brusque.',
      ['Il est ravi.', 'Une joie ne se montre pas en claquant une porte.'],
      ['Il a sommeil.', 'Rien ne parle de fatigue.'],
    ),
    qc(
      ['Le colis', 'Jeanne secoua le paquet, puis le retourna dix fois.', 'Elle ne tenait plus en place.'],
      'Que laisse comprendre le texte ?',
      'Elle est impatiente de l’ouvrir.',
      'Relie les gestes répétés à « ne tenait plus en place ».',
      ['Elle veut le jeter.', 'On n’examine pas dix fois un paquet pour le jeter.'],
      ['Elle est triste.', 'Son agitation ne montre aucune tristesse.'],
    ),
    qc(
      ['Le noir', 'La lumière s’éteignit.', 'Noé agrippa le bras de sa sœur et ne le lâcha plus.'],
      'Que ressent Noé ?',
      'Il a peur.',
      'Demande-toi pourquoi on s’accroche à quelqu’un dans le noir.',
      ['Il est jaloux de sa sœur.', 'Rien n’oppose le frère et la sœur.'],
      ['Il s’ennuie.', 'On ne s’agrippe pas à un bras par ennui.'],
    ),
    qc(
      ['Le podium', 'Quand on appela son nom, Lina resta bouche ouverte.', '« Moi ? » répéta-t-elle.'],
      'Que ressent Lina ?',
      'Elle est surprise.',
      'Repère la question répétée et la bouche ouverte.',
      ['Elle est déçue.', 'Aucun signe de regret n’apparaît.'],
      ['Elle est furieuse.', 'Elle ne proteste pas : elle n’en revient pas.'],
    ),
    qc(
      ['La chaise', 'Depuis le départ de Max, son père laisse sa chaise à table.', 'Il la regarde souvent.'],
      'Que laisse comprendre ce détail ?',
      'Son fils lui manque.',
      'Relie la chaise gardée aux regards répétés.',
      ['Il veut vendre la chaise.', 'Il la garde à sa place.'],
      ['Il a oublié son fils.', 'Ses regards montrent qu’il y pense.'],
    ),
    qc(
      ['Le vase', 'Le vase gisait en morceaux.', 'Le petit frère, très rouge, cachait ses mains dans son dos.'],
      'Que devine-t-on ?',
      'Il se sent coupable.',
      'Observe la rougeur et les mains cachées près du vase brisé.',
      ['Il est fier de lui.', 'Une personne fière ne cache pas ses mains.'],
      ['Il n’a rien remarqué.', 'Sa rougeur montre qu’il sait ce qui s’est passé.'],
    ),
  ],
  n2: [
    qc(
      ['Le cadeau', '« C’est exactement ce qu’il me fallait », dit Paul.', 'Il rangea l’écharpe au fond d’un placard.'],
      'Quelle interprétation s’appuie le mieux sur le texte ?',
      'Paul remercie par politesse, sans aimer le cadeau.',
      'Compare les paroles de Paul avec son geste.',
      ['Paul adore son écharpe.', 'Il la range au fond d’un placard.'],
      ['Paul se moque ouvertement de la personne.', 'Ses mots restent aimables.'],
      ['Paul a déjà très chaud.', 'Le texte ne parle pas de la température.'],
    ),
    qc(
      [
        'L’invitation',
        'Sarah lut trois fois la liste des invités.',
        'Son nom n’y était pas. « Tant mieux », souffla-t-elle, la voix cassée.',
      ],
      'Quelle interprétation s’appuie le mieux sur le texte ?',
      'Elle est blessée et le cache.',
      'Compare « tant mieux » et la voix cassée.',
      ['Elle est soulagée de ne pas être invitée.', 'Sa voix cassée contredit ses mots.'],
      ['Elle n’a pas lu la liste.', 'Elle la lit trois fois.'],
      ['Elle prépare la fête.', 'Rien ne dit qu’elle organise la fête.'],
    ),
    qc(
      [
        'Le retour',
        'Après un an, le chien reconnut son maître avant tout le monde.',
        'L’homme dut s’asseoir sur le seuil, les yeux brillants.',
      ],
      'Quelle interprétation s’appuie le mieux sur le texte ?',
      'L’homme est très ému de ces retrouvailles.',
      'Relie « dut s’asseoir » aux yeux brillants.',
      ['L’homme est seulement fatigué par la marche.', 'Les yeux brillants montrent une émotion.'],
      ['L’homme a peur du chien.', 'C’est son chien, qui le reconnaît.'],
      ['L’homme regrette d’être revenu.', 'Aucun détail ne montre un regret.'],
    ),
    qc(
      [
        'La rédaction',
        'Le professeur posa la copie devant Elsa sans note.',
        '« Venez me voir. Je voudrais la lire à la classe. »',
      ],
      'Quelle interprétation s’appuie le mieux sur le texte ?',
      'Le professeur juge le travail réussi.',
      'Demande-toi pourquoi un professeur veut lire une copie à toute la classe.',
      ['Le professeur veut punir Elsa.', 'Rien n’annonce une punition.'],
      ['Elsa a rendu une feuille blanche.', 'On ne lit pas à la classe une feuille blanche.'],
      ['Le professeur a perdu la copie.', 'Il la pose devant elle.'],
    ),
    qc(
      ['Le dîner', 'Ils mangeaient face à face.', 'Elle parlait à son téléphone ; lui regardait la fenêtre.'],
      'Quelle interprétation s’appuie le mieux sur le texte ?',
      'La distance s’est installée entre eux.',
      'Observe que chacun regarde ailleurs.',
      ['Ils sont très heureux d’être ensemble.', 'Ils ne se parlent pas.'],
      ['Ils ne se connaissent pas.', 'Le texte ne permet pas de dire qu’ils sont des inconnus.'],
      ['Ils préparent ensemble une surprise.', 'Aucun détail ne montre un projet commun.'],
    ),
    qc(
      ['La maison', 'Les volets pendaient, l’herbe montait jusqu’aux fenêtres.', 'La boîte aux lettres débordait.'],
      'Quelle interprétation s’appuie le mieux sur le texte ?',
      'Personne n’habite plus ici depuis un moment.',
      'Additionne les trois indices : volets, herbe, courrier.',
      ['Les habitants viennent d’emménager.', 'L’herbe haute demande du temps.'],
      ['Le facteur ne passe jamais.', 'La boîte déborde : le courrier arrive.'],
      ['La maison est en fête.', 'Aucun détail ne montre une fête.'],
    ),
  ],
  n3: [
    sa(
      ['L’oral', 'Avant son exposé, Marius relut ses fiches.', 'Ses genoux tremblaient sous la table.'],
      'Marius est inquiet. Relève le verbe qui le prouve.',
      ['tremblaient', 'trembler'],
      'Cherche ce que fait son corps sans qu’il le veuille.',
      ['relut', 'Relire montre qu’il travaille, pas qu’il a peur.'],
      ['table', 'La table est un nom, pas un verbe.'],
    ),
    sa(
      ['La course', 'Aïcha franchit la ligne d’arrivée.', 'Elle rayonnait au milieu de la piste.'],
      'Aïcha est heureuse. Relève le verbe qui le dit le mieux.',
      ['rayonnait', 'rayonner'],
      'Cherche le verbe qui décrit l’air de son visage.',
      ['franchit', 'Franchir une ligne ne dit pas ce qu’elle ressent.'],
      ['piste', 'La piste est un lieu.'],
    ),
    sa(
      ['L’attente', 'Le père de Zoé regardait l’horloge.', 'Il arpentait le couloir de long en large.'],
      'Le père s’impatiente. Relève le verbe qui montre qu’il marche sans arrêt.',
      ['arpentait', 'arpenter'],
      'Cherche le verbe de mouvement.',
      ['regardait', 'Regarder l’horloge n’est pas marcher.'],
      ['couloir', 'Le couloir est un lieu.'],
    ),
    sa(
      ['Le refus', 'Victor tendit la main à son frère.', 'Celui-ci détourna les yeux et se tut.'],
      'Le frère refuse la paix. Relève le verbe qui montre qu’il évite le regard.',
      ['détourna', 'détourner'],
      'Cherche le verbe placé devant « les yeux ».',
      ['tendit', 'C’est le geste de Victor, qui cherche la paix.'],
      ['se tut', 'Ce verbe montre le silence, pas le regard évité.'],
    ),
    sa(
      ['Le gâteau', 'Il ne restait qu’une part.', 'Léon la dévora en un instant.'],
      'Léon avait très faim. Relève le verbe qui le prouve.',
      ['dévora', 'dévorer'],
      'Cherche le verbe qui dit comment il mange.',
      ['restait', 'Ce verbe parle du gâteau, pas de la faim.'],
      ['part', 'La part est un nom.'],
    ),
    sa(
      ['La nouvelle', 'En lisant le message, Rose s’effondra sur le canapé.', 'La télévision parlait toujours.'],
      'La nouvelle est terrible pour Rose. Relève le verbe qui le montre.',
      ['s’effondra', 'effondra', 's’effondrer'],
      'Cherche le geste de Rose après sa lecture.',
      ['parlait', 'C’est la télévision qui parle.'],
      ['lisant', 'Lire ne montre pas encore sa réaction.'],
    ),
  ],
  n4: [
    sa(
      ['La bravade', '« Même pas peur ! » lança Kylian.', 'Pourtant, il recula jusqu’au mur.'],
      'Ses paroles sont démenties. Relève le verbe d’action qui les contredit.',
      ['recula', 'reculer'],
      'Cherche ce que fait Kylian juste après « pourtant ».',
      ['lança', 'Ce verbe introduit ses paroles, il ne les contredit pas.'],
      ['mur', 'Le mur est un nom : on demande un verbe.'],
    ),
    sa(
      ['Le calme', '« Je suis parfaitement calme », dit Mme Faure.', 'Elle froissait sa convocation entre ses doigts.'],
      'Relève le verbe qui contredit ses paroles.',
      ['froissait', 'froisser'],
      'Observe ce que font ses doigts.',
      ['dit', 'Ce verbe introduit les paroles.'],
      ['suis', 'Il appartient aux paroles que l’on doit vérifier.'],
    ),
    sa(
      [
        'L’indifférence',
        '« Ce match ne m’intéresse pas », grogna Sami.',
        'Il guettait pourtant le score à chaque minute.',
      ],
      'Relève le verbe qui montre son intérêt réel.',
      ['guettait', 'guetter'],
      'Cherche l’action placée près du score.',
      ['grogna', 'Ce verbe donne le ton, pas son intérêt.'],
      ['intéresse', 'C’est le verbe des paroles, qui disent le contraire.'],
    ),
    sa(
      [
        'Les adieux',
        '« Bon débarras », marmonna le vieux gardien.',
        'Il resta à la grille bien après le dernier car et essuya ses lunettes embuées.',
      ],
      'Il n’est pas indifférent. Relève l’adjectif qui trahit des larmes possibles.',
      ['embuées', 'embuée', 'embués', 'embué'],
      'Regarde l’état de ses lunettes.',
      ['vieux', 'Cet adjectif donne son âge.'],
      ['dernier', 'Cet adjectif parle du car.'],
    ),
    sa(
      [
        'La modestie',
        '« Oh, ce n’est rien », dit Ninon.',
        'Elle avait pourtant posé la médaille bien en vue et l’astiquait chaque matin.',
      ],
      'Elle tient à sa médaille. Relève le verbe qui montre le soin répété.',
      ['astiquait', 'astiquer', 'l’astiquait'],
      'Cherche ce qu’elle fait « chaque matin ».',
      ['posé', 'Poser la médaille ne se répète pas chaque matin.'],
      ['dit', 'Ce verbe introduit ses paroles.'],
    ),
    sa(
      [
        'La visite',
        '« Reste autant que tu veux », répétait ma tante.',
        'Elle avait déjà posé ma valise près de la porte.',
      ],
      'Elle souhaite le départ. Relève le nom de l’objet qui le suggère.',
      ['valise', 'ma valise', 'la valise'],
      'Cherche l’objet déplacé avant le départ.',
      ['porte', 'La porte indique le lieu : l’objet déplacé est ailleurs dans la phrase.'],
      ['tante', 'La tante est une personne.'],
    ),
  ],
  n5: [
    sujet(
      'La barque',
      [
        'Chaque dimanche, grand-père repeignait la barque.',
        'Elle n’avait pas touché l’eau depuis la mort de grand-mère.',
        '« Un bateau, ça s’entretient », disait-il d’un ton bourru.',
        'Puis il restait longtemps assis, le pinceau sec à la main, face au lac.',
      ],
      [
        li(
          'La barque entretenue montre qu’il',
          'reste attaché au souvenir de sa femme',
          'prépare une course sur le lac',
          'veut la vendre très cher',
          'aime surtout la peinture',
        ),
        li(
          'La meilleure justification est',
          '« il restait longtemps assis, le pinceau sec à la main »',
          '« chaque dimanche »',
          '« un bateau, ça s’entretient »',
          '« repeignait la barque »',
        ),
      ],
      [
        ec('Relève l’adjectif qui qualifie son ton :', 'bourru'),
        ec('Relève l’adjectif qui montre que son pinceau ne sert plus :', 'sec'),
      ],
      'Compare ses paroles pratiques avec sa longue immobilité face au lac.',
    ),
    sujet(
      'Le bus',
      [
        'Au terminus, Amira descendit la dernière.',
        'Sa nouvelle école se dressait de l’autre côté de la rue.',
        'Elle relut le plan qu’elle connaissait par cœur.',
        'Puis elle attendit le feu vert, qui passa trois fois sans elle.',
      ],
      [
        li(
          'Son attitude montre qu’elle',
          'redoute d’entrer dans sa nouvelle école',
          's’est trompée de bus',
          'admire les feux de la ville',
          'a oublié le chemin',
        ),
        li(
          'La meilleure justification est',
          '« le feu vert […] passa trois fois sans elle »',
          '« au terminus »',
          '« de l’autre côté de la rue »',
          '« Amira descendit »',
        ),
      ],
      [
        ec('Relève l’objet qu’elle relit pour gagner du temps :', 'plan', 'le plan'),
        ec('Écris combien de fois le feu passe au vert :', 'trois', '3', 'trois fois', '3 fois'),
      ],
      'Demande-toi pourquoi elle relit un plan déjà connu et ne traverse pas.',
    ),
    sujet(
      'La partition',
      [
        'Mon voisin jurait avoir abandonné le violon.',
        '« Du temps perdu », disait-il en haussant les épaules.',
        'Un soir, derrière ses volets clos, j’entendis une valse hésitante.',
        'Elle recommença dix fois au même endroit.',
      ],
      [
        li(
          'On comprend que le voisin',
          'aime encore la musique sans l’avouer',
          'déteste vraiment son violon',
          'écoute la radio très fort',
          'donne des cours à des élèves',
        ),
        li(
          'La meilleure justification est',
          '« Elle recommença dix fois au même endroit. »',
          '« jurait avoir abandonné le violon »',
          '« en haussant les épaules »',
          '« Mon voisin »',
        ),
      ],
      [
        ec('Relève l’adjectif qui montre que le jeu n’est plus sûr :', 'hésitante', 'hésitant'),
        ec('Relève le nom de la danse jouée :', 'valse', 'une valse', 'la valse'),
      ],
      'Compare ce qu’il dit et ce qu’on entend derrière les volets.',
    ),
    sujet(
      'La récompense',
      [
        'Le directeur annonça que l’usine fermerait en mars.',
        'Puis il offrit à chacun un stylo gravé « Merci ».',
        'Fatou, vingt-deux ans de maison, regarda longtemps le sien.',
        'Elle le laissa sur la table et sortit sans un mot.',
      ],
      [
        li(
          'Le geste de Fatou exprime',
          'le refus d’un remerciement dérisoire',
          'la joie de partir en vacances',
          'un simple oubli',
          'l’admiration pour le directeur',
        ),
        li(
          'La meilleure justification est',
          '« regarda longtemps le sien. Elle le laissa sur la table »',
          '« l’usine fermerait en mars »',
          '« un stylo gravé »',
          '« Le directeur annonça »',
        ),
      ],
      [
        ec('Relève le mot gravé :', 'merci'),
        ec(
          'Écris le nombre d’années passées par Fatou dans l’usine :',
          'vingt-deux',
          '22',
          'vingt deux',
          'vingt-deux ans',
          '22 ans',
          'vingt deux ans',
        ),
      ],
      'Mesure l’écart entre vingt-deux ans de travail et un stylo.',
    ),
  ],
};

// ───────────────────────── 3. Procédés d'écriture ─────────────────────────

const COMPARAISON = 'une comparaison';
const METAPHORE = 'une métaphore';
const PERSONNIFICATION = 'une personnification';
const ANAPHORE = 'une anaphore';

const POURQUOI_NON = {
  [COMPARAISON]: 'Une comparaison rapproche deux choses avec un mot comme « comme » ou « tel ».',
  [METAPHORE]: 'Une métaphore est une image sans mot-outil. Des gestes humains ? Dis plutôt « personnification ».',
  [PERSONNIFICATION]: 'Une personnification prête à une chose ou à un animal les gestes d’une personne.',
  [ANAPHORE]: 'Une anaphore répète les mêmes mots au début de vers ou de propositions.',
} as const;
type Procede = keyof typeof POURQUOI_NON;

const nommer = (titre: string, lignes: readonly string[], bon: Procede, faux: readonly Procede[], preuve: string) =>
  qc(
    [titre, ...lignes],
    'Quel procédé d’écriture reconnais-tu ?',
    bon,
    preuve,
    ...faux.map((f) => [f, POURQUOI_NON[f]] as const),
  );

const ecrireProcede = (titre: string, lignes: readonly string[], bon: Procede, preuve: string) => {
  const nom = bon.replace(/^une /, '');
  return sa(
    [titre, ...lignes],
    'Quel procédé d’écriture est utilisé ? Écris son nom.',
    [nom, bon, /^[aeiou]/.test(nom) ? `l’${nom}` : `la ${nom}`],
    preuve,
    ...(Object.keys(POURQUOI_NON) as Procede[])
      .filter((p) => p !== bon)
      .map((p) => [p.replace(/^une /, ''), POURQUOI_NON[p]] as const),
  );
};

/** Niveau 4 : un faux ami (« comme » de cause ou d'habitude) ou un mot-outil inattendu. */
const piege = (titre: string, lignes: readonly string[], bon: Procede, preuve: string): Saisie => ({
  ...ecrireProcede(titre, lignes, bon, preuve),
  question: 'Quel procédé d’écriture trouves-tu dans la dernière phrase ? Écris son nom.',
});

export const PROCEDES: Banque3e = {
  n1: [
    nommer(
      'Le lac',
      ['Le lac brillait comme un miroir.'],
      COMPARAISON,
      [PERSONNIFICATION, ANAPHORE],
      'Repère le mot « comme », qui rapproche le lac et un miroir.',
    ),
    nommer(
      'L’horloge',
      ['La vieille horloge se plaignait de son grand âge.'],
      PERSONNIFICATION,
      [COMPARAISON, ANAPHORE],
      'Observe le verbe « se plaignait » : une personne se plaint, pas un objet.',
    ),
    nommer(
      'Partir',
      ['Partir pour oublier.', 'Partir pour apprendre.', 'Partir pour revenir.'],
      ANAPHORE,
      [COMPARAISON, PERSONNIFICATION],
      'Regarde le début de chaque ligne : le même mot revient.',
    ),
    nommer(
      'La foule',
      ['Les manifestants avançaient tel un fleuve en crue.'],
      COMPARAISON,
      [PERSONNIFICATION, ANAPHORE],
      'Repère le mot « tel », qui rapproche la foule et un fleuve.',
    ),
    nommer(
      'Le vent',
      ['Le vent grincheux frappait aux volets pour réclamer qu’on lui ouvre.'],
      PERSONNIFICATION,
      [COMPARAISON, ANAPHORE],
      'Observe : le vent « réclame » et se montre « grincheux », comme une personne.',
    ),
    nommer(
      'Ma ville',
      ['Ma ville aux toits gris,', 'ma ville aux ponts noirs,', 'ma ville où je reviens.'],
      ANAPHORE,
      [COMPARAISON, PERSONNIFICATION],
      'Lis le début des trois vers : « ma ville » revient.',
    ),
  ],
  n2: [
    nommer(
      'Le garçon',
      ['Ce garçon est un ouragan.'],
      METAPHORE,
      [COMPARAISON, PERSONNIFICATION, ANAPHORE],
      'Remarque qu’aucun mot « comme » n’annonce l’image de l’ouragan.',
    ),
    nommer(
      'La plaine',
      ['La plaine enneigée ressemblait à un drap blanc.'],
      COMPARAISON,
      [METAPHORE, PERSONNIFICATION, ANAPHORE],
      'Repère « ressemblait à » : le rapprochement est annoncé.',
    ),
    nommer(
      'Le port',
      ['La mer berçait le port et lui murmurait des secrets.'],
      PERSONNIFICATION,
      [COMPARAISON, METAPHORE, ANAPHORE],
      'Observe que la mer « berce » et « murmure des secrets » comme une personne.',
    ),
    nommer(
      'Jamais',
      ['Jamais je n’ai plié, jamais je n’ai menti, jamais je n’ai fui.'],
      ANAPHORE,
      [COMPARAISON, METAPHORE, PERSONNIFICATION],
      'Compte les reprises de « jamais je n’ai » en tête de proposition.',
    ),
    nommer(
      'Les yeux',
      ['Ses yeux : deux braises dans la nuit.'],
      METAPHORE,
      [COMPARAISON, PERSONNIFICATION, ANAPHORE],
      'Remarque que les yeux sont appelés « braises », sans mot-outil.',
    ),
    nommer(
      'Le colosse',
      ['Le colosse marchait pareil à une montagne.'],
      COMPARAISON,
      [METAPHORE, PERSONNIFICATION, ANAPHORE],
      'Repère « pareil à », qui annonce le rapprochement.',
    ),
  ],
  n3: [
    ecrireProcede(
      'La classe',
      ['À midi, la classe devint une ruche.'],
      METAPHORE,
      'Cherche un mot-outil : il n’y en a aucun.',
    ),
    ecrireProcede(
      'Le soir',
      ['Les réverbères veillaient sur les passants et leur souhaitaient bonne nuit.'],
      PERSONNIFICATION,
      'Demande-toi qui peut « souhaiter bonne nuit ».',
    ),
    ecrireProcede(
      'Le coureur',
      ['Il filait, semblable à une flèche.'],
      COMPARAISON,
      'Repère le mot « semblable », qui rapproche le coureur et une flèche.',
    ),
    ecrireProcede(
      'Liberté',
      ['Pour nos écoles, nous marcherons.', 'Pour nos rues, nous marcherons.', 'Pour nos enfants, nous marcherons.'],
      ANAPHORE,
      'Observe le premier mot de chaque ligne.',
    ),
    ecrireProcede(
      'Le temps',
      ['Le temps est un voleur.'],
      METAPHORE,
      'Observe : le temps est appelé « voleur », sans « comme ».',
    ),
    ecrireProcede(
      'La forêt',
      ['Les branches s’étiraient en bâillant et saluaient le matin.'],
      PERSONNIFICATION,
      'Demande-toi qui bâille et salue d’habitude.',
    ),
  ],
  n4: [
    piege(
      'La cour',
      ['Comme il avait plu toute la nuit, la cour était un miroir.'],
      METAPHORE,
      'Vérifie le rôle de « comme » : ici, il donne une cause.',
    ),
    piege(
      'La lune',
      ['Comme chaque soir, la lune curieuse lisait par-dessus mon épaule.'],
      PERSONNIFICATION,
      'Écarte « comme chaque soir », qui marque une habitude. Observe ensuite le verbe « lisait ».',
    ),
    piege(
      'Les draps',
      ['Le vent s’était levé.', 'Au fond du jardin, les draps avaient l’air de grands fantômes.'],
      COMPARAISON,
      'Repère « avaient l’air de » : cette expression annonce le rapprochement.',
    ),
    piege(
      'Le village',
      ['Beaucoup sont partis.', 'Rester pour les siens, rester pour la terre, rester malgré tout.'],
      ANAPHORE,
      'Compare le début des trois groupes de la dernière phrase.',
    ),
    piege(
      'Le silence',
      ['Personne n’osait parler.', 'Le silence de mon père ressemblait à un mur.'],
      COMPARAISON,
      'Repère « ressemblait à » : ces mots jouent le rôle de « comme ».',
    ),
    piege(
      'La classe',
      ['L’été, l’école est vide.', 'Comme chaque année, les chaises s’ennuient et rêvent de septembre.'],
      PERSONNIFICATION,
      'Écarte « comme chaque année », puis demande-toi qui peut rêver.',
    ),
  ],
  n5: [
    sujet(
      'La grève',
      [
        'Les machines dormaient dans l’atelier désert.',
        'Les bras croisés, pour le pain.',
        'Les bras croisés, pour les nôtres.',
        'Les bras croisés, jusqu’à demain.',
      ],
      [
        li(
          'Le procédé de la ligne 1 sert à',
          'rendre l’arrêt du travail presque vivant',
          'compter les machines',
          'dire que l’atelier est neuf',
          'montrer un ouvrier endormi',
        ),
        li(
          'La répétition des lignes 2 à 4 sert à',
          'insister sur la détermination',
          'montrer une hésitation',
          'décrire un geste de sport',
          'annoncer la fin de la grève',
        ),
      ],
      [
        ec('Nom du procédé de la ligne 1 :', 'personnification', 'une personnification'),
        ec('Nom du procédé des lignes 2 à 4 :', 'anaphore', 'une anaphore'),
      ],
      'Observe d’abord les machines, puis le début des trois dernières lignes.',
    ),
    sujet(
      'Le départ',
      [
        'Le quai était une fourmilière.',
        'Ma mère, pâle comme un linge, serrait mon sac.',
        'Le train siffla : il fallait monter.',
      ],
      [
        li(
          'Le procédé de la ligne 1 sert à',
          'montrer l’agitation et le nombre de gens',
          'décrire de vrais insectes',
          'dire que le quai est vide',
          'montrer le calme du matin',
        ),
        li(
          'Le procédé de la ligne 2 sert à',
          'rendre visible l’émotion de la mère',
          'dire qu’elle fait la lessive',
          'décrire la couleur du sac',
          'montrer qu’elle est ravie',
        ),
      ],
      [
        ec('Nom du procédé de la ligne 1 :', 'métaphore', 'une métaphore'),
        ec('Nom du procédé de la ligne 2 :', 'comparaison', 'une comparaison'),
      ],
      'Cherche le mot-outil dans chacune des deux premières lignes.',
    ),
    sujet(
      'La canicule',
      [
        'La ville haletait et réclamait de l’ombre.',
        'Le goudron collait comme du caramel.',
        'Personne ne sortait avant le soir.',
      ],
      [
        li(
          'Le procédé de la ligne 1 sert à',
          'faire sentir la souffrance due à la chaleur',
          'décrire un habitant précis',
          'vanter la fraîcheur des rues',
          'annoncer une pluie',
        ),
        li(
          'Le procédé de la ligne 2 sert à',
          'faire sentir la matière ramollie',
          'donner envie d’un dessert',
          'dire que la rue est glissante de gel',
          'montrer la couleur du ciel',
        ),
      ],
      [
        ec('Nom du procédé de la ligne 1 :', 'personnification', 'une personnification'),
        ec('Nom du procédé de la ligne 2 :', 'comparaison', 'une comparaison'),
      ],
      'Demande-toi qui peut haleter, puis cherche le mot-outil.',
    ),
    sujet(
      'La promesse',
      [
        'Je reviendrai quand les amandiers fleuriront.',
        'Je reviendrai quand la rivière chantera.',
        'Mon cœur est une valise toujours prête.',
      ],
      [
        li(
          'La répétition des lignes 1 et 2 sert à',
          'renforcer la promesse de retour',
          'marquer un doute sur le retour',
          'raconter un retour déjà fait',
          'donner un ordre à un ami',
        ),
        li(
          'L’image de la ligne 3 montre',
          'une envie de partir à tout moment',
          'un métier de bagagiste',
          'une peur des voyages',
          'un cœur malade',
        ),
      ],
      [
        ec('Nom du procédé des lignes 1 et 2 :', 'anaphore', 'une anaphore'),
        ec('Nom du procédé de la ligne 3 :', 'métaphore', 'une métaphore'),
      ],
      'Regarde le début des deux premières lignes, puis l’image du cœur.',
    ),
  ],
};

// ───────────────────────── 4. La langue au service du sens ─────────────────────────

const CHOIX_LANGUE = 'Que montre ce choix de langue ?';

const pejoratif = (titre: string, ligne: string, mot: string, pieges: readonly Faux[]) =>
  sa(
    [titre, ligne],
    'Relève le nom qui critique ce qu’il désigne.',
    [mot],
    'Cherche le nom qui critique la chose au lieu de la nommer simplement.',
    ...pieges,
  );

const incertain = (titre: string, lignes: readonly string[], verbe: string, pieges: readonly Faux[]) =>
  sa(
    [titre, ...lignes],
    'Une information n’est pas confirmée. Relève le verbe qui la présente ainsi.',
    [verbe],
    'Cherche le verbe au conditionnel : l’information reste une éventualité.',
    ...pieges,
  );

const IMPARFAIT = 'Ce verbe est à l’imparfait : il raconte un fait passé, présenté comme réel.';
const FUTUR = 'Ce verbe est au futur : le fait est annoncé sans réserve.';
const SUR = 'Ce verbe présente un fait comme certain.';

export const LANGUE: Banque3e = {
  n1: [
    qc(
      ['Le titre', 'Le voleur du musée serait déjà à l’étranger.'],
      CHOIX_LANGUE,
      'L’information n’est pas confirmée.',
      'Observe « serait » : ce verbe est au conditionnel.',
      ['L’information est certaine.', 'Pour une certitude, on écrirait « est ».'],
      ['On donne un ordre au voleur.', 'Un ordre s’exprime à l’impératif.'],
    ),
    qc(
      ['La victoire', 'Quel but magnifique !'],
      CHOIX_LANGUE,
      'Une vive émotion.',
      'Repère le point d’exclamation et l’adjectif.',
      ['Une question sur le but.', 'Il n’y a pas de point d’interrogation.'],
      ['Un doute sur le but.', 'La phrase affirme avec force.'],
    ),
    qc(
      ['La demeure', 'Ils habitent une bicoque au bout du chemin.'],
      CHOIX_LANGUE,
      'Un jugement défavorable sur la maison.',
      'Observe le nom « bicoque » : il déprécie la maison.',
      ['Une admiration pour la maison.', 'Ce nom ne valorise pas.'],
      ['Une maison immense.', 'Une bicoque est une très petite maison.'],
    ),
    qc(
      ['Le bateau', 'Nous avons traversé sur un vieux rafiot.'],
      CHOIX_LANGUE,
      'Un jugement défavorable sur le bateau.',
      'Observe le nom « rafiot » : il déprécie le navire.',
      ['Un navire luxueux.', 'Ce nom désigne un mauvais navire.'],
      ['Un navire tout neuf.', 'L’adjectif « vieux » dit le contraire.'],
    ),
    qc(
      ['La rumeur', 'Le maire démissionnerait avant l’été.'],
      CHOIX_LANGUE,
      'Le fait est présenté comme possible.',
      'Observe « démissionnerait » : ce verbe est au conditionnel.',
      ['Le fait a déjà eu lieu.', 'Le verbe n’est pas au passé.'],
      ['Le fait est sûr.', 'Pour un fait sûr, on écrirait « démissionnera ».'],
    ),
    qc(
      ['Le cri', 'Au secours ! La barque coule !'],
      CHOIX_LANGUE,
      'L’urgence et l’émotion.',
      'Repère les points d’exclamation et les phrases très courtes.',
      ['Un récit calme.', 'La ponctuation marque l’émotion.'],
      ['Une hésitation.', 'Aucun point de suspension ne marque une hésitation.'],
    ),
  ],
  n2: [
    qc(
      ['Le plat', 'La cuisine embaumait : thym, laurier, oignon doré, beurre chantant.'],
      'Quel est l’effet de ces mots réunis ?',
      'Ils font sentir les odeurs et la gourmandise.',
      'Regroupe les mots : tous parlent de cuisine et de parfums.',
      ['Ils créent une ambiance de peur.', 'Aucun mot n’évoque un danger.'],
      ['Ils expliquent une règle de grammaire.', 'La phrase décrit une cuisine.'],
      ['Ils montrent la saleté du lieu.', 'Le verbe « embaumait » est favorable.'],
    ),
    qc(
      ['La chambre', 'Une odeur de renfermé, des murs lépreux, une paillasse grise.'],
      'Quel est l’effet de ces mots réunis ?',
      'Ils donnent une image misérable du lieu.',
      'Observe que chaque détail est désagréable.',
      ['Ils donnent envie d’y dormir.', 'Tous les détails repoussent.'],
      ['Ils montrent un lieu neuf.', 'Des murs « lépreux » sont abîmés.'],
      ['Ils font rire le lecteur.', 'Rien n’est comique dans ces détails.'],
    ),
    qc(
      ['La falaise', 'Gouffre, vertige, abîme : il n’osait plus un pas.'],
      'Quel est l’effet de ces mots réunis ?',
      'Ils font partager la peur du vide.',
      'Cherche l’idée commune aux trois premiers noms.',
      ['Ils décrivent une promenade paisible.', 'Il n’ose plus avancer.'],
      ['Ils comptent les pas.', 'Aucun nombre n’est donné.'],
      ['Ils vantent un paysage de plage.', 'Les mots désignent le vide.'],
    ),
    qc(
      ['Le témoin', 'La voiture roulerait trop vite selon un passant.'],
      'Pourquoi le journaliste écrit-il « roulerait » ?',
      'Il ne garantit pas l’information.',
      'Observe le conditionnel et les mots « selon un passant ».',
      ['Il est sûr de la vitesse.', 'Il écrirait alors « roulait ».'],
      ['Il parle de l’avenir du passant.', 'La phrase porte sur la voiture.'],
      ['Il demande à la voiture de ralentir.', 'La phrase ne donne aucun ordre.'],
    ),
    qc(
      ['La réunion', 'Enfin ! Vous voilà ! Quelle joie !'],
      'Quel est l’effet de cette ponctuation ?',
      'Elle fait entendre l’élan de celui qui parle.',
      'Repère les trois points d’exclamation.',
      ['Elle rend le ton neutre.', 'Une phrase neutre finit par un simple point.'],
      ['Elle pose trois questions.', 'Aucun point d’interrogation n’apparaît.'],
      ['Elle coupe les paroles d’un autre.', 'Une seule personne s’exprime.'],
    ),
    qc(
      ['Le portrait', 'Elle avança, droite, lumineuse, royale.'],
      'Quel jugement ces adjectifs portent-ils ?',
      'Un jugement admiratif.',
      'Demande-toi si ces trois adjectifs valorisent ou critiquent.',
      ['Un jugement moqueur.', 'Aucun adjectif ne rabaisse la personne.'],
      ['Aucun jugement.', 'Ces adjectifs expriment une admiration.'],
      ['Un jugement de pitié.', 'Rien ne montre la faiblesse.'],
    ),
  ],
  n3: [
    pejoratif('La ferme', 'Le marchand nous a vendu un canasson épuisé.', 'canasson', [
      ['marchand', 'Ce nom désigne un métier sans le critiquer.'],
      ['épuisé', 'Ce mot est un adjectif : on demande un nom.'],
    ]),
    pejoratif('Le bureau', 'Le soir, la paperasse envahit la table du directeur.', 'paperasse', [
      ['table', 'Ce nom désigne le meuble sans le critiquer.'],
      ['directeur', 'Ce nom désigne une fonction.'],
    ]),
    pejoratif('La route', 'Sa guimbarde toussa devant la mairie.', 'guimbarde', [
      ['mairie', 'Ce nom désigne un bâtiment.'],
      ['toussa', 'C’est un verbe : on demande un nom.'],
    ]),
    pejoratif('La copie', 'Au bas de la page, un gribouillis tenait lieu de signature.', 'gribouillis', [
      ['page', 'Ce nom ne porte aucun jugement.'],
      ['signature', 'Ce nom désigne ce qu’on attendait, sans critique.'],
    ]),
    pejoratif('Les vacances', 'Toute la famille s’entassa dans la bicoque du cousin.', 'bicoque', [
      ['famille', 'Ce nom ne critique personne.'],
      ['cousin', 'Ce nom désigne un parent.'],
    ]),
    pejoratif('Le quai', 'Au bout du quai rouillait un rafiot sans nom.', 'rafiot', [
      ['quai', 'Ce nom désigne le lieu.'],
      ['nom', 'Ce nom ne désigne pas la chose critiquée.'],
    ]),
  ],
  n4: [
    incertain(
      'L’incendie',
      ['Le feu ravageait la colline depuis midi.', 'Un campeur imprudent en serait la cause.'],
      'serait',
      [
        ['ravageait', IMPARFAIT],
        ['ravage', SUR],
      ],
    ),
    incertain(
      'La découverte',
      ['Les ouvriers ont trouvé un coffre.', 'Il contiendrait des pièces anciennes.', 'Un expert viendra lundi.'],
      'contiendrait',
      [
        ['viendra', FUTUR],
        ['ont trouvé', SUR],
      ],
    ),
    incertain(
      'Le transfert',
      ['Le joueur s’entraînait encore hier.', 'Il rejoindrait un club étranger en juin.'],
      'rejoindrait',
      [
        ['s’entraînait', IMPARFAIT],
        ['entraînait', IMPARFAIT],
      ],
    ),
    incertain(
      'La panne',
      ['La gare restait fermée ce matin.', 'Les trains reprendraient à midi.', 'Des cars attendent sur la place.'],
      'reprendraient',
      [
        ['restait', IMPARFAIT],
        ['attendent', SUR],
      ],
    ),
    incertain(
      'L’animal',
      ['Une bête rôdait près des fermes.', 'Elle aurait la taille d’un loup.', 'Les bergers veilleront cette nuit.'],
      'aurait',
      [
        ['rôdait', IMPARFAIT],
        ['veilleront', FUTUR],
      ],
    ),
    incertain(
      'Le tableau',
      ['Le musée possédait une toile sans signature.', 'Elle viendrait d’un grand atelier.'],
      'viendrait',
      [
        ['possédait', IMPARFAIT],
        ['possède', SUR],
      ],
    ),
  ],
  n5: [
    sujet(
      'Le parking',
      [
        'Béton, grillages, enseignes : le parking s’étirait sans un arbre.',
        'Près d’un entrepôt stationnait une guimbarde sans roues.',
        'Un promoteur promettrait pourtant un parc pour l’an prochain.',
      ],
      [
        li(
          'Les mots de la ligne 1 donnent une impression',
          'de dureté et de vide',
          'de fête et de couleurs',
          'de calme à la campagne',
          'de richesse',
        ),
        li(
          'Le conditionnel de la ligne 3 montre que la promesse',
          'reste douteuse',
          'est déjà tenue',
          'est un ordre',
          'date d’un lointain passé',
        ),
      ],
      [
        ec('Relève le verbe au conditionnel :', 'promettrait'),
        ec('Relève le nom qui juge la voiture :', 'guimbarde', 'une guimbarde'),
      ],
      'Observe le décor, puis le verbe qui se termine par « -rait ».',
    ),
    sujet(
      'Le château',
      [
        'Splendide, éclatant, glorieux, le château dominait la vallée !',
        'Les ducs y donnaient des fêtes sans fin.',
        'Aujourd’hui, une bicoque de gardien occuperait la cour, dit-on.',
      ],
      [
        li('La ligne 1 exprime surtout', 'l’admiration', 'le dégoût', 'la peur', 'l’indifférence'),
        li(
          'Le conditionnel de la ligne 3 montre que le narrateur',
          'ne confirme pas la rumeur',
          'a vu la cour de ses yeux',
          'ordonne de construire',
          'raconte un fait sûr',
        ),
      ],
      [
        ec('Relève le verbe au conditionnel :', 'occuperait'),
        ec('Relève le nom qui déprécie le logement du gardien :', 'bicoque', 'une bicoque'),
      ],
      'Compare les adjectifs de la ligne 1 avec le nom de la ligne 3.',
    ),
    sujet(
      'La traversée',
      [
        'Vagues énormes, écume, rafales : la mer attaquait.',
        'Notre rafiot craquait de toutes parts.',
        'Le port ne serait plus très loin, répétait le capitaine.',
      ],
      [
        li(
          'Les mots de la ligne 1 installent',
          'une ambiance de danger',
          'une ambiance de vacances',
          'une ambiance de silence',
          'une ambiance de fête',
        ),
        li(
          'Le conditionnel de la ligne 3 montre que l’arrivée',
          'n’est pas assurée',
          'a déjà eu lieu',
          'est interdite',
          'est certaine',
        ),
      ],
      [
        ec('Relève le verbe au conditionnel :', 'serait'),
        ec('Relève le nom qui juge le navire :', 'rafiot', 'un rafiot', 'notre rafiot'),
      ],
      'Observe la mer, puis le verbe en « -rait » de la dernière ligne.',
    ),
    sujet(
      'Le bureau',
      [
        'Piles, dossiers, classeurs, tampons : on ne voyait plus la fenêtre.',
        'Toute cette paperasse montait jusqu’au plafond.',
        'M. Brun retrouverait pourtant chaque feuille en une minute.',
      ],
      [
        li('Les noms de la ligne 1 donnent une impression', 'd’encombrement', 'de propreté', 'de vide', 'de vacances'),
        li(
          'Le conditionnel de la ligne 3 montre que cet exploit',
          'n’est pas vérifié',
          'a été mesuré',
          'est obligatoire',
          'est impossible',
        ),
      ],
      [
        ec('Relève le verbe au conditionnel :', 'retrouverait'),
        ec('Relève le nom qui juge les papiers :', 'paperasse', 'la paperasse', 'cette paperasse'),
      ],
      'Observe l’accumulation, puis la terminaison du dernier verbe.',
    ),
  ],
};

// ───────────────────────── Faits cités ─────────────────────────

const P2026 = 'francais-cycle4-2026';
const P2020 = 'cycle4-2020';

const f = (id: string, source: string, citation: string): Fait => ({ id: `l3-${id}`, source, citation });

export const FAITS_3E = {
  visee: f('prog-visee', P2026, 'Identifier la ou les visées de textes et de supports variés.'),
  substituts: f('prog-substituts', P2020, 'de se doter d’automatismes quant au repérage des substituts du nom'),
  implicite: f(
    'prog-implicite',
    P2020,
    'par l’élucidation de l’implicite et par l’aptitude à se représenter ce qui est écrit',
  ),
  justifier: f('prog-justifier', P2026, 'Justifier son interprétation en s’appuyant sur des éléments textuels variés.'),
  appuyer: f(
    'prog-appuyer',
    P2020,
    'Être capable de justifier son interprétation en s’appuyant précisément sur le texte.',
  ),
  outils: f(
    'prog-outils',
    P2026,
    'Approfondir sa lecture en mobilisant quelques notions littéraires et outils d’analyse pertinents.',
  ),
  procedes: f(
    'prog-procedes',
    P2026,
    'Repérer quelques caractéristiques d’écriture (choix de langue, de formes et de procédés au service du sens) des textes et œuvres lus.',
  ),
  effets: f('prog-effets', P2026, 'Percevoir des effets esthétiques et significatifs de la langue littéraire.'),
  defInterpreter: f(
    'def-interpreter',
    'academie-interpreter',
    "Expliquer ce qu'il y a d'obscur ou d'ambigu dans un texte, en éclairer le sens.",
  ),
  defImplicite: f(
    'def-implicite',
    'academie-implicite',
    "sans y être énoncé expressément, mais qui s'en tire naturellement par induction ou déduction",
  ),
  defIndice: f(
    'def-indice',
    'academie-indice',
    "Signe apparent et probable qu'une chose est, existe, qui met sur la trace de son existence.",
  ),
  defComparaison: f(
    'def-comparaison',
    'academie-comparaison',
    'Figure de style qui consiste à comparer une personne ou une chose à une autre pour orner le discours ou pour y apporter de la clarté.',
  ),
  defMetaphore: f(
    'def-metaphore',
    'academie-metaphore',
    "Figure par laquelle, se fondant sur une comparaison implicite, on use, pour désigner quelque chose, d'un terme, d'une expression qui, au sens propre, s'applique à une autre réalité.",
  ),
  defPersonnification: f(
    'def-personnification',
    'academie-personnification',
    "Figure de style consistant à évoquer, à représenter une abstraction, une chose ou un animal sous les traits d'une personne",
  ),
  defAnaphore: f(
    'def-anaphore',
    'academie-anaphore',
    "Figure de style consistant en la répétition voulue d'un ou de plusieurs mots en tête d'une série de propositions ou de vers qui se suivent.",
  ),
  defChamp: f(
    'def-champ',
    'academie-champ',
    "Champ lexical, ensemble d'unités lexicales groupées autour d'une même notion.",
  ),
  defConditionnel: f(
    'def-conditionnel',
    'academie-conditionnel',
    "mode du verbe qui, dans une proposition principale, présente l'action comme une éventualité ou comme la conséquence d'une condition hypothétique",
  ),
  defExclamation: f(
    'def-exclamation',
    'academie-exclamation',
    'qui exprime une réaction affective ou une vive émotion',
  ),
  defBicoque: f('def-bicoque', 'academie-bicoque', 'Très petite maison de pauvre apparence.'),
  defRafiot: f('def-rafiot', 'cnrtl-rafiot', 'Vieux ou mauvais navire, de piètre apparence'),
  defCanasson: f('def-canasson', 'academie-canasson', 'Cheval et, le plus souvent, mauvais cheval.'),
  defPaperasse: f('def-paperasse', 'academie-paperasse', "Vieux papier, écrit qu'on juge sans valeur."),
  defGuimbarde: f('def-guimbarde', 'academie-guimbarde', "d'une vieille voiture en mauvais état"),
  defGribouillis: f('def-gribouillis', 'academie-gribouillis', 'Écriture illisible, dessin informe.'),
} satisfies Record<string, Fait>;
