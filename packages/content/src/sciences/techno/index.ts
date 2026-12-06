import type { Chapter } from '../../types.ts';
import { adresseIp } from './adresse.ts';
import { algorithme } from './algorithme.ts';
import { besoin } from './besoin.ts';
import { capteurs } from './capteurs.ts';
import { chaineInformation } from './chaine-information.ts';
import { constituants } from './constituants.ts';
import { contraintes } from './contraintes.ts';
import { contraintesUtilisateurs } from './contraintes-utilisateurs.ts';
import { croquisSchemas } from './croquis-schemas.ts';
import { cycleVie } from './cycle-vie.ts';
import { cycleVieArgumenter } from './cycle-vie-argumenter.ts';
import { fonctionsEnergie } from './fonctions-energie.ts';
import { donneesEchangees } from './donnees-echangees.ts';
import { donnees } from './fichiers.ts';
import { evolutionObjets } from './evolution-objets.ts';
import { flux } from './flux.ts';
import { impactEnvironnemental } from './impact-environnemental.ts';
import { impacts } from './impacts.ts';
import { inventions } from './inventions.ts';
import { materiaux } from './materiaux.ts';
import { materiauxProcedes } from './materiaux-procedes.ts';
import { modifierForme } from './modifier-forme.ts';
import { programmeEvenements } from './programme-evenements.ts';
import { reseauProtocole } from './reseau-protocole.ts';
import { reseaux } from './reseaux.ts';
import { securite } from './securite.ts';
import { sequenceBoucle } from './sequence-boucle.ts';
import { testsProgramme } from './tests-programme.ts';

/** Technologie (préfixe `t…`, ADR 0034). Le lot de contenu ajoute ses chapitres ici, sans toucher à catalog.ts. */
export const TECHNO_CHAPTERS: readonly Chapter[] = [
  {
    id: 't5-objets-techniques',
    subject: 'sciences',
    grade: '5e',
    domain: 'technologie',
    title: 'Objets et systèmes techniques',
    skills: [besoin, contraintes, materiaux, cycleVie],
  },
  {
    id: 't5-numerique',
    subject: 'sciences',
    grade: '5e',
    domain: 'technologie',
    title: 'Usages du numérique',
    skills: [donnees, reseaux, securite, impacts],
  },
  {
    id: 't5-programmer',
    subject: 'sciences',
    grade: '5e',
    domain: 'technologie',
    title: 'Programmer',
    skills: [algorithme, capteurs, sequenceBoucle, testsProgramme],
  },
  {
    id: 't4-chaines',
    subject: 'sciences',
    grade: '4e',
    domain: 'technologie',
    title: 'Chaînes d’énergie et d’information',
    skills: [fonctionsEnergie, chaineInformation, constituants, flux],
  },
  {
    id: 't4-conception',
    subject: 'sciences',
    grade: '4e',
    domain: 'technologie',
    title: 'Concevoir et modéliser',
    skills: [croquisSchemas, modifierForme, materiauxProcedes, contraintesUtilisateurs],
  },
  {
    id: 't4-objets-communicants',
    subject: 'sciences',
    grade: '4e',
    domain: 'technologie',
    title: 'Objets communicants',
    skills: [reseauProtocole, adresseIp, programmeEvenements, donneesEchangees],
  },
  {
    id: 't3-innovation-cycle-vie',
    subject: 'sciences',
    grade: '3e',
    domain: 'technologie',
    title: 'Innovation et cycle de vie',
    skills: [inventions, evolutionObjets, cycleVieArgumenter, impactEnvironnemental],
  },
];
