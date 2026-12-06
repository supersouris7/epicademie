import type { ReactNode } from 'react';
import type { CampusEquipmentId, CampusMonumentId } from '@epicademie/shared';
import { assetSrc } from '../../design/assets.ts';
import { c, type PaletteName } from '../../design/palette.ts';

/**
 * Dessin du campus en code (rendu provisoire v3a, sans nouvelle image) : bâtiments qui grandissent à chaque niveau,
 * monuments, décors. Socle ovale de pelouse, corps arrondi, contour encre épais, ombrage en deux tons, fenêtres jaunes
 * la nuit, enseigne avec une icône du catalogue. Aucun emoji. Dès qu'une image du lot Campus existe, elle remplace le SVG.
 */

export type QuarterColor = 'green' | 'orange' | 'cyan' | 'violet' | 'pink';
interface Tone {
  readonly main: PaletteName;
  readonly dark: PaletteName;
  readonly light: PaletteName;
}
const TONES: Record<QuarterColor, Tone> = {
  green: { main: 'green-500', dark: 'green-700', light: 'green-300' },
  orange: { main: 'orange-500', dark: 'orange-700', light: 'orange-200' },
  cyan: { main: 'cyan-500', dark: 'cyan-700', light: 'cyan-300' },
  violet: { main: 'violet-500', dark: 'violet-700', light: 'violet-300' },
  pink: { main: 'pink-500', dark: 'pink-700', light: 'pink-300' },
};

const INK = c('ink');
const STROKE = 3;
/** Hauteur × 1 / 1,4 / 1,8 et emprise × 1 / 1,15 / 1,3 selon le niveau (spécification du rendu). */
const HEIGHT = [1, 1.4, 1.8] as const;
const WIDTH = [1, 1.15, 1.3] as const;
const BASE = 118;
const hm = (level: number) => HEIGHT[level - 1] ?? 1;
const wm = (level: number) => WIDTH[level - 1] ?? 1;

type Anim = 'smoke' | 'blades' | 'flag' | 'blink' | 'drops' | 'robot' | 'shuttle' | 'butterflies' | 'glow' | 'water';
type Kind = 'house' | 'garden' | 'greenhouse' | 'turbine' | 'solar' | 'stadium';
interface Look {
  readonly kind: Kind;
  readonly roof?: 'gable' | 'flat' | 'dome';
  /** Accessoire du niveau 2. */
  readonly acc: string;
  /** Élément animé propre au niveau 3. */
  readonly anim: Anim;
}
const LOOKS: Record<CampusEquipmentId, Look> = {
  'eco-jardin': { kind: 'garden', acc: 'hotel', anim: 'butterflies' },
  'eco-mare': { kind: 'house', roof: 'gable', acc: 'pilotis', anim: 'water' },
  'eco-serre': { kind: 'greenhouse', acc: 'plants', anim: 'smoke' },
  'tech-atelier': { kind: 'house', roof: 'flat', acc: 'printer', anim: 'blink' },
  'tech-eolienne': { kind: 'turbine', acc: 'cabin', anim: 'blades' },
  'tech-solaire': { kind: 'solar', acc: 'panels', anim: 'glow' },
  'info-robots': { kind: 'house', roof: 'dome', acc: 'arm', anim: 'robot' },
  'info-arrosage': { kind: 'garden', acc: 'sensor', anim: 'drops' },
  'info-navette': { kind: 'house', roof: 'flat', acc: 'shuttle', anim: 'shuttle' },
  'maths-plans': { kind: 'house', roof: 'gable', acc: 'rolls', anim: 'flag' },
  'maths-cantine': { kind: 'house', roof: 'gable', acc: 'awning', anim: 'smoke' },
  'maths-stade': { kind: 'stadium', acc: 'stands', anim: 'blink' },
};

export type BuildingState = 'free' | 'built' | 'tarp';

interface BuildingArtProps {
  readonly id: CampusEquipmentId;
  /** 0 : emplacement libre. */
  readonly level: number;
  readonly color: QuarterColor;
  readonly icon: string;
  readonly night?: boolean;
  /** Chantier en cours : échafaudage devant le bâtiment. */
  readonly constructing?: boolean;
  /** Bâché (fermé) : une bâche couvre l'emplacement. */
  readonly tarp?: boolean;
}

const stroke = { stroke: INK, strokeWidth: STROKE, strokeLinejoin: 'round' } as const;
const mid = (n: number) => 60 - n / 2;

