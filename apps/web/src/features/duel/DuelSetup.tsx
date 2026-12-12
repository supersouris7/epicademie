import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { gradesOf } from '@epicademie/content';
import { DEFI_MIN_MEDALS, defiAccess, type DefiAccess, type SkillState } from '@epicademie/engine';
import {
  DUEL_OPEN_COOLDOWN_MS,
  gradeInfo,
  playedGrade,
  SUBJECTS,
  subjectLabel,
  type DuelOpenGame,
  type Grade,
  type Profile,
  type SubjectId,
  type SubjectInfo,
} from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { Questy } from '../../shared/ui/mascot/Questy.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { assetSrc } from '../../design/assets.ts';
import { ModeBanner } from '../../shared/ui/game/ModeBanner.tsx';
import { SubjectGrid, SubjectTile } from '../../shared/ui/game/SubjectTile.tsx';
import { GradeStepper } from '../../shared/ui/GradeStepper.tsx';
import { useToast } from '../../shared/ui/Toast.tsx';
import { PlayerPortrait } from '../realtime/index.ts';
import { noticeText } from './duelText.ts';
import { useDuel } from './store.ts';
import { useSkills } from '../../shared/api/queries.ts';
import { activeSubjects, duelSubjects, trainedCount, useDuelSettings, type DuelSubject } from './duelSettings.ts';

/** Marge sur le délai entre deux parties ouvertes (le serveur le compte à la réception). */
const COOLDOWN_MARGIN_MS = 300;

/**
 * Duel 1 contre 1, sur un seul écran : bannière (retour incrusté), choix de la partie en trois étapes
 * (« 1. La matière » — mêmes tuiles que les autres modes, matières « à venir » grisées —, puis la classe,
 * puis les chapitres en jeu), parties en attente de ses amis connectés (« Rejoindre »), puis une seule
 * action principale en bas, à portée de pouce : « Crée une partie » (ou « Annuler ma partie » quand la
 * sienne est ouverte).
 */
