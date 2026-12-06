import { BATTLE_BACKGROUND_IMAGE } from '../../design/battleBackground.ts';

/**
 * Fond unique du combat, plein écran : un quadrillage dessiné en code, aux couleurs du jeu (violet nuit,
 * traits violets, ligne de sol orange). Si `BATTLE_BACKGROUND_IMAGE` est renseignée (décor fourni plus tard),
 * l'image la remplace, avec le même voile pour garder l'interface lisible.
 */
export function BattleBackdrop() {
  return (
    <div aria-hidden data-battle-backdrop className="pointer-events-none absolute inset-0 overflow-hidden bg-[#150c33]">
      {BATTLE_BACKGROUND_IMAGE ? (
        <div
          className="absolute inset-0"
          style={{ background: `center / cover no-repeat url(${BATTLE_BACKGROUND_IMAGE})` }}
        />
      ) : (
        <>
          {/* Lueur centrale, puis le quadrillage : un trait fin tous les 40 px, un plus marqué tous les 160 px. */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: [
                'radial-gradient(ellipse 70% 55% at 50% 52%, rgb(124 77 255 / 0.38), transparent 70%)',
                'linear-gradient(rgb(124 77 255 / 0.34) 2px, transparent 2px)',
                'linear-gradient(90deg, rgb(124 77 255 / 0.34) 2px, transparent 2px)',
                'linear-gradient(rgb(124 77 255 / 0.13) 1px, transparent 1px)',
                'linear-gradient(90deg, rgb(124 77 255 / 0.13) 1px, transparent 1px)',
              ].join(', '),
              backgroundSize: 'auto, 160px 160px, 160px 160px, 40px 40px, 40px 40px',
              backgroundPosition: 'center, center bottom, center bottom, center bottom, center bottom',
            }}
          />
        </>
      )}
      {/* Voile : coins sombres et haut assombri pour le HUD. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgb(8 6 24 / 0.5), transparent 26%), radial-gradient(ellipse at center, transparent 55%, rgb(8 6 24 / 0.6))',
        }}
      />
    </div>
  );
}