function Lawn({ w = 92 }: { readonly w?: number }) {
  return (
    <>
      <ellipse cx={60} cy={BASE + 4} rx={w / 2 + 4} ry={9} fill={c('green-700')} {...stroke} />
      <ellipse cx={60} cy={BASE + 1} rx={w / 2} ry={7} fill={c('green-500')} stroke={INK} strokeWidth={2} />
    </>
  );
}

function Sign({ icon, y }: { readonly icon: string; readonly y: number }) {
  const src = assetSrc(icon);
  return (
    <g>
      <rect x={46} y={y} width={28} height={20} rx={5} fill={c('cream-50')} {...stroke} strokeWidth={2.5} />
      {src && <image href={src} x={50} y={y + 2} width={20} height={16} preserveAspectRatio="xMidYMid meet" />}
    </g>
  );
}

function Windows({
  n,
  y,
  night,
  bw,
}: {
  readonly n: number;
  readonly y: number;
  readonly night: boolean;
  readonly bw: number;
}) {
  const gap = bw / (n + 1);
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <rect
          key={i}
          x={mid(bw) + gap * (i + 1) - 4.5}
          y={y}
          width={9}
          height={11}
          rx={2}
          fill={night ? c('gold-400') : c('cyan-300')}
          stroke={INK}
          strokeWidth={2}
        />
      ))}
    </>
  );
}

function Animated({
  children,
  className,
  delay = 0,
}: {
  readonly children: ReactNode;
  readonly className: string;
  readonly delay?: number;
}) {
  return (
    <g
      className={className}
      style={{ transformBox: 'fill-box', transformOrigin: 'center', animationDelay: `${delay}s` }}
    >
      {children}
    </g>
  );
}

function Accessory({
  name,
  tone,
  x,
  y,
  level,
}: {
  readonly name: string;
  readonly tone: Tone;
  readonly x: number;
  readonly y: number;
  readonly level: number;
}) {
  const main = c(tone.main);
  switch (name) {
    case 'printer':
      return <rect x={x} y={y} width={13} height={11} rx={2} fill={c('silver-300')} {...stroke} strokeWidth={2} />;
    case 'arm':
      return (
        <path
          d={`M${x} ${y + 12} L${x + 8} ${y} L${x + 16} ${y + 6}`}
          fill="none"
          stroke={INK}
          strokeWidth={4}
          strokeLinecap="round"
        />
      );
    case 'rolls':
      return <rect x={x} y={y + 4} width={16} height={5} rx={2.5} fill={c('cream-200')} {...stroke} strokeWidth={2} />;
    case 'awning':
      return <path d={`M${x - 6} ${y + 14} h28 l-3 -9 h-22 z`} fill={main} {...stroke} strokeWidth={2} />;
    case 'pilotis':
      return (
        <>
          <rect x={x} y={y + 8} width={3} height={14} fill={c('brown-700')} />
          <rect x={x + 14} y={y + 8} width={3} height={14} fill={c('brown-700')} />
          <rect x={x - 3} y={y + 5} width={23} height={4} rx={2} fill={c('brown-500')} {...stroke} strokeWidth={2} />
        </>
      );
    case 'shuttle':
      return (
        <rect x={x - 6} y={y + 12} width={24} height={9} rx={4} fill={c('cyan-300')} {...stroke} strokeWidth={2} />
      );
    default:
      return level > 1 ? <circle cx={x + 4} cy={y + 4} r={4} fill={main} {...stroke} strokeWidth={2} /> : null;
  }
}

