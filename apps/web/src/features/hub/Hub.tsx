import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { getMode, gradeInfo, MODE_CATEGORIES, MODES, type ModeId, type Profile } from '@epicademie/shared';
import { useCampus } from '../campus/index.ts';
import { DailyCard } from '../daily/index.ts';
import { useRealtime } from '../realtime/index.ts';
import { comingSoon } from '../../shared/lib/comingSoon.ts';
import { ModeTile } from '../../shared/ui/ModeTile.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { SoonBadge } from '../../shared/ui/game/SoonBadge.tsx';
import { useEntrance } from '../../shared/lib/entrance.ts';

/** Les deux grands modes jouables, chacun sa couleur. */
const MAIN_MODES: readonly { id: ModeId; color: string }[] = [
  { id: 'entrainement', color: 'var(--success)' },
  { id: 'boss', color: 'var(--boss)' },
];

/** Couleur du bouton Campus, à côté du vert de l'Entraînement et du rouge des Boss. */
const CAMPUS_COLOR = 'var(--af-blue-500)';

/** Bouton des grands modes (Campus, Entraînement, Histoire) : même hauteur et même construction. */
// Sur tablette (768–1279 px), chaque grand mode tient dans un tiers de la ligne avec l'encadré du jour :
// le bouton reste empilé (icône au-dessus du nom) et le nom réduit, sinon « Entraînement » déborde.
// La ligne horizontale (icône à gauche du nom) revient sur grand écran (xl) et sur téléphone (bande).
const MAIN_BUTTON =
  'focus-visible:outline-gold focus-visible:outline-4 focus-visible:outline-offset-4 cartoon bevel cartoon-press flex min-h-28 w-full flex-1 flex-col items-center justify-center gap-1 p-3 text-center text-white hover:brightness-110 sm:min-h-36 xl:flex-row xl:justify-start xl:gap-4 xl:p-4 xl:text-left phone:min-h-20 phone:flex-row phone:justify-start phone:gap-4 phone:text-left';
// 220 px en 4xl : trop juste en ligne (xl) où le conteneur est capé à max-w-5xl (~203 px de texte) → 3xl.
const MAIN_LABEL =
  'font-display text-toon min-w-0 text-xl leading-tight tracking-wide sm:text-2xl lg:text-3xl phone:flex-1 xl:flex-1';

/** Écran des modes qui n'ouvrent pas l'écran générique de choix de matière. */
const ROUTES: Partial<Record<ModeId, string>> = { arene: '/arene', quiz: '/quiz-tv' };

/**
 * Accueil : l'encadré du jour à côté des deux grands modes (au-dessus sur téléphone), puis les Défis et
 * « En famille » en dessous. Sur téléphone, chaque mode est une bande sur toute la largeur.
 */
export function Hub({ profile }: { readonly profile: Profile }) {
  const enter = useEntrance();
  const navigate = useNavigate();
  // Joueurs connectés (famille et amis), soi-même exclu.
  const campus = useCampus(profile.id).data;
  const onlineCount = useRealtime((s) => s.online.filter((p) => p.id !== profile.id).length);

  return (
    <PageShell nav={profile}>
      {profile.grade && !gradeInfo(profile.grade).available && (
        <p className="cartoon bg-surface-2 p-3 font-bold" role="note">
          {comingSoon(profile.grade)}
        </p>
      )}

      {(!profile.gender || !profile.birthDate || !profile.grade) && (
        <button
          type="button"
          onClick={() => void navigate(`/profils/${profile.id}/modifier`)}
          className="cartoon cartoon-press bg-gold font-display text-on-light flex items-center gap-3 p-3 text-left text-lg"
        >
          <span className="flex-1">Complète ton profil (fille ou garçon, date de naissance, classe)</span>
          <span aria-hidden>→</span>
        </button>
      )}

      {/* Campus en tête de l'accueil (client, 06/12) : facultatif, ouvert après la première partie terminée. L'information « Nouveau projet » n'est pas une alerte. */}
      {campus?.available && (
        <section aria-label="Campus" className="grid gap-4 sm:grid-cols-2">
          {/* Une colonne comme les grands modes ; la pastille « Nouveau projet » posée sur le coin, comme « À venir ». */}
          <div className="relative">
            {/* Même bouton que les deux grands modes (dégradé, relief, icône, typographie). */}
            <button
              type="button"
              onClick={() => void navigate('/campus')}
              className={MAIN_BUTTON}
              style={{
                background: `linear-gradient(150deg, ${CAMPUS_COLOR}, color-mix(in srgb, ${CAMPUS_COLOR} 55%, var(--outline)))`,
              }}
            >
              <GameIcon id="icons-modes-campus" size={64} className="shrink-0 drop-shadow-lg" />
              <span className={MAIN_LABEL}>Campus</span>
            </button>
            {campus.affordable && <SoonBadge>Nouveau projet</SoonBadge>}
          </div>
        </section>
      )}

      {/* L'encadré du jour prend la place de l'ancien héros : à gauche des deux grands modes, à la même
          hauteur, sur tablette et PC (trois colonnes) ; au-dessus des modes sur téléphone, où chaque mode
          reste une bande sur toute la largeur. */}
      <div className="grid gap-4 sm:grid-cols-3">
        <DailyCard profile={profile} stacked />
        <ul className="grid gap-4 sm:col-span-2 sm:grid-cols-2" aria-label="Jouer">
          {MAIN_MODES.map((m, i) => {
            const mode = getMode(m.id);
            if (!mode) return null;
            return (
              <motion.li
                key={m.id}
                initial={enter ? { x: 30, opacity: 0 } : false}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.1 + i * 0.08, type: 'spring', stiffness: 200, damping: 16 }}
                className="flex flex-1 flex-col"
              >
                <button
                  type="button"
                  onClick={() => void navigate(`/jouer/${mode.id}`)}
                  className={MAIN_BUTTON}
                  style={{
                    background: `linear-gradient(150deg, ${m.color}, color-mix(in srgb, ${m.color} 55%, var(--outline)))`,
                  }}
                >
                  <GameIcon id={`icons-modes-${mode.id}`} size={64} className="shrink-0 drop-shadow-lg" />
                  <span className={MAIN_LABEL}>{mode.name}</span>
                </button>
              </motion.li>
            );
          })}
        </ul>
      </div>

      {MODE_CATEGORIES.filter((cat) => cat.id !== 'apprendre').map((cat) => (
        <section key={cat.id} className="flex flex-col gap-3" aria-labelledby={`groupe-${cat.id}`}>
          <h2 id={`groupe-${cat.id}`} className="font-display flex items-center gap-2 text-2xl tracking-wide">
            {cat.name}
            {cat.id === 'multi' && onlineCount > 0 && (
              <span
                role="img"
                aria-label={`${onlineCount} joueur${onlineCount > 1 ? 's' : ''} connecté${onlineCount > 1 ? 's' : ''}`}
                className="bg-success rounded-full px-2.5 py-0.5 text-base leading-tight text-white"
              >
                {onlineCount}
              </span>
            )}
          </h2>
          {/* Multijoueur (ancien onglet « Multi »). Quiz TV : tuile verrouillée « À venir », mais l'écran de jeu reste joignable par son adresse. */}
          <ul className="grid grid-cols-2 gap-4 phone:grid-cols-1">
            {MODES.filter((m) => m.category === cat.id).map((mode, i) => (
              <ModeTile
                key={mode.id}
                mode={mode}
                index={i}
                onClick={() => void navigate(ROUTES[mode.id] ?? `/jouer/${mode.id}`)}
              />
            ))}
          </ul>
        </section>
      ))}
    </PageShell>
  );
}
