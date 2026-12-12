/**
 * Données du chapitre « Culture littéraire » (3e). Tous les récits, poèmes, scènes et articles à lire sont écrits
 * pour l'exercice ; les faits cités sont dans `culture-3e.ts`.
 */
import { long, qc, sa, t, type Banque } from './culture-6e.donnees.ts';
import type { Long } from './lecture-6e.donnees.ts';
import type { Choix } from './lecture-cm2.donnees.ts';

/** Indice et méthode propres à une question ou à un groupe de questions. */
interface Aide {
  readonly methode: string;
  readonly hint: string;
}

/** Texte long : un indice propre et la raison de chacune des quatre réponses. */
type LongExplique = Long & { readonly hint: string; readonly raisons: readonly string[] };

export type Banque3e = Omit<Banque, 'decouvrir' | 'reconnaitre' | 'longs'> & {
  readonly decouvrir: readonly (Choix & Aide)[];
  readonly reconnaitre: readonly (Choix & Aide)[];
  readonly longs: readonly LongExplique[];
};

const avec = (aide: Aide, choix: Choix): Choix & Aide => ({ ...choix, ...aide });
const expliquer = (texte: Long, hint: string, raisons: readonly string[]): LongExplique => ({
  ...texte,
  hint,
  raisons,
});

const A_FORME: Aide = {
  methode: 'Demande-toi d’abord si les faits sont vécus, puis s’il s’agit d’une vie ou d’un évènement.',
  hint: 'Autobiographie : le récit de sa propre vie. Témoignage : on atteste ce qu’on a vu. Récit inventé : des faits imaginés.',
};
const A_QUARTIER: Aide = {
  methode: 'Compare ce qui a disparu avec ce que l’écriture veut conserver.',
  hint: 'La mémoire conserve la trace de ce qui n’existe plus.',
};
const A_ABSENTS: Aide = {
  methode: 'Cherche qui est oublié et ce que le geste d’écrire change pour eux.',
  hint: 'Rendre justice, c’est redonner à quelqu’un la place qui lui est due.',
};
const A_DEUX: Aide = {
  methode: 'Relève dans chaque texte le mot qui dit si la vie a existé.',
  hint: 'Une fiction est une histoire imaginée, même si elle paraît vraie.',
};
const A_DOUTE: Aide = {
  methode: 'Observe les mots qui hésitent, puis demande-toi ce que le narrateur avoue.',
  hint: 'Un souvenir est ce que la mémoire garde : elle peut déformer.',
};
const A_RIVIERE: Aide = {
  methode: 'Sépare le personnage inventé du problème qui existe dans le monde.',
  hint: 'L’environnement, c’est le milieu naturel où l’on vit.',
};
const A_SENTIMENT: Aide = {
  methode: 'Demande-toi si la personne aimée est présente, éloignée ou morte.',
  hint: 'L’absence : la personne est loin. La perte : elle ne reviendra plus. La joie : on est heureux d’aimer.',
};
const A_METAPHORE: Aide = {
  methode: 'Cherche les deux éléments rapprochés, puis un éventuel outil comme « comme ».',
  hint: 'Comparaison : image avec un outil. Métaphore : image sans outil.',
};
const A_INSISTE: Aide = {
  methode: 'Compare le début des trois vers.',
  hint: 'Une anaphore répète le même mot en tête de vers.',
};
const A_TROUBLE: Aide = {
  methode: 'Relève les sensations nommées, puis compare-les deux à deux.',
  hint: 'Deux sensations sont contraires quand elles s’excluent, comme le chaud et le froid.',
};
const A_APOSTROPHE: Aide = {
  methode: 'Cherche à qui parle le poète et par quels mots il l’appelle.',
  hint: 'Une apostrophe interpelle directement quelqu’un.',
};
const A_ENJEU: Aide = {
  methode: 'Relève ce que veut chaque voix, puis le principe qui les oppose.',
  hint: 'La Cité est la communauté. Un enjeu est ce qu’elle risque de gagner ou de perdre.',
};
const A_PARENTHESES: Aide = {
  methode: 'Lis la parenthèse, puis demande-toi qui doit en tenir compte.',
  hint: 'Une didascalie est une indication de jeu qui n’est pas prononcée.',
};
const A_DILEMME: Aide = {
  methode: 'Compare ce que coûte chacun des deux choix de Léon.',
  hint: 'Un dilemme oblige à choisir entre deux solutions pénibles.',
};
const A_CHOEUR: Aide = {
  methode: 'Cherche la voix qui dit ce que ressentent plusieurs personnes.',
  hint: 'Un chœur est un groupe qui parle ou chante ensemble.',
};
const A_MYTHE: Aide = {
  methode: 'Relie l’histoire ancienne au décor choisi par la pièce moderne.',
  hint: 'Un mythe est un très ancien récit, repris d’époque en époque.',
};
const A_CONFLIT: Aide = {
  methode: 'Compare la longueur et le sens des deux paroles.',
  hint: 'Une réplique est ce qu’un personnage dit à son tour.',
};
const A_FORMEP: Aide = {
  methode: 'Demande-toi si le texte enquête sur place, donne l’avis du journal ou se moque.',
  hint: 'Reportage : enquête sur le terrain. Éditorial : avis de la direction. Satire : critique moqueuse.',
};
const A_JUGEMENT: Aide = {
  methode: 'Cherche dans chaque phrase un mot qui donne un avis.',
  hint: 'Un fait peut se vérifier. Un jugement dit ce que l’on pense.',
};
const A_PROCEDE: Aide = {
  methode: 'Compare le mot de politesse avec ce que reçoit celui qui parle.',
  hint: 'L’ironie dit le contraire de ce que l’on pense.',
};
const A_OUVERTE: Aide = {
  methode: 'Relève tous les destinataires de la lettre.',
  hint: 'Une lettre ouverte est publiée pour être lue par le public.',
};
const A_TITRES: Aide = {
  methode: 'Compare le nom qui désigne les personnes dans chaque titre.',
  hint: 'Orienter le regard, c’est pousser le lecteur à juger d’une certaine façon.',
};
const A_PLAIE: Aide = {
  methode: 'Demande-toi ce qu’est une plaie, puis transpose à la société.',
  hint: 'Une image dit une idée à travers une chose concrète.',
};

/** Pourquoi chaque élément à associer va avec sa réponse. */
export const RAISONS: Readonly<Record<string, string>> = {
  'raconter sa propre vie': 'le préfixe « auto » signifie soi-même',
  'attester ce qu’on a vu': 'un témoin certifie les faits',
  'une histoire imaginée': 'rien n’oblige les faits à avoir eu lieu',
  'celui qui raconte': 'il est la voix du récit',
  'ce qu’on ne peut dire': '« in » nie et « dicible » vient de dire',
  'garder trace du passé': 'elle conserve les souvenirs',
  '« Voici ma vie »': 'l’auteur annonce le récit de sa vie',
  '« J’ai vu la scène »': 'il atteste ce qu’il a perçu',
  '« Mon héros n’existe pas »': 'le personnage est imaginé',
  '« Peut-être me trompé-je »': '« peut-être » montre l’hésitation',
  '« Nous avons tous souffert »': '« nous » réunit plusieurs personnes',
  '« Aucun mot ne convient »': 'la chose ne peut pas s’exprimer',
  'poème mélancolique et tendre': 'c’est la plainte douce en vers',
  'expression exaltée des sentiments': 'le poète y livre ce qu’il ressent',
  'figure qui inspire le poète': 'elle lui donne l’envie d’écrire',
  'image avec « comme »': 'un outil relie les deux éléments',
  'image sans outil': 'une chose est dite directement une autre',
  'répétition en début de vers': 'le même mot ouvre plusieurs vers',
  '« Tu es ma lampe »': 'la personne est dite lampe, sans outil',
  '« Doux comme le soir »': 'l’outil « comme » relie les deux',
  '« Reviens, reviens, reviens »': 'le même mot revient trois fois',
  '« Ô toi que j’aime »': '« Ô toi » interpelle quelqu’un',
  '« Je brûle et je gèle »': 'le chaud et le froid se contredisent',
  '« Mille ans sans toi »': 'la durée est exagérée',
  'pièce antique tirée des mythes': 'les mythes lui fournissent ses sujets',
  'auteur de pièces de théâtre': 'il écrit ce que les acteurs jouent',
  'parole dite par un personnage': 'chaque tour de parole en est une',
  'indication de jeu': 'elle guide l’acteur sans être dite',
  'choix difficile à faire': 'chaque solution a un prix',
  'communauté des citoyens': 'la majuscule désigne le groupe, pas les murs',
  '« (Il sort en claquant) »': 'la parenthèse indique un geste',
  '« Je parle, ou je trahis »': 'les deux choix coûtent cher',
  '« Nous, peuple, avons peur »': 'une voix parle pour plusieurs',
  '« Seul le public m’entend »': 'les autres personnages ne sont pas censés entendre',
  '« Cède — Jamais »': 'les deux paroles se heurtent',
  '« Bravo pour ce désastre »': 'on félicite pour mieux critiquer',
  'enquête sur le terrain': 'le journaliste va voir sur place',
  'avis de la direction': 'le journal y prend position',
  'texte qui ridiculise des travers': 'il critique par la moquerie',
  'dire le contraire pour critiquer': 'le vrai sens se devine à l’envers',
  'métier d’informer': 'il participe à la fabrication des journaux',
  '« Sur place, j’ai vu »': 'l’auteur enquête sur le terrain',
  '« Notre journal estime ceci »': 'le journal donne son avis',
  '« Quel génie, ce pollueur »': 'l’éloge cache un reproche',
  '« Monsieur le Préfet, répondez »': 'on interpelle quelqu’un devant le public',
  '« Le vote a eu lieu mardi »': 'cela se vérifie',
  '« Ce vote est indigne »': '« indigne » exprime un avis',
};

