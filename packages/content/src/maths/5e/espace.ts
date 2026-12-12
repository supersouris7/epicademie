import type { Chapter } from '../../types.ts';
import { conversionsVolume } from './volumesUnites.ts';
import { disque } from './disque.ts';
import { patronCube } from './patronCube.ts';
import { volumes } from './volumes.ts';

/* ───────────────────────── Espace (lot ma-5e-n05) ───────────────────────── */

export const espace: Chapter = {
  id: 'm5-espace',
  subject: 'maths',
  grade: '5e',
  domain: 'geometrie',
  title: 'Solides et volumes',
  skills: [volumes, conversionsVolume, disque, patronCube],
};
