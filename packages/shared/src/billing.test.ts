import { describe, expect, it } from 'vitest';
import { premiumEndFor, splitVat } from './billing.ts';

describe('décomposition TVA (prix TTC → HT + TVA)', () => {
  it('20 % : HT + TVA = TTC exactement, arrondi au centime', () => {
    expect(splitVat(2499, 2000)).toEqual({ netCents: 2083, vatCents: 416, grossCents: 2499 });
    expect(splitVat(690, 2000)).toEqual({ netCents: 575, vatCents: 115, grossCents: 690 });
    expect(splitVat(1990, 2000)).toEqual({ netCents: 1658, vatCents: 332, grossCents: 1990 });
  });

  it('taux nul : tout en HT', () => {
    expect(splitVat(2499, 0)).toEqual({ netCents: 2499, vatCents: 0, grossCents: 2499 });
  });
});

describe('fin de l’accès payé', () => {
  it('l’année scolaire en cours, ou la suivante si elle se termine trop tôt', () => {
    expect(premiumEndFor('2026-11-20', '08-31', 60)).toBe('2027-08-31');
    expect(premiumEndFor('2027-08-15', '08-31', 60)).toBe('2028-08-31');
    expect(premiumEndFor('2027-06-01', '08-31', 60)).toBe('2027-08-31');
    expect(premiumEndFor('2027-07-15', '08-31', 60)).toBe('2028-08-31');
    expect(premiumEndFor('2026-11-20', '07-05', 30)).toBe('2027-07-05');
  });
});
