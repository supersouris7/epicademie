import { useState } from 'react';
import { HERO_NAMES, type Profile } from '@epicademie/shared';
import { assetSrc } from '../../design/assets.ts';
import { CharacterSprite } from '../../shared/ui/game/CharacterSprite.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { HeroSelect } from '../profiles/index.ts';

/**
 * « Mon héros » : le personnage du joueur, en entier, avec le choix d'en changer (écran arcade existant).
 * Le héros est enregistré sur le profil et sert dans tous les modes : il n'y a pas d'autre écran de choix.
 */
export function MyHero({ profile }: { readonly profile: Profile }) {
  const [choosing, setChoosing] = useState(false);
  const background = assetSrc('environments-equipement-fond');
  return (
    <section
      aria-labelledby="mon-heros"
      className="cartoon relative isolate flex shrink-0 flex-row items-center gap-3 overflow-hidden bg-[#1b0f33] p-3 sm:w-56 sm:flex-col sm:justify-between sm:p-4"
    >
      {background && (
        <>
          <img
            decoding="async"
            src={background}
            alt=""
            aria-hidden
            className="absolute inset-0 -z-10 h-full w-full object-cover"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[#120a2e]/70" />
        </>
      )}
      {/* Hauteur bornée : le héros reste entier et l'encadré tient sur smartphone. */}
      <div className="flex shrink-0 items-end justify-center">
        <CharacterSprite hero={profile.hero} state="idle" height="clamp(7rem, 22dvh, 13rem)" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-center gap-2 text-center sm:flex-none">
        <h2 id="mon-heros" className="font-display text-toon text-xl tracking-wide">
          Mon héros
        </h2>
        <p className="font-display text-lg leading-tight text-white">{HERO_NAMES[profile.hero]}</p>
        <GameButton variant="accent" onClick={() => setChoosing(true)}>
          Changer
        </GameButton>
      </div>
      {choosing && <HeroSelect profile={profile} onDone={() => setChoosing(false)} onBack={() => setChoosing(false)} />}
    </section>
  );
}
