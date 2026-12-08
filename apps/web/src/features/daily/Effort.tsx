import type { Journey } from '@epicademie/shared';
import { useJourney } from '../../shared/api/queries.ts';

const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;

function EffortBlock({ effort }: { readonly effort: Journey['effort'] }) {
  const { series, days, reworked, pauseDays } = effort;
  return (
    <section aria-labelledby="efforts" className="cartoon bg-surface flex flex-col gap-2 p-4">
      <h2 id="efforts" className="font-display text-2xl tracking-wide">
        Tes efforts de la semaine
      </h2>
      {pauseDays !== null && (
        <p className="text-lg font-bold">Te revoilà après {pauseDays} jours : content de te revoir !</p>
      )}
      {series === 0 && days === 0 ? (
        <p className="font-bold">Une première série et ton compteur démarre.</p>
      ) : (
        <ul className="flex flex-col gap-1 font-bold">
          <li>
            {plural(series, 'série terminée', 'séries terminées')} ·{' '}
            {plural(days, 'jour d’entraînement', 'jours d’entraînement')}
          </li>
          {reworked.length > 0 && (
            <li>{plural(reworked.length, 'notion retravaillée', 'notions retravaillées')} après un « pas encore ».</li>
          )}
        </ul>
      )}
    </section>
  );
}

/** Efforts de la semaine (comparés à soi seul, jamais à d'autres enfants) ; rien tant que le serveur n'a pas répondu. */
export function Effort({ profileId }: { readonly profileId: string }) {
  const { data } = useJourney(profileId);
  return data ? <EffortBlock effort={data.effort} /> : null;
}
