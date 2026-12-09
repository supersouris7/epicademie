import { motion } from 'motion/react';
import { QUIZ_TEAM_INFO, type QuizHostView } from '@epicademie/shared';
import { Confetti } from '../../../shared/ui/Confetti.tsx';
import { GameIcon } from '../../../shared/ui/game/GameIcon.tsx';
import type { QuizHost } from './useQuizHost.ts';
import { TvAvatar, TvButton, TvTitle } from './tv.tsx';

interface Step {
  readonly name: string;
  readonly points: string;
  readonly portrait: React.ReactNode;
}

const BLOCKS = {
  1: 'h-[270px] bg-gradient-to-b from-[var(--af-gold-400)] to-[#e0a00c] text-[110px]',
  2: 'h-[195px] bg-gradient-to-b from-[#eef1ff] to-[#aab2d8] text-[110px]',
  3: 'h-[135px] bg-gradient-to-b from-[#ffbd80] to-[#d77a2f] pt-2 text-[84px]',
} as const;
const DELAYS = { 1: 0.9, 2: 0.5, 3: 0.1 } as const;

function PodiumStep({ step, place }: { readonly step: Step | undefined; readonly place: 1 | 2 | 3 }) {
  if (!step) return <div className="w-[380px]" />;
  return (
    <div className="flex w-[380px] flex-col items-center">
      {place === 1 && (
        <motion.span
          initial={{ scale: 0, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ delay: 1.3, type: 'spring', stiffness: 260, damping: 12 }}
          className="-mb-[18px] text-[70px]"
          aria-hidden
        >
          👑
        </motion.span>
      )}
      <motion.div
        initial={{ scale: 0.3, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: DELAYS[place], type: 'spring', stiffness: 220, damping: 11 }}
        className="mb-3"
      >
        {step.portrait}
      </motion.div>
      <div className="font-display max-w-[380px] truncate text-center text-[40px] [text-shadow:0_4px_0_#1d1238]">
        {step.name}
      </div>
      <div className="font-display text-gold mb-3 text-[32px]">{step.points}</div>
      <div
        className={`font-display grid w-full place-items-start justify-center rounded-t-[30px] border-[6px] border-b-0 border-[#1d1238] pt-5 text-[#1d1238] shadow-[inset_0_6px_0_#fff7,inset_-10px_0_0_#0002] ${BLOCKS[place]}`}
      >
        {place}
      </div>
    </div>
  );
}

const seconds = (ms: number) => (ms / 1000).toFixed(1).replace('.', ',');

/** Podium de fin de partie : trois marches, confettis, mentions, puis « Rejouer » ou « Terminer ». */
export function Podium({ host, view }: { readonly host: QuizHost; readonly view: QuizHostView }) {
  const { send } = host;
  const teams = view.config.mode === 'teams';
  const steps: Step[] = teams
    ? [...view.teams]
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((t) => ({
          name: QUIZ_TEAM_INFO[t.team].name,
          points: `${t.score} pts (moyenne)`,
          portrait: (
            <span
              className="grid h-[170px] w-[170px] place-items-center rounded-full border-4 border-[#1d1238] text-[96px]"
              style={{ background: QUIZ_TEAM_INFO[t.team].color }}
              aria-hidden
            >
              {QUIZ_TEAM_INFO[t.team].emoji}
            </span>
          ),
        }))
    : view.players.slice(0, 3).map((p) => ({
        name: p.name,
        points: `${p.score} pts`,
        portrait: <TvAvatar avatar={p.avatar} size={170} />,
      }));
  const nameOf = (seatId: string) => view.players.find((p) => p.seatId === seatId)?.name ?? '';
  const fastest = view.highlights.find((h) => h.award === 'fastest');
  const streak = view.highlights.find((h) => h.award === 'streak');
  const best = view.players[0];
  return (
    <div className="relative h-full">
      <Confetti count={90} />
      <TvTitle className="pt-8">{`Bravo ${teams ? 'l’équipe ' : ''}${steps[0]?.name ?? ''} !`}</TvTitle>
      <div className="relative mt-5 flex h-[620px] items-end justify-center gap-[26px]">
        <PodiumStep step={steps[1]} place={2} />
        <PodiumStep step={steps[0]} place={1} />
        <PodiumStep step={steps[2]} place={3} />
      </div>
      <div className="font-display mt-6 flex justify-center gap-6 text-[28px]">
        {fastest && (
          <span className="rounded-3xl border-[5px] border-[#1d1238] bg-[var(--af-violet-950)] px-[26px] py-3 shadow-[0_6px_0_#000]">
            ⚡ Éclair : <b className="text-gold">{nameOf(fastest.seatId)}</b> ({seconds(fastest.value)} s)
          </span>
        )}
        {streak && (
          <span className="rounded-3xl border-[5px] border-[#1d1238] bg-[var(--af-violet-950)] px-[26px] py-3 shadow-[0_6px_0_#000]">
            🔥 Série : <b className="text-gold">{nameOf(streak.seatId)}</b> ({streak.value} d’affilée)
          </span>
        )}
        {teams && best && (
          <span className="rounded-3xl border-[5px] border-[#1d1238] bg-[var(--af-violet-950)] px-[26px] py-3 shadow-[0_6px_0_#000]">
            ⭐ Meilleur score : <b className="text-gold">{best.name}</b>
          </span>
        )}
      </div>
      {host.controls && (
        <div className="absolute right-12 bottom-[30px] flex gap-4">
          <TvButton tone="gold" onClick={send.replay}>
            <GameIcon id="icons-navigation-retry" size={32} />
            Rejouer
          </TvButton>
          <TvButton onClick={send.close}>Terminer</TvButton>
        </div>
      )}
    </div>
  );
}