function Level3({
  anim,
  tone,
  x,
  y,
}: {
  readonly anim: Anim;
  readonly tone: Tone;
  readonly x: number;
  readonly y: number;
}) {
  const main = c(tone.main);
  switch (anim) {
    case 'smoke':
      return (
        <Animated className="motion-safe:animate-[campus-smoke_2.4s_ease-in_infinite]">
          <circle cx={x} cy={y - 6} r={4} fill={c('white')} opacity={0.85} />
          <circle cx={x + 5} cy={y - 14} r={3} fill={c('white')} opacity={0.6} />
        </Animated>
      );
    case 'flag':
      return (
        <g>
          <line x1={x} y1={y} x2={x} y2={y - 20} stroke={INK} strokeWidth={2.5} />
          <Animated className="motion-safe:animate-[campus-wave_1.4s_ease-in-out_infinite]">
            <path d={`M${x} ${y - 20} l14 4 l-14 5 z`} fill={main} {...stroke} strokeWidth={2} />
          </Animated>
        </g>
      );
    case 'blink':
      return (
        <Animated className="motion-safe:animate-[campus-blink_1.2s_ease-in-out_infinite]">
          <circle cx={x} cy={y - 4} r={3.5} fill={c('gold-400')} {...stroke} strokeWidth={1.5} />
          <circle cx={x + 10} cy={y - 4} r={3.5} fill={main} {...stroke} strokeWidth={1.5} />
        </Animated>
      );
    case 'drops':
      return (
        <Animated className="motion-safe:animate-[campus-drop_1.6s_ease-in_infinite]">
          <path d={`M${x} ${y - 10} q4 6 0 9 q-4 -3 0 -9z`} fill={c('cyan-500')} stroke={INK} strokeWidth={1.5} />
        </Animated>
      );
    case 'robot':
      return (
        <Animated className="motion-safe:animate-[campus-patrol_3s_ease-in-out_infinite]">
          <rect x={x - 5} y={y - 9} width={10} height={9} rx={3} fill={c('silver-300')} {...stroke} strokeWidth={2} />
          <circle cx={x} cy={y - 5} r={1.8} fill={main} />
        </Animated>
      );
    case 'shuttle':
      return (
        <Animated className="motion-safe:animate-[campus-patrol_3.6s_ease-in-out_infinite]">
          <rect x={x - 9} y={y - 8} width={18} height={9} rx={4.5} fill={c('cyan-300')} {...stroke} strokeWidth={2} />
          <circle cx={x - 4} cy={y + 2} r={2} fill={INK} />
          <circle cx={x + 4} cy={y + 2} r={2} fill={INK} />
        </Animated>
      );
    case 'butterflies':
      return (
        <Animated className="motion-safe:animate-[campus-float_2.8s_ease-in-out_infinite]">
          <path
            d={`M${x} ${y - 6} l5 -4 l0 7 z M${x} ${y - 6} l-5 -4 l0 7 z`}
            fill={c('pink-300')}
            stroke={INK}
            strokeWidth={1.5}
          />
        </Animated>
      );
    case 'glow':
      return (
        <Animated className="motion-safe:animate-[campus-glow_2.4s_ease-in-out_infinite]">
          <circle cx={x} cy={y - 6} r={7} fill={c('gold-200')} opacity={0.7} />
          <circle cx={x} cy={y - 6} r={3} fill={c('gold-400')} stroke={INK} strokeWidth={1.5} />
        </Animated>
      );
    default:
      return (
        <Animated className="motion-safe:animate-[campus-ripple_2.4s_ease-out_infinite]">
          <ellipse cx={x} cy={y + 2} rx={10} ry={3} fill="none" stroke={c('cyan-300')} strokeWidth={2} />
        </Animated>
      );
  }
}

/** Corps d'une maison : murs, toit selon la forme, fenêtres, porte, enseigne, accessoire et animation du dernier niveau. */
function House({
  look,
  level,
  tone,
  icon,
  night,
}: {
  readonly look: Look;
  readonly level: number;
  readonly tone: Tone;
  readonly icon: string;
  readonly night: boolean;
}) {
  const bw = 50 * wm(level);
  const bh = 30 * hm(level);
  const x0 = mid(bw);
  const y0 = BASE - bh;
  const main = c(tone.main);
  const roof =
    look.roof === 'dome' ? (
      <path d={`M${x0 - 2} ${y0} a${bw / 2 + 2} ${18 * hm(level)} 0 0 1 ${bw + 4} 0 z`} fill={main} {...stroke} />
    ) : look.roof === 'flat' ? (
      <rect x={x0 - 4} y={y0 - 7} width={bw + 8} height={9} rx={3} fill={main} {...stroke} />
    ) : (
      <path d={`M${x0 - 6} ${y0 + 1} L60 ${y0 - 24 * hm(level)} L${x0 + bw + 6} ${y0 + 1} z`} fill={main} {...stroke} />
    );
  return (
    <>
      <rect x={x0} y={y0} width={bw} height={bh} rx={5} fill={c('cream-100')} {...stroke} />
      <rect
        x={x0 + bw * 0.7}
        y={y0 + 2}
        width={bw * 0.3 - 2}
        height={bh - 4}
        rx={3}
        fill={c('cream-300')}
        opacity={0.7}
      />
      {roof}
      <Windows n={level + 1} y={y0 + bh * 0.28} night={night} bw={bw} />
      <rect x={mid(10)} y={BASE - 16} width={10} height={16} rx={2} fill={c('brown-500')} {...stroke} strokeWidth={2} />
      <Sign icon={icon} y={y0 + (look.roof === 'gable' ? 6 : -1)} />
      {level >= 2 && <Accessory name={look.acc} tone={tone} x={x0 + bw - 4} y={y0 - 10} level={level} />}
      {level >= 3 && <Level3 anim={look.anim} tone={tone} x={x0 + 6} y={y0 - (look.roof === 'gable' ? 14 : 10)} />}
    </>
  );
}

