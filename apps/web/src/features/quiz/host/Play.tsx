import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { generate } from '@epicademie/content';
import {
  QUIZ_TEAM_INFO,
  SUBJECTS,
  type QuizHostView,
  type QuizPlayer,
  type QuizTeamScore,
  type SubjectId,
} from '@epicademie/shared';
import { RELICS } from '../../../design/relics.ts';
import { Figure } from '../../../shared/question/figures/Figure.tsx';
import { MathText } from '../../../shared/question/MathText.tsx';
import { useContent } from '../../../shared/lib/content.ts';
import { GameIcon } from '../../../shared/ui/game/GameIcon.tsx';
import { ANSWER_STYLES, announceText, gradeName, LETTERS, SHAPES } from '../common.ts';
import type { QuizHost } from './useQuizHost.ts';
import { useRemaining } from './useQuizHost.ts';
import { TvAvatar, TvButton, TvTitle } from './tv.tsx';

const subjectName = (id: SubjectId) => SUBJECTS.find((s) => s.id === id)?.name ?? id;

/** Annonce du niveau qui joue la question suivante : « Aux CM2 de jouer ! ». */
export function Announce({ view }: { readonly view: QuizHostView }) {
  const target = view.target;
  const players = view.players.filter((p) => p.grade === target);
  if (!target) return null;
  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-10 text-center">
      <p className="font-display rounded-full border-[5px] border-[#1d1238] bg-[var(--af-violet-950)] px-8 py-2 text-[32px] shadow-[0_5px_0_#000]">
        Question {view.clock?.index} / {view.total}
        {view.subject && <> · {subjectName(view.subject)}</>}
      </p>
      <motion.h1
        key={`${view.clock?.index}-${target}`}
        initial={{ scale: 0.3, rotate: -6, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 11 }}
        className="font-display text-toon text-[190px] leading-none tracking-wide"
      >
        {announceText(target)}
      </motion.h1>
      <motion.ul
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.35, type: 'spring', stiffness: 160, damping: 14 }}
        className="flex flex-wrap justify-center gap-5"
        aria-label={`Joueurs ${gradeName(target)}`}
      >
        {players.map((p) => (
          <li
            key={p.seatId}
            className="font-display flex items-center gap-3 rounded-full border-4 border-[#1d1238] bg-[var(--af-violet-700)] py-1.5 pr-6 pl-1.5 text-[34px] shadow-[0_5px_0_#000]"
          >
            <TvAvatar avatar={p.avatar} size={64} />
            {p.name}
          </li>
        ))}
      </motion.ul>
      <p className="text-[34px] font-extrabold text-[var(--af-violet-100)]">
        Les autres niveaux regardent et attendent leur tour.
      </p>
    </div>
  );
}

function Timer({ remaining, duration }: { readonly remaining: number; readonly duration: number }) {
  const ratio = duration > 0 ? remaining / duration : 0;
  const C = 2 * Math.PI * 62;
  const color = ratio < 0.25 ? '#f03a4f' : ratio < 0.5 ? '#ff8a1f' : '#ffd23f';
  return (
    <div className="relative h-[150px] w-[150px]" role="timer" aria-label={`${Math.ceil(remaining / 1000)} secondes`}>
      <svg viewBox="0 0 150 150" className="h-[150px] w-[150px] -rotate-90" aria-hidden>
        <circle cx="75" cy="75" r="62" fill="#150c33" stroke="#1d1238" strokeWidth="20" />
        <circle
          cx="75"
          cy="75"
          r="62"
          fill="none"
          stroke={color}
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - ratio)}
        />
      </svg>
      <span
        className={`font-display text-toon absolute inset-0 grid place-items-center text-[64px] ${ratio < 0.25 ? 'text-[#ff9aa5]' : ''}`}
      >
        {Math.ceil(remaining / 1000)}
      </span>
    </div>
  );
}

