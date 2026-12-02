import { useQueryClient } from '@tanstack/react-query';
import { ITEM_INFO, ITEM_PRICES, ITEMS, DIAMOND_PRICE, type Profile } from '@epicademie/shared';
import { buyItem, bossesKey, useBosses } from './api.ts';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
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
              price={price}
              disabled={profile.coins < price}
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
  readonly price: number;
  readonly disabled: boolean;
  readonly label: string;
  readonly onBuy: () => void;
}

/**
 * Article en vitrine (refonte du 02/12) : l'objet en grand sur un halo, la quantité possédée en pastille « ×2 » sur
 * son coin, son nom, à quoi il sert, puis le bouton d'achat (prix) sur toute la largeur.
 */
function ShopCard({ icon, name, use, stock, price, disabled, label, onBuy }: ShopCardProps) {
  return (
    <section className="cartoon bg-surface flex min-w-0 flex-col items-center gap-2 p-3 text-center sm:p-4">
      <div className="relative grid aspect-square w-full max-w-32 place-items-center">
        <span
          aria-hidden
          className="absolute inset-[8%] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.28) 0%, rgba(124,77,255,0.25) 45%, transparent 70%)',
          }}
        />
        <span className="relative drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]">
          <GameIcon id={icon} size={84} />
        </span>
        <span
          className={`font-display border-outline absolute top-[4%] right-[4%] min-w-11 rounded-full border-[3px] px-2 py-0.5 text-lg leading-tight ${
            stock > 0 ? 'bg-[var(--gold)] text-[#2a1650]' : 'bg-surface-2 text-muted'
          }`}
          aria-label={`${stock} dans ton inventaire`}
        >
          ×{stock}
        </span>
      </div>
      <h2 className="font-display text-xl tracking-wide sm:text-2xl">{name}</h2>
      <p className="text-muted flex-1 text-sm leading-snug font-bold sm:text-base">{use}</p>
      <GameButton size="sm" className="w-full" disabled={disabled} aria-label={label} onClick={onBuy}>
        {price} <GameIcon id="icons-resources-coin" size={22} />
      </GameButton>
    </section>
  );
}