function Garden({
  look,
  level,
  tone,
  icon,
}: {
  readonly look: Look;
  readonly level: number;
  readonly tone: Tone;
  readonly icon: string;
}) {
  const beds = level === 1 ? 2 : level === 2 ? 3 : 4;
  const bw = 16 * wm(level);
  const total = beds * (bw + 4);
  const x0 = mid(total);
  const irrigation = look.acc === 'sensor';
  return (
    <>
      {Array.from({ length: beds }, (_, i) => (
        <g key={i}>
          <rect
            x={x0 + i * (bw + 4)}
            y={BASE - 10 * hm(level)}
            width={bw}
            height={10 * hm(level)}
            rx={3}
            fill={c('brown-500')}
            {...stroke}
            strokeWidth={2.5}
          />
          <path
            d={`M${x0 + i * (bw + 4) + 3} ${BASE - 10 * hm(level)} q3 -9 6 0 q3 -11 6 0`}
            fill="none"
            stroke={c(tone.dark)}
            strokeWidth={3}
            strokeLinecap="round"
          />
          {level >= 2 && (
            <circle
              cx={x0 + i * (bw + 4) + bw / 2}
              cy={BASE - 10 * hm(level) - 7}
              r={3}
              fill={c('pink-500')}
              stroke={INK}
              strokeWidth={1.5}
            />
          )}
        </g>
      ))}
      {irrigation ? (
        <rect
          x={x0 - 2}
          y={BASE - 36 * hm(level)}
          width={14}
          height={26 * hm(level)}
          rx={4}
          fill={c('cyan-300')}
          {...stroke}
          strokeWidth={2.5}
        />
      ) : (
        <rect
          x={x0 - 4}
          y={BASE - 26 * hm(level)}
          width={8}
          height={16 * hm(level)}
          rx={2}
          fill={c('brown-700')}
          {...stroke}
          strokeWidth={2}
        />
      )}
      {level >= 2 && !irrigation && (
        <rect
          x={x0 + total - 10}
          y={BASE - 30}
          width={14}
          height={20}
          rx={3}
          fill={c('brown-500')}
          {...stroke}
          strokeWidth={2.5}
        />
      )}
      {level >= 3 && !irrigation && (
        <path
          d={`M${x0 - 6} ${BASE} v-34 a${total / 2 + 6} 14 0 0 1 ${total + 12} 0 v34`}
          fill="none"
          stroke={c(tone.main)}
          strokeWidth={5}
          strokeLinecap="round"
        />
      )}
      <Sign icon={icon} y={BASE - 56 * hm(level) + 22} />
      {level >= 3 && <Level3 anim={look.anim} tone={tone} x={60} y={BASE - 46} />}
    </>
  );
}

function Greenhouse({
  level,
  tone,
  icon,
  night,
}: {
  readonly level: number;
  readonly tone: Tone;
  readonly icon: string;
  readonly night: boolean;
}) {
  const bw = 52 * wm(level);
  const bh = 26 * hm(level);
  const x0 = mid(bw);
  const glass = night ? c('gold-200') : c('cyan-300');
  return (
    <>
      <path
        d={`M${x0} ${BASE} v${-bh + 14} a${bw / 2} ${14 + 4 * level} 0 0 1 ${bw} 0 v${bh - 14} z`}
        fill={level === 1 ? c('cream-50') : glass}
        {...stroke}
      />
      {Array.from({ length: level + 1 }, (_, i) => (
        <path
          key={i}
          d={`M${x0 + (bw / (level + 2)) * (i + 1)} ${BASE} V${BASE - bh - 4 * level}`}
          stroke={INK}
          strokeWidth={2}
          fill="none"
          opacity={0.7}
        />
      ))}
      {level >= 2 && <circle cx={x0 + 12} cy={BASE - 10} r={5} fill={c('red-500')} stroke={INK} strokeWidth={2} />}
      <rect x={x0 - 2} y={BASE - 5} width={bw + 4} height={6} rx={2} fill={c(tone.dark)} {...stroke} strokeWidth={2} />
      <Sign icon={icon} y={BASE - bh * 0.7} />
      {level >= 3 && <Level3 anim="smoke" tone={tone} x={60} y={BASE - bh - 8} />}
    </>
  );
}

