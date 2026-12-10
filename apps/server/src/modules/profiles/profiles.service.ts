import {
  STARTER_KIT,
  STARTING_HEROES,
  type Profile,
  type ProfileCreate,
  type ProfileUpdate,
  type TitleChoice,
} from '@epicademie/shared';
import type { Actor } from '../../core/http/auth.ts';
import type { Db } from '../../db/client.ts';
import { AppError, conflict, notFound } from '../../core/errors.ts';
import type { ProfileRow } from '../../db/schema.ts';
import { profilesRepo, toProfile } from './profiles.repo.ts';

/** Diamant offerts à la création d'un profil. */
export const STARTING_DIAMONDS = 2;

export const PROFILE_NOT_FOUND = 'Profil introuvable';

/** Champs d'identité d'un enfant : seul le parent les change (prénom, naissance, classe, genre). */
const IDENTITY_FIELDS = ['name', 'birthDate', 'grade', 'gender'] as const;

const withClassTier = (profile: Profile, classTier: Profile['classTier']): Profile =>
  classTier ? { ...profile, classTier } : profile;

/** Règles métier des profils. */
export function createProfilesService(db: Db) {
  const repo = profilesRepo(db);
  const createWithHeroes = (
    input: Omit<ProfileCreate, 'gender' | 'birthDate'> & Partial<Pick<ProfileCreate, 'gender' | 'birthDate'>>,
    familyId: string,
  ): Promise<Profile> =>
    db.transaction(async (tx) => {
      const r = profilesRepo(tx);
      const row = await r.insert({ ...input, diamonds: STARTING_DIAMONDS, familyId });
      for (const hero of new Set([row.hero, ...STARTING_HEROES])) await r.addHero(row.id, hero, 'depart');
      await r.addStarterItem(row.id, 'indice', STARTER_KIT.indice);
      return toProfile(row);
    });
  /** Profils avec le palier de leur meilleur titre de classe (contour de l'avatar). */
  const framed = async (list: readonly Profile[]): Promise<Profile[]> => {
    const tiers = await repo.classTiers(list.map((p) => p.id));
    return list.map((p) => withClassTier(p, tiers.get(p.id)));
  };
  const framedRow = async (row: ProfileRow): Promise<Profile> =>
    withClassTier(toProfile(row), (await repo.classTiers([row.id])).get(row.id));
  return {
    list: async (familyId: string): Promise<Profile[]> => framed(await repo.list(familyId)),

    async get(id: string): Promise<Profile> {
      const row = await repo.find(id);
      if (!row) throw notFound(PROFILE_NOT_FOUND);
      return framedRow(row);
    },

    /** Profil s'il appartient à la famille (temps réel : refus plutôt qu'erreur). */
    async findInFamily(id: string, familyId: string): Promise<Profile | undefined> {
      const row = await repo.find(id);
      return row?.familyId === familyId ? framedRow(row) : undefined;
    },

    /** Nouveau profil : Alex et Lina débloqués d'emblée ; Lina portée par défaut pour une fille. */
    create: (input: ProfileCreate, familyId: string): Promise<Profile> => createWithHeroes(input, familyId),

    /** Profil d'un élève autonome (moins de 15 ans) : pseudo, avatar, classe ; ni genre ni naissance. */
    createStudent: (input: Pick<ProfileCreate, 'name' | 'avatar' | 'grade'>, familyId: string): Promise<Profile> =>
      createWithHeroes(input, familyId),

    heroes: (profileId: string) => repo.heroes(profileId),

    /**
     * Modifie un profil. L'enfant peut changer ses réglages (son, héros…) ; l'identité (prénom,
     * date de naissance, classe, genre) demande le déverrouillage parent.
     */
    async update(id: string, patch: ProfileUpdate, actor: Actor): Promise<Profile> {
      if (!actor.parent && IDENTITY_FIELDS.some((f) => patch[f] !== undefined)) {
        throw new AppError('FORBIDDEN', 'Action réservée au parent : confirme le mot de passe du compte.');
      }
      // Un Acad-Héros se porte seulement s'il est dans la collection (trouvé dans un coffre).
      if (patch.hero !== undefined && !(await repo.heroes(id)).includes(patch.hero)) {
        throw conflict('Ce héros n’est pas encore dans ta collection : trouve-le dans un coffre !');
      }
      // Envoyer un héros, même celui déjà porté, c'est l'avoir choisi.
      const changes = patch.hero === undefined ? patch : { ...patch, heroChosen: true };
      // Corps vide : rien à changer, on renvoie le profil tel quel.
      const row = Object.keys(changes).length === 0 ? await repo.find(id) : await repo.update(id, changes);
      if (!row) throw notFound(PROFILE_NOT_FOUND);
      return framedRow(row);
    },

    async remove(id: string): Promise<void> {
      if (!(await repo.remove(id))) throw notFound(PROFILE_NOT_FOUND);
    },

    /**
     * Enregistre les titres portés (ceinture de classe + insigne de matière, docs/adr/0070).
     * Contrôle serveur : chaque titre choisi doit être gagné et récupéré par le profil (sinon
     * 409) ; la ceinture de base et l'emplacement vide (null) sont toujours acceptés. Un palier
     * gagné le restant, le choix n'est pas revérifié à la lecture.
     */
    async setTitleChoice(id: string, choice: TitleChoice): Promise<Profile> {
      if (!(await repo.exists(id))) throw notFound(PROFILE_NOT_FOUND);
      const won = await repo.wonTitles(id);
      const beltOk = choice.belt === null || won.classes.has(`${choice.belt.grade}:${choice.belt.tier}`);
      const insigniaOk =
        choice.insignia === null || won.subjects.has(`${choice.insignia.target}:${choice.insignia.tier}`);
      if (!beltOk || !insigniaOk) throw conflict('Ce titre n’est pas encore gagné : trouve-le d’abord !');
      const row = await repo.setTitleChoice(id, choice);
      if (!row) throw notFound(PROFILE_NOT_FOUND);
      return framedRow(row);
    },
  };
}

export type ProfilesService = ReturnType<typeof createProfilesService>;