// ───────────────────────── 1. Le récit à l'épreuve du réel ─────────────────────────

const FORME = 'Quelle forme de récit reconnais-tu ?';
const inventeAbsent = ['un conte inventé', 'Le narrateur présente des faits comme vécus, sans magie.'] as const;
const autobio = 'une autobiographie';
const temoignage = 'un témoignage';

export const RECIT_REEL: Banque3e = {
  decouvrir: [
    avec(
      A_FORME,
      qc(
        [
          'Mon enfance',
          'Je suis né dans une petite ville au bord d’un fleuve.',
          'Aujourd’hui, à soixante ans, j’écris l’histoire de ma vie.',
        ],
        FORME,
        autobio,
        'Repère le « je » qui raconte sa propre vie.',
        inventeAbsent,
        [temoignage, 'Il ne rapporte pas un seul évènement : il annonce l’histoire de sa vie.'],
      ),
    ),
    avec(
      A_FORME,
      qc(
        [
          'La crue',
          'J’étais sur le pont quand l’eau a monté.',
          'J’ai vu les voitures emportées. Voilà ce que je peux affirmer.',
        ],
        FORME,
        temoignage,
        'Relève ce que le narrateur dit avoir vu lui-même.',
        inventeAbsent,
        [autobio, 'Il rapporte un seul évènement, pas l’histoire de sa vie.'],
      ),
    ),
    avec(
      A_FORME,
      qc(
        ['La licorne', 'Il était une fois une licorne qui parlait aux nuages.', 'Un soir, elle vola jusqu’à la lune.'],
        FORME,
        'un récit inventé',
        'Relève les faits impossibles et la formule « il était une fois ».',
        [autobio, 'Personne ne raconte ici sa propre vie.'],
        [temoignage, 'Personne ne dit avoir vu la scène.'],
      ),
    ),
    avec(
      A_FORME,
      qc(
        [
          'Le cartable',
          'Je me revois, à six ans, serrant mon cartable neuf.',
          'Ce jour-là, je ne savais pas encore que j’écrirais un livre sur ma vie.',
        ],
        FORME,
        autobio,
        'Repère l’adulte qui se souvient de sa propre enfance.',
        inventeAbsent,
        [temoignage, 'Il ne cherche pas à attester un évènement : il revient sur sa propre vie.'],
      ),
    ),
    avec(
      A_FORME,
      qc(
        [
          'L’incendie',
          'Ce soir-là, j’habitais en face de l’atelier.',
          'J’ai entendu les vitres éclater et j’ai appelé les secours.',
        ],
        FORME,
        temoignage,
        'Relève ce que le narrateur a entendu et fait.',
        inventeAbsent,
        [autobio, 'Il raconte un seul soir, pas l’histoire de sa vie.'],
      ),
    ),
    avec(
      A_FORME,
      qc(
        [
          'Le dragon',
          'Le dragon de la montagne gardait un trésor depuis mille ans.',
          'Un berger malin le fit éternuer pour s’emparer de l’or.',
        ],
        FORME,
        'un récit inventé',
        'Observe le dragon : aucun témoin réel ne peut l’avoir vu.',
        [autobio, 'Le narrateur ne parle jamais de lui.'],
        [temoignage, 'Personne n’atteste avoir assisté à la scène.'],
      ),
    ),
  ],
  reconnaitre: [
    avec(
      A_QUARTIER,
      qc(
        [
          'Le quartier',
          'On a détruit la maison de mon enfance.',
          'Je l’écris pour que ses habitants ne soient pas oubliés.',
        ],
        'Que cherche à faire ce narrateur ?',
        'garder la mémoire de ce qui est perdu',
        'Cherche la raison donnée après « pour que ».',
        ['accuser les responsables de la destruction', 'Aucun responsable n’est nommé ni accusé.'],
        ['raconter toute sa vie depuis la naissance', 'Le texte vise une maison et ses habitants, pas toute une vie.'],
        ['inventer des habitants pour un roman', 'Il s’agit de la maison de son enfance, non d’une invention.'],
      ),
    ),
    avec(
      A_ABSENTS,
      qc(
        [
          'Les absents',
          'Après la tempête, personne ne parlait des pêcheurs disparus.',
          'J’ai recueilli leurs noms, un à un.',
        ],
        'Quel rôle l’écriture peut-elle jouer ici ?',
        'rendre justice à des personnes oubliées',
        'Compare le silence de tous et le geste du narrateur.',
        ['informer sur la force de la tempête', 'Le texte s’intéresse aux disparus, pas au vent.'],
        ['raconter sa propre vie', 'Le narrateur parle des pêcheurs, pas de lui.'],
        ['inventer des héros pour un roman', 'Les noms sont recueillis, pas inventés.'],
      ),
    ),
    avec(
      A_DEUX,
      qc(
        [
          'Deux textes',
          'Texte A : « J’ai grandi dans une ferme. J’écris aujourd’hui ce que j’y ai vécu. »',
          'Texte B : « Lina, héroïne de ce roman, n’a jamais existé. »',
        ],
        'Quelle différence existe entre A et B ?',
        'A raconte une vie réelle, B une vie inventée.',
        'Compare « j’y ai vécu » avec « n’a jamais existé ».',
        ['A est une fiction, B raconte un fait vécu.', 'C’est l’inverse : B annonce une invention.'],
        ['A et B racontent tous deux une vie vécue.', 'B précise que Lina n’a jamais existé.'],
        ['A parle d’autrui, B de son auteur.', 'Dans A, le « je » parle de lui ; B présente une héroïne.'],
      ),
    ),
    avec(
      A_DOUTE,
      qc(
        [
          'Le doute',
          'Ma mère portait un manteau rouge, il me semble.',
          'Peut-être était-il brun : la mémoire arrange les choses.',
        ],
        'Que montre ce narrateur sur son récit de souvenirs ?',
        'qu’il cherche la vérité malgré une mémoire incertaine',
        'Relève « il me semble » et « peut-être ».',
        ['qu’il invente un personnage de roman', 'Il parle de sa mère, pas d’un personnage inventé.'],
        ['qu’il se souvient de chaque détail', 'La couleur du manteau reste incertaine.'],
        ['qu’il refuse de raconter ce passé', 'Il le raconte, en signalant ses doutes.'],
      ),
    ),
    avec(
      A_RIVIERE,
      qc(
        [
          'La rivière',
          'Dans ce roman, Sofiane voit sa rivière devenir grise à cause des déchets.',
          'Il interroge les voisins et refuse de se taire.',
        ],
        'Quel réel ce récit inventé met-il en lumière ?',
        'une catastrophe liée à l’environnement',
        'Relève ce qui arrive à la rivière et sa cause.',
        ['la mémoire d’une enfance disparue', 'Aucun adulte ne revient ici sur son enfance.'],
        ['une guerre entre deux peuples', 'Aucun combat n’apparaît.'],
        ['la vie de l’auteur du roman', 'Sofiane est un personnage : rien ne parle de l’auteur.'],
      ),
    ),
  ],
  paires: [
    ['raconter sa propre vie', 'l’autobiographie'],
    ['attester ce qu’on a vu', 'le témoignage'],
    ['une histoire imaginée', 'la fiction'],
    ['celui qui raconte', 'le narrateur'],
    ['ce qu’on ne peut dire', 'l’indicible'],
    ['garder trace du passé', 'la mémoire'],
  ],
  ecrire: [
    sa(
      ['Définition', 'Une personne compose le récit de sa propre vie.'],
      'Quel nom porte ce récit ? Écris-le.',
      ['autobiographie', 'une autobiographie', 'l’autobiographie', 'une auto-biographie', 'auto-biographie'],
      'Cherche le nom du genre où l’auteur raconte sa vie.',
      ['biographie', 'Une biographie peut raconter la vie d’une autre personne.'],
      ['roman', 'Un roman est d’abord une histoire inventée.'],
    ),
    sa(
      ['Définition', 'Une déclaration confirme la vérité de ce que quelqu’un a vu ou vécu.'],
      'Quel nom porte cette déclaration ? Écris-le.',
      ['témoignage', 'un témoignage', 'le témoignage'],
      'Pense à ce que livre un témoin.',
      ['témoin', 'Le témoin est la personne, pas sa déclaration.'],
      ['rumeur', 'Une rumeur circule sans que personne ait vu.'],
    ),
    sa(
      ['La cour', 'Je me souviens de la cour pavée où je jouais.'],
      'Relève le verbe conjugué qui montre un retour sur le passé.',
      ['souviens', 'me souviens', 'je me souviens'],
      'Cherche le verbe qui parle de la mémoire.',
      ['jouais', 'C’est l’action d’autrefois, pas le travail de la mémoire.'],
      ['pavée', 'C’est un adjectif qui décrit la cour.'],
    ),
    sa(
      ['Le grenier', 'Enfant, j’avais peur du grenier. Aujourd’hui, j’en souris.'],
      'Relève le mot qui désigne le moment où le narrateur écrit.',
      ['aujourd’hui', "aujourd'hui", 'aujourdhui'],
      'Cherche le mot de temps lié au présent.',
      ['enfant', 'Ce mot désigne le passé raconté.'],
      ['grenier', 'C’est un lieu, pas un moment.'],
    ),
    sa(
      ['La digue', 'La digue a cédé sous mes yeux. J’ai tout vu depuis ma fenêtre.'],
      'Relève le participe passé qui prouve que le narrateur est témoin.',
      ['vu', 'ai vu', 'j’ai tout vu', 'tout vu', 'j’ai vu'],
      'Cherche le verbe de perception après « J’ai ».',
      ['cédé', 'C’est ce qui arrive à la digue, pas ce que fait le témoin.'],
      ['fenêtre', 'C’est le lieu d’observation, pas un participe passé.'],
    ),
    sa(
      ['Le silence', 'Certaines peines sont si fortes qu’aucun mot ne semble pouvoir les dire.'],
      'Écris l’adjectif de la famille de « dire » qui signifie « impossible à exprimer ».',
      ['indicible', 'indicibles'],
      'Pense au préfixe « in- », qui marque le contraire.',
      ['invisible', 'Invisible signifie « qu’on ne peut pas voir ».'],
      ['muet', 'Muet qualifie celui qui ne parle pas.'],
    ),
  ],
  pieges: [
    sa(
      ['La photo', 'Sur la photo, je souris. Je crois que j’étais heureux, mais je n’en suis pas sûr.'],
      'Relève le verbe qui montre que le narrateur n’est pas certain de son souvenir.',
      ['crois', 'je crois'],
      'Cherche le verbe qui annonce une impression, pas un fait.',
      ['souris', 'La photo montre ce sourire : ce n’est pas le doute.'],
      ['étais', 'Ce verbe porte sur le passé, pas sur la certitude.'],
    ),
    sa(
      ['Le départ', 'Nous sommes partis à l’aube. Bien plus tard, j’ai compris ce que mes parents fuyaient.'],
      'Relève le verbe qui montre que le sens des faits apparaît après coup.',
      ['compris', 'ai compris', 'j’ai compris'],
      'Cherche l’action qui a lieu « bien plus tard ».',
      ['partis', 'C’est le fait vécu à l’aube, pas sa découverte.'],
      ['fuyaient', 'C’est l’action des parents, à l’époque.'],
    ),
    sa(
      [
        'La narratrice',
        'Ce roman s’ouvre ainsi : « Moi, Zélie, je suis née sur une île. »',
        'Son auteur, Paul Morin, n’a jamais quitté la montagne.',
      ],
      'Qui dit « je » ? Écris son prénom.',
      ['Zélie'],
      'Distingue celle qui raconte de celui qui a écrit.',
      ['Paul', 'Paul Morin est l’auteur : il fait parler un personnage.'],
      ['Paul Morin', 'C’est l’auteur du roman, pas la voix qui dit « je ».'],
    ),
    sa(
      [
        'Le récit rapporté',
        'Ma grand-mère a vu l’usine fermer. Moi, je n’étais pas née.',
        'Je répète ce qu’elle m’a confié.',
      ],
      'Qui est le témoin direct de la fermeture ? Écris le nom qui désigne cette personne de sa famille.',
      ['grand-mère', 'ma grand-mère', 'la grand-mère', 'grand mère', 'ma grand mère'],
      'Cherche la personne qui a vu de ses yeux.',
      ['moi', 'La narratrice n’était pas née : elle n’a rien vu.'],
      ['narratrice', 'Elle répète : elle n’est pas témoin direct.'],
    ),
    sa(
      [
        'Le nous',
        'Je parle de ma rue inondée. Mais derrière ma voix, il y a celle de tous les voisins :',
        'nous avons tout perdu.',
      ],
      'Relève le pronom qui élargit l’expérience d’un seul à un groupe.',
      ['nous'],
      'Cherche le pronom personnel au pluriel.',
      ['je', '« Je » ne désigne que le narrateur.'],
      ['ma', '« Ma » est un déterminant lié à une seule personne.'],
    ),
  ],
  cinq: [
    ['« Voici ma vie »', 'l’autobiographie'],
    ['« J’ai vu la scène »', 'le témoignage'],
    ['« Mon héros n’existe pas »', 'la fiction'],
    ['« Peut-être me trompé-je »', 'le doute sur le souvenir'],
    ['« Nous avons tous souffert »', 'une voix collective'],
    ['« Aucun mot ne convient »', 'l’indicible'],
  ],
  ordres: [],
  longs: [
    expliquer(
      long(
        'La valise',
        [
          'J’ai retrouvé hier la valise de mon père.',
          'J’avais huit ans quand il l’a posée dans le couloir de notre nouvel appartement à Lormont.',
          'Je croyais alors que nous étions en vacances.',
          'J’écris aujourd’hui pour comprendre son silence, que personne n’a jamais rempli.',
        ],
        [
          t('Ce texte relève plutôt de', 'l’autobiographie', 'la biographie du père', 'la fiction'),
          t(
            'La troisième phrase oppose, sans le dire,',
            'l’enfant trompé et l’adulte qui sait',
            'le père et le fils qui parlent',
            'un fait vécu et un fait inventé',
          ),
          t(
            'Le narrateur écrit pour',
            'comprendre un silence',
            'attester un fait public',
            'inventer une vie à son père',
          ),
        ],
        ['Le verbe qui montre que l’enfant se trompait est', 'croyais', 'je croyais'],
        'Repère le « je » adulte qui revient sur son enfance.',
      ),
      'Autobiographie : on raconte sa propre vie. Biographie : on raconte la vie d’un autre.',
      [
        'le « je » revient sur sa propre enfance',
        'le mot « alors » laisse entendre qu’il a compris depuis',
        'la dernière phrase donne ce but',
        'ce verbe annonce une idée qui s’est révélée fausse',
      ],
    ),
    expliquer(
      long(
        'Après la tempête',
        [
          'La nuit où le vent a arraché les toits, j’étais de garde à la mairie de Kerval.',
          'J’ai vu des familles arriver pieds nus, sans rien.',
          'Je ne raconte que ce que mes yeux ont vu.',
          'Les chiffres officiels, eux, ne disent rien de leur peur.',
        ],
        [
          t('Ce texte est', 'un témoignage', 'une autobiographie', 'une fiction merveilleuse'),
          t(
            'La troisième phrase insiste sur',
            'la limite à ce qui a été vu',
            'l’émotion que l’on imagine',
            'l’avis porté sur les secours',
          ),
          t(
            'Face aux chiffres, le récit apporte',
            'le vécu des personnes',
            'une preuve chiffrée',
            'un jugement sur la mairie',
          ),
        ],
        ['Le nom de ce que les chiffres taisent est', 'peur', 'la peur', 'leur peur'],
        'Relève ce qui a été vu, puis ce que les chiffres ne disent pas.',
      ),
      'Un témoignage atteste ce que l’on a vu ou vécu. Une autobiographie raconte toute une vie.',
      [
        'il rapporte une nuit vue de ses yeux',
        'la formule de restriction écarte tout le reste',
        'il montre les familles, pas des nombres',
        'la dernière phrase le nomme après « leur »',
      ],
    ),
    expliquer(
      long(
        'La forêt brûlée',
        [
          'Dans ce roman, la jeune Nour voit brûler la forêt de son village.',
          'L’autrice a inventé Nour, mais les incendies existent bien.',
          'Nour plante un arbre pour chaque arbre perdu.',
          'Le lecteur, lui, découvre ce que ressent une personne qui a tout vu disparaître.',
        ],
        [
          t('Ce récit est', 'une fiction liée au réel', 'un témoignage de Nour', 'une autobiographie de l’autrice'),
          t('Le geste de Nour cherche à', 'réparer une perte', 'accuser un coupable', 'cacher l’incendie'),
          t(
            'Le roman ouvre le lecteur',
            'à l’expérience d’autrui',
            'à la vie privée de l’autrice',
            'à des chiffres sur les feux',
          ),
        ],
        ['Le participe passé qui montre que Nour n’a pas existé est', 'inventé', 'a inventé'],
        'Sépare ce qui est inventé de ce qui existe.',
      ),
      'Une fiction imagine des personnages. Elle peut pourtant parler de faits qui existent.',
      [
        'Nour est imaginée, mais les incendies existent',
        'un arbre planté répond à un arbre perdu',
        'il fait sentir ce que vit une autre personne',
        'il dit que l’autrice a créé ce personnage',
      ],
    ),
    expliquer(
      long(
        'Les noms',
        [
          'Dans l’école de Valmer, une plaque ne portait aucun nom.',
          'J’ai interrogé les anciens, l’un après l’autre.',
          'Certains se sont tus longtemps avant de parler.',
          'Quand mon livre paraîtra, chaque disparu aura de nouveau une place.',
        ],
        [
          t('Le narrateur mène', 'une enquête pour la mémoire', 'le récit de son enfance', 'l’invention d’un mystère'),
          t(
            'Le silence des anciens montre',
            'que parler est difficile',
            'qu’ils n’ont rien vécu',
            'qu’ils refusent pour toujours',
          ),
          t('Le livre veut être', 'un acte de justice', 'une autobiographie', 'une fiction pour distraire'),
        ],
        [
          'Le participe passé qui montre la démarche auprès des anciens est',
          'interrogé',
          'ai interrogé',
          'j’ai interrogé',
        ],
        'Relève le manque, la recherche, puis le but du livre.',
      ),
      'Rendre justice par l’écriture, c’est redonner une place à des oubliés.',
      [
        'il cherche les noms qui manquent',
        'ils se taisent longtemps, puis parlent',
        'chaque disparu retrouvera une place',
        'il dit que le narrateur a posé des questions',
      ],
    ),
  ],
};