function Turbine({ level, tone, icon }: { readonly level: number; readonly tone: Tone; readonly icon: string }) {
  const h = 52 * hm(level);
  const rotor = (x: number, scale: number, spin: boolean) => (
    <g key={x}>
      <rect
        x={x - 2.5}
        y={BASE - h * scale}
        width={5}
        height={h * scale}
        fill={c('silver-100')}
        {...stroke}
        strokeWidth={2}
      />
      <Animated className={spin ? 'motion-safe:animate-[campus-spin_3s_linear_infinite]' : ''}>
        <g transform={`translate(${x} ${BASE - h * scale})`}>
          {[0, 120, 240].map((a) => (
            <path
              key={a}
              d="M0 0 L-3 -22 L3 -22 z"
              fill={c(tone.main)}
              stroke={INK}
              strokeWidth={2}
              transform={`rotate(${a})`}
            />
          ))}
          <circle r={4} fill={c('silver-300')} stroke={INK} strokeWidth={2} />
        </g>
      </Animated>
    </g>
  );
  return (
    <>
      {level === 2 ? (
        <>
          {rotor(38, 0.75, false)}
          {rotor(82, 0.9, false)}
        </>
      ) : (
        rotor(60, 1, level === 3)
      )}
      {level >= 2 && (
        <rect
          x={mid(20) + 28}
          y={BASE - 14}
          width={20}
          height={14}
          rx={3}
          fill={c('cream-100')}
          {...stroke}
          strokeWidth={2.5}
        />
      )}
      {level >= 3 && (
        <>
          <rect x={22} y={BASE - 30} width={4} height={30} fill={INK} />
          <circle cx={24} cy={BASE - 32} r={4} fill={c('gold-400')} stroke={INK} strokeWidth={2} />
          <rect x={94} y={BASE - 30} width={4} height={30} fill={INK} />
          <circle cx={96} cy={BASE - 32} r={4} fill={c('gold-400')} stroke={INK} strokeWidth={2} />
        </>
      )}
      <Sign icon={icon} y={BASE - 24} />
    </>
  );
}

function Solar({
  level,
  tone,
  icon,
  night,
}: {
  readonly level: number;
  readonly tone: Tone;
  readonly icon: string;
  readonly night: boolean;
}) {
  const bw = 46 * wm(level);
  const bh = 24 * hm(level);
  const x0 = mid(bw);
  const y0 = BASE - bh;
  const panels = level === 1 ? 1 : 3;
  return (
    <>
      <rect x={x0} y={y0} width={bw} height={bh} rx={5} fill={c('cream-100')} {...stroke} />
      <Windows n={level + 1} y={y0 + bh * 0.4} night={night} bw={bw} />
      <path
        d={`M${x0 - 5} ${y0 + 2} L${x0 + 6} ${y0 - 16} H${x0 + bw - 6} L${x0 + bw + 5} ${y0 + 2} z`}
        fill={c('violet-700')}
        {...stroke}
      />
      {Array.from({ length: panels }, (_, i) => (
        <rect
          key={i}
          x={x0 + 8 + (i * (bw - 16)) / panels}
          y={y0 - 13}
          width={(bw - 16) / panels - 2}
          height={11}
          rx={1.5}
          fill={c('blue-500')}
          stroke={INK}
          strokeWidth={1.5}
        />
      ))}
      <rect x={mid(10)} y={BASE - 14} width={10} height={14} rx={2} fill={c('brown-500')} {...stroke} strokeWidth={2} />
      <Sign icon={icon} y={y0 + 4} />
      {level >= 3 && (
        <>
          <rect
            x={x0 + bw + 2}
            y={BASE - 20}
            width={14}
            height={20}
            rx={5}
            fill={c(tone.main)}
            {...stroke}
            strokeWidth={2.5}
          />
          <rect x={x0 + bw + 6} y={BASE - 15} width={6} height={3} fill={c('gold-400')} />
          <Level3 anim="glow" tone={tone} x={x0 - 8} y={BASE - 14} />
        </>
      )}
    </>
  );
}

