import { useState } from 'react';
import { useSession } from '../../shared/lib/session.ts';
import { useProfile } from '../profiles/index.ts';
import { Primary, Secondary } from './guest/GuestApp.tsx';
import { QuizHost } from './host/QuizHost.tsx';
import { Remote } from './host/Remote.tsx';
import { tvLabel } from './host/rules.ts';

/** Smartphone ou tablette (pointeur tactile) : la télé est le choix naturel. */
const touchDevice = () => typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;

/**
 * Entrée du Quiz TV (docs/adr/0067-quiz-tv.md) : afficher la partie sur une télé appairée par son code (le téléphone
 * devient la télécommande), ou utiliser l'écran de cet appareil.
 */
export function QuizEntry() {
  const [mode, setMode] = useState<'choice' | 'tv' | 'here'>('choice');
  const profileId = useSession((s) => s.profileId);
  const { data: profile } = useProfile(profileId);
  if (mode === 'here') return <QuizHost />;
  if (mode === 'tv') return <Remote label={tvLabel(profile?.name)} back={() => setMode('choice')} />;
  const tvFirst = touchDevice();
  const TvChoice = tvFirst ? Primary : Secondary;
  const HereChoice = tvFirst ? Secondary : Primary;
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pt-8 pb-6">
      <h1 className="font-display text-toon mb-2 text-[34px] leading-[1.1]">Quiz TV</h1>
      <p className="mb-4 font-bold text-[var(--af-violet-100)]">
        Où veux-tu afficher la partie ? Les joueurs la rejoignent avec leur téléphone, sans compte.
      </p>
      <div className="flex-1" />
      <div className="flex flex-col gap-3">
        <TvChoice onClick={() => setMode('tv')}>Afficher sur la TV</TvChoice>
        <p className="-mt-1 text-sm font-bold text-[var(--af-violet-300)]">
          La télé affiche un code, ton téléphone devient la télécommande.
        </p>
        <HereChoice onClick={() => setMode('here')}>Utiliser cet écran</HereChoice>
      </div>
    </div>
  );
}
