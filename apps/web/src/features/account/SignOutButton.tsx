/** Bouton « Se déconnecter » de l'appareil, réservé au parent (code PIN ou mot de passe). */
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useSession } from '../../shared/lib/session.ts';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { useToast } from '../../shared/ui/Toast.tsx';
import { authOptions, lockParent, logout, useSetMe } from './api.ts';
import { useParentGate } from './parentGate.ts';
import { holdPortalLogin } from './portalLogin.ts';

/**
 * Le code est redemandé à chaque fois : l'Espace parent est d'abord reverrouillé, puis le serveur
 * refuse la déconnexion tant qu'il n'est pas rouvert. Les progrès restent sur le serveur. Si un
 * portail de connexion protège la plateforme, on en sort aussi. `discreet` : simple lien, libellé
 * toujours visible (bas du choix du joueur).
 */
/** Pastille discrète des actions secondaires du choix du profil (Espace parent, déconnexion). */
export const DISCREET_PILL =
  'text-muted flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full border-2 border-white/20 px-3 text-sm font-bold whitespace-nowrap transition hover:border-white/50 hover:text-white disabled:opacity-50 sm:text-base';

export function SignOutButton({ discreet = false }: { readonly discreet?: boolean }) {
  const navigate = useNavigate();
  const withParent = useParentGate();
  const setMe = useSetMe();
  const selectProfile = useSession((s) => s.selectProfile);
  const [toast, showToast] = useToast(3000);
  const [busy, setBusy] = useState(false);

  const leave = async () => {
    holdPortalLogin();
    await logout();
    const portal = (await authOptions().catch(() => null))?.portalLogoutUrl;
    selectProfile(null);
    setMe(null);
    if (portal) window.location.assign(portal);
    else void navigate('/bienvenue');
  };
  const signOut = async () => {
    setBusy(true);
    try {
      setMe(await lockParent());
      await withParent(leave);
    } catch {
      showToast('Déconnexion impossible : vérifie la connexion.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {discreet ? (
        // Choix du profil : pastille discrète, même apparence que « Espace parent », à côté de lui.
        <button type="button" disabled={busy} onClick={() => void signOut()} className={DISCREET_PILL}>
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            aria-hidden
          >
            <path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Se déconnecter
        </button>
      ) : (
        <GameButton
          variant="surface"
          size="sm"
          aria-label="Se déconnecter"
          title="Se déconnecter"
          disabled={busy}
          onClick={() => void signOut()}
        >
          {/* Porte ouverte et flèche sortante. */}
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
            <path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="hidden sm:inline">Se déconnecter</span>
        </GameButton>
      )}
      {toast}
    </>
  );
}