// ───────────────────────── 2. L'amour en poésie ─────────────────────────

const SENTIMENT = 'Quel sentiment domine dans ces vers ?';
const joie = 'la joie d’aimer';
const absence = 'la souffrance de l’absence';

export const AMOUR: Banque3e = {
  decouvrir: [
    avec(
      A_SENTIMENT,
      qc(
        ['Matin', 'Tu ris, et la maison s’allume,', 'Mon cœur danse comme une plume.'],
        SENTIMENT,
        joie,
        'Observe les verbes « rire », « s’allumer » et « danser ».',
        [absence, 'La personne aimée est là et rit.'],
        ['la jalousie envers un rival', 'Aucun rival n’apparaît.'],
      ),
    ),
    avec(
      A_SENTIMENT,
      qc(
        ['Quai', 'Le train t’emporte loin de moi,', 'Et le quai reste vide et froid.'],
        SENTIMENT,
        absence,
        'Relève « loin de moi » et « vide ».',
        [joie, 'Le quai vide et froid n’exprime aucun bonheur.'],
        ['le deuil d’un être mort', 'Le train emporte la personne : elle est loin, mais vivante.'],
      ),
    ),
    avec(
      A_SENTIMENT,
      qc(
        ['Chaise', 'Ta chaise est là, tu n’y es plus,', 'Je compte les jours disparus.'],
        SENTIMENT,
        'la douleur de la perte',
        'Relève « tu n’y es plus » et « disparus ».',
        [joie, 'Rien ne célèbre un bonheur présent.'],
        ['le reproche à un être infidèle', 'Le poète ne reproche aucune faute à la personne aimée.'],
      ),
    ),
    avec(
      A_SENTIMENT,
      qc(
        ['Été', 'Ensemble sous le ciel immense,', 'Nous chantons, l’été recommence !'],
        SENTIMENT,
        joie,
        'Observe « ensemble », « chantons » et le point d’exclamation.',
        [absence, 'Le mot « ensemble » montre que personne ne manque.'],
        ['l’espoir d’un retour', 'Personne n’est parti : les amants sont réunis.'],
      ),
    ),
    avec(
      A_SENTIMENT,
      qc(
        ['Lettre', 'Trois mers nous séparent, mon aimée,', 'Ma lettre part, mais reste fermée.'],
        SENTIMENT,
        absence,
        'Relève « trois mers nous séparent ».',
        [joie, 'La séparation n’est pas une fête.'],
        ['le deuil d’un être mort', 'La lettre part vers une personne vivante, au-delà des mers.'],
      ),
    ),
    avec(
      A_SENTIMENT,
      qc(
        ['Jardin', 'Depuis que tu as quitté la terre,', 'Mon jardin n’a plus de lumière.'],
        SENTIMENT,
        'la douleur de la perte',
        'Relève « quitté la terre » et « plus de lumière ».',
        [joie, 'La lumière a disparu : ce n’est pas la joie.'],
        ['la jalousie envers un rival', 'Aucun rival n’est évoqué.'],
      ),
    ),
  ],
  reconnaitre: [
    avec(
      A_METAPHORE,
      qc(
        ['Flamme', 'Ton regard est une flamme', 'Qui réchauffe mon hiver.'],
        'Quelle figure de style contient le premier vers ?',
        'une métaphore',
        'Cherche une image sans « comme » : le regard est dit « flamme ».',
        ['une comparaison', 'Il n’y a aucun outil comme « comme » ou « tel ».'],
        ['une anaphore', 'Aucun mot n’est répété en début de vers.'],
        ['une hyperbole', 'La figure principale est une image, pas une exagération chiffrée.'],
      ),
    ),
    avec(
      A_METAPHORE,
      qc(
        ['Rivière', 'Ta voix coule comme une rivière', 'Au fond de ma longue prière.'],
        'Quelle figure de style contient le premier vers ?',
        'une comparaison',
        'Repère l’outil « comme » entre la voix et la rivière.',
        ['une métaphore', 'L’outil « comme » est présent : c’est une comparaison.'],
        ['une anaphore', 'Aucun début de vers n’est répété.'],
        ['une antithèse', 'Deux idées contraires ne sont pas opposées.'],
      ),
    ),
    avec(
      A_INSISTE,
      qc(
        [
          'Reviens',
          'Reviens quand fleurit le verger,',
          'Reviens quand le soir est léger,',
          'Reviens, mon cœur est en danger.',
        ],
        'Quelle figure de style marque l’insistance du poète ?',
        'une anaphore',
        'Regarde le premier mot de chaque vers.',
        ['une comparaison', 'Aucun outil de comparaison n’apparaît.'],
        ['une métaphore', 'L’insistance vient de la répétition, pas d’une image.'],
        ['une antithèse', 'Les vers ne mettent pas deux contraires face à face.'],
      ),
    ),
    avec(
      A_TROUBLE,
      qc(
        ['Contraires', 'Près de toi je brûle et je tremble,', 'Seul, je gèle ; à deux, tout s’assemble.'],
        'Comment le poète exprime-t-il le trouble amoureux ?',
        'en opposant des sensations contraires',
        'Compare « je brûle » avec « je gèle ».',
        ['en comparant l’être aimé à une saison', 'Aucune saison ni aucun outil de comparaison n’apparaît.'],
        ['en répétant le même mot en tête de vers', 'Les deux vers commencent par des mots différents.'],
        ['en prêtant des sentiments à un objet', 'C’est le poète qui brûle et tremble, pas un objet.'],
      ),
    ),
    avec(
      A_APOSTROPHE,
      qc(
        ['Lyre', 'Ô toi, ma peine et ma chanson,', 'Entends mon cœur à l’unisson !'],
        'Quel procédé montre que le poète s’adresse à la personne aimée ?',
        'l’apostrophe « Ô toi »',
        'Cherche les mots qui interpellent quelqu’un.',
        ['la rime « chanson, unisson »', 'La rime unit des sons : elle n’interpelle personne.'],
        ['le nom « cœur »', 'Ce nom désigne le poète, pas celui qu’il appelle.'],
        ['le nom « unisson »', 'Il évoque l’accord, sans interpeller.'],
      ),
    ),
  ],
  paires: [
    ['poème mélancolique et tendre', 'l’élégie'],
    ['expression exaltée des sentiments', 'le lyrisme'],
    ['figure qui inspire le poète', 'la muse'],
    ['image avec « comme »', 'la comparaison'],
    ['image sans outil', 'la métaphore'],
    ['répétition en début de vers', 'l’anaphore'],
  ],
  ecrire: [
    sa(
      ['Définition', 'Poème lyrique d’un caractère mélancolique et tendre.'],
      'Quel est le nom de ce poème ? Écris-le.',
      ['élégie', 'une élégie', 'l’élégie'],
      'Pense au genre de la plainte douce.',
      ['ode', 'L’ode célèbre le plus souvent, sans être définie par la plainte.'],
      ['fable', 'La fable est un récit qui porte une morale.'],
    ),
    sa(
      ['Définition', 'Expression fervente et exaltée des sentiments, chez un poète par exemple.'],
      'Quel nom désigne cette expression ? Écris-le.',
      ['lyrisme', 'le lyrisme'],
      'Pense au nom formé sur l’instrument de musique des poètes.',
      ['lyre', 'La lyre est l’instrument, pas l’expression des sentiments.'],
      ['humour', 'L’humour amuse : il ne désigne pas l’exaltation des sentiments.'],
    ),
    sa(
      ['Source', 'Tu es le port de mes voyages,', 'Le ciel qui chasse mes orages.'],
      'Relève le nom de la première image qui désigne l’être aimé.',
      ['port', 'le port'],
      'Cherche le nom placé juste après « Tu es ».',
      ['voyages', 'Les voyages sont ceux du poète, pas l’image de l’être aimé.'],
      ['orages', 'Les orages sont les peines, pas le refuge.'],
    ),
    sa(
      ['Neige', 'Ton silence est pareil à la neige', 'Qui recouvre mon ancien manège.'],
      'Relève le mot qui annonce la comparaison.',
      ['pareil', 'pareil à'],
      'Cherche l’outil qui rapproche le silence et la neige.',
      ['neige', 'C’est l’image choisie, pas l’outil de comparaison.'],
      ['silence', 'C’est ce qui est comparé, pas l’outil.'],
    ),
    sa(
      ['Espoir', 'J’attends l’aube, j’attends ta voix,', 'J’attends encore sous le toit.'],
      'Relève le verbe répété qui exprime l’espoir du retour. Écris-le comme dans le texte.',
      ['j’attends', 'attends'],
      'Cherche le verbe qui revient trois fois.',
      ['voix', 'C’est un nom : l’objet de l’attente.'],
      ['encore', 'C’est un adverbe, pas un verbe.'],
    ),
    sa(
      ['Appel', 'Belle étoile, entends ma plainte,', 'Ma joie sans toi s’est éteinte.'],
      'Relève le nom de ce que le poète demande à l’étoile d’écouter.',
      ['plainte', 'ma plainte', 'la plainte'],
      'Cherche ce que l’étoile doit écouter.',
      ['joie', 'La joie est ce qui a disparu.'],
      ['étoile', 'C’est celle qu’on appelle, pas la plainte.'],
    ),
  ],
  pieges: [
    sa(
      ['Faux soleil', 'Le soleil brille sur la plage,', 'Mais sans toi tout n’est que nuage.'],
      'Relève le mot de liaison qui fait basculer de la lumière à la tristesse.',
      ['mais'],
      'Cherche la conjonction qui oppose les deux vers.',
      ['sans', '« Sans » exprime l’absence, mais n’oppose pas les deux vers.'],
      ['nuage', 'C’est l’image triste, pas le mot de liaison.'],
    ),
    sa(
      ['Hier', 'Nous marchions la main dans la main.', 'Je marche seul sur le chemin.'],
      'Relève l’adjectif qui montre la rupture avec le passé à deux.',
      ['seul'],
      'Compare « nous » au premier vers et « je » au second.',
      ['main', 'La main évoque l’union passée.'],
      ['chemin', 'C’est un lieu, pas un adjectif.'],
    ),
    sa(
      ['Réunion', 'Longtemps nos vies furent coupées,', 'Ce poème les a recousues.'],
      'Relève le participe passé qui dit que les mots rapprochent les êtres.',
      ['recousues', 'a recousues'],
      'Cherche le geste qui répare ce qui était coupé.',
      ['coupées', 'Ce mot dit la séparation, pas le rapprochement.'],
      ['poème', 'C’est le nom de ce qui agit, pas un participe passé.'],
    ),
    sa(
      ['Voix', 'Ton nom est un jardin secret,', 'Je le murmure et tout renaît.'],
      'Relève le nom auquel le poète assimile le nom de l’être aimé.',
      ['jardin', 'un jardin', 'jardin secret', 'un jardin secret'],
      'Cherche la métaphore après le verbe « est ».',
      ['nom', '« Nom » est ce qui est comparé, pas l’image.'],
      ['secret', 'C’est l’adjectif qui qualifie l’image, pas le nom.'],
    ),
    sa(
      ['Mensonge', 'Je dis que je ne t’aime plus,', 'Et chaque nuit je guette ta rue.'],
      'Relève le verbe qui dément les paroles du poète.',
      ['guette', 'je guette'],
      'Cherche l’action qui contredit « je ne t’aime plus ».',
      ['dis', 'Ce verbe introduit la parole, il ne la contredit pas.'],
      ['aime', 'Ce verbe est dans la phrase niée, pas dans la preuve contraire.'],
    ),
  ],
  cinq: [
    ['« Tu es ma lampe »', 'la métaphore'],
    ['« Doux comme le soir »', 'la comparaison'],
    ['« Reviens, reviens, reviens »', 'la répétition'],
    ['« Ô toi que j’aime »', 'l’apostrophe'],
    ['« Je brûle et je gèle »', 'l’opposition'],
    ['« Mille ans sans toi »', 'l’hyperbole'],
  ],
  ordres: [],
  longs: [
    expliquer(
      long(
        'La barque',
        [
          'Tu fus ma barque sur l’eau claire,',
          'Nous chantions jusqu’au point du jour.',
          'La barque dort, seule, à terre,',
          'Ô Maëlle, entends mon amour.',
        ],
        [
          t('« Tu fus ma barque » est', 'une métaphore', 'une comparaison', 'une personnification'),
          t('Les deux premiers vers évoquent', 'un bonheur passé', 'une attente inquiète', 'une joie encore présente'),
          t('Le troisième vers suggère', 'la séparation', 'le repos des amants réunis', 'la colère du poète'),
        ],
        ['L’adjectif qui dit la solitude de la barque est', 'seule', 'seul'],
        'Compare « nous chantions » avec « la barque dort, seule ».',
      ),
      'La métaphore est une image sans outil. La personnification fait d’une chose une personne.',
      [
        'la personne est dite barque, sans « comme »',
        'les verbes « fus » et « chantions » sont au passé',
        'la barque ne sert plus à deux',
        'il la montre sans personne à bord',
      ],
    ),
    expliquer(
      long(
        'Ensemble',
        [
          'Quand tu souris, Ilyès, la ville est neuve,',
          'Quand tu parles, la pluie fait silence,',
          'Quand tu pars, ma fenêtre est veuve,',
          'Et mon cœur compte la distance.',
        ],
        [
          t('La répétition de « Quand » est', 'une anaphore', 'une comparaison', 'une antithèse'),
          t('Le départ provoque', 'un sentiment de manque', 'le deuil d’une morte', 'un reproche d’infidélité'),
          t('Le poème mêle', 'célébration et manque', 'joie et reproche', 'deuil et consolation'),
        ],
        ['L’adjectif qui prête à la fenêtre la tristesse d’une personne est', 'veuve'],
        'Repère d’abord la joie, puis ce que change le départ.',
      ),
      'Célébrer, c’est dire la valeur de quelqu’un. Le manque naît quand il s’éloigne.',
      [
        'le même mot ouvre plusieurs vers',
        'le cœur compte la distance, sans parler de mort',
        'les premiers vers admirent, les derniers regrettent',
        'ce mot désigne d’ordinaire une personne en deuil',
      ],
    ),
    expliquer(
      long(
        'Le fleuve',
        [
          'Le fleuve a pris ta voix, Salomé,',
          'Je la cherche entre les roseaux,',
          'Mes vers te gardent, bien-aimée,',
          'Contre l’oubli, contre les eaux.',
        ],
        [
          t(
            'Le poème exprime surtout',
            'la douleur de la perte',
            'l’attente d’un retour certain',
            'un reproche à l’infidèle',
          ),
          t('Les vers servent à', 'garder le souvenir', 'raconter une dispute', 'célébrer un bonheur présent'),
          t(
            'Le dernier vers repose sur',
            'la répétition d’un mot',
            'une comparaison avec outil',
            'une question au lecteur',
          ),
        ],
        ['Le nom de ce que les vers combattent, avec les eaux, est', 'oubli', 'l’oubli'],
        'Relève ce que le fleuve a pris, puis ce que font les vers.',
      ),
      'Une élégie est un poème de plainte tendre. Observe ce que les vers veulent sauver.',
      [
        'le fleuve a pris la voix de l’aimée',
        'les vers disent qu’ils la gardent',
        'le mot « contre » revient deux fois',
        'garder quelqu’un en mémoire s’oppose à ce danger',
      ],
    ),
    expliquer(
      long(
        'Chanson',
        [
          'Mon luth se tait depuis septembre,',
          'La nuit s’installe dans ma chambre.',
          'Mais un oiseau chante au verger,',
          'Noam, ma peine devient plus légère.',
        ],
        [
          t('Au début, le poète est', 'abattu par la tristesse', 'comblé de bonheur', 'furieux contre un rival'),
          t('Le mot « Mais » annonce', 'un apaisement', 'une aggravation', 'une simple répétition'),
          t(
            'Le luth qui se tait suggère',
            'que le poète ne chante plus',
            'que l’oiseau s’est envolé',
            'que la joie est revenue',
          ),
        ],
        ['L’adjectif qui montre que la peine diminue est', 'légère', 'plus légère'],
        'Observe ce qui change après le mot « Mais ».',
      ),
      'Le luth est un instrument à cordes. Il accompagne souvent l’image du poète qui chante.',
      [
        'la nuit s’installe et la musique cesse',
        'l’oiseau change l’humeur du poème',
        'le luth représente le chant du poète',
        'il qualifie la peine après le chant de l’oiseau',
      ],
    ),
  ],
};