function Stadium({ level, tone, icon }: { readonly level: number; readonly tone: Tone; readonly icon: string }) {
  const w = 60 * wm(level);
  return (
    <>
      <ellipse cx={60} cy={BASE - 4} rx={w / 2} ry={12} fill={c('red-300')} {...stroke} />
      <ellipse cx={60} cy={BASE - 4} rx={w / 2 - 12} ry={5} fill={c('green-500')} stroke={INK} strokeWidth={2} />
      {level === 1 && (
        <>
          <circle cx={46} cy={BASE - 12} r={2.5} fill={c('orange-500')} />
          <circle cx={74} cy={BASE - 12} r={2.5} fill={c('orange-500')} />
        </>
      )}
      {level >= 2 && (
        <rect
          x={mid(w)}
          y={BASE - 28 * hm(level)}
          width={w}
          height={14 * hm(level)}
          rx={4}
          fill={c(tone.main)}
          {...stroke}
        />
      )}
      {level >= 3 && (
        <>
          <rect x={mid(w) - 2} y={BASE - 62} width={4} height={34} fill={INK} />
          <rect x={mid(w) + w - 2} y={BASE - 62} width={4} height={34} fill={INK} />
          <rect x={mid(30)} y={BASE - 60} width={30} height={14} rx={3} fill={c('ink')} {...stroke} strokeWidth={2} />
          <Level3 anim="blink" tone={tone} x={mid(30) + 8} y={BASE - 52} />
        </>
      )}
      <Sign icon={icon} y={BASE - 22 * hm(level)} />
    </>
  );
}

function Scaffold() {
  return (
    <g
      className="motion-safe:animate-[campus-build_1.5s_ease-out_both]"
      stroke={c('brown-700')}
      strokeWidth={3}
      strokeLinecap="round"
    >
      <path
        d={`M24 ${BASE} V30 M96 ${BASE} V30 M24 ${BASE - 30} H96 M24 ${BASE - 60} H96 M24 ${BASE} L96 ${BASE - 60} M96 ${BASE} L24 ${BASE - 60}`}
        fill="none"
      />
      <path d="M96 30 H116 V44" fill="none" stroke={c('orange-500')} strokeWidth={4} />
      <rect x={20} y={BASE - 8} width={10} height={8} fill={c('cream-300')} stroke={INK} strokeWidth={2} />
    </g>
  );
}

function Tarp({ label }: { readonly label: string }) {
  return (
    <>
      <path d={`M24 ${BASE} L34 56 L60 40 L86 56 L96 ${BASE} z`} fill={c('violet-500')} {...stroke} />
      <path
        d={`M34 56 L40 ${BASE} M60 40 L60 ${BASE} M86 56 L80 ${BASE}`}
        stroke={c('violet-700')}
        strokeWidth={2.5}
        fill="none"
      />
      <text
        x={60}
        y={92}
        textAnchor="middle"
        fontSize={34}
        fontWeight={800}
        fill={c('white')}
        stroke={INK}
        strokeWidth={1.5}
        paintOrder="stroke"
      >
        ?
      </text>
      <title>{label}</title>
    </>
  );
}

function FreeSlot({ tone }: { readonly tone: Tone }) {
  return (
    <>
      <rect x={30} y={BASE - 22} width={5} height={22} fill={c('brown-500')} {...stroke} strokeWidth={2} />
      <rect x={85} y={BASE - 22} width={5} height={22} fill={c('brown-500')} {...stroke} strokeWidth={2} />
      <path d={`M32 ${BASE - 14} H88`} stroke={c(tone.main)} strokeWidth={3} strokeDasharray="6 4" />
      <rect x={48} y={BASE - 46} width={24} height={20} rx={4} fill={c('cream-50')} {...stroke} strokeWidth={2.5} />
      <path
        d={`M60 ${BASE - 42} v12 M54 ${BASE - 36} h12`}
        stroke={c(tone.dark)}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </>
  );
}

/**
 * Un bâtiment : emplacement libre (piquets et panneau), niveaux 1 à 3 (de plus en plus hauts et larges, un accessoire au
 * niveau 2, un élément animé au niveau 3), chantier (échafaudage) ou bâché. Les attributs `data-*` décrivent l'état.
 */
function Built({
  look,
  level,
  tone,
  icon,
  night,
}: {
  readonly look: Look;
  readonly level: number;
  readonly tone: Tone;
  readonly icon: string;
  readonly night: boolean;
}) {
  switch (look.kind) {
    case 'house':
      return <House look={look} level={level} tone={tone} icon={icon} night={night} />;
    case 'garden':
      return <Garden look={look} level={level} tone={tone} icon={icon} />;
    case 'greenhouse':
      return <Greenhouse level={level} tone={tone} icon={icon} night={night} />;
    case 'turbine':
      return <Turbine level={level} tone={tone} icon={icon} />;
    case 'solar':
      return <Solar level={level} tone={tone} icon={icon} night={night} />;
    case 'stadium':
      return <Stadium level={level} tone={tone} icon={icon} />;
  }
}

