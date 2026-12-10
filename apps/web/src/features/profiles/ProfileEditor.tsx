import { BlockSkeleton } from '../../shared/ui/Skeleton.tsx';
import { useState, type ReactNode } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import {
  AVATAR_IDS,
  BirthDateSchema,
  HERO_NAMES,
  ProfileNameSchema,
  type AvatarConfig,
  type Gender,
  type Grade,
  type HeroId,
  type Profile,
} from '@epicademie/shared';
import { useCreateProfile, useProfile, useUpdateProfile } from './api.ts';
import { HandOff } from './HandOff.tsx';
import { HeroSelect } from './HeroSelect.tsx';
import { Avatar } from '../../shared/ui/Avatar.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';
import { HeroPortrait } from '../../shared/ui/game/CharacterCard.tsx';
import { GradePicker } from '../../shared/ui/GradePicker.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { useSession } from '../../shared/lib/session.ts';
import { useParentGate } from '../account/index.ts';

/** Portrait proposé à un nouveau joueur (il en choisit un autre d'un toucher). */
const randomPortrait = () => AVATAR_IDS[Math.floor(Math.random() * AVATAR_IDS.length)] ?? '01';

/** Libellés selon qui remplit : l'élève lui-même (tutoiement) ou le parent pour son enfant (vouvoiement). */
const CHILD_VOICE = {
  title: 'Nouveau joueur',
  name: 'Ton prénom',
  gender: 'Tu es…',
  grade: 'Ta classe',
  avatar: 'Choisis ton avatar',
  hero: 'Ton héros',
  start: 'C’est parti !',
  genderError: 'Choisis fille ou garçon.',
  birthError: 'Indique ta date de naissance.',
  gradeError: 'Choisis ta classe.',
};
const PARENT_VOICE: typeof CHILD_VOICE = {
  title: 'Profil de votre enfant',
  name: 'Prénom de votre enfant (ou un pseudo)',
  gender: 'Votre enfant est…',
  grade: 'Sa classe',
  avatar: 'Son personnage (il pourra en changer)',
  hero: 'Son héros',
  start: 'Créer son profil et jouer',
  genderError: 'Choisissez fille ou garçon.',
  birthError: 'Indiquez sa date de naissance.',
  gradeError: 'Choisissez sa classe.',
};

/** Profil créé par le parent (après l'inscription, ou depuis l'Espace parent) : on s'adresse au parent. */
function useVoice(parentSpace: ParentSpace | undefined, creating: boolean) {
  const [params] = useSearchParams();
  const forChild = !!parentSpace || params.get('pour') === 'enfant';
  const welcome = creating && params.get('bienvenue') === '1';
  return { t: forChild ? PARENT_VOICE : CHILD_VOICE, welcome, passDevice: welcome && forChild };
}

/** Création (`/profils/nouveau`) ou modification (`/profils/:id/modifier`) d'un profil. */
export function ProfileEditor({ parentSpace }: { readonly parentSpace?: ParentSpace } = {}) {
  const { id } = useParams();
  const { data: existing, isPending } = useProfile(id ?? null);
  if (id && isPending) {
    return (
      <PageShell back="/parametres">
        <BlockSkeleton />
      </PageShell>
    );
  }
  return <EditorForm key={existing?.id ?? 'new'} existing={existing} parentSpace={parentSpace} />;
}

/**
 * Éditeur ouvert depuis l'Espace parent : il y reste (cadre et retour fournis par l'espace),
 * revient à `doneTo` une fois fini et ne lance pas le jeu avec le profil créé.
 */
export interface ParentSpace {
  readonly shell: (props: { readonly title: string; readonly children: ReactNode }) => ReactNode;
  readonly doneTo: string;
}

