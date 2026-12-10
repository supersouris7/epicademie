import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import type {
  CampusAnswerResult,
  CampusBuilding,
  CampusLaneId,
  CampusSite,
  CampusState,
  Profile,
} from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { ScreenSkeleton } from '../../shared/ui/Skeleton.tsx';
import { campusKey, useCampus, useReplay, useReset, useResume, useUnlock } from './api.ts';
import { Dock } from './Dock.tsx';
import { defaultPick, nodeAt, type Pick } from './labels.ts';
import { ChoiceSheet, CollectionSheet, ResetSheet } from './Sheets.tsx';
import { SiteView } from './Site.tsx';
import { BuildingPage } from './Tree.tsx';
import { useCarousel } from './useCarousel.ts';
import './campus.css';

type Done = NonNullable<CampusAnswerResult['done']>;
type Sheet =
  | { readonly kind: 'choice'; readonly lane: CampusLaneId }
  | { readonly kind: 'reset'; readonly building: CampusBuilding['id'] }
  | { readonly kind: 'collection' };

/** Bâtiment d'un rang donné (la liste du serveur n'est jamais vide : cinq bâtiments). */
function buildingAt(data: CampusState, i: number): CampusBuilding {
  const b = data.buildings[i] ?? data.buildings[0];
  if (!b) throw new Error('Campus : aucun bâtiment');
  return b;
}

/** Bâtiment à afficher en premier : celui dont le chantier est ouvert, sinon le premier bâtiment commencé et inachevé. */
function firstBuilding(data: CampusState): number {
  const open = data.buildings.findIndex((b) => b.site && !b.site.replay);
  if (open >= 0) return open;
  const started = data.buildings.findIndex((b) => b.level > 0 && b.level < 3);
  return Math.max(started, 0);
}

function stepName(b: CampusBuilding, done: Done): string {
  if (done.step === 1) return b.root.name;
  return b.lanes.find((l) => l.id === done.lane)?.nodes[done.step - 2]?.name ?? b.root.name;
}

