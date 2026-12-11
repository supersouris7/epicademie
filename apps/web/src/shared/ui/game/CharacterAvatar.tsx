import type { AvatarConfig } from '@epicademie/shared';
import { FRAME_BOX, frameSrc, type Frame } from '../../../design/frames.ts';
import { Avatar } from '../Avatar.tsx';
import { GameIcon } from './GameIcon.tsx';

interface CharacterAvatarProps {
  readonly avatar: AvatarConfig;
  readonly size?: number;
  /** Niveau affiché dans un badge hexagonal (absent = pas de badge). */
  readonly level?: number;
  readonly label?: string;
  /**
   * Contour du titre de classe (absent = aucun). `size` devient la largeur du contour (réduite si la
   * place manque), l'avatar occupe son emplacement rond.
   */
  readonly frame?: Frame;
}

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;

/** Avatar posé dans l'emplacement rond d'un contour. */
function FramedAvatar({ avatar, size, frame }: { avatar: AvatarConfig; size: number; frame: Frame }) {
  return (
    <>
      <img
        src={frameSrc(frame === 'base' ? null : frame)}
        alt=""
        data-frame={frame}
        draggable={false}
        decoding="async"
        className="absolute inset-0 h-full w-full select-none"
      />
      <span
        className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 [&>img]:!h-full [&>img]:!w-full"
        style={{ width: percent(FRAME_BOX.slot, FRAME_BOX.width), height: percent(FRAME_BOX.slot, FRAME_BOX.height) }}
      >
        <Avatar avatar={avatar} size={size} className="!border-0 !shadow-none" />
      </span>
    </>
  );
}

/** Avatar de compte, avec badge de niveau et contour de titre de classe éventuels. */
export function CharacterAvatar({ avatar, size = 88, level, label = '', frame }: CharacterAvatarProps) {
  return (
    <div
      className={`relative shrink-0 ${frame ? 'max-w-full' : ''}`}
      style={
        frame ? { width: size, aspectRatio: `${FRAME_BOX.width} / ${FRAME_BOX.height}` } : { width: size, height: size }
      }
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
    >
      {frame ? (
        <FramedAvatar avatar={avatar} size={size} frame={frame} />
      ) : (
        <Avatar avatar={avatar} size={size} className="!border-0 !shadow-none" />
      )}
      {level !== undefined && (
        <span
          className="absolute -right-2 -bottom-2 flex h-10 w-10 items-center justify-center"
          aria-label={`Niveau ${level}`}
        >
          <GameIcon id="icons-resources-level" size={40} className="absolute inset-0" />
          <span className="font-display text-toon relative text-base">{level}</span>
        </span>
      )}
    </div>
  );
}