// ───────────────────────── 3. La scène et la Cité ─────────────────────────

const ENJEU = 'Quel enjeu de la Cité cette scène met-elle en débat ?';
const justice = 'la justice';
const liberte = 'la liberté de parole';
const partage = 'le partage des ressources';
const loi = 'l’obéissance à la loi';

export const SCENE: Banque3e = {
  decouvrir: [
    avec(
      A_ENJEU,
      qc(
        ['Le puits', 'MIRA. — L’eau du puits est à tous.', 'DARO. — Elle est à celui qui l’a creusé !'],
        ENJEU,
        partage,
        'Relève ce que les deux personnages se disputent.',
        [liberte, 'Personne n’empêche l’autre de parler.'],
        [loi, 'Aucune loi ni aucun interdit n’est cité.'],
      ),
    ),
    avec(
      A_ENJEU,
      qc(
        ['Le crieur', 'LE ROI. — Quiconque me critique se taira.', 'ILDA. — Je parlerai quand même.'],
        ENJEU,
        liberte,
        'Repère « se taira » et « je parlerai ».',
        [partage, 'Aucune ressource n’est à partager.'],
        ['le choix d’un nouveau chef', 'Le roi est déjà là : personne n’en choisit un autre.'],
      ),
    ),
    avec(
      A_ENJEU,
      qc(
        ['Le juge', 'TOM. — Il a pris du pain parce qu’il avait faim.', 'LE JUGE. — Un vol reste un vol.'],
        ENJEU,
        justice,
        'Observe l’accusation et l’excuse.',
        [liberte, 'La discussion porte sur une faute, pas sur la parole.'],
        ['le choix entre guerre et paix', 'Aucun combat n’est envisagé.'],
      ),
    ),
    avec(
      A_ENJEU,
      qc(
        ['La porte', 'LA GARDE. — La loi interdit de franchir cette porte.', 'NAÏM. — Ma sœur est de l’autre côté.'],
        ENJEU,
        loi,
        'Relève ce que la loi interdit et ce que veut Naïm.',
        [partage, 'Aucun bien n’est à répartir.'],
        [liberte, 'Naïm n’est pas empêché de parler.'],
      ),
    ),
    avec(
      A_ENJEU,
      qc(
        ['La moisson', 'LA MAIRE. — Le grain ira d’abord aux plus riches.', 'EDDA. — Et les autres ?'],
        ENJEU,
        partage,
        'Observe qui reçoit le grain en premier.',
        [liberte, 'Edda parle librement : ce n’est pas le débat.'],
        ['le choix entre guerre et paix', 'Aucun combat n’est envisagé.'],
      ),
    ),
    avec(
      A_ENJEU,
      qc(
        [
          'L’affiche',
          'LE CHEF. — Arrachez cette affiche, elle me dérange.',
          'ZINA. — Dire son avis n’est pas un crime.',
        ],
        ENJEU,
        liberte,
        'Repère l’affiche et la défense de l’avis.',
        [partage, 'Aucun bien n’est à distribuer.'],
        ['le choix d’un nouveau chef', 'Le chef est en place : on ne vote pas pour un autre.'],
      ),
    ),
  ],
  reconnaitre: [
    avec(
      A_PARENTHESES,
      qc(
        ['La nuit', 'ANTA. (elle baisse la voix) — Je mentirai au roi pour sauver mon frère.'],
        'À quoi sert l’indication entre parenthèses ?',
        'à diriger le jeu de l’actrice',
        'Cherche ce que l’acteur doit faire avec sa voix.',
        ['à être prononcée à voix haute par Anta', 'Le texte entre parenthèses n’est pas dit.'],
        ['à raconter ce qui s’est passé avant', 'Elle indique un geste présent, pas un fait passé.'],
        ['à faire entendre la pensée du roi', 'Le roi ne parle pas et n’est pas décrit.'],
      ),
    ),
    avec(
      A_DILEMME,
      qc(
        ['Le choix', 'LÉON. — Si je parle, je trahis mon ami.', 'Si je me tais, un innocent est puni.'],
        'Quelle situation Léon décrit-il ?',
        'un dilemme',
        'Compare les deux choix et leurs coûts.',
        ['un aparté', 'Rien n’indique qu’il cache ses paroles aux autres.'],
        ['un dénouement', 'Aucune solution n’est trouvée.'],
        ['une ironie', 'Léon pense ce qu’il dit.'],
      ),
    ),
    avec(
      A_CHOEUR,
      qc(
        ['Les voix', 'CHŒUR DES HABITANTS. — La ville a peur, la ville attend.', 'LE ROI. — Qu’elle attende.'],
        'Qui représente la voix collective de la Cité ?',
        'le chœur des habitants',
        'Cherche qui parle au nom de plusieurs.',
        ['le roi', 'Le roi parle en son propre nom, pour le pouvoir.'],
        ['l’auteur', 'L’auteur n’est pas un personnage de la scène.'],
        ['le spectateur', 'Le spectateur ne parle pas dans cette scène.'],
      ),
    ),
    avec(
      A_MYTHE,
      qc(
        [
          'Le mythe',
          'Une pièce moderne reprend l’histoire d’une jeune femme qui défie un roi.',
          'Elle la situe dans une ville d’aujourd’hui.',
        ],
        'Pourquoi reprendre un ancien mythe ?',
        'pour interroger le présent avec une question éternelle',
        'Relie l’histoire ancienne et la ville d’aujourd’hui.',
        ['pour raconter fidèlement un fait historique', 'Un mythe n’est pas un évènement daté.'],
        ['pour reconstituer la vie dans l’Antiquité', 'La pièce se passe dans une ville d’aujourd’hui.'],
        ['pour faire oublier les conflits actuels', 'Défier un roi met au contraire un conflit en scène.'],
      ),
    ),
    avec(
      A_CONFLIT,
      qc(
        ['Face à face', 'LE PÈRE. — Tu obéiras.', 'LA FILLE. — Je choisirai.'],
        'Comment la scène montre-t-elle le conflit ?',
        'par des répliques brèves qui s’opposent',
        'Compare les verbes « obéiras » et « choisirai ».',
        ['par un monologue où un personnage hésite', 'Deux personnages parlent et aucun n’hésite.'],
        ['par une longue didascalie', 'La scène ne contient aucune indication de jeu.'],
        ['par un aparté adressé au public', 'Chacun parle à l’autre, sans rien cacher.'],
      ),
    ),
  ],
  paires: [
    ['pièce antique tirée des mythes', 'la tragédie'],
    ['auteur de pièces de théâtre', 'le dramaturge'],
    ['parole dite par un personnage', 'la réplique'],
    ['indication de jeu', 'la didascalie'],
    ['choix difficile à faire', 'le dilemme'],
    ['communauté des citoyens', 'la Cité'],
  ],
  ecrire: [
    sa(
      ['Définition', 'Personne qui écrit des pièces de théâtre.'],
      'Quel est son nom de métier ? Écris-le.',
      ['dramaturge', 'un dramaturge', 'le dramaturge', 'une dramaturge', 'la dramaturge'],
      'Pense au mot qui vient du grec « auteur de théâtre ».',
      ['acteur', 'L’acteur joue le texte, il ne l’écrit pas.'],
      ['romancier', 'Le romancier écrit des romans.'],
    ),
    sa(
      ['Définition', 'Indication écrite qui précise le jeu ou le décor, sans être dite par les acteurs.'],
      'Quel est son nom ? Écris-le.',
      ['didascalie', 'une didascalie', 'la didascalie'],
      'Pense à ce qu’on lit souvent entre parenthèses ou en italique.',
      ['réplique', 'La réplique est dite par un personnage.'],
      ['monologue', 'Le monologue est une longue parole d’un seul personnage.'],
    ),
    sa(
      ['Définition', 'Ce qu’un personnage de théâtre dit à son tour de parole.'],
      'Quel nom porte cette parole ? Écris-le.',
      ['réplique', 'une réplique', 'la réplique'],
      'Pense au mot qui désigne chaque prise de parole.',
      ['didascalie', 'La didascalie n’est pas dite.'],
      ['strophe', 'La strophe est un groupe de vers dans un poème.'],
    ),
    sa(
      ['Le pont', 'SAO. — Détruire ce pont, c’est couper la ville en deux.'],
      'Relève le nom qui désigne la communauté menacée.',
      ['ville', 'la ville'],
      'Cherche le nom des habitants rassemblés.',
      ['pont', 'C’est l’objet détruit, pas la communauté.'],
      ['deux', 'C’est un nombre, pas un nom de communauté.'],
    ),
    sa(
      ['La loi', 'LE ROI. — La loi est la loi.', 'IRIS. — Alors la loi se trompe.'],
      'Quel personnage conteste la loi ? Écris son nom.',
      ['Iris'],
      'Cherche qui répond que la loi se trompe.',
      ['roi', 'Le roi défend la loi.'],
      ['loi', 'La loi est ce qu’on conteste, pas un personnage.'],
    ),
    sa(
      ['Public', 'NAEL, face au public. — Vous, là-bas, que feriez-vous à ma place ?'],
      'Relève le pronom par lequel le personnage interpelle les spectateurs.',
      ['vous'],
      'Cherche le pronom qui désigne ceux qui regardent.',
      ['ma', '« Ma » désigne le personnage.'],
      ['là-bas', 'C’est un adverbe de lieu.'],
    ),
  ],
  pieges: [
    sa(
      ['Le silence', 'LA REINE. — Mes sujets m’aiment.', 'LE GARDE. (tremblant) — Oui, Majesté.'],
      'Relève, dans la didascalie, le mot qui dément la réponse du garde.',
      ['tremblant'],
      'Lis ce que montre le corps du garde.',
      ['oui', '« Oui » est la parole, pas ce qui la dément.'],
      ['Majesté', 'C’est la manière d’appeler la reine.'],
    ),
    sa(
      [
        'L’ironie',
        'LE MINISTRE. — Nous avons coupé l’eau aux pauvres.',
        'JOEL. — Quelle merveilleuse idée, vraiment !',
      ],
      'Relève l’adjectif employé par ironie.',
      ['merveilleuse'],
      'Cherche le mot qui veut dire le contraire de ce que pense Joel.',
      ['pauvres', 'Ce mot désigne les victimes, sans ironie.'],
      ['vraiment', '« Vraiment » est un adverbe, pas un adjectif.'],
    ),
    sa(
      ['Aparté', 'VERA, à part. — Il croit que je l’approuve.', 'VERA, haut. — Vous avez raison, Seigneur.'],
      'Relève le verbe qui montre que l’autre se trompe.',
      ['croit'],
      'Cherche, dans les paroles à part, ce que Vera dit de l’autre.',
      ['approuve', 'Ce verbe désigne ce que l’autre imagine, pas son erreur de jugement.'],
      ['raison', '« Raison » est un nom, dans la parole dite haut.'],
    ),
    sa(
      ['Deux valeurs', 'ADA. — Je dois la vérité à tous.', 'BEN. — Tu dois ta loyauté à ta famille.'],
      'Relève la valeur que Ben oppose à la vérité.',
      ['loyauté', 'la loyauté', 'ta loyauté'],
      'Cherche le nom de valeur dans la réplique de Ben.',
      ['vérité', 'C’est la valeur d’Ada.'],
      ['famille', 'La famille bénéficie de la valeur, elle n’est pas la valeur.'],
    ),
    sa(
      ['La porte close', 'LA REINE. — Je gouverne pour vous.', '(Elle ferme la porte au nez des habitants.)'],
      'Relève le verbe de la didascalie qui contredit ses paroles.',
      ['ferme'],
      'Compare les paroles et le geste.',
      ['gouverne', 'Ce verbe est dans la parole, pas dans la didascalie.'],
      ['porte', 'C’est le nom de l’objet, pas le verbe.'],
    ),
  ],
  cinq: [
    ['« (Il sort en claquant) »', 'une didascalie'],
    ['« Je parle, ou je trahis »', 'un dilemme'],
    ['« Nous, peuple, avons peur »', 'une voix collective'],
    ['« Seul le public m’entend »', 'un aparté'],
    ['« Cède — Jamais »', 'un affrontement'],
    ['« Bravo pour ce désastre »', 'une ironie'],
  ],
  ordres: [],
  longs: [
    expliquer(
      long(
        'La fontaine',
        [
          'LE MAIRE. — La fontaine de Brivac sera fermée aux étrangers.',
          'SOLÈNE. — Depuis quand la soif a-t-elle un passeport ?',
          'LE MAIRE. (agacé) — La règle est la règle.',
          'SOLÈNE, au public. — Et vous, vous vous taisez ?',
        ],
        [
          t('La scène oppose', 'la règle et la solidarité', 'la parole et la censure', 'la richesse et la pauvreté'),
          t('Le mot « agacé » est dans', 'une didascalie', 'une réplique', 'un aparté'),
          t(
            'En parlant au public, Solène',
            'invite à prendre position',
            'confie un secret au maire',
            'finit par accepter la règle',
          ),
        ],
        ['Le nom du besoin que Solène dit sans frontière est', 'soif', 'la soif'],
        'Relève la décision, la réponse, puis l’appel au public.',
      ),
      'La solidarité, c’est l’aide due aux autres. Une didascalie n’est pas prononcée.',
      [
        'le maire ferme l’eau, Solène la défend pour tous',
        'il figure entre parenthèses',
        'sa question pousse les spectateurs à réagir',
        'elle demande si ce besoin a un passeport',
      ],
    ),
    expliquer(
      long(
        'Le frère',
        [
          'ORLA. — Le roi interdit d’enterrer mon frère.',
          'ISMAËL. — Alors obéis, tu vivras.',
          'ORLA. — Vivre, et le laisser sans tombeau ?',
          'ISMAËL. (il détourne les yeux) — Je ne t’aiderai pas.',
        ],
        [
          t('Orla est prise entre', 'la loi et la famille', 'la liberté et la richesse', 'la paix et la guerre'),
          t('Le geste d’Ismaël montre', 'sa gêne', 'son soutien à Orla', 'son autorité de roi'),
          t('Un tel débat rappelle', 'la tragédie antique', 'la comédie de ruse', 'le reportage de presse'),
        ],
        ['Le verbe par lequel le roi impose sa volonté est', 'interdit'],
        'Compare le choix d’Orla et celui d’Ismaël.',
      ),
      'La tragédie met en scène des choix graves, souvent tirés des mythes.',
      [
        'l’ordre du roi s’oppose au devoir envers le frère',
        'il détourne les yeux en refusant',
        'la mort et la loi du roi viennent d’anciens mythes',
        'la première réplique l’emploie à propos du roi',
      ],
    ),
    expliquer(
      long(
        'Le conseil',
        [
          'LA PRÉSIDENTE. — Qui veut couper la forêt de Sarn pour agrandir la ville ?',
          'UN MARCHAND. — Moi ! Des maisons pour tous !',
          'UNE BERGÈRE. — Et nos bêtes, et l’ombre de l’été ?',
          'LA PRÉSIDENTE. (longtemps silencieuse) — Votons.',
        ],
        [
          t('La scène montre', 'un débat de la Cité', 'un monologue intérieur', 'une querelle de famille'),
          t('Le silence de la présidente suggère', 'son hésitation', 'sa moquerie', 'son mépris pour la bergère'),
          t('La bergère défend', 'les bêtes et la nature', 'le prix des maisons', 'l’agrandissement de la ville'),
        ],
        ['Le mot qui remet la décision au groupe est', 'votons'],
        'Repère qui défend quoi, puis la façon de décider.',
      ),
      'La Cité désigne la communauté. Un débat y confronte des intérêts différents.',
      [
        'plusieurs habitants discutent d’un choix commun',
        'elle réfléchit longtemps avant de parler',
        'elle parle de ses bêtes et de l’ombre',
        'la présidente le prononce en dernier',
      ],
    ),
    expliquer(
      long(
        'La rumeur',
        [
          'RAOUL. — On dit que Tiago a volé la caisse.',
          'NINON. — « On dit » ? Qui l’a vu ?',
          'RAOUL. (baissant la tête) — Personne.',
          'NINON. — Alors on ne le condamne pas.',
        ],
        [
          t('Ninon défend', 'la justice par la preuve', 'la loi sans discussion', 'la liberté de tout répéter'),
          t('La didascalie montre que Raoul est', 'gêné', 'menaçant', 'sûr de lui'),
          t('La scène invite le public à', 'juger avec prudence', 'suivre l’avis général', 'excuser tous les vols'),
        ],
        ['Le mot qui prouve qu’aucun témoin n’existe est', 'personne'],
        'Relève la question de Ninon, puis la réponse de Raoul.',
      ),
      'Une rumeur est un bruit qui court. Une preuve permet de vérifier.',
      [
        'elle demande qui a vu avant de condamner',
        'il baisse la tête',
        'Ninon refuse de condamner sans témoin',
        'Raoul répond ainsi à la question « Qui l’a vu ? »',
      ],
    ),
  ],
};

