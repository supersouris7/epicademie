import type { ReactNode } from 'react';
import { GameIcon } from '../ui/game/GameIcon.tsx';

export type DockTab = 'reponse' | 'calculatrice' | 'operation' | 'brouillon' | 'conversion' | 'menu';

const ICONS: Record<DockTab, string> = {
  reponse: 'icons-navigation-check',
  calculatrice: 'icons-tools-calculator',
  // Pas d'image au catalogue : dessin intégré (voir `OperationIcon`).
  operation: '',
  brouillon: 'icons-tools-pencil',
  conversion: 'icons-tools-conversion',
  menu: 'icons-navigation-inventory',
};

interface PlayDockProps {
  /** Icônes de la barre (vide : pas de barre). */
  readonly tabs: readonly DockTab[];
  /** Onglet ouvert ; null (téléphone) : au repos, rien d'ouvert. */
  readonly active: DockTab | null;
  /** Outil conseillé : son onglet brille tant qu'il n'a pas été ouvert. */
  readonly glow?: DockTab;
  readonly onSelect: (t: DockTab) => void;
  /** Bulle de Questy : posée par-dessus la zone de réponse. */
  readonly overlay?: ReactNode;
  /** Au repos sur téléphone, la zone est trop basse pour la couvrir : la bulle prend sa place. */
  readonly overlayInFlow?: boolean;
  readonly children: ReactNode;
}

/** « Répondre » pour toutes les saisies (pavé, clavier, choix, point) : le verbe dit quoi faire. */
const LABELS: Record<DockTab, string> = {
  reponse: 'Répondre',
  calculatrice: 'Calculatrice',
  operation: 'Opération',
  brouillon: 'Brouillon',
  conversion: 'Conversion',
  menu: 'Équipement',
};

/**
 * Zone d'outils de l'écran coupé : en bas en portrait, sur le côté en paysage. L'énoncé n'est jamais recouvert.
 * Le pavé (ou le clavier) partage la zone avec la calculatrice, le brouillon et le tableau de conversion ;
 * le contenu de chaque outil est conservé d'un onglet à l'autre. Sur téléphone, la barre est fine et
 * placée en bas ; au repos aucun outil n'est ouvert et l'énoncé prend la place.
 */
export function PlayDock({ tabs, active, glow, onSelect, overlay, overlayInFlow, children }: PlayDockProps) {
  return (
    <section
      className="phone:flex-auto flex min-h-0 flex-1 flex-col gap-2 [@media(max-height:500px)]:gap-1"
      aria-label="Réponse et outils"
      data-dock={active === null ? 'rest' : 'open'}
    >
      {tabs.length > 0 && (
        <div className="phone:order-last flex shrink-0 gap-1.5" role="tablist" aria-label="Outils">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-label={LABELS[t]}
              aria-selected={active === t}
              onClick={() => onSelect(t)}
              className={`cartoon cartoon-press font-display phone:h-11 flex h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-xs leading-none [@media(max-height:500px)]:h-10 ${active === t ? 'bg-accent gloss text-white' : 'bg-surface-2'} ${glow === t && active !== t ? 'glow' : ''}`}
            >
              {ICONS[t] ? <GameIcon id={ICONS[t]} size="xs" /> : <OperationIcon />}
              {/* Sur téléphone, juste l'icône (le nom reste lu par les lecteurs d'écran). */}
              <span className="hidden truncate sm:inline" aria-hidden>
                {LABELS[t]}
              </span>
            </button>
          ))}
        </div>
      )}
      <div className="phone:flex-auto relative flex min-h-0 flex-1 flex-col">
        {overlayInFlow && overlay && <div className="flex max-h-[34dvh] shrink-0 flex-col [&>*]:static">{overlay}</div>}
        <div className="phone:flex-auto flex min-h-0 flex-1 flex-col overflow-y-auto pb-1.5" role="tabpanel">
          {children}
        </div>
        {!overlayInFlow && overlay}
      </div>
    </section>
  );
}

/** Opération posée en colonnes : un « + », le trait, un résultat. */
function OperationIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="shrink-0"
      style={{ width: 'var(--icon-xs)', height: 'var(--icon-xs)' }}
    >
      <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
        <path d="M4 5h6M7 2v6" />
        <path d="M13 6h7" />
        <path d="M3 13h18" />
        <path d="M13 19h7M4 19h5" />
      </g>
    </svg>
  );
}
