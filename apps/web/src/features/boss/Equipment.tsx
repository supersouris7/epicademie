import { motion, useReducedMotion } from 'motion/react';
import { ITEM_INFO, ITEMS, MAX_ITEMS_PER_BATTLE, type ItemId } from '@epicademie/shared';
import { assetSrc } from '../../design/assets.ts';
import { ITEM_COLORS, ITEM_ICONS, ITEM_SHORT_USES } from '../../design/items.ts';
import { BlinkText } from '../../shared/ui/game/BlinkText.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';

/**
 * « Équipe-toi pour ce combat » (refonte du 03/12) : trois alvéoles creusées, qui s'éclairent à la couleur de l'objet
 * équipé (son effet en deux mots dessous) ; dessous, l'inventaire en mini-cartes colorées comme la boutique, avec la
 * quantité en pastille. Toucher un objet de l'inventaire l'équipe (il arrive en rebond dans l'alvéole) ; le toucher
 * dans l'alvéole le remet dans l'inventaire.
 */
export function Equipment({
  equipped,
  reserve,
  busy,
  onEquip,
}: {
  readonly equipped: readonly ItemId[];
  readonly reserve: Readonly<Record<ItemId, number>>;
  readonly busy: boolean;
  readonly onEquip: (items: readonly ItemId[]) => void;
}) {
  const reduce = useReducedMotion();
  const background = assetSrc('environments-equipement-fond');
  const full = equipped.length >= MAX_ITEMS_PER_BATTLE;
  return (
    <section
      aria-labelledby="equipement"
      className="cartoon relative isolate flex flex-col gap-3 overflow-hidden bg-[#1b0f33] p-3 sm:p-4"
    >
      {background && (
        <>
          <img
            decoding="async"
            src={background}
            alt=""
            aria-hidden
            className="absolute inset-0 -z-10 h-full w-full object-cover"
          />
          {/* Voile sombre : l'encadré se détache des tuiles de chapitres. */}
          <div aria-hidden className="absolute inset-0 -z-10 bg-[#120a2e]/70" />
        </>
      )}
      <div className="flex items-center gap-2">
        <BlinkText as="h2" id="equipement" delay={0} className="font-display text-toon text-xl tracking-wide">
          Équipe-toi pour ce combat
        </BlinkText>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3" aria-label="Objets équipés">
        {Array.from({ length: MAX_ITEMS_PER_BATTLE }, (_, i) => {
          const item = equipped[i];
          if (!item) {
            return (
              <span
                key={`vide-${i}`}
                role="img"
                aria-label="Emplacement vide"
                className="grid h-32 place-items-center rounded-2xl sm:h-16 bg-black/40 shadow-[inset_0_4px_10px_rgba(0,0,0,0.6)]"
              >
                <span aria-hidden className="font-display text-3xl text-white/25">
                  +
                </span>
              </span>
            );
          }
          return (
            <button
              key={`${item}-${i}`}
              type="button"
              disabled={busy}
              onClick={() => onEquip(equipped.filter((_, k) => k !== i))}
              aria-label={`${ITEM_INFO[item].name} équipé : toucher pour le remettre dans l’inventaire`}
              className="cartoon cartoon-press gloss flex h-32 flex-col items-center justify-start gap-0.5 overflow-hidden px-1 pt-2 pb-2 sm:h-16 sm:flex-row sm:justify-center sm:gap-2 sm:p-1"
              style={{ backgroundColor: ITEM_COLORS[item], boxShadow: `0 0 18px ${ITEM_COLORS[item]}` }}
            >
              <motion.span
                className="flex drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]"
                initial={reduce ? false : { y: 40, scale: 0.4, opacity: 0 }}
                animate={{ y: 0, scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 16 }}
              >
                <GameIcon id={ITEM_ICONS[item]} size={44} className="sm:!size-9" />
              </motion.span>
              <span
                aria-hidden
                className="flex flex-1 items-center text-center text-xs leading-tight font-bold text-white sm:flex-none sm:text-sm"
              >
                {ITEM_SHORT_USES[item]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <span className="h-0.5 flex-1 rounded-full bg-white/20" />
        <span className="font-display text-sm tracking-wide text-white/80">Inventaire</span>
        <span className="h-0.5 flex-1 rounded-full bg-white/20" />
      </div>
      <div className="grid grid-cols-3 gap-2 sm:gap-3" aria-label="Inventaire">
        {ITEMS.map((item) => {
          const left = reserve[item];
          return (
            <button
              key={item}
              type="button"
              disabled={busy || left <= 0 || full}
              onClick={() => onEquip([...equipped, item])}
              title={`${ITEM_INFO[item].effect}. ${ITEM_INFO[item].earn}.`}
              aria-label={`${ITEM_INFO[item].name} × ${left} dans l’inventaire${left > 0 && !full ? ' : toucher pour l’équiper' : ''}`}
              className="cartoon cartoon-press gloss relative flex flex-col items-center gap-0.5 px-1 pt-2 pb-1.5 disabled:opacity-45 sm:h-14 sm:flex-row sm:justify-center sm:gap-2 sm:py-1"
              style={{ backgroundColor: ITEM_COLORS[item] }}
            >
              <GameIcon id={ITEM_ICONS[item]} size={40} className="sm:!size-8" />
              <span className="font-display text-toon text-sm leading-tight tracking-wide sm:text-base">
                {ITEM_INFO[item].name}
              </span>
              <span
                aria-hidden
                className={`font-display border-outline absolute -top-2 -right-2 min-w-9 rounded-full border-[3px] px-1.5 text-base leading-tight ${
                  left > 0 ? 'bg-[var(--gold)] text-[#2a1650]' : 'bg-[#2a1650] text-white/70'
                }`}
              >
                ×{left}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
