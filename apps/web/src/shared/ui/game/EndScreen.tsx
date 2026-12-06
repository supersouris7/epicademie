import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import type { Chest } from '@epicademie/shared';
import { Celebration, type CelebrationEffect } from '../Celebration.tsx';
import { CHEST_ICON, ChestCascade, LootDigest } from './ChestReveal.tsx';
import { GameBackdrop } from './GameBackdrop.tsx';
import { GameButton, type ButtonVariant } from './GameButton.tsx';
import { GameIcon } from './GameIcon.tsx';

/** Une action du pied d'écran. */
export interface EndAction {
  readonly label: string;
  readonly icon?: string;
  readonly variant?: ButtonVariant;
  readonly disabled?: boolean;
  readonly onClick: () => void;
}

/** Un point d'information du bilan, en pastille : icône, chiffre fort, quelques mots (« +40 », « XP »). */
export function EndFact({
  icon,
  big,
  text,
  accent = false,
}: {
  readonly icon?: string;
  readonly big: string;
  readonly text: ReactNode;
  readonly accent?: boolean;
}) {
  return (
    <li
      className={`cartoon flex min-w-24 flex-col items-center gap-0.5 px-3 py-2 text-center ${accent ? 'bevel bg-accent text-white' : 'bg-surface'}`}
    >
      {icon && <GameIcon id={icon} size={32} />}
      <span className="font-display text-2xl leading-tight tracking-wide">{big}</span>
      <span className={`text-xs leading-tight font-bold sm:text-sm ${accent ? '' : 'text-muted'}`}>{text}</span>
    </li>
  );
}

/** Pastille des coffres gagnés (information seule, non cliquable) : leur nombre et leur contenu. */
function ChestFact({ chests }: { readonly chests: readonly Chest[] }) {
  if (chests.length === 0) return null;
  return (
    <EndFact
      icon={CHEST_ICON}
      big={chests.length > 1 ? `${chests.length} coffres` : '1 coffre'}
      text={<LootDigest chests={chests} />}
    />
  );
}

/** Fenêtre par-dessus le bilan (butin, récap) : se ferme par « Fermer » ou Échap. */
function Overlay({
  title,
  children,
  onClose,
}: {
  readonly title: string;
  readonly children: ReactNode;
  readonly onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex flex-col items-center overflow-y-auto bg-black/60 p-4"
    >
      <div className="bg-bg my-auto flex w-full max-w-2xl flex-col gap-4 rounded-3xl p-4">
        <h2 className="font-display text-2xl tracking-wide">{title}</h2>
        {children}
        <div className="flex justify-center">
          <GameButton variant="surface" onClick={onClose}>
            Fermer
          </GameButton>
        </div>
      </div>
    </div>
  );
}

interface EndScreenProps {
  /** Fête selon la réussite ; vide pour une défaite (encouragement sobre). */
  readonly effects: readonly CelebrationEffect[];
  readonly title: string;
  /** Personnage ou médaille, en entier (environ 100 px). */
  readonly hero: ReactNode;
  /** Le chiffre fort, en vedette dans la pastille dorée. */
  readonly value: string;
  /** Ce que mesure le chiffre (« bonnes réponses »). */
  readonly unit?: string;
  /** Sous le titre : notion, matière ou phrase d'encouragement. */
  readonly caption?: string;
  /** Au plus 2 ou 3 `EndFact`. */
  readonly facts?: ReactNode;
  /** Nom de la liste des pastilles pour les lecteurs d’écran. */
  readonly factsLabel?: string;
  /**
   * Coffres gagnés : leur écran d'ouverture arrive tout seul AVANT le bilan (récompense d'abord, enchaînés),
   * puis une pastille d'information (non cliquable) en rappelle le contenu.
   */
  readonly chests?: readonly Chest[];
  /** Autre butin (titres, relique) : pastille qui l'ouvre par-dessus le bilan. */
  readonly reward?: { readonly label: string; readonly content: ReactNode };
  /** Détail facultatif (erreurs à revoir…) : lien discret qui l'ouvre par-dessus le bilan. */
  readonly details?: { readonly label: string; readonly content: ReactNode };
  readonly primary: EndAction;
  readonly secondary?: EndAction;
}

/**
 * Écran unique de fin de partie, commun à tous les modes (même style que l'avant-partie des défis) : une page
 * sans défilement. Bandeau (héros lumineux et titre), chiffre fort en pastille dorée, 2 ou 3 pastilles
 * d'information, puis au plus 2 actions : la principale en bas (halo qui pulse), à portée de pouce.
 */
