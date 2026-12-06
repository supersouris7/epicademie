import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type {
  CampusAnswerResult,
  CampusCard,
  CampusDecorAction,
  CampusEquipmentId,
  CampusMonumentId,
  CampusNotebookEntry,
  CampusQuarterId,
  CampusState,
  CampusTargetId,
  Profile,
} from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { ResourceCounter } from '../../shared/ui/game/ResourceCounter.tsx';
import { Bubble } from '../../shared/ui/Bubble.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { ScreenSkeleton } from '../../shared/ui/Skeleton.tsx';
import { Questy } from '../../shared/ui/mascot/Questy.tsx';
import { primaryOf, targetOf, type Pick, type Primary, type Target } from './actions.ts';
import {
  campusKey,
  notebookKey,
  startRun,
  useBuild,
  useCampus,
  useDecor,
  useIgnore,
  useNotebook,
  useSensor,
} from './api.ts';
import { BuildingSheet } from './BuildingSheet.tsx';
import { CampaignDialog } from './CampaignDialog.tsx';
import { CampusScene } from './CampusScene.tsx';
import { AlbumPanel, NotebookPanel, TreePanel } from './Panels.tsx';

type Panel = 'tree' | 'notebook' | 'album' | null;
type Done = NonNullable<CampusAnswerResult['done']>;

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

function Summary({ data }: { readonly data: CampusState }) {
  return (
    <p className="text-sm leading-tight font-bold">
      <span className="font-display text-toon text-lg tracking-wide">Campus{data.title ? ` · ${data.title}` : ''}</span>
      <br />
      {data.population} étudiants · {plural(data.stars, 'étoile')} · {plural(data.built, 'bâtiment')} sur {data.total}
    </p>
  );
}

function EventCard({
  data,
  busy,
  onPlay,
  onLater,
}: {
  readonly data: CampusState;
  readonly busy: boolean;
  readonly onPlay: (id: CampusTargetId) => void;
  readonly onLater: (id: NonNullable<CampusState['event']>['id']) => void;
}) {
  const event = data.event;
  if (!event) return null;
  return (
    <section aria-label="Événement du campus" className="cartoon bg-surface-2 flex flex-col gap-2 p-3">
      <p className="text-sm leading-snug">
        <strong>Événement : {event.name}.</strong> {event.intro}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <GameButton variant="accent" size="sm" disabled={busy} onClick={() => onPlay(event.id)}>
          Jouer l’événement
        </GameButton>
        <GameButton variant="surface" size="sm" disabled={busy} onClick={() => onLater(event.id)}>
          Plus tard
        </GameButton>
      </div>
    </section>
  );
}

function ActionBar({
  primary,
  busy,
  message,
  onPanel,
  notebookCount,
  act,
}: {
  readonly act: () => void;
  readonly primary: Primary | null;
  readonly busy: boolean;
  readonly message: string;
  readonly onPanel: (panel: Exclude<Panel, null>) => void;
  readonly notebookCount: number;
}) {
  return (
    <div className="flex flex-col gap-2 pb-1">
      {primary && (
        <GameButton variant="success" size="md" className="w-full" disabled={primary.disabled || busy} onClick={act}>
          {primary.label}
        </GameButton>
      )}
      {message && (
        <p role="status" className="text-center text-sm font-bold">
          {message}
        </p>
      )}
      <div className="grid grid-cols-3 gap-2">
        <GameButton variant="accent" size="sm" onClick={() => onPanel('tree')}>
          Arbre
        </GameButton>
        <GameButton variant="accent" size="sm" onClick={() => onPanel('notebook')}>
          Carnet{notebookCount > 0 ? ` ${notebookCount}` : ''}
        </GameButton>
        <GameButton variant="accent" size="sm" onClick={() => onPanel('album')}>
          Album
        </GameButton>
      </div>
    </div>
  );
}

interface OverlayActions {
  readonly fund: (id: CampusEquipmentId | CampusMonumentId) => void;
  readonly launch: (id: CampusTargetId) => void;
  readonly pick: (p: Pick) => void;
  readonly sensor: () => void;
  readonly decor: (a: CampusDecorAction) => void;
  readonly closeSheet: () => void;
  readonly closePanel: () => void;
  readonly closeRun: () => void;
  readonly finish: (done: Done) => void;
}

/** Fiche du bâtiment, panneaux (arbre, carnet, album) et fenêtre de campagne. */
function Overlays(props: {
  readonly data: CampusState;
  readonly profileId: string;
  readonly target: Target | null;
  readonly sheet: boolean;
  readonly panel: Panel;
  readonly quarterId: CampusQuarterId;
  readonly selected: string | null;
  readonly run: CampusCard | null;
  readonly busy: boolean;
  readonly notice: string;
  readonly entries: readonly CampusNotebookEntry[];
  readonly actions: OverlayActions;
}) {
  const { data, target, sheet, panel, actions, busy } = props;
  return (
    <>
      {sheet && target && (
        <BuildingSheet
          target={target}
          state={data}
          busy={busy}
          notice={props.notice}
          onFund={actions.fund}
          onRun={actions.launch}
          onSensor={actions.sensor}
          onClose={actions.closeSheet}
        />
      )}
      {panel === 'tree' && (
        <TreePanel
          state={data}
          quarterId={props.quarterId}
          selected={props.selected}
          busy={busy}
          onPick={actions.pick}
          onRun={actions.launch}
          onClose={actions.closePanel}
        />
      )}
      {panel === 'notebook' && <NotebookPanel entries={props.entries} onClose={actions.closePanel} />}
      {panel === 'album' && (
        <AlbumPanel state={data} busy={busy} onDecor={actions.decor} onClose={actions.closePanel} />
      )}
      {props.run && (
        <CampaignDialog
          profileId={props.profileId}
          first={props.run}
          onClose={actions.closeRun}
          onDone={actions.finish}
        />
      )}
    </>
  );
}