/** Question, puis révélation : énoncé en grand, quatre réponses colorées, compte à rebours, explication. */
export function Question({ host, view }: { readonly host: QuizHost; readonly view: QuizHostView }) {
  const { send } = host;
  useContent(view.subject ?? undefined);
  const ref = view.question;
  const question = useMemo(() => (ref ? generate(ref.skillId, ref.level, ref.seed) : null), [ref]);
  const remaining = useRemaining(view, host.receivedAt);
  if (question?.answer.kind !== 'choice' || !view.clock) return null;
  const options = question.answer.options;
  const revealed = view.phase === 'reveal';
  const reveal = view.reveal;
  const audience = view.players.filter((p) => p.grade === view.target);
  const answered = audience.filter((p) => p.answered).length;
  const long = question.prompt.length > 90;
  const longest = Math.max(...options.map((o) => o.length));
  return (
    <div className="relative flex h-full flex-col px-[60px] pt-[30px] pb-[34px]">
      <div className="flex h-[150px] items-center gap-[18px]">
        <span className="font-display rounded-full border-[5px] border-[#1d1238] bg-[var(--af-violet-950)] px-[26px] py-3 text-[32px] shadow-[0_5px_0_#000]">
          Question {view.clock.index} / {view.clock.total}
        </span>
        <span className="font-display bg-gold flex items-center gap-2.5 rounded-full border-[5px] border-[#1d1238] px-[26px] py-3 text-[32px] text-[#1d1238] shadow-[0_5px_0_#000]">
          {view.subject && <GameIcon id={RELICS[view.subject].icon} size={40} />}
          {view.subject && subjectName(view.subject)} · {view.target && gradeName(view.target)}
        </span>
        {view.config.mode === 'teams' && (
          <span className="font-display flex items-center gap-2 rounded-full border-[5px] border-[#1d1238] bg-[var(--af-violet-950)] px-[26px] py-3 text-[32px] shadow-[0_5px_0_#000]">
            <GameIcon id="icons-navigation-team" size={40} /> Équipes
          </span>
        )}
        <div className="flex-1" />
        {host.controls && (
          <>
            <TvButton onClick={() => send.pause(!view.paused)} className="!h-[58px] !text-[22px]">
              {view.paused ? 'Reprendre' : 'Pause'}
            </TvButton>
            <TvButton onClick={send.close} className="!h-[58px] !text-[22px]">
              <GameIcon id="icons-navigation-close" size={28} /> Quitter
            </TvButton>
          </>
        )}
        {revealed && reveal ? (
          <span className="font-display bg-success h-[84px] rounded-full border-[5px] border-[#1d1238] px-8 text-[40px] leading-[74px] text-[#1d1238] shadow-[0_5px_0_#000]">
            Réponse {LETTERS[reveal.correct]} !
          </span>
        ) : (
          <Timer remaining={remaining} duration={view.clock.duration} />
        )}
      </div>
      <div
        className={`font-display mx-auto mt-5 flex min-h-[150px] w-[1640px] flex-1 flex-col items-center justify-center gap-4 rounded-[36px] border-[6px] border-[#1d1238] bg-[var(--af-cream-50)] px-[60px] py-6 text-center leading-[1.15] text-[#1d1238] shadow-[0_10px_0_#000] ${long ? 'text-[56px]' : 'text-[66px]'}`}
      >
        <MathText text={question.prompt} />
        {question.figure && (
          // Figure agrandie pour la télé, sur le fond crème de l'énoncé (textes sombres).
          <div className="on-light w-full" style={{ zoom: 1.5 }}>
            <Figure figure={question.figure} maxHeight="170px" />
          </div>
        )}
      </div>
      <ol className="mx-auto mt-8 grid w-[1640px] grid-cols-2 gap-6" type="A">
        {options.map((option, i) => {
          const good = revealed && reveal?.correct === i;
          const dim = revealed && !good;
          return (
            <li
              key={i}
              className={`font-display relative flex h-[160px] items-center gap-6 rounded-[30px] border-[6px] border-[#1d1238] px-8 shadow-[0_9px_0_#000] transition-all duration-500 ${ANSWER_STYLES[i]} ${
                longest > 26 ? 'text-[38px]' : 'text-[50px]'
              } ${good ? 'scale-[1.03] outline-[8px] outline-offset-4 outline-[var(--af-gold-400)]' : ''} ${dim ? 'scale-[0.97] opacity-30 grayscale-[0.7]' : ''}`}
            >
              <span
                aria-hidden
                className="grid h-[88px] w-[88px] flex-none place-items-center rounded-[22px] bg-black/20 text-[54px]"
              >
                {SHAPES[i]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="mr-3 text-[34px] opacity-85">{LETTERS[i]}</span>
                <MathText text={option} />
              </span>
              {revealed && reveal && (
                <span className="font-display absolute right-6 flex items-center gap-4">
                  <span className="rounded-full bg-black/35 px-4 py-1 text-[32px] text-white [text-shadow:none]">
                    {reveal.counts[i] ?? 0} <span className="sr-only">joueurs</span>
                    <GameIcon id="icons-navigation-team" size={30} className="ml-2 inline" />
                  </span>
                  {good && (
                    <span className="grid h-[80px] w-[80px] place-items-center rounded-full border-[5px] border-[#1d1238] bg-white text-[52px] text-[var(--af-green-700)]">
                      ✓
                    </span>
                  )}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <div className="mt-5 flex h-[104px] items-center">
        {revealed && reveal ? (
          <div className="border-gold flex min-h-[100px] w-full items-center gap-5 rounded-[28px] border-[5px] bg-[var(--af-violet-950)] px-8 py-3 text-[34px] leading-tight font-extrabold">
            <GameIcon id="icons-navigation-hint" size={60} />
            <span>{reveal.explanation}</span>
          </div>
        ) : (
          <>
            <span className="font-display text-[34px] [text-shadow:0_3px_0_#1d1238]" aria-live="polite">
              {answered} / {audience.length} ont répondu
            </span>
            <div className="ml-[18px] flex gap-2.5">
              {audience.map((p) => (
                <TvAvatar
                  key={p.seatId}
                  avatar={p.avatar}
                  size={64}
                  className={p.answered ? '' : 'opacity-30 grayscale'}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** Nombre qui monte de `from` à `to` (une seconde environ) ; sans animation si « réduire les animations ». */
function useCountUp(from: number, to: number, start: boolean) {
  const instant = !start || from === to || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [value, setValue] = useState(from);
  useEffect(() => {
    if (instant) return;
    const t0 = performance.now();
    let frame = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1100);
      setValue(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [from, to, instant]);
  if (instant) return start ? to : from;
  return value;
}

const ROW = 84;

function RankRow({
  player,
  rank,
  settled,
}: {
  readonly player: QuizPlayer;
  readonly rank: number;
  readonly settled: boolean;
}) {
  const score = useCountUp(player.score - player.gain, player.score, settled);
  const was = player.previousRank > 0 ? player.previousRank : rank;
  const up = was > rank;
  return (
    <li
      className="font-display absolute right-0 left-0 flex h-[76px] items-center gap-[18px] rounded-[22px] border-[5px] border-[#1d1238] bg-[var(--af-violet-700)] pr-6 pl-3 text-[34px] shadow-[0_5px_0_#000] transition-[top] duration-[1100ms] ease-[cubic-bezier(.5,0,.2,1.2)] motion-reduce:transition-none"
      style={{ top: ((settled ? rank : was) - 1) * ROW }}
    >
      <span
        className={`grid h-14 w-14 place-items-center rounded-2xl text-[30px] ${rank === 1 ? 'bg-gold text-[#1d1238]' : 'bg-[var(--af-violet-950)]'}`}
      >
        {rank}
      </span>
      <TvAvatar avatar={player.avatar} size={56} />
      <span className="min-w-0 flex-1 truncate">{player.name}</span>
      <span className="w-10 text-[30px] text-success" aria-label={up ? 'monte' : undefined}>
        {up ? '▲' : ''}
      </span>
      <span
        className={`rounded-full border-4 px-3.5 text-[28px] ${player.gain > 0 ? 'bg-success border-[#1d1238] text-[#1d1238]' : 'border-transparent bg-white/15'}`}
      >
        +{player.gain}
      </span>
      <span className="text-gold w-[150px] text-right">{score}</span>
    </li>
  );
}

function TeamRankRow({
  team,
  rank,
  max,
  view,
  settled,
}: {
  readonly team: QuizTeamScore;
  readonly rank: number;
  readonly max: number;
  readonly view: QuizHostView;
  readonly settled: boolean;
}) {
  const info = QUIZ_TEAM_INFO[team.team];
  const score = useCountUp(team.previousScore, team.score, settled);
  const members = view.players.filter((p) => team.members.includes(p.seatId));
  const gain = team.score - team.previousScore;
  return (
    <li className="relative flex items-center gap-[22px] rounded-[28px] border-[5px] border-[#1d1238] bg-[var(--af-violet-800)] px-[26px] py-4 shadow-[0_7px_0_#000]">
      <span className="font-display text-gold w-[70px] text-center text-[56px] [text-shadow:0_4px_0_#1d1238]">
        {rank}
      </span>
      <span
        className="grid h-[120px] w-[120px] flex-none place-items-center rounded-[28px] border-[5px] border-[#1d1238] text-[70px]"
        style={{ background: info.color }}
        aria-hidden
      >
        {info.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <div className="font-display text-[42px]">{info.name}</div>
        <div className="my-2 h-[30px] overflow-hidden rounded-full border-4 border-[#1d1238] bg-[var(--af-violet-950)]">
          <i
            className="block h-full transition-[width] duration-[1200ms] ease-[cubic-bezier(.3,1.1,.4,1)] motion-reduce:transition-none"
            style={{
              width: `${settled ? Math.round((team.score / Math.max(1, max)) * 100) : 0}%`,
              background: info.color,
            }}
          />
        </div>
        <div className="flex flex-wrap gap-x-3.5 text-[21px] font-extrabold text-[var(--af-violet-100)]">
          {members.map((p) => (
            <span key={p.seatId}>
              {p.name} · {p.score}
            </span>
          ))}
        </div>
      </div>
      <div className="font-display text-gold min-w-[200px] text-right text-[60px] [text-shadow:0_4px_0_#1d1238]">
        {score}
        <small className="block text-[22px] text-[var(--af-violet-100)] [text-shadow:none]">
          moyenne par joueur{gain > 0 ? ` · +${gain}` : ''}
        </small>
      </div>
    </li>
  );
}

/** Classement après chaque question : les joueurs montent ou descendent, les points gagnés s'ajoutent. */
export function Ranking({ view }: { readonly view: QuizHostView }) {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setSettled(true)));
    return () => cancelAnimationFrame(frame);
  }, []);
  const teams = [...view.teams].sort((a, b) => b.score - a.score);
  return (
    <div className="relative">
      <TvTitle className="mt-2">Classement</TvTitle>
      <p className="font-display relative mt-1 text-center text-[28px] text-[var(--af-violet-100)]">
        Après la question {view.clock?.index} / {view.total} · prochaine question dans un instant…
      </p>
      {view.config.mode === 'teams' ? (
        <ol className="mx-auto mt-5 flex w-[1500px] flex-col gap-5" aria-label="Classement des équipes">
          {teams.map((team, i) => (
            <TeamRankRow
              key={team.team}
              team={team}
              rank={i + 1}
              max={teams[0]?.score ?? 1}
              view={view}
              settled={settled}
            />
          ))}
        </ol>
      ) : (
        <ol className="relative mx-auto mt-3 h-[860px] w-[1320px]" aria-label="Classement">
          {view.players.map((p, i) => (
            <RankRow key={p.seatId} player={p} rank={i + 1} settled={settled} />
          ))}
        </ol>
      )}
    </div>
  );
}