// ───────────────────────── 4. Écrivains et journalistes engagés ─────────────────────────

const FORMEP = 'Quelle forme de texte reconnais-tu ?';
const reportage = 'un reportage';
const edito = 'un éditorial';
const satire = 'une satire';

export const ENGAGEMENT: Banque3e = {
  decouvrir: [
    avec(
      A_FORMEP,
      qc(
        ['À l’usine', 'Je suis allée à l’usine de Fargues.', 'J’ai interrogé les ouvrières et noté leurs paroles.'],
        FORMEP,
        reportage,
        'Repère la journaliste sur le terrain et les témoignages.',
        [satire, 'Personne n’est ridiculisé.'],
        [edito, 'La direction du journal ne donne pas son avis.'],
      ),
    ),
    avec(
      A_FORMEP,
      qc(
        ['Notre avis', 'La direction du journal estime que la bibliothèque doit rester ouverte.'],
        FORMEP,
        edito,
        'Cherche qui donne son avis : la direction du journal.',
        [reportage, 'Aucune enquête sur le terrain n’est racontée.'],
        [satire, 'L’avis est dit sérieusement, sans moquerie.'],
      ),
    ),
    avec(
      A_FORMEP,
      qc(
        ['Le grand homme', 'Quel grand homme que ce maire : il a inauguré trois fois le même banc !'],
        FORMEP,
        satire,
        'Repère la moquerie qui ridiculise un travers.',
        [reportage, 'Le texte ne rapporte pas une enquête.'],
        [edito, 'Aucune direction de journal ne parle en son nom.'],
      ),
    ),
    avec(
      A_FORMEP,
      qc(
        [
          'Les quais',
          'Dès l’aube, sur les quais, j’ai vu les dockers charger les caisses.',
          'L’un d’eux m’a raconté sa nuit.',
        ],
        FORMEP,
        reportage,
        'Relève ce que le journaliste a vu et entendu sur place.',
        [satire, 'Aucune raillerie n’apparaît.'],
        [edito, 'Aucune opinion du journal n’est donnée.'],
      ),
    ),
    avec(
      A_FORMEP,
      qc(
        ['La rédaction', 'Notre journal le dit nettement : il faut protéger les arbres de la place.'],
        FORMEP,
        edito,
        'Repère « notre journal » et « il faut ».',
        [reportage, 'Le texte donne un avis, sans enquête.'],
        [satire, 'La demande est sérieuse : personne n’est ridiculisé.'],
      ),
    ),
    avec(
      A_FORMEP,
      qc(
        ['Le savant ministre', 'Le ministre, si savant, croit que la pluie tombe parce qu’on la lui demande.'],
        FORMEP,
        satire,
        'Repère le ton moqueur contre le personnage.',
        [reportage, 'Aucun fait vérifié n’est rapporté.'],
        [edito, 'Le texte se moque : il ne présente pas l’avis d’une direction.'],
      ),
    ),
  ],
  reconnaitre: [
    avec(
      A_JUGEMENT,
      qc(
        [
          'Deux phrases',
          'Phrase A : « Le conseil a voté la fermeture lundi. »',
          'Phrase B : « Cette fermeture est une honte. »',
        ],
        'Quelle phrase exprime un jugement ?',
        'la phrase B',
        'Cherche le mot qui juge : « honte ».',
        ['la phrase A', 'A donne un fait daté, sans jugement.'],
        ['les deux phrases', 'A ne contient aucun mot de jugement.'],
        ['aucune des deux', 'B contient un jugement net.'],
      ),
    ),
    avec(
      A_PROCEDE,
      qc(
        ['Le salaire', '« Merci, patron généreux, pour ce pain sec quotidien ! »'],
        'Quel procédé le texte emploie-t-il pour critiquer ?',
        'l’ironie',
        'Compare le remerciement avec le « pain sec ».',
        ['la description neutre', 'Le mot « généreux » n’est pas neutre.'],
        ['le reportage', 'Rien n’est recueilli sur le terrain.'],
        ['la comparaison', 'Aucun outil « comme » n’est utilisé.'],
      ),
    ),
    avec(
      A_OUVERTE,
      qc(
        [
          'Lettre ouverte',
          '« Monsieur le Maire, je vous écris devant tous les lecteurs :',
          'rouvrez l’école de Tilleul ! »',
        ],
        'Pourquoi publier cette lettre au lieu de l’envoyer seulement ?',
        'pour que le public prenne conscience de la cause',
        'Cherche qui lit : le maire et tous les lecteurs.',
        ['pour informer le maire seul', 'La lettre vise aussi tous les lecteurs.'],
        [
          'pour rendre compte d’une enquête de terrain',
          'Elle réclame une réouverture : elle ne rapporte pas d’enquête.',
        ],
        ['pour se moquer du maire sans rien demander', 'La lettre demande clairement la réouverture.'],
      ),
    ),
    avec(
      A_TITRES,
      qc(
        [
          'Les mots choisis',
          'Titre A : « Des familles dorment dehors. »',
          'Titre B : « Des campements gênent le quartier. »',
        ],
        'Que montre la différence entre ces titres ?',
        'les mots choisis orientent le regard',
        'Compare « familles » et « campements ».',
        ['les deux titres disent la même chose', 'Les mots ne présentent pas les personnes de la même façon.'],
        ['le titre B est une satire', 'Aucune moquerie n’apparaît.'],
        ['chaque titre est un reportage complet', 'Un titre seul ne rapporte pas une enquête.'],
      ),
    ),
    avec(
      A_PLAIE,
      qc(
        ['La plume', 'Un reporter veut « porter la plume dans la plaie ».'],
        'Que veut-il dire par cette image ?',
        'montrer ce qui fait mal et qu’on cache',
        'Pense à la plaie : ce qui blesse la société.',
        ['inventer des malheurs pour émouvoir', 'Un reporter montre des faits : il ne les invente pas.'],
        ['flatter les puissants', 'La « plaie » désigne un mal, pas une louange.'],
        ['raconter ses propres souffrances', 'La plaie désigne ici un mal de la société.'],
      ),
    ),
  ],
  paires: [
    ['enquête sur le terrain', 'le reportage'],
    ['avis de la direction', 'l’éditorial'],
    ['texte qui ridiculise des travers', 'la satire'],
    ['dire le contraire pour critiquer', 'l’ironie'],
    ['métier d’informer', 'le journaliste'],
    ['attester ce qu’on a vu', 'le témoignage'],
  ],
  ecrire: [
    sa(
      [
        'Définition',
        'Un journaliste recueille sur le terrain des informations et des témoignages, puis en rend compte.',
      ],
      'Comment appelle-t-on cette activité ? Écris son nom.',
      ['reportage', 'le reportage', 'un reportage'],
      'Pense au mot formé sur « reporter ».',
      ['éditorial', 'L’éditorial donne l’avis de la direction.'],
      ['roman', 'Le roman est une histoire inventée.'],
    ),
    sa(
      ['Définition', 'Article qui exprime l’opinion de la direction d’un journal sur une question d’actualité.'],
      'Comment s’appelle cet article ? Écris son nom.',
      ['éditorial', 'un éditorial', 'l’éditorial', 'édito', 'un édito', 'l’édito'],
      'Pense à l’article signé au nom du journal.',
      ['reportage', 'Le reportage rapporte une enquête de terrain.'],
      ['satire', 'La satire ridiculise des travers : elle n’est pas définie par l’avis du journal.'],
    ),
    sa(
      ['Définition', 'Procédé qui dit le contraire de ce qu’on pense, tout en le laissant deviner.'],
      'Quel est ce procédé ? Écris son nom.',
      ['ironie', 'l’ironie', 'une ironie', 'antiphrase', 'l’antiphrase', 'une antiphrase'],
      'Pense au ton de celui qui dit « Bravo ! » après une bêtise.',
      ['mensonge', 'Le mensonge cherche à tromper ; ici, l’auditeur doit comprendre.'],
      ['métaphore', 'La métaphore est une image.'],
    ),
    sa(
      ['Le fait', 'Mardi, huit classes ont fermé à Vallon. C’est un scandale.'],
      'Relève le nom qui transforme le fait en jugement.',
      ['scandale', 'un scandale'],
      'Cherche le mot qui donne l’avis.',
      ['classes', 'Les classes appartiennent au fait.'],
      ['mardi', 'C’est la date du fait.'],
    ),
    sa(
      ['L’enquête', 'J’ai passé trois nuits au port de Rozan et recueilli la voix des marins.'],
      'Relève le participe passé qui montre le travail de collecte sur place.',
      ['recueilli', 'ai recueilli', 'j’ai recueilli'],
      'Cherche l’action liée aux voix des marins.',
      ['passé', '« Passé » indique la durée du séjour, pas la collecte.'],
      ['port', 'C’est un nom de lieu.'],
    ),
    sa(
      ['L’appel', 'Il faut agir : des enfants attendent encore une école.'],
      'Relève le verbe à l’infinitif qui appelle à l’action.',
      ['agir'],
      'Cherche l’infinitif placé après « Il faut ».',
      ['attendent', 'Ce verbe est conjugué.'],
      ['école', 'C’est un nom.'],
    ),
  ],
  pieges: [
    sa(
      ['La félicitation', 'Félicitations à l’entreprise qui jette ses déchets dans la rivière : les poissons adorent.'],
      'Relève le premier mot qui, par ironie, dit le contraire de la pensée de l’auteur.',
      ['félicitations'],
      'Cherche le mot d’éloge devant un acte grave.',
      ['déchets', 'Les déchets sont un fait, pas un éloge.'],
      ['poissons', 'Ce nom désigne les victimes.'],
    ),
    sa(
      ['Subjectivité', 'La pauvre vieille mairie regardait, humiliée, ses vitres cassées.'],
      'Relève le participe passé qui prête un sentiment au bâtiment.',
      ['humiliée'],
      'Cherche le sentiment qu’un bâtiment ne peut pas éprouver.',
      ['cassées', 'Les vitres cassées sont un fait observable.'],
      ['vieille', '« Vieille » est un adjectif d’âge, pas un participe.'],
    ),
    sa(
      ['La source', 'Selon la mairie, la fumée n’est pas dangereuse. Nos mesures disent autre chose.'],
      'Relève le mot qui attribue la première affirmation à quelqu’un.',
      ['selon', 'selon la mairie'],
      'Cherche la préposition qui annonce la source.',
      ['mesures', 'Ce nom introduit la contradiction.'],
      ['dangereuse', 'C’est l’objet du débat, pas la source.'],
    ),
    sa(
      ['La rumeur', 'La fermeture aurait été décidée en secret, dit-on, sans aucun document.'],
      'Relève le verbe au conditionnel qui montre que le fait n’est pas confirmé.',
      ['aurait', 'aurait été', 'aurait été décidée'],
      'Cherche le mode qui exprime l’incertitude.',
      ['dit-on', '« Dit-on » est à l’indicatif présent.'],
      ['décidée', 'C’est le participe, pas la forme au conditionnel seule.'],
    ),
    sa(
      ['L’engagement', 'On ferme les yeux. Moi, je refuse de me taire.'],
      'Relève le verbe conjugué qui dit que l’auteur prend position.',
      ['refuse', 'je refuse'],
      'Cherche l’action contraire à « fermer les yeux ».',
      ['ferme', 'C’est l’attitude des autres, que l’auteur rejette.'],
      ['taire', '« Taire » est à l’infinitif.'],
    ),
  ],
  cinq: [
    ['« Sur place, j’ai vu »', 'le reportage'],
    ['« Notre journal estime ceci »', 'l’éditorial'],
    ['« Quel génie, ce pollueur »', 'l’ironie'],
    ['« Monsieur le Préfet, répondez »', 'la lettre ouverte'],
    ['« Le vote a eu lieu mardi »', 'un fait'],
    ['« Ce vote est indigne »', 'un jugement'],
  ],
  ordres: [],
  longs: [
    expliquer(
      long(
        'La cantine',
        [
          'J’ai passé une semaine à la cantine de Morlac.',
          'Chaque midi, trente repas finissent à la poubelle.',
          '« On nous sert trop », dit une élève.',
          'Ce gâchis, dans un pays où certains ont faim, est insupportable.',
        ],
        [
          t('Le début du texte relève', 'du reportage', 'de l’éditorial', 'de la satire'),
          t('« Trente repas » est', 'un fait observé', 'un jugement', 'une parole d’élève'),
          t('Les mots entre guillemets sont', 'un témoignage recueilli', 'un avis du journaliste', 'une antiphrase'),
        ],
        ['L’adjectif qui exprime le jugement du journaliste est', 'insupportable'],
        'Sépare ce que le journaliste observe de ce qu’il pense.',
      ),
      'Un fait se vérifie. Un témoignage rapporte des paroles. Un jugement donne un avis.',
      [
        'le journaliste a passé une semaine sur place',
        'ce nombre peut se compter',
        'une élève les a prononcés',
        'il dit ce que l’auteur pense du gâchis',
      ],
    ),
    expliquer(
      long(
        'Le grand parking',
        [
          'Bravo au conseil de Villars : il remplace un jardin par un parking.',
          'Les oiseaux, ravis, feront leur nid dans les pots d’échappement.',
          'Enfin une ville où l’on respire le goudron !',
        ],
        [
          t('Ce texte est', 'une satire', 'un reportage', 'un éditorial sérieux'),
          t('Le procédé principal est', 'l’ironie', 'la comparaison', 'le témoignage'),
          t('L’auteur veut en réalité', 'critiquer la décision', 'féliciter le conseil', 'informer sans juger'),
        ],
        ['Le premier mot, un éloge à comprendre à l’envers, est', 'bravo'],
        'Compare « Bravo » avec les conséquences décrites.',
      ),
      'La satire se moque pour critiquer. L’ironie dit le contraire de la pensée.',
      [
        'il ridiculise une décision du conseil',
        'les oiseaux « ravis » disent l’inverse du vrai',
        'les conséquences décrites sont mauvaises',
        'il félicite alors que l’auteur désapprouve',
      ],
    ),
    expliquer(
      long(
        'Aux lecteurs',
        [
          'Notre rédaction a enquêté à Auvers sur la fermeture de la gare.',
          'Trois cents voyageurs l’empruntent chaque matin.',
          'Nous pensons qu’une ville sans train est une ville oubliée.',
          'Nous demandons aux élus de revenir sur leur choix.',
        ],
        [
          t('Les trois cents voyageurs sont', 'une information', 'une opinion', 'un témoignage'),
          t('La phrase sur la ville sans train est', 'un avis de la rédaction', 'un fait mesuré', 'une parole d’élu'),
          t('L’ensemble ressemble à', 'un éditorial', 'une satire', 'un reportage neutre'),
        ],
        ['Le verbe qui introduit la requête aux élus est', 'demandons', 'nous demandons'],
        'Repère le chiffre, l’opinion, puis la demande.',
      ),
      'Un éditorial engage la direction d’un journal. Un reportage rapporte une enquête.',
      [
        'ce nombre peut se vérifier',
        '« Nous pensons » annonce un avis',
        'la rédaction prend parti et réclame un changement',
        'la dernière phrase l’emploie après « Nous »',
      ],
    ),
    expliquer(
      long(
        'La plume',
        [
          'À Sérac, personne ne parlait des logements humides.',
          'Une romancière devenue reporter a frappé à toutes les portes.',
          'Ses articles ont montré les murs noirs et la toux des enfants.',
          'Un mois plus tard, la ville annonçait des travaux.',
        ],
        [
          t('La romancière travaille ici comme', 'journaliste de terrain', 'éditorialiste', 'autrice de satire'),
          t('Les articles révèlent', 'une réalité cachée', 'l’avis de la mairie', 'une fiction inspirée de faits'),
          t('La fin montre que les mots peuvent', 'agir sur le réel', 'seulement distraire', 'remplacer les travaux'),
        ],
        ['Le verbe qui montre qu’elle est allée chercher les faits chez les gens est', 'frappé', 'a frappé'],
        'Relie le silence, les articles et les travaux annoncés.',
      ),
      'Un reportage recueille des informations sur place. Un éditorial donne un avis.',
      [
        'elle enquête de porte en porte',
        'personne ne parlait de ces logements',
        'la ville annonce des travaux ensuite',
        'elle l’a fait à toutes les portes',
      ],
    ),
  ],
};
