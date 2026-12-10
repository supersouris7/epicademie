/** Textes et durées des scènes du combat de boss. */
import { accord, pickAt, type Profile } from '@epicademie/shared';

type Gender = Profile['gender'];

/** Secondes laissées pour relancer le combat après une défaite. */
export const RETRY_SECONDS = 5;

/** Titre de chapitre dans une phrase : minuscule en tête (« Fractions » → « fractions »), sigles gardés. */
export const inSentence = (title: string) =>
  /^[A-ZÉ][a-zé]/.test(title) ? title.charAt(0).toLowerCase() + title.slice(1) : title;

/** Face-à-face avant le combat : le boss provoque sur le chapitre, plus vexé s'il a déjà été battu dessus. */
export function faceOffTaunt(chapterTitle: string, beaten: boolean, gender: Gender, r: number): string {
  const t = inSentence(chapterTitle);
  const battu = accord(gender, 'battu', 'battue');
  return pickAt(
    beaten
      ? [
          `Tu m’as peut-être ${battu}… Mais tu ne feras pas long feu en ${t}, haha !`,
          `Encore toi ? La dernière fois, c’était de la chance. Cette fois, ${t}, c’est mon terrain !`,
          `Revanche ! J’ai révisé ${t} toute la nuit, hahaha !`,
        ]
      : [
          `Haha ! ${chapterTitle} ? Personne ne passe ce chapitre sans perdre ses cœurs !`,
          `Tu crois pouvoir me battre en ${t} ? Mes mobs vont te dévorer !`,
          `Bienvenue sur mon terrain : ${t}. Tu vas trembler, haha !`,
        ],
    r,
  );
}

/** Questy répond au boss et remotive le joueur. */
export const QUESTY_REPLIES = [
  'Ne l’écoute pas ! Chaque bonne réponse, c’est un tir. 4 mobs, puis lui.',
  'Il fait le malin… Prends ton temps et vise juste !',
  'Ton entraînement va payer : montre-lui ce que tu sais !',
  'Une erreur ? Pas grave, il te reste tes cœurs. On y va !',
] as const;
export const questyReply = (r: number) => pickAt(QUESTY_REPLIES, r);
