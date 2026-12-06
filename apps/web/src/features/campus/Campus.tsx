import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { CampusEquipmentId, CampusQuestion, Profile } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { ResourceCounter } from '../../shared/ui/game/ResourceCounter.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { ScreenSkeleton } from '../../shared/ui/Skeleton.tsx';
import { campusKey, notebookKey, startRun, useBuild, useCampus, useNotebook, useSensor } from './api.ts';
import { CampaignDialog } from './CampaignDialog.tsx';
import { CampusScene } from './CampusScene.tsx';
import { CampusTree } from './CampusTree.tsx';
import { EquipmentDetail } from './EquipmentDetail.tsx';

type Tab = 'recherches' | 'carnet';

/**
 * Campus « Université » : la vue du campus (île et équipements qui s'allument), les onglets Recherches et Carnet,
 * l'arbre de recherche et le détail de l'équipement choisi. Mobile d'abord : l'arbre et le détail s'empilent, deux
 * colonnes dès la tablette. Toutes les règles et tous les prix viennent du serveur.
 */
export function Campus({ profile }: { readonly profile: Profile }) {
  const qc = useQueryClient();
  const { data, error } = useCampus(profile.id);
  const notebook = useNotebook(profile.id);
  const build = useBuild(profile.id);
  const sensor = useSensor(profile.id);
  const [tab, setTab] = useState<Tab>('recherches');
  const [selected, setSelected] = useState<CampusEquipmentId>('mare');
  const [run, setRun] = useState<CampusQuestion | null>(null);
  const [notice, setNotice] = useState('');
  const [starting, setStarting] = useState(false);

  if (error)
    return (
      <PageShell title="Campus" back="/hub">
        {error.message}
      </PageShell>
    );
  if (!data) return <ScreenSkeleton />;
  const current = data.equipment.find((e) => e.id === selected) ?? data.equipment[0];
  if (!current) return null;
  const entries = notebook.data ?? [];
  const busy = build.isPending || sensor.isPending || starting;
  const fail = (e: unknown) => setNotice(e instanceof Error ? e.message : 'Problème de connexion');

  const act = () =>
    build.mutate(current.id, {
      onSuccess: () => setNotice('Équipement prêt pour une campagne.'),
      onError: fail,
    });
  const addSensor = () =>
    sensor.mutate(undefined, {
      onSuccess: () => setNotice('Le capteur ajoute une question sur le pH aux campagnes de la station.'),
      onError: fail,
    });
  const launch = () => {
    setStarting(true);
    setNotice('');
    startRun(profile.id, current.id)
      .then((started) => setRun(started.question))
      .catch(fail)
      .finally(() => setStarting(false));
  };
  const finish = (score: number, total: number) => {
    setRun(null);
    setNotice(`Campagne enregistrée · ${score}/${total}`);
    void qc.invalidateQueries({ queryKey: campusKey(profile.id) });
    void qc.invalidateQueries({ queryKey: notebookKey(profile.id) });
    void qc.invalidateQueries({ queryKey: ['profiles'] });
  };

  return (
    <PageShell
      title="Campus"
      hideTitle
      back="/hub"
      actions={
        <div className="flex items-center gap-3">
          <ResourceCounter icon="icons-resources-coin" value={data.coins} label={`${data.coins} pièces`} />
          <ResourceCounter icon="icons-resources-gem" value={data.diamonds} label={`${data.diamonds} diamants`} />
        </div>
      }
    >
      <section
        aria-label="Vue du campus"
        className="cartoon bg-surface grid gap-2 overflow-hidden p-4 sm:grid-cols-2 sm:items-center sm:p-6"
      >
        <div>
          <p className="text-success text-sm font-bold tracking-widest uppercase">Campus · {data.branch}</p>
          <h1 className="font-display text-toon text-4xl leading-tight tracking-wide sm:text-5xl">Université</h1>
          <p className="font-bold">
            {data.built} équipement{data.built > 1 ? 's' : ''} construit{data.built > 1 ? 's' : ''} sur {data.total}
          </p>
        </div>
        <CampusScene equipment={data.equipment} />
      </section>

      <div role="tablist" aria-label="Campus" className="flex gap-2">
        <GameButton
          role="tab"
          aria-selected={tab === 'recherches'}
          variant={tab === 'recherches' ? 'accent' : 'surface'}
          size="sm"
          onClick={() => setTab('recherches')}
        >
          Recherches
        </GameButton>
        <GameButton
          role="tab"
          aria-selected={tab === 'carnet'}
          variant={tab === 'carnet' ? 'accent' : 'surface'}
          size="sm"
          onClick={() => setTab('carnet')}
        >
          Carnet{entries.length > 0 ? ` ${entries.length}` : ''}
        </GameButton>
      </div>

      {tab === 'recherches' ? (
        <div className="grid gap-4 min-[741px]:grid-cols-[1.25fr_1fr] min-[741px]:items-start">
          <section aria-label="Arbre de recherche" className="cartoon bg-surface p-4">
            <h2 className="font-display mb-3 text-2xl">Arbre de recherche</h2>
            <CampusTree
              equipment={data.equipment}
              selected={current.id}
              onSelect={(id) => {
                setSelected(id);
                setNotice('');
              }}
            />
          </section>
          <EquipmentDetail
            equipment={current}
            state={data}
            busy={busy}
            notice={notice}
            onAct={act}
            onRun={launch}
            onSensor={addSensor}
          />
        </div>
      ) : (
        <section aria-label="Carnet de terrain" className="cartoon bg-surface p-4">
          <h2 className="font-display mb-3 text-2xl">Carnet de terrain</h2>
          {entries.length === 0 ? (
            <p>Tes campagnes terminées apparaîtront ici.</p>
          ) : (
            <ul className="flex flex-col">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="border-surface-2 flex items-center justify-between gap-3 border-t-2 py-3 first:border-t-0"
                >
                  <strong>
                    {entry.topic} · Niveau {entry.level}
                  </strong>
                  <span className="font-display text-success text-xl">
                    {entry.score}/{entry.total}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      {run && <CampaignDialog profileId={profile.id} first={run} onClose={() => setRun(null)} onDone={finish} />}
    </PageShell>
  );
}