function EditorForm({
  existing,
  parentSpace,
}: {
  readonly existing: Profile | undefined;
  readonly parentSpace: ParentSpace | undefined;
}) {
  const navigate = useNavigate();
  const { t, welcome, passDevice } = useVoice(parentSpace, !existing);
  const withParent = useParentGate();
  const create = useCreateProfile();
  const update = useUpdateProfile(existing?.id ?? '');
  const [name, setName] = useState(existing?.name ?? '');
  const [gender, setGender] = useState<Gender | null>(existing?.gender ?? null);
  const [birthDate, setBirthDate] = useState(existing?.birthDate ?? '');
  const [grade, setGrade] = useState<Grade | null>(existing?.grade ?? null);
  const [avatar, setAvatar] = useState<AvatarConfig>(
    () => existing?.avatar ?? { style: 'portrait', seed: randomPortrait() },
  );
  const shown: AvatarConfig = { style: 'portrait', seed: avatar.seed };
  const [error, setError] = useState<string | null>(null);
  const saving = create.isPending || update.isPending;
  const { nextStep, onCreated } = useAfterCreate(parentSpace, passDevice);
  const home = useEditorHome();
  const [choosingHero, setChoosingHero] = useState(false);

  const submit = async () => {
    const checked = validate({ name, gender, birthDate, grade }, t);
    if ('error' in checked) {
      setError(checked.error);
      return;
    }
    const payload = { ...checked.value, avatar: shown };
    try {
      // Identité d'un enfant : action réservée au parent (mot de passe demandé si besoin).
      await withParent(async () => {
        if (existing) {
          await update.mutateAsync(payload);
          void navigate(parentSpace?.doneTo ?? home);
        } else {
          onCreated(await create.mutateAsync(payload));
        }
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    }
  };

  const body = (
    <>
      {welcome && <WelcomeBanner />}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-end">
          <CharacterAvatar avatar={shown} size={160} label="Aperçu de l’avatar" />
          <label className="flex w-full flex-1 flex-col gap-2">
            <span className="font-display text-xl tracking-wide">{t.name}</span>
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              maxLength={20}
              autoComplete="off"
              className="cartoon bg-surface font-display min-h-16 px-4 text-3xl tracking-wide outline-none focus:ring-4 focus:ring-[var(--primary)]"
              placeholder="Ex. Léa"
            />
          </label>
        </div>
        {error && (
          <p role="alert" className="text-danger text-lg font-bold">
            {error}
          </p>
        )}

        {/* Bilan des duels en famille : compteurs du profil, jamais de classement entre enfants. */}
        <DuelStats profile={existing} />

        <div className="grid gap-4 sm:grid-cols-2">
          <fieldset className="flex flex-col gap-2">
            <legend className="font-display mb-2 text-xl tracking-wide">{t.gender}</legend>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  ['fille', 'Une fille'],
                  ['garcon', 'Un garçon'],
                ] as const
              ).map(([g, label]) => (
                <GameButton
                  key={g}
                  variant={gender === g ? 'accent' : 'surface'}
                  selected={gender === g}
                  onClick={() => {
                    setGender(g);
                    setError(null);
                  }}
                >
                  {label}
                </GameButton>
              ))}
            </div>
          </fieldset>
          <label className="flex flex-col gap-2">
            <span className="font-display text-xl tracking-wide">Date de naissance</span>
            <input
              type="date"
              value={birthDate}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(e) => {
                setBirthDate(e.target.value);
                setError(null);
              }}
              className="cartoon bg-surface font-display min-h-14 px-4 text-xl outline-none focus:ring-4 focus:ring-[var(--primary)]"
              aria-label="Date de naissance"
            />
          </label>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="font-display mb-2 text-xl tracking-wide">{t.grade}</legend>
          <GradePicker
            parent={t === PARENT_VOICE}
            birthDate={birthDate}
            grade={grade}
            onChange={(g) => {
              setGrade(g);
              setError(null);
            }}
          />
        </fieldset>

        {existing && <HeroField label={t.hero} hero={existing.hero} onChange={() => setChoosingHero(true)} />}

        <fieldset className="flex flex-col gap-3">
          <legend className="font-display mb-2 text-xl tracking-wide">{t.avatar}</legend>
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {AVATAR_IDS.map((seed) => (
              <button
                key={seed}
                type="button"
                aria-pressed={avatar.seed === seed}
                aria-label={`Avatar ${seed}`}
                onClick={() => setAvatar({ style: 'portrait', seed })}
                className={`flex justify-center rounded-full p-1 transition-transform ${avatar.seed === seed ? 'ring-primary scale-105 ring-4' : 'hover:scale-105'}`}
              >
                <Avatar avatar={{ style: 'portrait', seed }} size={72} className="max-w-full" />
              </button>
            ))}
          </div>
        </fieldset>

        <GameButton type="submit" size="lg" disabled={saving} className="self-stretch sm:self-end">
          {existing ? 'Enregistrer' : parentSpace ? 'Ajouter cet enfant' : t.start}
        </GameButton>
      </form>
    </>
  );
  if (nextStep) return nextStep;
  // Écran arcade à la place du formulaire (saisie conservée) ; le héros s'enregistre sans le verrou parent.
  if (existing && choosingHero) {
    const close = () => setChoosingHero(false);
    return <HeroSelect profile={existing} onDone={close} onBack={close} />;
  }
  return (
    <EditorFrame parentSpace={parentSpace} editing={!!existing} title={t.title} home={home}>
      {body}
    </EditorFrame>
  );
}

