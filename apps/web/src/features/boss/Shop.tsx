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
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {ITEMS.map((item) => {
          const price = ITEM_PRICES[item];
          return (
            <ShopCard
              key={item}
              icon={ITEM_ICONS[item]}
              name={ITEM_INFO[item].name}
              description={ITEM_INFO[item].effect}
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
          description="Monnaie rare pour de futurs objets spéciaux."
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

interface ShopCardProps {
  readonly icon: string;
  readonly name: string;
  readonly description: string;
  readonly stock?: number;
  readonly price: number;
  readonly disabled: boolean;
  readonly label: string;
  readonly onBuy: () => void;
}

/** Article : sur téléphone, nom court + bouton d'une ligne (icône + prix) ; description visible dès `sm`. */
function ShopCard({ icon, name, description, stock, price, disabled, label, onBuy }: ShopCardProps) {
  return (
    <section
      title={description}
      className="cartoon bg-surface flex min-w-0 flex-col gap-2 p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4"
    >
      <div className="hidden sm:block">
        <GameIcon id={icon} size={56} />
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="font-display truncate text-lg tracking-wide sm:text-2xl">{name}</h2>
        <p className="text-muted hidden font-bold sm:block">{description}</p>
        {stock !== undefined && <p className="text-muted text-sm">Dans l’inventaire : {stock}</p>}
      </div>
      <GameButton
        size="sm"
        className="w-full px-2 sm:w-auto sm:px-4"
        disabled={disabled}
        aria-label={label}
        onClick={onBuy}
      >
        <span className="sm:hidden">
          <GameIcon id={icon} size={28} />
        </span>
        {price} <GameIcon id="icons-resources-coin" size={20} />
      </GameButton>
    </section>
  );
}