export function BuildingArt({
  id,
  level,
  color,
  icon,
  night = false,
  constructing = false,
  tarp = false,
}: BuildingArtProps) {
  const tone = TONES[color];
  const lv = Math.min(Math.max(level, 0), 3);
  const state: BuildingState = tarp ? 'tarp' : lv === 0 ? 'free' : 'built';
  const height = state === 'built' ? Math.round(30 * hm(lv)) : 0;
  return (
    <svg
      viewBox="0 0 120 140"
      className="h-full w-full overflow-visible"
      aria-hidden
      data-state={state}
      data-level={lv}
      data-height={height}
      data-constructing={constructing}
    >
      <Lawn />
      {state === 'tarp' && <Tarp label="Bâtiment bâché" />}
      {state === 'free' && <FreeSlot tone={tone} />}
      {state === 'built' && <Built look={LOOKS[id]} level={lv} tone={tone} icon={icon} night={night} />}
      {constructing && <Scaffold />}
    </svg>
  );
}

/** Monument d'un quartier : grand bâtiment central, bâché tant que ses conditions ne sont pas remplies. */
export function MonumentArt({
  id,
  color,
  built,
  night = false,
}: {
  readonly id: CampusMonumentId;
  readonly color: QuarterColor;
  readonly built: boolean;
  readonly night?: boolean;
}) {
  const tone = TONES[color];
  const main = c(tone.main);
  return (
    <svg
      viewBox="0 0 120 140"
      className="h-full w-full overflow-visible"
      aria-hidden
      data-state={built ? 'built' : 'tarp'}
      data-monument={id}
    >
      <Lawn w={100} />
      {!built && <Tarp label="Monument bâché" />}
      {built && id === 'eco-biodome' && (
        <>
          <path d={`M18 ${BASE} a42 62 0 0 1 84 0 z`} fill={night ? c('gold-200') : c('cyan-300')} {...stroke} />
          <rect x={56} y={BASE - 44} width={8} height={44} fill={c('brown-700')} {...stroke} strokeWidth={2} />
          <circle cx={60} cy={BASE - 54} r={22} fill={main} {...stroke} />
          <circle cx={48} cy={BASE - 44} r={11} fill={c(tone.light)} stroke={INK} strokeWidth={2} />
          <circle cx={74} cy={BASE - 46} r={12} fill={c(tone.dark)} stroke={INK} strokeWidth={2} />
        </>
      )}
      {built && id === 'tech-phare' && (
        <>
          <rect x={44} y={BASE - 70} width={32} height={70} rx={4} fill={c('cream-100')} {...stroke} />
          <circle cx={60} cy={BASE - 50} r={9} fill={c('white')} {...stroke} strokeWidth={2.5} />
          <path d={`M60 ${BASE - 50} V${BASE - 56} M60 ${BASE - 50} H66`} stroke={INK} strokeWidth={2.5} />
          <rect x={46} y={BASE - 92} width={28} height={22} rx={4} fill={main} {...stroke} />
          <Animated className="motion-safe:animate-[campus-glow_2s_ease-in-out_infinite]">
            <circle cx={60} cy={BASE - 82} r={13} fill={c('gold-200')} opacity={night ? 0.9 : 0.4} />
          </Animated>
        </>
      )}
      {built && id === 'info-serveurs' && (
        <>
          <path d={`M14 ${BASE} a46 50 0 0 1 92 0 z`} fill={main} {...stroke} />
          {[26, 42, 58, 74].map((x, i) => (
            <Animated key={x} className="motion-safe:animate-[campus-blink_1.2s_ease-in-out_infinite]" delay={i * 0.3}>
              <circle
                cx={x + 6}
                cy={BASE - 30 - (i % 2) * 14}
                r={3}
                fill={c('gold-400')}
                stroke={INK}
                strokeWidth={1.5}
              />
            </Animated>
          ))}
          <rect x={50} y={BASE - 16} width={20} height={16} rx={3} fill={c('ink')} />
        </>
      )}
      {built && id === 'maths-planetarium' && (
        <>
          <rect x={22} y={BASE - 30} width={76} height={30} rx={5} fill={c('cream-100')} {...stroke} />
          <path d={`M26 ${BASE - 30} a34 34 0 0 1 68 0 z`} fill={main} {...stroke} />
          <Animated className="motion-safe:animate-[campus-patrol_4s_ease-in-out_infinite]">
            <rect
              x={56}
              y={BASE - 78}
              width={8}
              height={26}
              rx={3}
              fill={c('silver-300')}
              {...stroke}
              strokeWidth={2.5}
              transform={`rotate(25 60 ${BASE - 52})`}
            />
          </Animated>
        </>
      )}
    </svg>
  );
}