export function DuelSetup({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const games = useDuel((s) => s.games);
  const others = games.filter((g) => !g.mine);
  const mine = games.find((g) => g.mine);
  const { data: states = [], isPending } = useSkills(profile.id);
  const subjects = duelSubjects(states, profile.grade);
  const [settings] = useDuelSettings(profile);
  const active = activeSubjects(subjects, settings);
  const create = useDuel((s) => s.create);
  const join = useDuel((s) => s.join);
  const leave = useDuel((s) => s.leave);
  const cooling = useCooling(useDuel((s) => s.createdAt));
  const bannerSrc = assetSrc('environments-entrainement-banniere');
  // Tant que les notions se chargent, on ne dit pas « pas encore » à tort.
  const locked = !isPending && active.length === 0;
  // Étape 1 : la matière de la partie (une seule ; les « à venir » restent grisées, non cliquables).
  const [pick, setPick] = useState<SubjectId | null>(null);
  const own = playedGrade(profile.grade);
  return (
    <PageShell title="Duel" hideTitle>
      <div className="mx-auto flex min-h-[calc(100dvh-5rem)] w-full max-w-xl flex-col gap-4 sm:min-h-0">
        {bannerSrc ? (
          <ModeBanner src={bannerSrc} onBack={() => void navigate('/hub')} tagline="Défie un ami en duel !" />
        ) : (
          <GameButton
            variant="accent"
            iconOnly
            icon="icons-navigation-back"
            onClick={() => void navigate('/hub')}
            aria-label="Retour"
          />
        )}
        <DuelStatus />
        {locked ? (
          <section className="cartoon bg-surface flex flex-col items-center gap-3 p-4 text-center">
            <Questy mood="wink" size={72} />
            <p className="font-bold">
              Pas encore ! Gagne {DEFI_MIN_MEDALS} médailles à l’Entraînement pour débloquer le Duel.
            </p>
            <GameButton
              variant="primary"
              icon="icons-navigation-play"
              onClick={() => void navigate('/jouer/entrainement')}
            >
              M’entraîner
            </GameButton>
          </section>
        ) : isPending ? null : (
          <Picker subjects={subjects} own={own} pick={pick} onPick={setPick} />
        )}
        <section
          className={`flex flex-col gap-2 ${locked && others.length === 0 ? 'hidden' : ''}`}
          aria-labelledby="duel-parties"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id="duel-parties" className="font-display text-xl tracking-wide">
              Parties à rejoindre
            </h2>
            <div className="flex gap-2">
              <GameButton
                size="sm"
                variant="surface"
                iconOnly
                icon="icons-navigation-settings"
                onClick={() => void navigate('/arene/parametres')}
                aria-label="Matières acceptées en duel"
              />
              <GameButton
                size="sm"
                variant="surface"
                icon="icons-navigation-team"
                onClick={() => void navigate('/amis')}
              >
                Mes amis
              </GameButton>
            </div>
          </div>
          {mine && (
            <div className="cartoon bg-gold text-on-light flex items-center gap-3 p-3">
              <Questy mood="wink" size={48} />
              <p role="status" className="min-w-0 flex-1 font-bold">
                Ta partie est ouverte : on attend un ami !
              </p>
            </div>
          )}
          {others.length === 0 && !mine && !locked && (
            <p className="cartoon bg-surface-2 text-muted p-4 text-center font-bold">
              Aucune partie pour l’instant. Crée la tienne : tes amis connectés la verront !
            </p>
          )}
          <ul className="flex list-none flex-col gap-2" aria-label="Parties en attente">
            {others.map((g) => (
              <Game key={g.id} game={g} disabled={locked} onJoin={() => join(g.id)} />
            ))}
          </ul>
        </section>
        {!locked && !isPending && (
          <div className="mt-auto flex flex-col items-center gap-2 pt-2 pb-2 sm:mt-2">
            {mine ? (
              <GameButton size="lg" variant="surface" className="w-full max-w-sm" onClick={leave}>
                Annuler ma partie
              </GameButton>
            ) : (
              <CreateDuelButton
                cooling={cooling}
                pick={pick}
                subjects={subjects}
                states={states}
                onCreate={(id) => create([id])}
              />
            )}
          </div>
        )}
      </div>
    </PageShell>
  );
}

/**
 * Les trois étapes du choix de la partie : « 1. La matière » (mêmes tuiles que les autres modes, matières
 * « à venir » grisées et non cliquables), puis « 2. La classe », puis « 3. Le chapitre » (les chapitres
 * de la classe choisie, entraînés ou non).
 */
function Picker({
  subjects,
  own,
  pick,
  onPick,
}: {
  readonly subjects: ReturnType<typeof duelSubjects>;
  readonly own: Grade;
  readonly pick: SubjectId | null;
  readonly onPick: (id: SubjectId) => void;
}) {
  const [toast, showToast] = useToast();
  // Étape 2 : la classe dont on affiche le programme (la sienne d'abord).
  const [asked, setAsked] = useState<Grade | null>(null);
  const grades = pick ? gradesOf(pick) : [];
  const grade: Grade = pick
    ? (grades.find((g) => g === asked) ?? (grades.includes(own) ? own : (grades[0] ?? own)))
    : own;
  const picked = subjects.find((s) => s.id === pick);
  const chapters = picked?.chapters.filter((c) => c.chapter.grade === grade) ?? [];
  const pickSubject = (s: SubjectInfo) => {
    const d = subjects.find((x) => x.id === s.id);
    if (!d || trainedCount(d) === 0)
      showToast(`${subjectLabel(s.id, own)} : entraîne-toi d’abord dans cette matière !`);
    else onPick(s.id);
  };
  return (
    <>
      <section aria-labelledby="duel-matiere" className="flex flex-col gap-2">
        <h2 id="duel-matiere" className="font-display text-xl tracking-wide">
          1. La matière
        </h2>
        <SubjectGrid label="Matières du duel">
          {SUBJECTS.map((s) => (
            <li key={s.id} className={pick === s.id ? 'outline-gold rounded-[1.6rem] outline-4' : undefined}>
              <SubjectTile subject={s} grade={own} onClick={() => pickSubject(s)} />
            </li>
          ))}
        </SubjectGrid>
      </section>
      {picked && (
        <>
          <section
            aria-labelledby="duel-classe"
            className="cartoon bg-surface flex items-center justify-between gap-3 p-3"
          >
            <h2 id="duel-classe" className="font-display text-xl tracking-wide">
              2. La classe
            </h2>
            <GradeStepper grades={grades} value={grade} own={own} onChange={setAsked} />
          </section>
          <section aria-labelledby="duel-chapitre" className="flex flex-col gap-2">
            <h2 id="duel-chapitre" className="font-display text-xl tracking-wide">
              3. Le chapitre
            </h2>
            <p className="text-muted text-sm font-bold">
              Les chapitres entraînés de {subjectLabel(picked.id, grade)} en {gradeInfo(grade).name} entrent dans le
              duel.
            </p>
            {chapters.length > 0 ? (
              <ul
                className="flex list-none flex-col gap-2"
                aria-label={`Chapitres de ${subjectLabel(picked.id, grade)}`}
              >
                {chapters.map(({ chapter, trained }) => (
                  <li key={chapter.id} className="cartoon bg-surface flex items-center gap-3 p-3">
                    <span className="font-display min-w-0 flex-1 text-lg tracking-wide">{chapter.title}</span>
                    <span className="text-muted text-sm font-bold">{trained ? 'entraîné' : 'pas encore'}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="cartoon bg-surface-2 text-muted p-3 font-bold">
                Aucun chapitre de {subjectLabel(picked.id, grade)} en {gradeInfo(grade).name}.
              </p>
            )}
          </section>
        </>
      )}
      {toast}
    </>
  );
}

/** Messages en cours : connexion, refus, salon quitté. */
function DuelStatus() {
  const offline = useDuel((s) => s.offline);
  const refusal = useDuel((s) => s.refusal);
  const notice = useDuel((s) => s.notice);
  const message = refusal?.message ?? (notice && noticeText(notice));
  return (
    <>
      {offline && (
        <p role="status" className="cartoon bg-surface-2 p-3 font-bold">
          Connexion coupée… On te reconnecte.
        </p>
      )}
      {message && (
        <p role="status" className="cartoon bg-gold text-on-light p-3 font-bold">
          {message}
        </p>
      )}
    </>
  );
}

function Game({
  game,
  disabled,
  onJoin,
}: {
  readonly game: DuelOpenGame;
  readonly disabled: boolean;
  readonly onJoin: () => void;
}) {
  return (
    <li className="cartoon bg-surface flex items-center gap-3 p-2.5">
      <PlayerPortrait id={game.host.id} hero={game.host.hero} expression="determine" size={64} />
      <span className="font-display min-w-0 flex-1 text-xl leading-tight tracking-wide">
        <span className="block truncate">{game.host.name}</span>
        <span className="text-muted block text-sm font-bold">1 joueur sur 2</span>
      </span>
      <GameButton
        size="sm"
        variant="success"
        disabled={disabled}
        onClick={onJoin}
        aria-label={`Rejoindre ${game.host.name}`}
      >
        Rejoindre
      </GameButton>
    </li>
  );
}

/** Vrai pendant le délai imposé après l'ouverture d'une partie. */
function useCooling(since: number | null) {
  const [over, setOver] = useState<number | null>(null);
  useEffect(() => {
    if (since === null) return;
    const left = since + DUEL_OPEN_COOLDOWN_MS + COOLDOWN_MARGIN_MS - Date.now();
    const t = window.setTimeout(() => setOver(since), Math.max(0, left));
    return () => window.clearTimeout(t);
  }, [since]);
  return since !== null && over !== since;
}

/**
 * 12/12 (#882) : accès « défis » de la matière choisie — il faut DEFI_MIN_MEDALS notions médaillées,
 * comme côté serveur (duel.ts) qui sinon répondait en silence.
 */
function accessOf(
  subjects: readonly DuelSubject[],
  pick: SubjectId | null,
  states: readonly Pick<SkillState, 'skillId' | 'best'>[],
): DefiAccess | null {
  const subject = pick ? subjects.find((s) => s.id === pick) : undefined;
  if (!subject) return null;
  return defiAccess(
    subject.chapters.flatMap((c) => c.chapter.skills.map((k) => k.id)),
    states,
  );
}

/** Bouton principal « Crée une partie » : désactivé tant qu'aucune matière débloquée n'est choisie. */
function CreateDuelButton({
  cooling,
  pick,
  subjects,
  states,
  onCreate,
}: {
  readonly cooling: boolean;
  readonly pick: SubjectId | null;
  readonly subjects: readonly DuelSubject[];
  readonly states: readonly Pick<SkillState, 'skillId' | 'best'>[];
  readonly onCreate: (id: SubjectId) => void;
}) {
  const access = accessOf(subjects, pick, states);
  const subject = pick ? subjects.find((s) => s.id === pick) : undefined;
  const pickLocked = access !== null && !access.unlocked;
  return (
    <>
      {!pick && <p className="text-muted text-sm font-bold">Choisis d’abord une matière ci-dessus.</p>}
      {pick !== null && pickLocked && (
        <p className="text-muted text-sm font-bold" role="status">
          Encore {access.missing} médaille{access.missing > 1 ? 's' : ''} en {subject ? subject.name : ''} pour lancer
          un duel.
        </p>
      )}
      <GameButton
        size="lg"
        variant="danger"
        icon="icons-navigation-play"
        className="w-full max-w-sm"
        disabled={cooling || pick === null || pickLocked}
        onClick={() => {
          if (pick) onCreate(pick);
        }}
      >
        Crée une partie
      </GameButton>
    </>
  );
}