/** Bilan des duels du profil : « 3 victoires / 5 duels » (compteurs, aucun classement public). */
function DuelStats({ profile }: { readonly profile: Profile | undefined }) {
  if (!profile) return null;
  const wins = profile.duelWins ?? 0;
  const games = profile.duelGames ?? 0;
  return (
    <section aria-label="Bilan des duels" className="cartoon bg-surface flex flex-col gap-1 p-4">
      <h2 className="font-display text-xl tracking-wide">Duels en famille</h2>
      <p className="text-lg" data-testid="bilan-duels">
        {wins} {wins > 1 ? 'victoires' : 'victoire'} / {games} {games > 1 ? 'duels' : 'duel'}
      </p>
    </section>
  );
}

/** Cadre de l'éditeur : celui de l'Espace parent s'il en vient, sinon une page du jeu. */
function EditorFrame({
  parentSpace,
  editing,
  title,
  home,
  children,
}: {
  readonly parentSpace: ParentSpace | undefined;
  readonly editing: boolean;
  readonly title: string;
  /** Écran de retour d'une modification. */
  readonly home: string;
  readonly children: ReactNode;
}) {
  if (parentSpace) {
    return <>{parentSpace.shell({ title: editing ? 'Modifier le profil' : 'Ajouter un enfant', children })}</>;
  }
  return (
    <PageShell title={editing ? 'Modifier mon profil' : title} back={editing ? home : '/'}>
      {children}
    </PageShell>
  );
}

/** Écran d'où vient la modification : le choix du joueur, sinon les Paramètres. */
function useEditorHome() {
  const state = useLocation().state as { from?: string } | null;
  return state?.from === '/' ? '/' : '/parametres';
}

/** Héros porté, en pied, avec l'accès à l'écran arcade. */
function HeroField({
  label,
  hero,
  onChange,
}: {
  readonly label: string;
  readonly hero: HeroId;
  readonly onChange: () => void;
}) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="font-display mb-2 text-xl tracking-wide">{label}</legend>
      <div className="flex flex-wrap items-center gap-4">
        <HeroPortrait hero={hero} size={140} />
        <span className="font-display text-2xl tracking-wide">{HERO_NAMES[hero]}</span>
        <GameButton variant="accent" onClick={onChange}>
          Changer de héros
        </GameButton>
      </div>
      <p className="text-lg">Le héros est enregistré tout de suite, sans attendre « Enregistrer ».</p>
    </fieldset>
  );
}

/**
 * Suite d'une création : retour à l'Espace parent, sinon l'enfant choisit son héros sur l'écran arcade
 * puis joue avec ce profil. À l'inscription (`passDevice`), le parent a rempli le formulaire : un écran
 * fait d'abord passer l'appareil à l'enfant.
 */
function useAfterCreate(parentSpace: ParentSpace | undefined, passDevice: boolean) {
  const navigate = useNavigate();
  const selectProfile = useSession((s) => s.selectProfile);
  const [created, setCreated] = useState<Profile | null>(null);
  const [handedOver, setHandedOver] = useState(!passDevice);
  const play = (profile: Profile) => {
    selectProfile(profile.id);
    void navigate('/hub');
  };
  const nextStep =
    created &&
    (handedOver ? (
      <HeroSelect profile={created} onDone={() => play(created)} />
    ) : (
      <HandOff name={created.name} onStart={() => setHandedOver(true)} />
    ));
  return {
    nextStep,
    onCreated: (profile: Profile) => {
      if (parentSpace) void navigate(parentSpace.doneTo);
      else setCreated(profile);
    },
  };
}

/** Accueil juste après l'inscription : le parent sait qu'il crée le profil de son enfant, pas le sien. */
function WelcomeBanner() {
  return (
    <section aria-label="Compte créé" className="cartoon bg-surface mb-4 flex flex-col gap-1 p-4">
      <p className="font-display text-xl tracking-wide">✅ Votre compte parent est créé !</p>
      <p className="text-lg">
        Dernière étape : le <strong>profil de votre enfant</strong>, c’est lui qui va jouer. Vous pourrez ajouter ses
        frères et sœurs ensuite, depuis l’Espace parent.
      </p>
    </section>
  );
}

/** Contrôle du formulaire : message d'erreur (dans la voix choisie) ou données prêtes à envoyer. */
function validate(
  f: { name: string; gender: Gender | null; birthDate: string; grade: Grade | null },
  t: typeof CHILD_VOICE,
): { error: string } | { value: { name: string; gender: Gender; birthDate: string; grade: Grade } } {
  const parsed = ProfileNameSchema.safeParse(f.name);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Prénom invalide' };
  if (!f.gender) return { error: t.genderError };
  const birth = BirthDateSchema.safeParse(f.birthDate);
  if (!birth.success) return { error: t.birthError };
  if (!f.grade) return { error: t.gradeError };
  return { value: { name: parsed.data, gender: f.gender, birthDate: birth.data, grade: f.grade } };
}
