import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ITEM_INFO, ITEM_PRICES, ITEMS, DIAMOND_PRICE, MAX_ITEM_STOCK, type Profile } from '@epicademie/shared';
import { buyItem, bossesKey, useBosses } from './api.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { useToast } from '../../shared/ui/Toast.tsx';
import { ITEM_ICONS } from '../../design/items.ts';

/** Boutique simple : consommables contre pièces, diamants rares achetés séparément. */
export function Shop({ profile }: { readonly profile: Profile }) {
  const qc = useQueryClient();
  const { data: overview } = useBosses(profile.id);
  const [toast, showToast] = useToast();
  const buy = (item: (typeof ITEMS)[number] | 'diamant', price: number) => {
    if (profile.coins < price) {
      showToast(`Il te faut ${price} pièces.`);
      return;
    }
    void buyItem(profile.id, item)
      .then(() => {
        showToast(item === 'diamant' ? 'Diamant acheté !' : `${ITEM_INFO[item].name} acheté !`);
        void qc.invalidateQueries({ queryKey: ['profiles'] });
        void qc.invalidateQueries({ queryKey: bossesKey(profile.id) });
      })
      .catch((error: unknown) => showToast(error instanceof Error ? error.message : 'Problème de connexion'));
  };
  return (
    <PageShell title="Boutique" nav={profile}>
      <p className="text-muted font-bold">Utilise tes pièces pour préparer tes combats.</p>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {ITEMS.map((item) => {
          const price = ITEM_PRICES[item];
          return (
            <ShopCard
              key={item}
              icon={ITEM_ICONS[item]}
              name={ITEM_INFO[item].name}
              use={USES[item]}
              stock={overview?.inventory[item] ?? 0}
              max={MAX_ITEM_STOCK}
              color={COLORS[item]}
              price={price}
              disabled={profile.coins < price || (overview?.inventory[item] ?? 0) >= MAX_ITEM_STOCK}
              label={`Acheter ${ITEM_INFO[item].name} pour ${price} pièces`}
              onBuy={() => buy(item, price)}
            />
          );
        })}
        <ShopCard
          icon="icons-resources-gem"
          name="Diamant"
          use="Monnaie rare, pour de futurs objets spéciaux"
          stock={profile.diamonds}
          color="var(--af-cyan-500)"
          price={DIAMOND_PRICE}
          disabled={profile.coins < DIAMOND_PRICE}
          label={`Acheter un diamant pour ${DIAMOND_PRICE} pièces`}
          onBuy={() => buy('diamant', DIAMOND_PRICE)}
        />
      </div>
      {toast}
    </PageShell>
  );
}

/** Couleur de la carte de chaque objet (celle de l'objet). */
const COLORS: Record<(typeof ITEMS)[number], string> = {
  bouclier: 'var(--af-blue-500)',
  soin: 'var(--af-red-500)',
  indice: 'var(--af-orange-500)',
};

/** À quoi sert chaque objet, en une phrase courte d'enfant (toujours visible, téléphone compris). */
const USES: Record<(typeof ITEMS)[number], string> = {
  bouclier: 'Bloque une attaque du boss',
  soin: 'Te rend 1 cœur pendant un combat',
  indice: 'Un coup de pouce sur une question difficile',
};

interface ShopCardProps {
  readonly icon: string;
  readonly name: string;
  readonly use: string;
  readonly stock: number;
  /** Stock maximum (objets) : au-delà, « Max » et achat impossible. Absent : pas de limite (diamants). */
  readonly max?: number;
  readonly color: string;
  readonly price: number;
  readonly disabled: boolean;
  readonly label: string;
  readonly onBuy: () => void;
}

/**
 * Article en vitrine (refonte du 02/12) : carte à la couleur de l'objet (relief brillant des tuiles du jeu), l'objet
 * en grand sur un halo, la quantité possédée en pastille « ×2 » sur son coin (« Max » au plafond), son nom, à quoi il
 * sert, puis le bouton d'achat. À chaque achat, l'objet bondit et la pastille rebondit.
 */
function ShopCard({ icon, name, use, stock, max, color, price, disabled, label, onBuy }: ShopCardProps) {
  const reduce = useReducedMotion();
  const full = max !== undefined && stock >= max;
  // Rebond quand la quantité augmente (achat), pas au premier affichage.
  const [bumps, setBumps] = useState(0);
  const previous = useRef(stock);
  useEffect(() => {
    if (stock > previous.current) setBumps((n) => n + 1);
    previous.current = stock;
  }, [stock]);
  return (
    <section
      className="cartoon bevel gloss flex min-w-0 flex-col items-center gap-2 p-3 text-center sm:p-4"
      style={{ backgroundColor: color }}
    >
      <div className="relative grid aspect-square w-full max-w-32 place-items-center">
        <span
          aria-hidden
          className="absolute inset-[6%] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.12) 45%, transparent 70%)',
          }}
        />
        <motion.span
          key={`objet-${bumps}`}
          className="relative drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]"
          initial={reduce || bumps === 0 ? false : { scale: 0.7, y: 6 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 12 }}
        >
          <GameIcon id={icon} size={84} />
        </motion.span>
        <motion.span
          key={`pastille-${bumps}`}
          className={`font-display border-outline absolute top-[2%] right-[2%] min-w-11 rounded-full border-[3px] px-2 py-0.5 text-lg leading-tight ${
            stock > 0 ? 'bg-[var(--gold)] text-[#2a1650]' : 'bg-black/35 text-white/80'
          }`}
          aria-label={full ? `${stock} dans ton inventaire, c’est le maximum` : `${stock} dans ton inventaire`}
          initial={reduce || bumps === 0 ? false : { scale: 1.6 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 14 }}
        >
          {full ? 'Max' : `×${stock}`}
        </motion.span>
      </div>
      <h2 className="font-display text-toon text-xl tracking-wide sm:text-2xl">{name}</h2>
      <p className="flex-1 text-sm leading-snug font-bold text-white/90 sm:text-base">{use}</p>
      {/* Bouton sombre, prix en doré ; sans assez de pièces (ou au maximum) : transparent, sans changer de couleur. */}
      <button
        type="button"
        disabled={disabled}
        aria-label={label}
        onClick={onBuy}
        className="cartoon cartoon-press font-display flex w-full items-center justify-center gap-1.5 rounded-full bg-black/35 py-1.5 text-xl text-[var(--gold)] disabled:cursor-not-allowed disabled:bg-black/45 disabled:text-white/55 disabled:[&_img]:grayscale"
      >
        {price}
        <GameIcon id="icons-resources-coin" size={24} />
      </button>
    </section>
  );
}
