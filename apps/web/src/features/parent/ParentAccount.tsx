import { BlockSkeleton } from '../../shared/ui/Skeleton.tsx';
import { Link } from 'react-router';
import { gradeInfo } from '@epicademie/shared';
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';
import { ProfileEditor, useProfiles } from '../profiles/index.ts';
import { FamilyFriends } from './FamilyFriends.tsx';
import { JoinStudent } from './JoinStudent.tsx';
import { ParentCard, ParentPage } from './ParentShell.tsx';
import { PinSettings } from './PinSettings.tsx';
import { UsageStatsSetting } from './UsageStatsSetting.tsx';

const PROFILES = '/parent/profils';

/** Rubrique Profils : les enfants du compte (ajout, modification) et leurs amis d'autres familles. */
export function ParentProfiles() {
  const { data: profiles, isPending } = useProfiles();
  return (
    <ParentPage title="Profils des enfants">
      {isPending && <BlockSkeleton />}
      <ul className="flex flex-col gap-3">
        {profiles?.map((p) => (
          <li key={p.id} className="bg-surface flex items-center gap-3 rounded-2xl p-3 shadow-sm">
            <CharacterAvatar avatar={p.avatar} size={44} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold">{p.name}</span>
              <span className="text-muted block text-sm">
                {p.grade ? gradeInfo(p.grade).name : 'Classe non renseignée'}
              </span>
            </span>
            <Link
              to={`${PROFILES}/${p.id}/modifier`}
              aria-label={`Modifier le profil de ${p.name}`}
              className="flex min-h-11 min-w-11 items-center justify-center font-bold underline"
            >
              Modifier
            </Link>
          </li>
        ))}
      </ul>
      <Link
        to={`${PROFILES}/nouveau`}
        className="bg-accent self-start rounded-xl px-4 py-2.5 text-center font-bold text-white"
      >
        Ajouter un enfant
      </Link>
      <JoinStudent />
      <FamilyFriends />
    </ParentPage>
  );
}

/** Création ou modification d'un profil, sans quitter l'Espace parent. */
export function ParentProfileEditor() {
  return (
    <ProfileEditor
      parentSpace={{
        doneTo: PROFILES,
        shell: ({ title, children }) => (
          <ParentPage title={title} back={{ to: PROFILES, label: 'Profils' }}>
            {children}
          </ParentPage>
        ),
      }}
    />
  );
}

/** Rubrique Réglages : code PIN, statistiques d'usage, suppression du compte. */
export function ParentSettings() {
  return (
    <ParentPage title="Réglages">
      <ParentCard title="Code PIN parent" id="pin">
        <PinSettings />
      </ParentCard>
      <ParentCard title="Statistiques d’usage" id="usages">
        <UsageStatsSetting />
      </ParentCard>
      <ParentCard title="Supprimer le compte famille" id="suppression">
        <p>Efface définitivement le compte, les profils et toute la progression.</p>
        <Link
          to="/parent/reglages/supprimer"
          className="text-ink decoration-danger min-h-11 self-start py-2 font-bold underline"
        >
          Supprimer le compte famille
        </Link>
      </ParentCard>
    </ParentPage>
  );
}
