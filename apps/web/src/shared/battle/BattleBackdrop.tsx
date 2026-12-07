import { BATTLE_BACKGROUND_IMAGE } from '../../design/battleBackground.ts';

/**
 * Fond unique du combat, plein écran : un quadrillage dessiné en code, aux couleurs des questions (bleu nuit,
 * traits bleutés peu saturés). Si `BATTLE_BACKGROUND_IMAGE` est renseignée (décor fourni plus tard),
 * l'image la remplace, avec le même voile pour garder l'interface lisible.
 */
/** Hauteur du sol : la ligne d'horizon est au niveau des pieds (sol de la scène à 40 % de la hauteur). */
const FLOOR = '40%';

export function BattleBackdrop() {
  return (
    <div aria-hidden data-battle-backdrop className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0f1a3a]">
      {BATTLE_BACKGROUND_IMAGE ? (
        <div
          className="absolute inset-0"
          style={{ background: `center / cover no-repeat url(${BATTLE_BACKGROUND_IMAGE})` }}
        />
      ) : (
        <>
          {/* Lueur centrale, puis le mur quadrillé (au-dessus du sol) : un trait fin tous les 40 px, un plus marqué tous
          les 160 px. */}
          <div
            className="absolute inset-x-0 top-0"
            style={{
              bottom: FLOOR,
              backgroundImage: [
                'radial-gradient(ellipse 70% 70% at 50% 100%, rgb(61 124 245 / 0.26), transparent 70%)',
                'linear-gradient(rgb(142 233 255 / 0.2) 2px, transparent 2px)',
                'linear-gradient(90deg, rgb(142 233 255 / 0.2) 2px, transparent 2px)',
                'linear-gradient(rgb(142 233 255 / 0.08) 1px, transparent 1px)',
                'linear-gradient(90deg, rgb(142 233 255 / 0.08) 1px, transparent 1px)',
              ].join(', '),
              backgroundSize: 'auto, 160px 160px, 160px 160px, 40px 40px, 40px 40px',
              backgroundPosition: 'center, center bottom, center bottom, center bottom, center bottom',
            }}
          />
          {/* Sol : le même quadrillage couché en perspective, qui fuit vers la ligne d'horizon (pieds des personnages). */}
          <div
            className="absolute inset-x-0 bottom-0 overflow-hidden"
            style={{ height: FLOOR, perspective: '320px', perspectiveOrigin: '50% 0%' }}
          >
            <div
              className="absolute top-0"
              style={{
                left: '-150%',
                right: '-150%',
                height: '400%',
                transform: 'rotateX(68deg)',
                transformOrigin: '50% 0%',
                backgroundColor: '#17224a',
                backgroundImage: [
                  'linear-gradient(rgb(142 233 255 / 0.3) 3px, transparent 3px)',
                  'linear-gradient(90deg, rgb(142 233 255 / 0.3) 3px, transparent 3px)',
                  'linear-gradient(rgb(142 233 255 / 0.1) 1px, transparent 1px)',
                  'linear-gradient(90deg, rgb(142 233 255 / 0.1) 1px, transparent 1px)',
                ].join(', '),
                backgroundSize: '160px 160px, 160px 160px, 40px 40px, 40px 40px',
                backgroundPosition: 'center top',
              }}
            />
            {/* Brume à l'horizon : le sol se fond au loin. */}
            <div
              className="absolute inset-x-0 top-0 h-1/3"
              style={{ background: 'linear-gradient(180deg, rgb(15 26 58 / 0.85), transparent)' }}
            />
          </div>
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
