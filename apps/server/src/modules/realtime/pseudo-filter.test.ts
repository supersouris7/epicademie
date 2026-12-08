import { describe, expect, it } from 'vitest';
import { PseudoSchema } from '@epicademie/shared';
import { isOffensive, normalizePseudo, pseudoKey } from './pseudo-filter.ts';

describe('filtre des pseudos', () => {
  it.each([
    'merde',
    'Merde',
    'm3rde',
    'M E R D E',
    'mmmeeerrrdddeee',
    'Grosse Putain',
    'p.u.t.a.i.n',
    'Connard',
    'c0nn@rd',
    'Enculé',
    'FUCK',
    'sh1t',
    'Hitler',
    'NTM',
    'FDP',
    'pute',
    'Casse-couille',
    'tg',
  ])('refuse « %s »', (pseudo) => {
    expect(isOffensive(pseudo)).toBe(true);
  });

  it.each([
    'Renard bleu',
    'Léo',
    'Constance',
    'Monique',
    'Dominique',
    'Titouan',
    'Cucumber',
    'Culture Pop',
    'Computer',
    'Licorne 3000',
    'Pierre-Alexandre',
    'Cousin',
    'Sacha',
    'Maëlle',
    'Dickens',
    'Sexto',
    'Chicago',
  ])('accepte « %s »', (pseudo) => {
    expect(isOffensive(pseudo)).toBe(false);
  });

  it('normalise accents, chiffres-lettres et lettres répétées', () => {
    expect(normalizePseudo('Éééric')).toBe('eric');
    expect(normalizePseudo('m3rd3')).toBe('merde');
    expect(pseudoKey('Léo')).toBe(pseudoKey('L E O'));
    expect(pseudoKey('Léo')).not.toBe(pseudoKey('Léa'));
  });
});

describe('forme d’un pseudo', () => {
  it.each(['Renard bleu', 'Léo', 'Jean-Paul', 'Licorne 3000', 'ab', 'Quatorze lettr'])('accepte « %s »', (p) => {
    expect(PseudoSchema.safeParse(p).success).toBe(true);
  });

  it.each(['a', '', ' ', 'x'.repeat(15), 'Tel 0612345678', '12345', 'a@b', 'Léo<script>', 'Léo_', 'Léo!', "L'éo"])(
    'refuse « %s »',
    (p) => {
      expect(PseudoSchema.safeParse(p).success).toBe(false);
    },
  );

  it('espaces superflus réduits', () => {
    expect(PseudoSchema.parse('  Renard    bleu ')).toBe('Renard bleu');
  });
});