/**
 * Campus v4 « Mon campus qui grandit » : un bâtiment par page (2 en tablette portrait, 3 en paysage), son arbre de haut en
 * bas, et en bas d'écran l'étape choisie avec un seul bouton. Toutes les règles et tous les prix viennent du serveur.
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
  if (!data.available) return <Locked />;
  return <CampusView profile={profile} data={data} />;
}

function Locked() {
  const navigate = useNavigate();
  return (
    <PageShell title="Campus" back="/hub">
      <p className="text-lg font-bold">Le Campus s’ouvre après ta première partie.</p>
      <GameButton variant="primary" size="lg" onClick={() => void navigate('/hub')}>
        Jouer
      </GameButton>
    </PageShell>
  );
}

function Counters({ data, onCollection }: { readonly data: CampusState; readonly onCollection: () => void }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="cp-pill" role="status" aria-label={`${data.coins} pièces`}>
        <GameIcon id="icons-resources-coin" size={26} />
        {data.coins}
      </span>
      <span className="cp-pill" role="status" aria-label={`${data.stars} étoiles sur ${data.starsMax}`}>
        <span aria-hidden>⭐</span>
        {data.stars}/{data.starsMax}
      </span>
      <button
        type="button"
        className="cp-pill"
        aria-label={`Collection : ${data.collected} variantes construites sur ${data.collectionMax}`}
        onClick={onCollection}
      >
        <GameIcon id="icons-navigation-collection" size={24} />
        {data.collected}/{data.collectionMax}
      </button>
    </div>
  );
}

function CampusView({ profile, data }: { readonly profile: Profile; readonly data: CampusState }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const unlock = useUnlock(profile.id);
  const replay = useReplay(profile.id);
  const resume = useResume(profile.id);
  const reset = useReset(profile.id);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [open, setOpen] = useState<CampusSite | null>(null);
  const [picked, setPicked] = useState<{ readonly id: string; readonly pick: Pick } | null>(null);
  const [toast, setToast] = useState('');
  const [pop, setPop] = useState<{ readonly id: string; readonly step: number } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const initial = firstBuilding(data);
  const { track, cur, go, onScroll } = useCarousel(data.buildings.length, initial, sheet !== null || open !== null);
  const b = buildingAt(data, cur);
  // L'étape choisie suit le bâtiment affiché : par défaut, la prochaine à débloquer.
  const pick = picked?.id === b.id ? picked.pick : defaultPick(b);
  const busy = unlock.isPending || replay.isPending || resume.isPending || reset.isPending;

  const say = useCallback((text: string) => {
    window.clearTimeout(toastTimer.current);
    setToast(text);
    toastTimer.current = window.setTimeout(() => setToast(''), 2400);
  }, []);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);
  const fail = (e: unknown) => say(e instanceof Error ? e.message : 'Problème de connexion');

  const opened = (res: { site: CampusSite }) => {
    setSheet(null);
    setOpen(res.site);
  };
  const onPick = (index: number, p: Pick) => {
    const target = buildingAt(data, index);
    go(index);
    setPicked({ id: target.id, pick: p });
    if (nodeAt(target, p).state === 'choice') setSheet({ kind: 'choice', lane: p.lane ?? 'a' });
  };
  const buy = () =>
    unlock.mutate(
      { building: b.id, step: pick.step, ...(pick.lane ? { lane: pick.lane } : {}) },
      { onSuccess: opened, onError: fail },
    );
  const choose = (lane: CampusLaneId) =>
    unlock.mutate(
      { building: b.id, step: 2, lane },
      {
        onSuccess: (res) => {
          setPicked(null);
          opened(res);
        },
        onError: fail,
      },
    );
  const doReset = () =>
    reset.mutate(b.id, {
      onSuccess: () => {
        setSheet(null);
        setPicked(null);
        setPop({ id: b.id, step: 1 });
        say(`Arbre recommencé : +${b.refund ?? 0} pièces. Choisis ta voie !`);
      },
      onError: fail,
    });
  const finishSite = (done: Done) => {
    const id = open?.building ?? b.id;
    setOpen(null);
    setPicked(null);
    void qc.invalidateQueries({ queryKey: campusKey(profile.id) });
    void qc.invalidateQueries({ queryKey: ['profiles'] });
    setPop({ id, step: done.step });
    window.setTimeout(() => setPop(null), 1300);
    const built = data.buildings.find((x) => x.id === id);
    const gain = `${stepName(built ?? b, done)} construit ! +${done.stars} ⭐`;
    say(
      done.badge
        ? `🏅 Badge « ${done.badge} » gagné !`
        : done.replay
          ? `Meilleur score gardé : ${'★'.repeat(done.stars)}`
          : gain,
    );
  };
  const closeSite = () => {
    setOpen(null);
    void qc.invalidateQueries({ queryKey: campusKey(profile.id) });
  };

  return (
    <PageShell
      title="Mon campus"
      hideTitle
      back="/hub"
      actions={<Counters data={data} onCollection={() => setSheet({ kind: 'collection' })} />}
    >
      <div className="cp" data-testid="campus">
        <p className="cp-loop">
          <GameIcon id="icons-resources-coin" size={18} className="mr-1 inline" />
          Gagne des pièces en jouant → <b>débloque une étape</b> → ton bâtiment grandit ! À la 2e étape,{' '}
          <b>choisis ta voie</b>.
        </p>
        <section
          ref={track}
          className="cp-track"
          aria-label="Les bâtiments du campus (glisse pour changer)"
          aria-roledescription="carrousel"
          onScroll={onScroll}
        >
          {data.buildings.map((x, i) => (
            <BuildingPage
              key={x.id}
              b={x}
              index={i}
              current={i === cur}
              pick={i === cur ? pick : null}
              pop={pop?.id === x.id ? pop.step : null}
              burst={pop?.id === x.id}
              onPick={(p) => onPick(i, p)}
              onReset={() => {
                go(i);
                setSheet({ kind: 'reset', building: x.id });
              }}
            />
          ))}
        </section>
        <nav className="cp-pager" aria-label="Changer de bâtiment">
          <button type="button" className="cp-sq" aria-label="Bâtiment précédent" onClick={() => go(cur - 1)}>
            <GameIcon id="icons-navigation-back" size={26} />
          </button>
          <div className="cp-dots">
            {data.buildings.map((x, i) => (
              <button
                key={x.id}
                type="button"
                className={`cp-dot ${i === cur ? 'on' : ''}`}
                aria-label={`${x.short} (${x.name}), bâtiment ${i + 1} sur 5`}
                aria-current={i === cur ? 'true' : undefined}
                onClick={() => go(i)}
              />
            ))}
          </div>
          <button type="button" className="cp-sq" aria-label="Bâtiment suivant" onClick={() => go(cur + 1)}>
            <GameIcon id="icons-navigation-next" size={26} />
          </button>
        </nav>
        <Dock
          b={b}
          pick={pick}
          coins={data.coins}
          busy={busy}
          actions={{
            onBuy: buy,
            onChoose: () => setSheet({ kind: 'choice', lane: pick.lane ?? 'a' }),
            onResume: () => resume.mutate(b.id, { onSuccess: opened, onError: fail }),
            onReplay: () => replay.mutate({ building: b.id, step: pick.step }, { onSuccess: opened, onError: fail }),
            onReset: () => setSheet({ kind: 'reset', building: b.id }),
            onEarn: () => void navigate('/hub'),
          }}
        />
        {sheet?.kind === 'choice' && (
          <ChoiceSheet
            b={b}
            initial={sheet.lane}
            coins={data.coins}
            price={b.lanes[0].nodes[0].price}
            busy={busy}
            onChoose={choose}
            onClose={() => setSheet(null)}
          />
        )}
        {sheet?.kind === 'reset' && (
          <ResetSheet
            b={data.buildings.find((x) => x.id === sheet.building) ?? b}
            busy={busy}
            onConfirm={doReset}
            onClose={() => setSheet(null)}
          />
        )}
        {sheet?.kind === 'collection' && <CollectionSheet data={data} onClose={() => setSheet(null)} />}
        {open && (
          <SiteView
            profileId={profile.id}
            b={data.buildings.find((x) => x.id === open.building) ?? b}
            site={open}
            onClose={closeSite}
            onDone={finishSite}
          />
        )}
        {toast && (
          <div className="cp-toast" role="status">
            {toast}
          </div>
        )}
      </div>
    </PageShell>
  );
}
