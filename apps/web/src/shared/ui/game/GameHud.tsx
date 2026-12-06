import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HudButton } from './HudButton.tsx';
import { usePhonePortrait } from '../../question/usePhonePortrait.ts';
import { MenuClose, usePublishGameMenu } from './gameMenu.tsx';

/** Bouton Pause (HUD, ou menu du téléphone). */
export function PauseButton({ onPause }: { readonly onPause: () => void }) {
  return (
    <HudButton label="Pause" onClick={onPause} closeMenu>
      <rect x="4" y="3" width="6" height="18" rx="1.5" fill="currentColor" />
      <rect x="14" y="3" width="6" height="18" rx="1.5" fill="currentColor" />
    </HudButton>
  );
}

/**
 * HUD commun à tous les modes de jeu (entraînement, épreuve, combat, défi, duel), toujours en haut
 * de l'écran : le contenu propre au mode (portraits, barres, temps, vies) puis une dernière ligne,
 * les équipements en bas à gauche, le signalement et la Pause (seul bouton de sortie) en bas à
 * droite. À rendre en premier enfant d'un écran en `h-dvh`.
 * Sur téléphone tenu droit, cette dernière ligne disparaît : toucher le HUD ouvre un petit menu
 * (signalement, Pause) ; les équipements passent dans l'onglet « Équipement » de la question (`gameMenu`).
 */
export function GameHud({
  onPause,
  equipment,
  hasEquipment = Boolean(equipment),
  report,
  children,
}: {
  /** Absent : pas de bouton Pause (ex. dialogues avant combat). */
  readonly onPause?: () => void;
  readonly equipment?: React.ReactNode;
  /** Faux quand `equipment` ne montre rien (téléphone : pas d'onglet « Équipement »). */
  readonly hasEquipment?: boolean;
  readonly report?: React.ReactNode;
  readonly children?: React.ReactNode;
}) {
  const phone = usePhonePortrait();
  usePublishGameMenu({ equipment, hasEquipment, report, onPause }, phone);
  const [open, setOpen] = useState(false);
  const menu = phone && (Boolean(report) || onPause !== undefined);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  const close = () => setOpen(false);
  return (
    <div data-hud className={`relative flex shrink-0 flex-col gap-1.5 ${menu ? 'mb-3' : ''}`}>
      {children}
      {!phone && (
        <div data-hud-actions className="flex min-h-11 items-center">
          <div className="flex min-w-0 flex-1 items-center">{equipment}</div>
          {report}
          {onPause && <PauseButton onPause={onPause} />}
        </div>
      )}
      {menu && (
        <>
          {/* Tout le HUD se touche (et la bande sous son cadre) ; le burger, sous le cadre, rappelle qu'il ouvre un menu. */}
          <button
            type="button"
            aria-label="Menu de la partie"
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="absolute inset-x-0 top-0 -bottom-6 z-[45] cursor-pointer rounded-xl focus-visible:outline-4"
          />
          <svg
            viewBox="0 0 24 24"
            aria-hidden
            data-hud-hint
            className="pointer-events-none absolute top-full right-5 z-[45] mt-1.5 h-4 w-4 text-white opacity-80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
          >
            <path
              d="M4 7h16M4 12h16M4 17h16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </svg>
          <AnimatePresence>
            {open && (
              <>
                <motion.div
                  key="fond"
                  className="fixed inset-0 z-40 bg-black/35"
                  aria-hidden
                  onClick={close}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12 }}
                />
                <MenuClose.Provider value={close}>
                  <motion.div
                    key="menu"
                    role="group"
                    aria-label="Menu de la partie"
                    style={{ transformOrigin: 'top right' }}
                    initial={{ opacity: 0, y: -6, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.94 }}
                    transition={{ duration: 0.14, ease: 'easeOut' }}
                    className="cartoon bg-surface absolute top-full right-0 z-50 mt-8 flex w-44 flex-col gap-2 p-2"
                  >
                    {/* Queue de la bulle : elle pointe vers le burger. */}
                    <span
                      aria-hidden
                      className="bg-surface absolute -top-[calc(var(--stroke-md)+0.5rem)] right-[1.125rem] h-4 w-4 rotate-45 rounded-tl-md"
                      style={{
                        borderTop: 'var(--stroke-md) solid var(--outline)',
                        borderLeft: 'var(--stroke-md) solid var(--outline)',
                      }}
                    />
                    {report}
                    {onPause && <PauseButton onPause={onPause} />}
                  </motion.div>
                </MenuClose.Provider>
              </>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