/**
 * Campus « L'université qui grandit » : la vue de côté du campus (un quartier par écran), l'objectif du moment affiché par
 * Questy, le bouton principal à portée de pouce, l'arbre d'un quartier, le carnet de décisions et l'album. Toutes les règles
 * et tous les prix viennent du serveur.
 */
export function Campus({ profile }: { readonly profile: Profile }) {
  const { data, error } = useCampus(profile.id);
  if (error)
    return (
      <PageShell title="Campus" back="/hub">
        {error.message}
      </PageShell>
    );
  if (!data) return <ScreenSkeleton />;
  return <CampusView profile={profile} data={data} />;
}

function CampusView({ profile, data }: { readonly profile: Profile; readonly data: CampusState }) {
  const qc = useQueryClient();
  const notebook = useNotebook(profile.id);
  const build = useBuild(profile.id);
  const sensor = useSensor(profile.id);
  const ignore = useIgnore(profile.id);
  const decor = useDecor(profile.id);
  const [quarterIndex, setQuarterIndex] = useState(0);
  const [pick, setPick] = useState<Pick | null>(null);
  const [sheet, setSheet] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [night, setNight] = useState(false);
  const [run, setRun] = useState<CampusCard | null>(null);
  const [notice, setNotice] = useState('');
  const [starting, setStarting] = useState(false);

  const busy = build.isPending || sensor.isPending || ignore.isPending || decor.isPending || starting;
  const fail = (e: unknown) => setNotice(e instanceof Error ? e.message : 'Problème de connexion');
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: campusKey(profile.id) });
    void qc.invalidateQueries({ queryKey: notebookKey(profile.id) });
    void qc.invalidateQueries({ queryKey: ['profiles'] });
  };

  const fund = (id: CampusEquipmentId | CampusMonumentId) =>
    build.mutate(id, { onSuccess: () => setNotice('Chantier terminé : tu peux lancer une campagne.'), onError: fail });
  const launch = (id: CampusTargetId) => {
    setStarting(true);
    setNotice('');
    setSheet(false);
    setPanel(null);
    startRun(profile.id, id)
      .then((started) => setRun(started.card))
      .catch(fail)
      .finally(() => setStarting(false));
  };
  const finish = (done: Done) => {
    setRun(null);
    setNotice(`Campagne enregistrée · ${plural(done.stars, 'étoile')}`);
    refresh();
  };
  const onPick = (p: Pick) => {
    setPick(p);
    setSheet(true);
    setNotice('');
  };

  const target = targetOf(data, pick);
  const primary = primaryOf(data, target);
  const quarter = data.quarters[quarterIndex] ?? data.quarters[0];
  const act = () => primary && (primary.op === 'fund' ? fund(primary.id as CampusEquipmentId) : launch(primary.id));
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
      <div className="flex flex-col gap-3">
        <Summary data={data} />
        <CampusScene
          state={data}
          selected={pick?.id ?? null}
          night={night}
          onNight={setNight}
          onPick={onPick}
          quarterIndex={quarterIndex}
          onQuarter={setQuarterIndex}
        />
        <div className="flex items-center gap-3">
          <span className="shrink-0">
            <Questy mood={data.event ? 'wow' : 'happy'} size={48} title="" />
          </span>
          <Bubble className="flex-1 text-sm sm:text-base">
            <p aria-live="polite">{data.objective.text}</p>
          </Bubble>
        </div>
        <EventCard data={data} busy={busy} onPlay={launch} onLater={(id) => ignore.mutate(id, { onError: fail })} />
        <ActionBar
          primary={primary}
          busy={busy}
          message={sheet ? '' : notice || (primary?.reason ?? '')}
          onPanel={setPanel}
          notebookCount={notebook.data?.length ?? 0}
          act={act}
        />
      </div>
      <Overlays
        data={data}
        profileId={profile.id}
        target={target}
        sheet={sheet}
        panel={panel}
        quarterId={quarter?.id ?? 'eco'}
        selected={pick?.id ?? null}
        run={run}
        busy={busy}
        notice={notice}
        entries={notebook.data ?? []}
        actions={{
          fund,
          launch,
          pick: (p) => {
            setPanel(null);
            onPick(p);
          },
          sensor: () =>
            sensor.mutate(undefined, {
              onSuccess: () => setNotice('Le capteur ajoute une carte sur le pH aux campagnes de la Station.'),
              onError: fail,
            }),
          decor: (a) => decor.mutate(a, { onError: fail }),
          closeSheet: () => setSheet(false),
          closePanel: () => setPanel(null),
          closeRun: () => {
            setRun(null);
            refresh();
          },
          finish,
        }}
      />
    </PageShell>
  );
}
