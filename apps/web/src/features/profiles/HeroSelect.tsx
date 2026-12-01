import { useState } from 'react';
import { AVAILABLE_HEROES, HERO_NAMES, type HeroId, type Profile } from '@epicademie/shared';
import { useUpdateProfile } from './api.ts';
import { CharacterCard } from '../../shared/ui/game/CharacterCard.tsx';
import { CharacterSprite } from '../../shared/ui/game/CharacterSprite.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { CHARACTERS } from '../../design/assets.ts';

/** Hauteur des héros : la plus grande qui les garde entiers, côte à côte, sur tous les écrans. */
const HERO_HEIGHT = 'min(48dvh, calc(55vw - 3.8rem), 26rem)';

interface HeroSelectProps {
  readonly profile: Profile;
  /** Choix enregistré. */
  readonly onDone: () => void;
  /** Quitte l'écran sans rien changer ; absent (création du profil) : le choix est l'étape à franchir. */
  readonly onBack?: () => void;
}

/**
 * Choix du héros façon jeu d'arcade, en plein écran : les héros en pied côte à côte, un toucher
 * en sélectionne un (il fête ça), « Choisir » l'enregistre.
 */
export function HeroSelect({ profile, onDone, onBack }: HeroSelectProps) {
  const update = useUpdateProfile(profile.id);
  const [picked, setPicked] = useState<HeroId>(profile.hero);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="choix-heros"
      className="fixed inset-0 z-50 overflow-y-auto bg-[radial-gradient(circle_at_50%_40%,#5a1f9a_0%,#24104a_50%,#0b0518_90%)]"
    >
      <div className="mx-auto flex min-h-full max-w-4xl flex-col items-center justify-center gap-4 px-4 py-4 text-center">
        {onBack && (
          <GameButton
            variant="accent"
            iconOnly
            icon="icons-navigation-back"
            onClick={onBack}
            aria-label="Retour"
            className="self-start"
          />
        )}
        <h1 id="choix-heros" className="font-display text-toon text-3xl tracking-wide sm:text-5xl">
          Choisis ton héros
        </h1>
        <div role="radiogroup" aria-label="Ton héros" className="grid w-full grid-cols-2 items-stretch gap-3 sm:gap-6">
          {AVAILABLE_HEROES.map((hero, i) => (
            <CharacterCard
              key={hero}
              radio
              index={i}
              name={HERO_NAMES[hero]}
              caption={CHARACTERS.find((c) => c.id === hero)?.role}
              selected={picked === hero}
              onClick={() => setPicked(hero)}
              portrait={
                <CharacterSprite hero={hero} state={picked === hero ? 'victory' : 'idle'} height={HERO_HEIGHT} />
              }
              className={`focus-visible:outline-gold focus-visible:outline-4 focus-visible:outline-offset-4 ${
                picked === hero ? 'ring-gold ring-8' : 'brightness-75'
              }`}
            />
          ))}
        </div>
        {update.isError && (
          <p role="alert" className="font-bold">
            Ton choix n’a pas pu être enregistré. Réessaie !
          </p>
        )}
        <GameButton
          size="xl"
          disabled={update.isPending}
          onClick={() => update.mutate({ hero: picked }, { onSuccess: onDone })}
        >
          Choisir
        </GameButton>
      </div>
    </div>
  );
}
