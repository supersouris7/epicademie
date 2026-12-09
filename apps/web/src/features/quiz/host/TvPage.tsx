import { TV_CODE_LENGTH } from '@epicademie/shared';
import { QuizScreen } from './QuizHost.tsx';
import { TvPanel, TvStage, TvTitle } from './tv.tsx';
import { useTvDisplay } from './useTvDisplay.ts';

/** Écran d'attente : le code à saisir sur le téléphone, en très grand, sans rien à taper sur la télé. */
function PairingCode({ code, message }: { readonly code: string | null; readonly message: string | null }) {
  const letters = code ? code.split('') : Array.from({ length: TV_CODE_LENGTH }, () => '·');
  return (
    <div className="grid h-full place-items-center">
      <TvPanel label="Appairage" className="w-[1400px] p-14 text-center">
        <TvTitle>Quiz TV</TvTitle>
        <p className="mt-4 text-[40px] font-extrabold text-[var(--af-violet-100)]">
          Ton code pour afficher la partie ici
        </p>
        <div
          role="status"
          aria-label={code ? `Code ${letters.join(' ')}` : 'Code en préparation'}
          className="my-10 flex justify-center gap-6"
        >
          {letters.map((letter, i) => (
            <span
              key={i}
              className="font-display text-toon grid h-[230px] w-[170px] place-items-center rounded-[36px] border-[7px] border-[#1d1238] bg-[var(--af-violet-700)] text-[170px] shadow-[0_10px_0_#000]"
            >
              {letter}
            </span>
          ))}
        </div>
        <p className="font-display text-[44px] leading-snug">
          Sur ton téléphone : <b className="text-gold">Quiz TV</b> → <b className="text-gold">Afficher sur la TV</b>
        </p>
        <p className="mt-4 text-[30px] font-extrabold text-[var(--af-violet-100)]">
          Le code change toutes les 2 minutes. Rien à taper ici.
        </p>
        {message && (
          <p role="alert" className="mt-4 text-[30px] font-extrabold text-[#ffb3bd]">
            {message}
          </p>
        )}
      </TvPanel>
    </div>
  );
}

/** Page publique `/tv` : une télé (navigateur sans compte) qui affiche le Quiz TV d'une famille, sans le commander. */
export function TvPage() {
  const tv = useTvDisplay();
  if (tv.stage === 'live') return <QuizScreen host={tv.host} />;
  return (
    <TvStage>
      <main aria-label="Écran TV" className="relative h-full">
        <PairingCode code={tv.code} message={tv.message} />
      </main>
    </TvStage>
  );
}