const DECOR_SHAPES: Record<string, (tone: Tone) => ReactNode> = {
  bush: () => <circle cx={12} cy={16} r={9} fill={c('green-500')} {...stroke} strokeWidth={2.5} />,
  tree: () => (
    <>
      <rect x={10} y={16} width={5} height={10} fill={c('brown-700')} />
      <circle cx={12} cy={11} r={10} fill={c('green-500')} {...stroke} strokeWidth={2.5} />
    </>
  ),
  planter: () => (
    <>
      <rect x={3} y={16} width={18} height={9} rx={2} fill={c('brown-500')} {...stroke} strokeWidth={2} />
      <circle cx={8} cy={13} r={3.5} fill={c('pink-500')} />
      <circle cx={15} cy={12} r={3.5} fill={c('gold-400')} />
    </>
  ),
  lamp: () => (
    <>
      <rect x={11} y={6} width={3} height={20} fill={INK} />
      <circle cx={12.5} cy={6} r={5} fill={c('gold-400')} stroke={INK} strokeWidth={2} />
    </>
  ),
  fountain: () => (
    <>
      <ellipse cx={12} cy={22} rx={11} ry={4} fill={c('cyan-300')} {...stroke} strokeWidth={2} />
      <path d="M12 21 V9 M12 9 q-5 3 -6 8 M12 9 q5 3 6 8" stroke={c('cyan-500')} strokeWidth={2} fill="none" />
    </>
  ),
  bench: () => <rect x={2} y={16} width={20} height={5} rx={2} fill={c('brown-500')} {...stroke} strokeWidth={2} />,
  statue: () => (
    <>
      <rect x={6} y={18} width={12} height={8} rx={2} fill={c('silver-300')} {...stroke} strokeWidth={2} />
      <circle cx={12} cy={11} r={7} fill={c('violet-500')} {...stroke} strokeWidth={2.5} />
    </>
  ),
  board: () => (
    <>
      <rect x={3} y={6} width={18} height={12} rx={2} fill={c('cream-50')} {...stroke} strokeWidth={2} />
      <rect x={11} y={18} width={3} height={8} fill={c('brown-700')} />
    </>
  ),
  light: () => (
    <>
      <rect x={6} y={4} width={12} height={22} rx={4} fill={c('ink')} />
      <circle cx={12} cy={9} r={2.5} fill={c('red-500')} />
      <circle cx={12} cy={15} r={2.5} fill={c('gold-400')} />
      <circle cx={12} cy={21} r={2.5} fill={c('green-500')} />
    </>
  ),
  boxes: () => (
    <>
      <rect x={3} y={15} width={11} height={10} fill={c('bronze-500')} {...stroke} strokeWidth={2} />
      <rect x={10} y={8} width={11} height={10} fill={c('bronze-300')} {...stroke} strokeWidth={2} />
    </>
  ),
};
const FALLBACK_SHAPE = (tone: Tone) => (
  <circle cx={12} cy={16} r={8} fill={c(tone.main)} {...stroke} strokeWidth={2.5} />
);

/** Décor posé sur un emplacement : forme simple dessinée en code. */
export function DecorArt({ shape, color = 'violet' }: { readonly shape: string; readonly color?: QuarterColor }) {
  return (
    <svg viewBox="0 0 24 28" className="h-full w-full overflow-visible" aria-hidden data-shape={shape}>
      {(DECOR_SHAPES[shape] ?? FALLBACK_SHAPE)(TONES[color])}
    </svg>
  );
}

/** Passant : silhouette simple aux couleurs d'un quartier. */
export function Walker({ color, delay }: { readonly color: QuarterColor; readonly delay: number }) {
  const tone = TONES[color];
  return (
    <svg
      viewBox="0 0 12 24"
      aria-hidden
      className="absolute bottom-[21%] h-[9%] motion-safe:animate-[campus-walk_16s_linear_infinite]"
      style={{ animationDelay: `${delay}s`, left: 0 }}
    >
      <circle cx={6} cy={5} r={4} fill={c('bronze-300')} stroke={INK} strokeWidth={1.5} />
      <rect x={2} y={9} width={8} height={11} rx={3} fill={c(tone.main)} stroke={INK} strokeWidth={1.5} />
    </svg>
  );
}