export function EndScreen({
  effects,
  title,
  hero,
  value,
  unit,
  caption,
  facts,
  factsLabel = 'Récompenses',
  chests = [],
  reward,
  details,
  primary,
  secondary,
}: EndScreenProps) {
  const reduce = useReducedMotion();
  // Les coffres peuvent arriver après l'écran (bilan enregistré ensuite) : ils passent alors devant, une seule fois.
  const [chestsSeen, setChestsSeen] = useState(false);
  const [open, setOpen] = useState<'reward' | 'details' | null>(null);
  if (chests.length > 0 && !chestsSeen) {
    return (
      <section
        aria-label="Coffres gagnés"
        className="bg-bg fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 overflow-auto p-4"
      >
        <ChestCascade chests={chests} onFinish={() => setChestsSeen(true)} />
      </section>
    );
  }
  return (
    <div className="mx-auto flex h-dvh max-w-3xl flex-col items-center gap-2 overflow-hidden px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <GameBackdrop />
      {effects.length > 0 && <Celebration effects={effects} />}
      <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-3">
        <section
          aria-labelledby="fin-titre"
          className="cartoon bg-surface relative isolate flex w-full items-center gap-3 overflow-hidden p-3 sm:gap-5 sm:p-4"
        >
          <motion.div
            initial={reduce ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 10 }}
            className="flex shrink-0 items-end justify-center"
            style={{ filter: 'drop-shadow(0 0 16px var(--gold))' }}
          >
            {hero}
          </motion.div>
          <div className="flex min-w-0 flex-col gap-1 text-left">
            <h1
              id="fin-titre"
              className="font-display text-toon text-2xl leading-tight tracking-wide text-balance sm:text-4xl"
            >
              {title}
            </h1>
            {caption && <p className="font-display text-lg tracking-wide text-[var(--gold)]">{caption}</p>}
          </div>
        </section>
        <motion.div
          initial={reduce ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}
          className="cartoon gloss flex flex-col items-center bg-[var(--gold)] px-10 py-2 leading-tight text-[#2a1650]"
        >
          <span data-testid="end-value" className="font-display text-6xl tracking-wide tabular-nums">
            {value}
          </span>
          {unit && <span className="text-sm font-bold tracking-wide uppercase">{unit}</span>}
        </motion.div>
        <ul aria-label={factsLabel} className="flex list-none flex-wrap justify-center gap-2">
          {facts}
          <ChestFact chests={chests} />
          {reward && (
            <li>
              <GameButton size="sm" variant="accent" icon="rewards-chests-rare" onClick={() => setOpen('reward')}>
                {reward.label}
              </GameButton>
            </li>
          )}
        </ul>
        {details && (
          <button
            type="button"
            onClick={() => setOpen('details')}
            className="text-muted min-h-11 px-3 text-lg font-bold underline underline-offset-4"
          >
            {details.label}
          </button>
        )}
      </div>
      <div className="flex w-full max-w-md shrink-0 flex-col items-stretch gap-2">
        <div className="relative isolate flex flex-col">
          {/* Halo de la couleur du bouton, qui pulse (le bouton reste immobile : facile à toucher). */}
          <motion.span
            aria-hidden
            className="absolute -inset-1.5 -z-10 rounded-[var(--radius-md)]"
            style={{ background: 'var(--color-primary)', filter: 'blur(10px)' }}
            animate={reduce ? { opacity: 0.3 } : { opacity: [0.25, 0.6, 0.25], scale: [0.98, 1.03, 0.98] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <GameButton
            size="lg"
            variant={primary.variant}
            icon={primary.icon}
            disabled={primary.disabled}
            onClick={primary.onClick}
          >
            {primary.label}
          </GameButton>
        </div>
        {secondary && (
          <GameButton
            variant={secondary.variant ?? 'surface'}
            icon={secondary.icon}
            disabled={secondary.disabled}
            onClick={secondary.onClick}
          >
            {secondary.label}
          </GameButton>
        )}
      </div>
      {open === 'reward' && reward && (
        <Overlay title={reward.label} onClose={() => setOpen(null)}>
          {reward.content}
        </Overlay>
      )}
      {open === 'details' && details && (
        <Overlay title={details.label} onClose={() => setOpen(null)}>
          {details.content}
        </Overlay>
      )}
    </div>
  );
}
